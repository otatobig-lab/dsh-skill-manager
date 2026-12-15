/**
 * dsh-skill-manager — Host half.
 *
 * JSON endpoints behind the Skills tab on the Plugins page. The tab manages
 * user-level skills in `~/.dsh/skills` (plus the sibling `skills-disabled` and
 * `skills-removed` folders) and lists other skills read-only through the Host
 * `skills` service.
 */
import { spawn } from 'node:child_process'
import { cp, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

export const inject = ['webServer', 'skills']

const ROUTE = '/skill-manager'
const DSH_HOME = process.env.DSH_HOME && process.env.DSH_HOME.trim()
  ? resolve(process.env.DSH_HOME.trim())
  : join(homedir(), '.dsh')
const ACTIVE_ROOT = join(DSH_HOME, 'skills')
const DISABLED_ROOT = join(DSH_HOME, 'skills-disabled')
const REMOVED_ROOT = join(DSH_HOME, 'skills-removed')
const NOTES_PATH = join(DSH_HOME, 'skill-manager-notes.json')
const PACKS_PATH = join(DSH_HOME, 'skill-manager-packs.json')
const MAX_FILES = 1000
const MAX_BODY_BYTES = 32 * 1024
const MAX_CONTENT_BYTES = 400 * 1024
const MAX_NOTE_CHARS = 2000

class SkillError extends Error {
  constructor(code, message, status = 400) {
    super(message)
    this.name = 'SkillError'
    this.code = code
    this.status = status
  }
}

function sendJson(res, status, value) {
  const body = Buffer.from(JSON.stringify(value), 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.byteLength),
    'cache-control': 'no-store',
  })
  res.end(body)
}

function respondError(ctx, res, error) {
  if (res.headersSent) {
    try { res.end() } catch { /* nothing else to do */ }
    return
  }
  if (error instanceof SkillError) {
    sendJson(res, error.status, { ok: false, code: error.code, error: error.message })
    return
  }
  ctx.logger?.error?.('skill-manager: route failed', error)
  sendJson(res, 500, { ok: false, code: 'internal', error: 'internal error' })
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    if (req.method !== 'POST') {
      rejectBody(new SkillError('method-not-allowed', 'POST required', 405))
      return
    }
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        rejectBody(new SkillError('bad-request', 'request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim()
      if (raw === '') {
        resolveBody({})
        return
      }
      try {
        const value = JSON.parse(raw)
        resolveBody(value && typeof value === 'object' ? value : {})
      } catch {
        rejectBody(new SkillError('bad-request', 'invalid JSON body'))
      }
    })
    req.on('error', () => rejectBody(new SkillError('bad-request', 'request stream failed')))
  })
}

function checkName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  if (
    name === ''
    || name === '.'
    || name === '..'
    || name.includes('/')
    || name.includes('\\')
    || name.includes('\0')
    || name.includes(':')
  ) {
    throw new SkillError('invalid-name', 'invalid skill folder name')
  }
  return name
}

function isInside(child, parent) {
  const childPath = resolve(child)
  const parentPath = resolve(parent)
  if (childPath === parentPath) return true
  const rel = relative(parentPath, childPath)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

async function exists(path) {
  try {
    await stat(path)
    return true
  } catch (error) {
    if (error && error.code === 'ENOENT') return false
    throw error
  }
}

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms))
}

/**
 * Move a skill folder. Windows occasionally rejects a directory rename with
 * EPERM/EACCES while another process (a file watcher, an antivirus scan) still
 * holds the folder open, so retry briefly and fall back to copy + remove.
 */
async function moveFolder(source, target) {
  let lastError
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await rename(source, target)
      return
    } catch (error) {
      lastError = error
      const code = error && error.code
      if (!['EPERM', 'EACCES', 'EBUSY'].includes(code)) {
        throw new SkillError('move-failed', 'could not move the skill folder (' + (code || 'unknown') + ')', 500)
      }
      await sleep(120 * (attempt + 1))
    }
  }
  try {
    await cp(source, target, { recursive: true, errorOnExist: true, force: false })
    await rm(source, { recursive: true, force: true })
  } catch (fallbackError) {
    try { if (await exists(target)) await rm(target, { recursive: true, force: true }) } catch { /* best effort */ }
    const cause = (lastError && lastError.code) || (fallbackError && fallbackError.code) || 'unknown'
    throw new SkillError('move-failed', 'could not move the skill folder (' + cause + ')', 500)
  }
}

