window.__ModuleLoader__.load({
  id: 'dsh-skill-manager',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const NS = 'skillManager'

    const ZH = {
      tabLabel: '技能管理',
      title: '技能管理',
      subtitle: '搜索、查看并管理你安装的用户技能。',
      refresh: '刷新',
      loading: '正在加载…',
      summary: '{packs} 个技能包 · {active} 个启用 · {disabled} 个禁用',
      openRoot: '打开技能目录',
      openRemoved: '打开回收目录',
      close: '关闭',
      searchPlaceholder: '搜索技能名称、描述、备注或技能包',
      expand: '展开',
      collapse: '收起',
      packsSection: '技能包',
      packsSectionHint: '点击技能包展开其中包含的技能；分组保存在 ~/.dsh/skill-manager-packs.json',
      packBadge: '技能包',
      packSummary: '{total} 个技能 · {active} 启用 · {disabled} 禁用',
      packMatches: '匹配 {n} 个',
      packNoMatches: '这个技能包里没有匹配的技能。',
      packInfoOnly: '按备注/来源匹配',
      packSource: '来源：{source}',
      ungroupedSection: '未分组技能',
      ungroupedHint: '不在任何技能包中的用户技能',
      noteLabel: '备注',
      addNote: '添加备注',
      editNote: '编辑备注',
      notePlaceholder: '给这个技能写点备注，例如用途、常用参数、注意事项…',
      save: '保存',
      saving: '保存中…',
      noteSaved: '备注已保存。',
      noteCleared: '备注已清除。',
      noteCount: '{n}/2000',
      noteUnsaved: '当前备注尚未保存，请先保存或取消。',
      clearNote: '清除备注',
      noteShortcuts: 'Ctrl+Enter 保存 · Esc 取消',
      installTitle: '安装本地技能',
      installPlaceholder: '技能文件夹路径（包含 SKILL.md）',
      browse: '浏览…',
      install: '安装',
      installing: '正在安装…',
      installHint: '会把该文件夹复制到用户技能目录；仅支持本地目录。',
      installEmpty: '请先填写要安装的技能文件夹路径。',
      userSection: '用户技能',
      userSectionHint: '来自 ~/.dsh/skills 与 ~/.dsh/skills-disabled',
      active: '启用中',
      disabled: '已禁用',
      filesCount: '{n} 个文件',
      modified: '修改于 {time}',
      view: '查看',
      hide: '收起',
      reveal: '打开目录',
      enable: '启用',
      disable: '禁用',
      remove: '移除',
      confirmRemove: '移入回收目录（~/.dsh/skills-removed）？备注会保留。',
      confirm: '确认',
      cancel: '取消',
      detailLoading: '正在读取 SKILL.md…',
      detailPath: '路径：{path}',
      detailContent: 'SKILL.md',
      detailFiles: '文件清单（{n}）',
      filesMore: '还有 {n} 个文件未显示',
      filesTruncated: '文件过多，仅列出前 {n} 个',
      contentTruncated: 'SKILL.md 过大，仅显示开头部分',
      empty: '还没有用户技能。可以从本地文件夹安装一个。',
      emptyQuery: '没有匹配的技能。',
      loadFailed: '技能列表加载失败。',
      othersSection: '内置 / 插件提供的技能',
      othersHint: '只读；由内置组件或其他插件注册。',
      othersEmpty: '没有其它来源的技能。',
      readOnly: '只读',
      noDescription: '（无描述）',
      revealed: '已在资源管理器中打开目录。',
      removedNotice: '已移入回收目录：{path}',
      toggledOn: '已启用：{name}',
      toggledOff: '已禁用：{name}',
      installedNotice: '已安装：{name}',
      errorPrefix: '操作失败：',
      footer: '操作只作用于 ~/.dsh/skills 和同级的 skills-disabled / skills-removed。启用或禁用后，在输入框 / 选择器里生效可能需要刷新页面或新开会话。',
      errInvalidName: '技能名称不合法。',
      errNotFound: '找不到该技能。',
      errConflict: '目标位置已有同名技能。',
      errInvalidSource: '路径无效，或不是技能文件夹。',
      errNoSkillMd: '该文件夹缺少 SKILL.md。',
      errInsideSkills: '该技能已位于技能目录中。',
      errCopyFailed: '复制技能失败。',
      errConflictDisabled: '同名技能已在禁用列表中，请先启用或移除它。',
      errRevealFailed: '无法打开文件夹。',
      errMoveFailed: '移动技能文件夹失败（文件可能被占用，请稍后重试）。',
      errNoteTooLong: '备注太长了（最多 2000 字）。',
      errPackNotFound: '找不到该技能包。',
      errBadRequest: '请求无效。',
      errMethodNotAllowed: '不支持的请求方法。',
      errInternal: '服务器内部错误。',
      errNetwork: '无法连接到 DSH。',
    }

    const EN = {
      tabLabel: 'Skill manager',
      title: 'Skill manager',
      subtitle: 'Search, inspect and manage the user skills you installed.',
      refresh: 'Refresh',
      loading: 'Loading…',
      summary: '{packs} packs · {active} active · {disabled} disabled',
      openRoot: 'Open skills folder',
      openRemoved: 'Open removed folder',
      close: 'Close',
      searchPlaceholder: 'Search skill name, description, note or pack',
      expand: 'Expand',
      collapse: 'Collapse',
      packsSection: 'Skill packs',
      packsSectionHint: 'Open a pack to see its skills; membership is stored in ~/.dsh/skill-manager-packs.json',
      packBadge: 'Pack',
      packSummary: '{total} skills · {active} active · {disabled} disabled',
      packMatches: '{n} matching',
      packNoMatches: 'No skills in this pack match.',
      packInfoOnly: 'Matched by note/source',
      packSource: 'Source: {source}',
      ungroupedSection: 'Ungrouped skills',
      ungroupedHint: 'User skills that are not in a pack',
      noteLabel: 'Note',
      addNote: 'Add note',
      editNote: 'Edit note',
      notePlaceholder: 'Write a note for this skill: what it is for, useful parameters, caveats…',
      save: 'Save',
      saving: 'Saving…',
      noteSaved: 'Note saved.',
      noteCleared: 'Note cleared.',
      noteCount: '{n}/2000',
      noteUnsaved: 'This note has unsaved changes; save or cancel it first.',
      clearNote: 'Clear note',
      noteShortcuts: 'Ctrl+Enter to save · Esc to cancel',
      installTitle: 'Install a local skill',
      installPlaceholder: 'Skill folder path (contains SKILL.md)',
      browse: 'Browse…',
      install: 'Install',
      installing: 'Installing…',
      installHint: 'Copies that folder into the user skills directory. Local folders only.',
      installEmpty: 'Enter the skill folder path first.',
      userSection: 'User skills',
      userSectionHint: 'From ~/.dsh/skills and ~/.dsh/skills-disabled',
      active: 'Active',
      disabled: 'Disabled',
      filesCount: '{n} files',
      modified: 'modified {time}',
      view: 'View',
      hide: 'Hide',
      reveal: 'Open folder',
      enable: 'Enable',
      disable: 'Disable',
      remove: 'Remove',
      confirmRemove: 'Move to ~/.dsh/skills-removed? Its note is kept.',
      confirm: 'Confirm',
      cancel: 'Cancel',
      detailLoading: 'Reading SKILL.md…',
      detailPath: 'Path: {path}',
      detailContent: 'SKILL.md',
      detailFiles: 'Files ({n})',
      filesMore: '{n} more files not shown',
      filesTruncated: 'Too many files; only the first {n} are listed',
      contentTruncated: 'SKILL.md is large; only the beginning is shown',
      empty: 'No user skills yet. Install one from a local folder.',
      emptyQuery: 'No matching skills.',
      loadFailed: 'Could not load the skill list.',
      othersSection: 'Built-in / plugin-provided skills',
      othersHint: 'Read-only; registered by built-in components or other plugins.',
      othersEmpty: 'No skills from other sources.',
      readOnly: 'Read-only',
      noDescription: '(no description)',
      revealed: 'Opened the folder in the file manager.',
      removedNotice: 'Moved to the removed folder: {path}',
      toggledOn: 'Enabled: {name}',
      toggledOff: 'Disabled: {name}',
      installedNotice: 'Installed: {name}',
      errorPrefix: 'Action failed: ',
      footer: 'Actions apply only to ~/.dsh/skills and the sibling skills-disabled / skills-removed folders. After enabling or disabling a skill, a page refresh or a new session may be needed before the / picker reflects it.',
      errInvalidName: 'That skill folder name is not valid.',
      errNotFound: 'The skill could not be found.',
      errConflict: 'A skill with that folder name already exists.',
      errInvalidSource: 'That path is not a skill folder.',
      errNoSkillMd: 'That folder has no SKILL.md.',
      errInsideSkills: 'That skill is already inside the skills folders.',
      errCopyFailed: 'Copying the skill failed.',
      errConflictDisabled: 'A skill with that folder name is disabled; enable or remove it first.',
      errRevealFailed: 'Could not open the folder.',
      errMoveFailed: 'Could not move the skill folder (it may be in use; try again shortly).',
      errNoteTooLong: 'The note is too long (2000 characters max).',
      errPackNotFound: 'The skill pack could not be found.',
      errBadRequest: 'The request was not valid.',
      errMethodNotAllowed: 'That request method is not supported.',
      errInternal: 'The Host failed to handle the request.',
      errNetwork: 'Could not reach the DSH Host.',
    }

    const CSS = `
.skm-page { display:flex; flex-direction:column; gap:14px; color:var(--dsw-alias-label-primary); font-size:13px; line-height:1.5; min-width:0; padding:4px 2px 28px; }
.skm-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.skm-head-main { min-width:220px; }
.skm-title-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.skm-title { margin:0; font-size:18px; font-weight:600; letter-spacing:0; }
.skm-count-pill { font-size:12px; color:var(--dsw-alias-label-secondary); border:1px solid var(--dsw-alias-border-l1); border-radius:999px; padding:1px 8px; }
.skm-sub { margin:4px 0 0; color:var(--dsw-alias-label-secondary); font-size:12.5px; }
.skm-head-actions { display:flex; gap:8px; flex-wrap:wrap; }
.skm-btn { font:inherit; font-size:12.5px; line-height:1.4; padding:4px 10px; border-radius:7px; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); cursor:pointer; white-space:nowrap; }
.skm-btn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); }
.skm-btn:disabled { opacity:.55; cursor:default; }
.skm-btn:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.skm-btn-brand { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.skm-btn-danger { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.skm-input { box-sizing:border-box; font:inherit; font-size:13px; padding:6px 9px; border-radius:7px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); outline:none; }
.skm-input:focus { border-color:var(--dsw-alias-brand-primary); }
.skm-input:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.skm-search { max-width:460px; width:100%; }
.skm-toolbar { display:flex; align-items:center; gap:10px; }
.skm-notice { border-radius:8px; padding:7px 10px; border:1px solid var(--dsw-alias-border-l1); font-size:12.5px; overflow-wrap:anywhere; }
.skm-notice-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.skm-notice-err { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.skm-install { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; padding:10px 12px; background:var(--dsw-alias-bg-layer-1); display:flex; flex-direction:column; gap:8px; }
.skm-install-head { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
.skm-install-row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.skm-path-input { flex:1 1 260px; min-width:0; }
.skm-section { display:flex; flex-direction:column; gap:8px; }
.skm-section-head { display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; }
.skm-h3 { margin:0; font-size:14px; font-weight:600; }
.skm-section-title { font-size:13px; font-weight:600; }
.skm-muted { color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-hint { margin:0; color:var(--dsw-alias-label-secondary); font-size:12px; overflow-wrap:anywhere; }
.skm-list { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; overflow:hidden; background:var(--dsw-alias-bg-layer-1); }
.skm-pack { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; overflow:hidden; background:var(--dsw-alias-bg-layer-1); }
.skm-pack + .skm-pack { margin-top:8px; }
.skm-pack-head { display:flex; flex-direction:column; gap:4px; padding:10px 12px; }
.skm-pack-head-row { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.skm-pack-head-row .skm-row-actions { flex:none; }
.skm-pack-toggle { flex:1 1 280px; display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; padding:2px 0; border:0; background:transparent; color:var(--dsw-alias-label-primary); font:inherit; cursor:pointer; text-align:left; }
.skm-pack-toggle:hover .skm-pack-name { text-decoration:underline; }
.skm-pack-toggle:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; border-radius:4px; }
.skm-pack-name { font-weight:600; font-size:14px; overflow-wrap:anywhere; }
.skm-chevron { flex:none; color:var(--dsw-alias-label-secondary); transition:transform .12s ease; }
.skm-chevron-open { transform:rotate(90deg); }
.skm-badge-pack { color:var(--dsw-alias-brand-primary); border-color:var(--dsw-alias-brand-primary); }
.skm-pack-source { font-size:11.5px; color:var(--dsw-alias-label-tertiary); overflow-wrap:anywhere; }
.skm-pack-body { border-top:1px solid var(--dsw-alias-border-l1); }
.skm-pack-body .skm-row { padding-left:16px; }
.skm-pack-empty { margin:10px 12px; }
.skm-row { padding:10px 12px; display:flex; flex-direction:column; gap:4px; min-width:0; }
.skm-row + .skm-row { border-top:1px solid var(--dsw-alias-border-l1); }
.skm-row-disabled .skm-name { color:var(--dsw-alias-label-secondary); }
.skm-row-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; flex-wrap:wrap; }
.skm-row-title { display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; }
.skm-name { font-weight:600; font-size:13.5px; overflow-wrap:anywhere; }
.skm-badge { font-size:11px; line-height:1.6; padding:0 6px; border-radius:999px; border:1px solid var(--dsw-alias-border-l2); color:var(--dsw-alias-label-secondary); white-space:nowrap; }
.skm-badge-active { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.skm-badge-off { color:var(--dsw-alias-label-tertiary); }
.skm-badge-source, .skm-badge-ro { color:var(--dsw-alias-label-secondary); }
.skm-meta { font-size:12px; color:var(--dsw-alias-label-secondary); white-space:nowrap; }
.skm-row-actions { display:flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:flex-end; }
.skm-desc { color:var(--dsw-alias-label-secondary); font-size:12.5px; overflow-wrap:anywhere; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.skm-detail-desc { color:var(--dsw-alias-label-secondary); font-size:12.5px; overflow-wrap:anywhere; }
.skm-path { color:var(--dsw-alias-label-tertiary); font-size:11.5px; overflow-wrap:anywhere; font-family:ui-monospace, SFMono-Regular, Consolas, monospace; }
.skm-note { display:flex; align-items:baseline; gap:6px; padding:4px 8px; border-left:2px solid var(--dsw-alias-brand-primary); background:var(--dsw-alias-bg-layer-2); border-radius:4px; font-size:12.5px; overflow-wrap:anywhere; }
.skm-note-label { flex:none; font-size:11.5px; font-weight:600; color:var(--dsw-alias-label-secondary); }
.skm-note-text { white-space:pre-wrap; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
.skm-note-editor { display:flex; flex-direction:column; gap:6px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; padding:8px; background:var(--dsw-alias-bg-layer-2); }
.skm-note-input { width:100%; resize:vertical; min-height:66px; line-height:1.5; }
.skm-note-editor-row { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
.skm-note-meta { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.skm-empty { color:var(--dsw-alias-label-secondary); font-size:12.5px; padding:14px; border:1px dashed var(--dsw-alias-border-l1); border-radius:10px; }
.skm-confirm { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; border:1px solid var(--dsw-alias-state-error-primary); border-radius:8px; padding:6px 8px; margin-top:2px; color:var(--dsw-alias-state-error-primary); font-size:12.5px; }
.skm-confirm-actions { display:flex; gap:6px; }
.skm-detail { display:flex; flex-direction:column; gap:6px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; padding:8px 10px; margin-top:4px; background:var(--dsw-alias-bg-layer-2); }
.skm-detail-meta { font-size:11.5px; color:var(--dsw-alias-label-tertiary); overflow-wrap:anywhere; }
.skm-detail-title { font-size:12px; font-weight:600; margin-top:2px; }
.skm-code { margin:0; max-height:300px; overflow:auto; white-space:pre-wrap; word-break:break-word; font-family:ui-monospace, SFMono-Regular, Consolas, monospace; font-size:11.5px; line-height:1.55; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1); border-radius:6px; padding:8px; }
.skm-files { max-height:200px; overflow:auto; display:flex; flex-direction:column; gap:2px; }
.skm-file { display:flex; justify-content:space-between; gap:10px; font-family:ui-monospace, SFMono-Regular, Consolas, monospace; font-size:11.5px; color:var(--dsw-alias-label-secondary); }
.skm-file-size { color:var(--dsw-alias-label-tertiary); white-space:nowrap; }
.skm-foot { margin:2px 0 0; color:var(--dsw-alias-label-tertiary); font-size:11.5px; overflow-wrap:anywhere; }
.skm-toast { position:fixed; right:24px; bottom:24px; z-index:1000; display:flex; align-items:flex-start; gap:10px; max-width:min(440px, calc(100vw - 48px)); padding:8px 10px; border-radius:10px; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-overlay); color:var(--dsw-alias-label-primary); font-size:12.5px; overflow-wrap:anywhere; }
.skm-toast-ok { border-color:var(--dsw-alias-state-success-primary); }
.skm-toast-err { border-color:var(--dsw-alias-state-error-primary); }
.skm-toast-text { flex:1; min-width:0; }
.skm-toast-close { flex:none; }
`

    let t = (key) => (Object.prototype.hasOwnProperty.call(ZH, key) ? ZH[key] : key)
    let pickDirectory = null

    function tr(key, vars) {
      let text = t(key)
      if (typeof text !== 'string') text = key
      if (vars) {
        for (const name of Object.keys(vars)) {
          text = text.split('{' + name + '}').join(String(vars[name]))
        }
      }
      return text
    }

    const ERROR_KEYS = {
      'invalid-name': 'errInvalidName',
      'not-found': 'errNotFound',
      'conflict': 'errConflict',
      'conflict-disabled': 'errConflictDisabled',
      'invalid-source': 'errInvalidSource',
      'no-skill-md': 'errNoSkillMd',
      'inside-skills': 'errInsideSkills',
      'copy-failed': 'errCopyFailed',
      'reveal-failed': 'errRevealFailed',
      'move-failed': 'errMoveFailed',
      'note-too-long': 'errNoteTooLong',
      'pack-not-found': 'errPackNotFound',
      'bad-request': 'errBadRequest',
      'method-not-allowed': 'errMethodNotAllowed',
      'internal': 'errInternal',
      'network': 'errNetwork',
    }

    function errLabel(error) {
      if (!error) return tr('errInternal')
      const key = error.code && ERROR_KEYS[error.code]
      if (key) return tr(key)
      return error.message ? String(error.message) : tr('errInternal')
    }

    function bytesLabel(value) {
      const n = Number(value) || 0
      if (n < 1024) return n + ' B'
      if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB'
      return (n / 1024 / 1024).toFixed(1) + ' MB'
    }

    function timeLabel(value) {
      try {
        return new Date(value).toLocaleString()
      } catch {
        return ''
      }
    }

    async function request(path, options) {
      let response
      try {
        response = await fetch(path, Object.assign({ cache: 'no-store' }, options || {}))
      } catch (error) {
        const wrapped = new Error(error && error.message ? error.message : 'network')
        wrapped.code = 'network'
        throw wrapped
      }
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok || !payload || payload.ok === false) {
        const wrapped = new Error((payload && payload.error) || ('HTTP ' + response.status))
        wrapped.code = (payload && payload.code) || ('http-' + response.status)
        throw wrapped
      }
      return payload
    }

    function post(path, body) {
      return request(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
      })
    }

    function DetailPanel(props) {
      const detail = props.detail
      const skill = props.skill
      if (!detail) return null
      if (detail.loading) {
        return h('div', { className: 'skm-detail' }, h('div', { className: 'skm-muted' }, tr('detailLoading')))
      }
      if (detail.error) {
        return h('div', { className: 'skm-detail' }, h('div', { className: 'skm-notice skm-notice-err', role: 'alert' }, errLabel(detail.error)))
      }
      const data = detail.data
      const files = Array.isArray(data.files) ? data.files : []
      const visible = files.slice(0, 200)
      const extra = files.length - visible.length
      return h('div', { className: 'skm-detail' },
        h('div', { className: 'skm-detail-meta' }, tr('detailPath', { path: data.path })),
        skill && skill.description ? h('div', { className: 'skm-detail-desc' }, skill.description) : null,
        h('div', { className: 'skm-detail-title' }, tr('detailContent')),
        h('pre', { className: 'skm-code' }, data.content || ''),
        data.contentTruncated ? h('div', { className: 'skm-muted' }, tr('contentTruncated')) : null,
        h('div', { className: 'skm-detail-title' }, tr('detailFiles', { n: files.length })),
        h('div', { className: 'skm-files' }, visible.map((file) => h('div', { className: 'skm-file', key: file.path },
          h('span', null, file.path),
          h('span', { className: 'skm-file-size' }, bytesLabel(file.bytes)),
        ))),
        extra > 0 ? h('div', { className: 'skm-muted' }, tr('filesMore', { n: extra })) : null,
        data.truncated ? h('div', { className: 'skm-muted' }, tr('filesTruncated', { n: files.length })) : null,
      )
    }

    function SkillManagerPage() {
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [query, setQuery] = useState('')
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState(null)
      const [detail, setDetail] = useState(null)
      const [installPath, setInstallPath] = useState('')
      const [confirmKey, setConfirmKey] = useState('')
      const [noteEditKey, setNoteEditKey] = useState('')
      const [noteDraft, setNoteDraft] = useState('')
      const [expandedPacks, setExpandedPacks] = useState({})
      const alive = useRef(true)

      const load = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
          const result = await request('/skill-manager/list')
          if (alive.current) setData(result)
        } catch (err) {
          if (alive.current) setError(err)
        } finally {
          if (alive.current) setLoading(false)
        }
      }, [])

      useEffect(() => {
        alive.current = true
        load()
        return () => { alive.current = false }
      }, [load])

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => {
          if (alive.current) setNotice(null)
        }, notice.kind === 'ok' ? 5000 : 10000)
        return () => clearTimeout(timer)
      }, [notice])

      async function run(key, action, okText) {
        if (busy) return false
        setBusy(key)
        setNotice(null)
        try {
          const result = await action()
          await load()
          if (alive.current) {
            setNotice({ kind: 'ok', text: typeof okText === 'function' ? okText(result) : okText })
          }
          return true
        } catch (err) {
          if (alive.current) setNotice({ kind: 'err', text: tr('errorPrefix') + errLabel(err) })
          return false
        } finally {
          if (alive.current) setBusy('')
        }
      }

      function toggle(skill) {
        const enable = skill.state === 'disabled'
        run(
          skill.key,
          () => post('/skill-manager/toggle', { name: skill.dir, enable }),
          enable ? tr('toggledOn', { name: skill.name }) : tr('toggledOff', { name: skill.name }),
        )
      }

      function remove(skill) {
        run(
          skill.key,
          () => post('/skill-manager/remove', { name: skill.dir, state: skill.state }),
          (result) => tr('removedNotice', { path: result.path }),
        ).then((ok) => {
          if (!ok || !alive.current) return
          setConfirmKey('')
          if (noteEditKey === skill.noteKey) {
            setNoteEditKey('')
            setNoteDraft('')
          }
        })
      }

      function install() {
        const source = installPath.trim()
        if (!source) {
          setNotice({ kind: 'err', text: tr('installEmpty') })
          return
        }
        run(
          'install',
          async () => {
            const result = await post('/skill-manager/install', { source })
            if (alive.current) setInstallPath('')
            return result
          },
          (result) => tr('installedNotice', { name: result.name }),
        )
      }

      async function browse() {
        if (!pickDirectory) return
        try {
          const picked = await pickDirectory()
          if (picked) setInstallPath(picked)
        } catch (err) {
          setNotice({ kind: 'err', text: tr('errorPrefix') + errLabel(err) })
        }
      }

      async function openDetail(skill) {
        if (detail && detail.key === skill.key && !detail.error) {
          setDetail(null)
          return
        }
        setDetail({ key: skill.key, loading: true })
        try {
          const result = await request('/skill-manager/detail?name=' + encodeURIComponent(skill.dir) + '&state=' + encodeURIComponent(skill.state))
          if (alive.current) setDetail({ key: skill.key, data: result.skill })
        } catch (err) {
          if (alive.current) setDetail({ key: skill.key, error: err })
        }
      }

      function reveal(payload) {
        run('reveal', () => post('/skill-manager/reveal', payload), tr('revealed'))
      }

      function togglePack(id) {
        setExpandedPacks((previous) => ({ ...previous, [id]: !previous[id] }))
      }

      function noteEntryOf(key) {
        const all = data ? [...(data.skills || []), ...(data.others || []), ...(data.packs || [])] : []
        return all.find((entry) => entry.noteKey === key) || null
      }

      function noteDirtyNow() {
        if (noteEditKey === '') return false
        const entry = noteEntryOf(noteEditKey)
        return noteDraft.trim() !== ((entry && entry.note) || '')
      }

      function noteButtonId(key) {
        return 'skm-note-btn-' + encodeURIComponent(key)
      }

      function noteButtonLabel(entry) {
        return (entry.note ? tr('editNote') : tr('addNote')) + ' — ' + (entry.title || entry.name || entry.dir || '')
      }

      function closeNoteEditor(skill) {
        setNoteEditKey('')
        setNoteDraft('')
        if (skill && skill.noteKey) {
          const id = noteButtonId(skill.noteKey)
          requestAnimationFrame(() => {
            const button = document.getElementById(id)
            if (button && typeof button.focus === 'function') button.focus()
          })
        }
      }

      function startEditNote(skill) {
        if (noteEditKey === skill.noteKey) {
          if (noteDirtyNow()) {
            setNotice({ kind: 'err', text: tr('noteUnsaved') })
            return
          }
          closeNoteEditor(skill)
          return
        }
        if (noteDirtyNow()) {
          setNotice({ kind: 'err', text: tr('noteUnsaved') })
          return
        }
        setNoteEditKey(skill.noteKey)
        setNoteDraft(skill.note || '')
        requestAnimationFrame(() => {
          const input = document.getElementById('skm-note-input')
          if (input && typeof input.focus === 'function') input.focus()
        })
      }

      function storeNote(skill, value) {
        run(
          'note:' + skill.noteKey,
          () => post('/skill-manager/note', { key: skill.noteKey, note: value }),
          (result) => (result.note ? tr('noteSaved') : tr('noteCleared')),
        ).then((ok) => {
          if (ok && alive.current) closeNoteEditor(skill)
        })
      }

      function saveNote(skill) {
        if (Array.from(noteDraft).length > 2000) {
          setNotice({ kind: 'err', text: tr('errNoteTooLong') })
          return
        }
        storeNote(skill, noteDraft)
      }

      function clearNote(skill) {
        storeNote(skill, '')
      }

      function noteEditor(skill) {
        if (noteEditKey !== skill.noteKey) return null
        const saving = busy === 'note:' + skill.noteKey
        const length = Array.from(noteDraft).length
        return h('div', {
          className: 'skm-note-editor',
          onKeyDown: (event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              if (!saving) closeNoteEditor(skill)
            } else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
              event.preventDefault()
              if (!busy) saveNote(skill)
            }
          },
        },
          h('textarea', {
            className: 'skm-input skm-note-input',
            value: noteDraft,
            rows: 3,
            readOnly: saving,
            placeholder: tr('notePlaceholder'),
            'aria-label': tr('noteLabel'),
            'aria-describedby': 'skm-note-count',
            id: 'skm-note-input',
            onChange: (event) => setNoteDraft(event.target.value),
          }),
          h('div', { className: 'skm-note-editor-row' },
            h('div', { className: 'skm-note-meta' },
              h('span', { id: 'skm-note-count', className: 'skm-muted', 'aria-live': 'polite' }, tr('noteCount', { n: length })),
              h('span', { className: 'skm-muted' }, tr('noteShortcuts')),
            ),
            h('div', { className: 'skm-confirm-actions' },
              skill.note ? h('button', { className: 'skm-btn', type: 'button', onClick: () => clearNote(skill), disabled: anyBusy }, tr('clearNote')) : null,
              h('button', { className: 'skm-btn skm-btn-brand', type: 'button', onClick: () => saveNote(skill), disabled: anyBusy }, saving ? tr('saving') : tr('save')),
              h('button', { className: 'skm-btn', type: 'button', onClick: () => closeNoteEditor(skill), disabled: saving }, tr('cancel')),
            ),
          ),
        )
      }

      function noteLine(skill) {
        if (!skill.note) return null
        return h('div', { className: 'skm-note' },
          h('span', { className: 'skm-note-label' }, tr('noteLabel')),
          h('span', { className: 'skm-note-text' }, skill.note),
        )
      }

      function renderSkillRow(skill) {
        const expanded = Boolean(detail && detail.key === skill.key)
        const metaParts = [tr('filesCount', { n: skill.files })]
        if (skill.modified) metaParts.push(tr('modified', { time: timeLabel(skill.modified) }))
        return h('div', { className: 'skm-row' + (skill.state === 'disabled' ? ' skm-row-disabled' : ''), key: skill.key },
          h('div', { className: 'skm-row-head' },
            h('div', { className: 'skm-row-title' },
              h('span', { className: 'skm-name' }, skill.name),
              h('span', { className: 'skm-badge ' + (skill.state === 'active' ? 'skm-badge-active' : 'skm-badge-off') }, skill.state === 'active' ? tr('active') : tr('disabled')),
              h('span', { className: 'skm-meta' }, metaParts.join(' · ')),
            ),
            h('div', { className: 'skm-row-actions' },
              h('button', { className: 'skm-btn', type: 'button', onClick: () => openDetail(skill), 'aria-expanded': expanded }, expanded ? tr('hide') : tr('view')),
              h('button', { className: 'skm-btn', type: 'button', id: noteButtonId(skill.noteKey), 'aria-label': noteButtonLabel(skill), onClick: () => startEditNote(skill), disabled: anyBusy }, skill.note ? tr('editNote') : tr('addNote')),
              h('button', { className: 'skm-btn', type: 'button', onClick: () => reveal({ target: 'skill', name: skill.dir, state: skill.state }), disabled: anyBusy }, tr('reveal')),
              h('button', { className: 'skm-btn', type: 'button', onClick: () => toggle(skill), disabled: anyBusy }, skill.state === 'active' ? tr('disable') : tr('enable')),
              h('button', { className: 'skm-btn skm-btn-danger', type: 'button', onClick: () => setConfirmKey(confirmKey === skill.key ? '' : skill.key), disabled: anyBusy || (noteDirty && noteEditKey === skill.noteKey) }, tr('remove')),
            ),
          ),
          h('div', { className: 'skm-desc' }, skill.description || tr('noDescription')),
          noteLine(skill),
          h('div', { className: 'skm-path' }, skill.path),
          noteEditor(skill),
          confirmKey === skill.key ? h('div', {
            className: 'skm-confirm',
            role: 'alertdialog',
            'aria-label': tr('confirmRemove'),
            onKeyDown: (event) => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                setConfirmKey('')
              }
            },
          },
            h('span', null, tr('confirmRemove')),
            h('div', { className: 'skm-confirm-actions' },
              h('button', { className: 'skm-btn skm-btn-danger', type: 'button', onClick: () => remove(skill), disabled: anyBusy || (noteDirty && noteEditKey === skill.noteKey) }, tr('confirm')),
              h('button', { className: 'skm-btn', type: 'button', onClick: () => setConfirmKey(''), autoFocus: true }, tr('cancel')),
            ),
          ) : null,
          expanded ? h(DetailPanel, { detail, skill }) : null,
        )
      }

      const skills = (data && Array.isArray(data.skills)) ? data.skills : []
      const others = (data && Array.isArray(data.others)) ? data.others : []
      const packs = (data && Array.isArray(data.packs)) ? data.packs : []
      const counts = (data && data.counts) ? data.counts : { active: 0, disabled: 0, others: 0 }
      const needle = query.trim().toLowerCase()
      const searching = needle !== ''
      const anyBusy = busy !== ''
      const noteDirty = noteDirtyNow()
      const skillMatches = (skill) => (skill.name + ' ' + skill.dir + ' ' + skill.description + ' ' + (skill.note || '')).toLowerCase().includes(needle)
      const allPackGroups = packs
        .map((pack) => ({ ...pack, allSkills: skills.filter((skill) => skill.pack === pack.id) }))
        .filter((pack) => pack.allSkills.length > 0)
      const standaloneAll = skills.filter((skill) => !skill.pack)
      const packGroups = searching
        ? allPackGroups.map((pack) => {
          const titleHit = (pack.title + ' ' + (pack.source || '') + ' ' + (pack.note || '')).toLowerCase().includes(needle)
          const matching = pack.allSkills.filter(skillMatches)
          if (!titleHit && matching.length === 0) return null
          return { ...pack, skills: matching }
        }).filter(Boolean)
        : allPackGroups.map((pack) => ({ ...pack, skills: pack.allSkills }))
      const standalone = searching ? standaloneAll.filter(skillMatches) : standaloneAll
      const filteredOthers = searching
        ? others.filter((item) => (item.name + ' ' + item.description + ' ' + item.source + ' ' + item.provider + ' ' + (item.note || '')).toLowerCase().includes(needle))
        : others
      const searchEmpty = searching && packGroups.length === 0 && standalone.length === 0 && filteredOthers.length === 0
      const userSectionTitle = allPackGroups.length > 0 ? tr('ungroupedSection') : tr('userSection')
      const userSectionHint = allPackGroups.length > 0 ? tr('ungroupedHint') : tr('userSectionHint')

      function packSection() {
        if (!data || packGroups.length === 0) return null
        return h('section', { className: 'skm-section' },
          h('div', { className: 'skm-section-head' },
            h('h3', { className: 'skm-h3' }, tr('packsSection')),
            h('span', { className: 'skm-muted' }, tr('packsSectionHint')),
          ),
          h('div', null, packGroups.map((pack) => {
            const defaultOpen = searching ? pack.skills.length > 0 : false
            const open = expandedPacks[pack.id] === undefined ? defaultOpen : Boolean(expandedPacks[pack.id])
            const total = typeof pack.count === 'number' ? pack.count : pack.allSkills.length
            const activeCount = typeof pack.active === 'number' ? pack.active : pack.allSkills.filter((skill) => skill.state === 'active').length
            const bodyId = 'skm-pack-body-' + encodeURIComponent(pack.id)
            return h('div', { className: 'skm-pack', key: pack.id },
              h('div', { className: 'skm-pack-head' },
                h('div', { className: 'skm-pack-head-row' },
                  h('button', {
                    className: 'skm-pack-toggle',
                    type: 'button',
                    'aria-label': pack.title,
                    'aria-expanded': open,
                    'aria-controls': bodyId,
                    title: open ? tr('collapse') : tr('expand'),
                    onClick: () => togglePack(pack.id),
                  },
                    h('svg', {
                      className: 'skm-chevron' + (open ? ' skm-chevron-open' : ''),
                      viewBox: '0 0 16 16',
                      width: 14,
                      height: 14,
                      'aria-hidden': true,
                    }, h('path', {
                      d: 'M6 3.5 L10.5 8 L6 12.5',
                      fill: 'none',
                      stroke: 'currentColor',
                      strokeWidth: 1.6,
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                    })),
                    h('span', { className: 'skm-pack-name' }, pack.title),
                    h('span', { className: 'skm-badge skm-badge-pack' }, tr('packBadge')),
                    h('span', { className: 'skm-meta' }, tr('packSummary', {
                      total,
                      active: activeCount,
                      disabled: total - activeCount,
                    })),
                    searching
                      ? (pack.skills.length > 0
                        ? h('span', { className: 'skm-meta' }, tr('packMatches', { n: pack.skills.length }))
                        : h('span', { className: 'skm-meta' }, tr('packInfoOnly')))
                      : null,
                  ),
                  h('div', { className: 'skm-row-actions' },
                    h('button', {
                      className: 'skm-btn',
                      type: 'button',
                      id: noteButtonId(pack.noteKey),
                      'aria-label': noteButtonLabel(pack),
                      onClick: () => startEditNote(pack),
                      disabled: anyBusy,
                    }, pack.note ? tr('editNote') : tr('addNote')),
                  ),
                ),
                pack.source ? h('div', { className: 'skm-pack-source' }, tr('packSource', { source: pack.source })) : null,
                noteLine(pack),
                noteEditor(pack),
              ),
              h('div', { className: 'skm-pack-body', id: bodyId, hidden: !open },
                pack.skills.length > 0
                  ? pack.skills.map(renderSkillRow)
                  : h('div', { className: 'skm-empty skm-pack-empty' }, tr('packNoMatches')),
              ),
            )
          })),
        )
      }

      function standaloneSection() {
        if (!data) return null
        if (searching) {
          if (standalone.length === 0) return null
        } else if (standaloneAll.length === 0 && allPackGroups.length > 0) {
          return null
        }
        return h('section', { className: 'skm-section' },
          h('div', { className: 'skm-section-head' },
            h('h3', { className: 'skm-h3' }, userSectionTitle),
            h('span', { className: 'skm-muted' }, userSectionHint),
          ),
          standalone.length === 0
            ? h('div', { className: 'skm-empty' }, tr('empty'))
            : h('div', { className: 'skm-list' }, standalone.map(renderSkillRow)),
        )
      }

      function othersSection() {
        if (!data) return null
        if (searching && filteredOthers.length === 0) return null
        return h('section', { className: 'skm-section' },
          h('div', { className: 'skm-section-head' },
            h('h3', { className: 'skm-h3' }, tr('othersSection')),
            h('span', { className: 'skm-muted' }, tr('othersHint')),
          ),
          others.length === 0
            ? h('div', { className: 'skm-empty' }, tr('othersEmpty'))
            : h('div', { className: 'skm-list' }, filteredOthers.map((item) => h('div', { className: 'skm-row', key: 'other:' + item.name },
              h('div', { className: 'skm-row-head' },
                h('div', { className: 'skm-row-title' },
                  h('span', { className: 'skm-name' }, item.name),
                  h('span', { className: 'skm-badge skm-badge-source' }, item.source + (item.provider ? ' · ' + item.provider : '')),
                  h('span', { className: 'skm-badge skm-badge-ro' }, tr('readOnly')),
                ),
                h('div', { className: 'skm-row-actions' },
                  h('button', { className: 'skm-btn', type: 'button', id: noteButtonId(item.noteKey), 'aria-label': noteButtonLabel(item), onClick: () => startEditNote(item), disabled: anyBusy }, item.note ? tr('editNote') : tr('addNote')),
                ),
              ),
              h('div', { className: 'skm-desc' }, item.description || tr('noDescription')),
              noteLine(item),
              noteEditor(item),
            ))),
        )
      }

      return h('div', { className: 'skm-page', 'aria-busy': anyBusy || undefined },
        h('style', null, CSS),
        h('div', { className: 'skm-head' },
          h('div', { className: 'skm-head-main' },
            h('div', { className: 'skm-title-row' },
              data ? h('span', { className: 'skm-count-pill' }, tr('summary', { packs: packs.length, active: counts.active, disabled: counts.disabled })) : null,
            ),
            h('p', { className: 'skm-sub' }, tr('subtitle')),
          ),
          h('div', { className: 'skm-head-actions' },
            h('button', { className: 'skm-btn', type: 'button', onClick: load, disabled: loading || anyBusy }, loading ? tr('loading') : tr('refresh')),
            h('button', { className: 'skm-btn', type: 'button', onClick: () => reveal({ target: 'root' }), disabled: anyBusy }, tr('openRoot')),
            h('button', { className: 'skm-btn', type: 'button', onClick: () => reveal({ target: 'removed' }), disabled: anyBusy }, tr('openRemoved')),
          ),
        ),
        error ? h('div', { className: 'skm-notice skm-notice-err', role: 'alert' }, tr('errorPrefix') + errLabel(error)) : null,
        h('div', { className: 'skm-toolbar' },
          h('input', {
            type: 'search',
            className: 'skm-input skm-search',
            placeholder: tr('searchPlaceholder'),
            'aria-label': tr('searchPlaceholder'),
            value: query,
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        h('section', { className: 'skm-install' },
          h('div', { className: 'skm-install-head' },
            h('span', { className: 'skm-section-title' }, tr('installTitle')),
            pickDirectory ? h('button', { className: 'skm-btn', type: 'button', onClick: browse, disabled: anyBusy }, tr('browse')) : null,
          ),
          h('div', { className: 'skm-install-row' },
            h('input', {
              type: 'text',
              className: 'skm-input skm-path-input',
              placeholder: tr('installPlaceholder'),
              'aria-label': tr('installPlaceholder'),
              value: installPath,
              onChange: (event) => setInstallPath(event.target.value),
              onKeyDown: (event) => { if (event.key === 'Enter') install() },
            }),
            h('button', { className: 'skm-btn skm-btn-brand', type: 'button', onClick: install, disabled: anyBusy }, busy === 'install' ? tr('installing') : tr('install')),
          ),
          h('p', { className: 'skm-hint' }, tr('installHint')),
        ),
        !data
          ? h('div', { className: 'skm-empty' }, loading ? tr('loading') : tr('loadFailed'))
          : searchEmpty
            ? h('div', { className: 'skm-empty' }, tr('emptyQuery'))
            : h(React.Fragment, null, packSection(), standaloneSection(), othersSection()),
        h('p', { className: 'skm-foot' }, tr('footer')),
        notice ? h('div', {
          className: notice.kind === 'ok' ? 'skm-toast skm-toast-ok' : 'skm-toast skm-toast-err',
          role: notice.kind === 'ok' ? 'status' : 'alert',
        },
          h('div', { className: 'skm-toast-text' }, notice.text),
          h('button', {
            className: 'skm-btn skm-toast-close',
            type: 'button',
            'aria-label': tr('close'),
            onClick: () => setNotice(null),
          }, '×'),
        ) : null,
      )
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        try {
          ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }))
          t = ctx.locale.bind(NS)
        } catch {
          /* fall back to the built-in Chinese dictionary */
        }
        try {
          const workspace = ctx.uiWorkspace
          if (workspace && typeof workspace.pickDirectory === 'function') {
            pickDirectory = () => workspace.pickDirectory()
          }
        } catch {
          /* the Browse button is optional; the path input still works */
        }
        ctx.slots.inject('plugins.tab', () => ctx.slots.register({
          name: 'plugins.tab',
          id: 'skill-manager',
          order: 10,
          label: () => t('tabLabel'),
        }, SkillManagerPage))
      },
    }
  },
})
