#!/usr/bin/env node
// Repository checks: manifest fields, exported files, locales, icon and JS syntax.
// Run with `node scripts/check.mjs` (or `npm run check`). No dependencies.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
let failed = 0

function ok(label) {
  console.log(`ok   ${label}`)
}

function bad(label, detail) {
  console.error(`FAIL ${label}${detail ? ` — ${detail}` : ''}`)
  failed++
}

function expect(label, condition, detail) {
  if (condition) ok(label)
  else bad(label, detail)
}

function read(relative) {
  return readFileSync(join(root, relative), 'utf8')
}

function json(relative) {
  try {
    return JSON.parse(read(relative))
  } catch (error) {
    bad(`valid JSON ${relative}`, error.message)
    return null
  }
}

function fileExists(relative) {
  try {
    return statSync(join(root, relative)).isFile()
  } catch {
    return false
  }
}

const pkg = json('package.json')
if (pkg) {
  expect('package name', pkg.name === 'dsh-skill-manager', pkg.name)
  expect('package version', typeof pkg.version === 'string' && pkg.version !== '', pkg.version)
  expect('package type is module', pkg.type === 'module', pkg.type)
  expect('license declared', pkg.license === 'MIT', pkg.license)
  expect('bundle patch declared', pkg.dsh?.bundle?.patch === './cordis.patch.yml', pkg.dsh?.bundle?.patch)
  expect('client platform is web', pkg.dsh?.client?.platform === 'web', pkg.dsh?.client?.platform)
  expect('engines.dsh declared', typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh !== '', pkg.engines?.dsh)
  expect('root export declared', Boolean(pkg.exports?.['.']))
  expect('client export declared', Boolean(pkg.exports?.['./client']))
  expect('icon export declared', Boolean(pkg.exports?.['./icon']))
  for (const [key, target] of Object.entries(pkg.exports || {})) {
    if (typeof target === 'string' && !target.includes('*')) {
      expect(`export ${key} -> ${target}`, fileExists(target), 'missing file')
    }
  }
  expect('declared patch exists', pkg.dsh?.bundle?.patch ? fileExists(pkg.dsh.bundle.patch) : false, pkg.dsh?.bundle?.patch)
  for (const entry of pkg.files || []) {
    if (!entry.includes('*')) expect(`files entry ${entry}`, fileExists(entry), 'missing file')
  }
}

expect('cordis.patch.yml inserts a plugin row', (() => {
  try {
    const patch = read('cordis.patch.yml')
    return /- insert:/.test(patch) && /id:\s*skill-manager/.test(patch)
  } catch {
    return false
  }
})())

let localeFiles = []
try {
  localeFiles = readdirSync(join(root, 'locale')).filter((name) => name.endsWith('.json'))
} catch (error) {
  bad('locale directory', error.message)
}
expect('locale files present', localeFiles.length > 0, 'no locale/*.json')
for (const file of localeFiles) {
  const locale = json(join('locale', file))
  if (!locale) continue
  expect(`locale ${file} meta.title`, typeof locale.meta?.title === 'string' && locale.meta.title !== '', locale.meta?.title)
  expect(`locale ${file} meta.description`, typeof locale.meta?.description === 'string' && locale.meta.description !== '', locale.meta?.description)
}

expect('icon.svg is self-contained SVG', (() => {
  try {
    const icon = read('icon.svg')
    return icon.trimStart().startsWith('<svg') && icon.includes('</svg>') && !/<script/i.test(icon)
  } catch {
    return false
  }
})())

for (const file of ['index.js', 'client.js', 'scripts/check.mjs']) {
  const result = spawnSync(process.execPath, ['--check', join(root, file)], { encoding: 'utf8' })
  expect(`node --check ${file}`, result.status === 0, (result.stderr || result.stdout || '').trim())
}

expect('README.md present', fileExists('README.md'))
expect('LICENSE present', fileExists('LICENSE'))

if (failed > 0) {
  console.error(`\n${failed} check(s) failed`)
  process.exit(1)
}
console.log('\nall checks passed')