function parseFrontmatter(text) {
  const source = text.replace(/^\uFEFF/, '')
  if (!source.startsWith('---')) return {}
  const end = source.indexOf('\n---', 3)
  if (end === -1) return {}
  const block = source.slice(3, end)
  const meta = {}
  const lines = block.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const match = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line)
    if (!match) continue
    let value = match[2].trim()
    if (/^[|>][+-]?$/.test(value)) {
      const folded = value.startsWith('>')
      const parts = []
      while (i + 1 < lines.length && (lines[i + 1].trim() === '' || /^\s+/.test(lines[i + 1]))) {
        i++
        parts.push(lines[i].replace(/^\s+/, ''))
      }
      value = (folded ? parts.join(' ') : parts.join('\n')).trim()
    }
    if (
      (value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    meta[match[1]] = value
  }
  return meta
}

async function loadNotes() {
  let raw
  try {
    raw = await readFile(NOTES_PATH, 'utf8')
  } catch {
    return {}
  }
  try {
    const parsed = JSON.parse(raw)
    const map = parsed && parsed.notes
    if (map && typeof map === 'object' && !Array.isArray(map)) return map
  } catch {
    /* fall through to the backup below */
  }
  // Keep a damaged file instead of silently overwriting it with the next save.
  try { await rename(NOTES_PATH, `${NOTES_PATH}.corrupt-${Date.now()}`) } catch { /* best effort */ }
  return {}
}

async function saveNotes(notes) {
  await mkdir(DSH_HOME, { recursive: true })
  const payload = JSON.stringify({ version: 1, notes }, null, 2) + '\n'
  const temp = `${NOTES_PATH}.${process.pid}.tmp`
  await writeFile(temp, payload, 'utf8')
  await rename(temp, NOTES_PATH)
}

async function loadPacks() {
  let raw
  try {
    raw = await readFile(PACKS_PATH, 'utf8')
  } catch {
    return {}
  }
  try {
    const parsed = JSON.parse(raw)
    const map = parsed && parsed.packs
    if (map && typeof map === 'object' && !Array.isArray(map)) return map
  } catch {
    /* fall through to the backup below */
  }
  // Keep a damaged file instead of silently overwriting it with the next save.
  try { await rename(PACKS_PATH, `${PACKS_PATH}.corrupt-${Date.now()}`) } catch { /* best effort */ }
  return {}
}

function noteOf(notes, key) {
  const entry = notes[key]
  if (!entry || typeof entry.note !== 'string' || entry.note === '') return null
  return {
    note: entry.note,
    noteUpdatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : undefined,
  }
}

async function collectFiles(root) {
  const files = []
  let bytes = 0
  let truncated = false
  const stack = [root]
  while (stack.length > 0) {
    if (files.length >= MAX_FILES) {
      truncated = true
      break
    }
    const dir = stack.pop()
    let entries = []
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) {
        stack.push(full)
      } else if (entry.isFile()) {
        if (files.length >= MAX_FILES) {
          truncated = true
          break
        }
        let size = 0
        try { size = (await stat(full)).size } catch { /* skip unreadable size */ }
        files.push({ path: relative(root, full).split(sep).join('/'), bytes: size })
        bytes += size
      }
    }
  }
  files.sort((a, b) => a.path.localeCompare(b.path))
  return { files, bytes, truncated }
}

async function scanSkills(root, state) {
  let entries = []
  try {
    entries = await readdir(root, { withFileTypes: true })
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
  const skills = []
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue
    const dir = join(root, entry.name)
    let content
    try {
      content = await readFile(join(dir, 'SKILL.md'), 'utf8')
    } catch {
      continue
    }
    const meta = parseFrontmatter(content)
    const collected = await collectFiles(dir)
    let modified
    try { modified = (await stat(join(dir, 'SKILL.md'))).mtimeMs } catch { modified = undefined }
    skills.push({
      key: `${state}:${entry.name}`,
      dir: entry.name,
      state,
      name: (meta.name || entry.name).trim(),
      description: String(meta.description || '').replace(/\s+/g, ' ').trim(),
      path: dir,
      files: collected.files.length,
      bytes: collected.bytes,
      modified,
    })
  }
  skills.sort((a, b) => a.name.localeCompare(b.name))
  return skills
}

async function buildOthers(skillsService, managed) {
  let summaries = []
  try {
    summaries = await skillsService.list({})
  } catch {
    return []
  }
  if (!Array.isArray(summaries)) return []
  const managedNames = new Set(managed.map((skill) => skill.name))
  const managedDirs = new Set(managed.map((skill) => skill.dir))
  const other = []
  for (const summary of summaries) {
    const name = typeof summary.name === 'string' ? summary.name : ''
    if (!name) continue
    if (managedNames.has(name) || managedDirs.has(name)) continue
    if (summary.source === 'user-dsh') continue
    const paths = []
    if (typeof summary.path === 'string') paths.push(summary.path)
    if (summary.resourceBase && typeof summary.resourceBase.path === 'string') {
      paths.push(summary.resourceBase.path)
    }
    if (paths.some((p) => isInside(p, ACTIVE_ROOT) || isInside(p, DISABLED_ROOT))) continue
    other.push({
      name,
      description: String(summary.description || '').replace(/\s+/g, ' ').trim(),
      source: isinstanceSource(summary.source) ? summary.source : 'custom',
      provider: typeof summary.provider === 'string' ? summary.provider : '',
    })
  }
  other.sort((a, b) => a.name.localeCompare(b.name))
  return other
}

function isinstanceSource(source) {
  return typeof source === 'string' && source !== ''
}

function revealInFileManager(path) {
  let command
  let args
  if (process.platform === 'win32') {
    command = 'explorer.exe'
    args = [path]
  } else if (process.platform === 'darwin') {
    command = 'open'
    args = [path]
  } else {
    command = 'xdg-open'
    args = [path]
  }
  return new Promise((resolvePromise, rejectPromise) => {
    let child
    try {
      child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: false })
    } catch (error) {
      rejectPromise(error)
      return
    }
    child.once('error', (error) => rejectPromise(error))
    child.once('spawn', () => {
      child.unref()
      resolvePromise()
    })
  })
}

async function handleList(req, res, ctx) {
  if (req.method !== 'GET') throw new SkillError('method-not-allowed', 'GET required', 405)
  const [active, disabled] = await Promise.all([
    scanSkills(ACTIVE_ROOT, 'active'),
    scanSkills(DISABLED_ROOT, 'disabled'),
  ])
  const notes = await loadNotes()
  const packRegistry = await loadPacks()
  const packOf = new Map()
  const packMeta = new Map()
  for (const [id, pack] of Object.entries(packRegistry)) {
    if (!pack || typeof pack !== 'object' || !Array.isArray(pack.skills)) continue
    const title = typeof pack.title === 'string' && pack.title.trim() !== '' ? pack.title.trim() : id
    const source = typeof pack.source === 'string' ? pack.source.trim() : ''
    packMeta.set(id, { id, title, source })
    for (const dir of pack.skills) {
      if (typeof dir === 'string' && dir !== '' && !packOf.has(dir)) packOf.set(dir, id)
    }
  }
  for (const skill of active) Object.assign(skill, { noteKey: skill.dir }, noteOf(notes, skill.dir) || {})
  for (const skill of disabled) Object.assign(skill, { noteKey: skill.dir }, noteOf(notes, skill.dir) || {})
  const managed = [...active, ...disabled]
  for (const skill of managed) {
    const packId = packOf.get(skill.dir)
    if (!packId) continue
    skill.pack = packId
    skill.packTitle = packMeta.get(packId)?.title ?? packId
  }
  const presentPackIds = new Set(managed.map((skill) => skill.pack).filter(Boolean))
  const packs = [...packMeta.values()]
    .filter((pack) => presentPackIds.has(pack.id))
    .map((pack) => {
      const items = managed.filter((skill) => skill.pack === pack.id)
      return {
        id: pack.id,
        title: pack.title,
        source: pack.source,
        count: items.length,
        active: items.filter((skill) => skill.state === 'active').length,
        disabled: items.filter((skill) => skill.state === 'disabled').length,
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title))
  for (const pack of packs) {
    pack.noteKey = 'pack:' + pack.id
    Object.assign(pack, noteOf(notes, pack.noteKey) || {})
  }
  const others = await buildOthers(ctx.skills, managed)
  for (const item of others) {
    item.noteKey = 'other:' + item.name
    Object.assign(item, noteOf(notes, item.noteKey) || {})
  }
  sendJson(res, 200, {
    ok: true,
    roots: { active: ACTIVE_ROOT, disabled: DISABLED_ROOT, removed: REMOVED_ROOT },
    notesPath: NOTES_PATH,
    packsPath: PACKS_PATH,
    skills: managed,
    packs,
    others,
    counts: { active: active.length, disabled: disabled.length, others: others.length },
  })
}

async function handleNote(req, res) {
  const body = await readJsonBody(req)
  const rawKey = typeof body.key === 'string' ? body.key.trim() : ''
  let key
  if (rawKey.startsWith('other:')) {
    const otherName = rawKey.slice(6)
    if (otherName === '' || otherName.length > 200 || otherName.includes('\0')) {
      throw new SkillError('invalid-name', 'invalid skill key')
    }
    key = 'other:' + otherName
  } else if (rawKey.startsWith('pack:')) {
    const packId = rawKey.slice(5)
    if (packId === '' || packId.length > 200 || packId.includes('\0')) {
      throw new SkillError('invalid-name', 'invalid skill pack key')
    }
    const packs = await loadPacks()
    if (!Object.prototype.hasOwnProperty.call(packs, packId)) {
      throw new SkillError('pack-not-found', 'skill pack not found', 404)
    }
    key = 'pack:' + packId
  } else {
    key = checkName(rawKey)
    const activeStat = await stat(join(ACTIVE_ROOT, key)).catch(() => null)
    const disabledStat = await stat(join(DISABLED_ROOT, key)).catch(() => null)
    if (!(activeStat && activeStat.isDirectory()) && !(disabledStat && disabledStat.isDirectory())) {
      throw new SkillError('not-found', 'skill folder not found', 404)
    }
  }
  let note = typeof body.note === 'string' ? body.note : ''
  note = note.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim()
  if ([...note].length > MAX_NOTE_CHARS) {
    throw new SkillError('note-too-long', 'note exceeds ' + MAX_NOTE_CHARS + ' characters')
  }
  const notes = await loadNotes()
  let updatedAt = null
  if (note === '') {
    delete notes[key]
  } else {
    updatedAt = Date.now()
    notes[key] = { note, updatedAt }
  }
  await saveNotes(notes)
  sendJson(res, 200, { ok: true, key, note, updatedAt })
}

async function handleDetail(req, res) {
  if (req.method !== 'GET') throw new SkillError('method-not-allowed', 'GET required', 405)
  const url = new URL(req.url ?? '/', 'http://localhost')
  const name = checkName(url.searchParams.get('name'))
  const state = url.searchParams.get('state') === 'disabled' ? 'disabled' : 'active'
  const root = state === 'disabled' ? DISABLED_ROOT : ACTIVE_ROOT
  const dir = join(root, name)
  const dirStat = await stat(dir).catch(() => null)
  if (!dirStat || !dirStat.isDirectory()) throw new SkillError('not-found', 'skill folder not found', 404)
  let content
  try {
    content = await readFile(join(dir, 'SKILL.md'), 'utf8')
  } catch {
    throw new SkillError('no-skill-md', 'SKILL.md not found', 404)
  }
  const collected = await collectFiles(dir)
  const truncatedContent = content.length > MAX_CONTENT_BYTES
  sendJson(res, 200, {
    ok: true,
    skill: {
      name,
      state,
      dir: name,
      path: dir,
      content: truncatedContent ? content.slice(0, MAX_CONTENT_BYTES) : content,
      contentTruncated: truncatedContent,
      files: collected.files,
      bytes: collected.bytes,
      truncated: collected.truncated,
    },
  })
}

async function handleToggle(req, res) {
  const body = await readJsonBody(req)
  const name = checkName(body.name)
  const enable = body.enable === true
  const fromRoot = enable ? DISABLED_ROOT : ACTIVE_ROOT
  const toRoot = enable ? ACTIVE_ROOT : DISABLED_ROOT
  const source = join(fromRoot, name)
  const sourceStat = await stat(source).catch(() => null)
  if (!sourceStat || !sourceStat.isDirectory()) throw new SkillError('not-found', 'skill folder not found', 404)
  if (!(await exists(join(source, 'SKILL.md')))) throw new SkillError('no-skill-md', 'SKILL.md not found', 404)
  await mkdir(toRoot, { recursive: true })
  const target = join(toRoot, name)
  if (await exists(target)) throw new SkillError('conflict', 'a folder with this name already exists in the target folder', 409)
  await moveFolder(source, target)
  sendJson(res, 200, { ok: true, name, state: enable ? 'active' : 'disabled', path: target })
}

async function handleInstall(req, res) {
  const body = await readJsonBody(req)
  let sourceRaw = typeof body.source === 'string' ? body.source.trim() : ''
  if (
    (sourceRaw.startsWith('"') && sourceRaw.endsWith('"'))
    || (sourceRaw.startsWith("'") && sourceRaw.endsWith("'"))
  ) {
    sourceRaw = sourceRaw.slice(1, -1).trim()
  }
  if (sourceRaw === '') throw new SkillError('invalid-source', 'a folder path is required')
  let source = resolve(sourceRaw)
  let sourceStat = await stat(source).catch(() => null)
  if (!sourceStat) throw new SkillError('invalid-source', 'the path does not exist')
  if (!sourceStat.isDirectory()) {
    if (basename(source).toLowerCase() === 'skill.md') {
      source = dirname(source)
      sourceStat = await stat(source).catch(() => null)
    }
    if (!sourceStat || !sourceStat.isDirectory()) {
      throw new SkillError('invalid-source', 'not a skill folder')
    }
  }
  const mdStat = await stat(join(source, 'SKILL.md')).catch(() => null)
  if (!mdStat || !mdStat.isFile()) throw new SkillError('no-skill-md', 'the folder has no SKILL.md')
  const dirName = checkName(basename(source))
  if (isInside(source, ACTIVE_ROOT) || isInside(source, DISABLED_ROOT)) {
    throw new SkillError('inside-skills', 'the source is already inside the skills folders')
  }
  const target = join(ACTIVE_ROOT, dirName)
  if (await exists(target)) throw new SkillError('conflict', 'a skill with this folder name already exists', 409)
  if (await exists(join(DISABLED_ROOT, dirName))) {
    throw new SkillError('conflict-disabled', 'a skill with this folder name is currently disabled', 409)
  }
  await mkdir(ACTIVE_ROOT, { recursive: true })
  try {
    await cp(source, target, {
      recursive: true,
      errorOnExist: true,
      force: false,
      filter: (path) => !basename(path).startsWith('.git'),
    })
  } catch (error) {
    // A partially copied folder would look installed while missing files; never leave it behind.
    try { if (await exists(target)) await rm(target, { recursive: true, force: true }) } catch { /* best effort */ }
    const cause = error && error.code ? String(error.code) : 'unknown'
    if (cause === 'EEXIST' || cause === 'ERR_FS_CP_EEXIST') {
      throw new SkillError('conflict', 'a skill with this folder name already exists', 409)
    }
    throw new SkillError('copy-failed', 'the copy failed (' + cause + ')', 500)
  }
  sendJson(res, 200, { ok: true, name: dirName, path: target })
}

async function handleRemove(req, res) {
  const body = await readJsonBody(req)
  const name = checkName(body.name)
  const state = body.state === 'disabled' ? 'disabled' : 'active'
  const root = state === 'disabled' ? DISABLED_ROOT : ACTIVE_ROOT
  const source = join(root, name)
  const sourceStat = await stat(source).catch(() => null)
  if (!sourceStat || !sourceStat.isDirectory()) throw new SkillError('not-found', 'skill folder not found', 404)
  await mkdir(REMOVED_ROOT, { recursive: true })
  let destination = join(REMOVED_ROOT, name)
  if (await exists(destination)) destination = join(REMOVED_ROOT, `${name}-${Date.now()}`)
  await moveFolder(source, destination)
  sendJson(res, 200, { ok: true, name, state, path: destination })
}

async function handleReveal(req, res) {
  const body = await readJsonBody(req)
  const target = body.target === 'skill'
    ? 'skill'
    : body.target === 'disabled'
      ? 'disabled'
      : body.target === 'removed'
        ? 'removed'
        : 'root'
  let path
  if (target === 'root') {
    path = ACTIVE_ROOT
    await mkdir(path, { recursive: true })
  } else if (target === 'disabled') {
    path = DISABLED_ROOT
    await mkdir(path, { recursive: true })
  } else if (target === 'removed') {
    path = REMOVED_ROOT
    await mkdir(path, { recursive: true })
  } else {
    const name = checkName(body.name)
    const state = body.state === 'disabled' ? 'disabled' : 'active'
    path = join(state === 'disabled' ? DISABLED_ROOT : ACTIVE_ROOT, name)
    const targetStat = await stat(path).catch(() => null)
    if (!targetStat || !targetStat.isDirectory()) throw new SkillError('not-found', 'skill folder not found', 404)
  }
  try {
    await revealInFileManager(path)
  } catch {
    throw new SkillError('reveal-failed', 'could not open the folder', 500)
  }
  sendJson(res, 200, { ok: true, path })
}

export function apply(ctx) {
  const server = ctx.webServer
  const routes = [
    ['list', handleList],
    ['detail', handleDetail],
    ['note', handleNote],
    ['toggle', handleToggle],
    ['install', handleInstall],
    ['remove', handleRemove],
    ['reveal', handleReveal],
  ]
  for (const [name, handler] of routes) {
    ctx.effect(() => server.register({
      kind: 'prefix',
      path: `${ROUTE}/${name}`,
      handler: (req, res) => {
        Promise.resolve()
          .then(() => handler(req, res, ctx))
          .catch((error) => respondError(ctx, res, error))
      },
    }), `skill-manager: ${name} route`)
  }
}
