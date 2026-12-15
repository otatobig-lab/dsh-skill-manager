# dsh-skill-manager

[![Check](https://github.com/otatobig-lab/dsh-skill-manager/actions/workflows/check.yml/badge.svg)](https://github.com/otatobig-lab/dsh-skill-manager/actions/workflows/check.yml)

DeepSeek Harness（DSH）的技能管理插件：在「插件」页新增 **技能管理** 标签页，用图形界面管理用户级技能（`~/.dsh/skills`）。

![dsh-skill-manager icon](icon.svg)

- 适用于 DSH **0.3.x**（`engines.dsh: ^0.3.0-rc.1`），Windows 上验证
- 无 npm 依赖、无构建步骤
- 界面中文 / English，跟随 DSH 浅色 / 深色主题

## 功能

- **技能包分组**：顶层按技能包显示（如一个包含 33 个技能的仓库），点击展开查看包内每个技能；未归入任何技能包的技能显示在「未分组技能」中。
- **搜索**：按技能名称、描述、备注、技能包名称/来源/备注过滤；搜索时只展开匹配的包内技能。
- **查看详情**：展开 SKILL.md 内容与文件清单（路径、大小）。
- **备注**：任意技能（用户技能、内置/插件只读技能）以及技能包都可添加、编辑、清除备注；支持多行、最多 2000 字符、`Ctrl+Enter` 保存、`Esc` 取消；备注也会被搜索到。
- **启用 / 禁用**：在 `~/.dsh/skills` 与 `~/.dsh/skills-disabled` 之间移动技能文件夹。
- **安装本地技能**：输入或选择含 `SKILL.md` 的本地文件夹，复制到 `~/.dsh/skills`；重名会提示。
- **打开目录**：用系统文件管理器打开技能根目录、单个技能目录或回收目录。
- **移除**：二次确认后移入 `~/.dsh/skills-removed`（回收目录，不是永久删除）。
- **只读技能列表**：通过 DSH Host `skills` 服务列出内置与其他插件提供的技能，只读展示、可加备注。

## 安装

要求：DSH 0.3.x（`engines.dsh: ^0.3.0-rc.1`）。本插件是 DSH bundle，安装后无需额外依赖或构建。

### 从 GitHub 安装（推荐）

在 DSH 中让 agent 用插件管理器安装：

```text
plugin_manager
  action: install_bundle
  target: github:otatobig-lab/dsh-skill-manager
```

或在 DSH **插件** 页的安装/添加对话框中填入 GitHub 地址 `github:otatobig-lab/dsh-skill-manager`（不同 DSH 版本对话框能接受的来源类型可能不同；如果它只接受本地目录，请用下面的本地目录方式）。

安装完成后，**插件** 页上方会出现 **技能管理** 标签；若没有出现，刷新页面或重启 DSH。

### 从本地目录安装

```bash
git clone https://github.com/otatobig-lab/dsh-skill-manager.git
```

然后在 DSH **插件** 页安装本地目录，或让 agent 执行：

```text
plugin_manager
  action: install_bundle
  target: <克隆后的绝对目录路径>
```

本地目录安装使用 `link:` 依赖，修改源码后重新启用该插件即可重载（是否立即生效取决于 profile 的 HMR 配置）。

## 使用

打开 **插件** 页 → **技能管理**：

- 顶部是 **技能包** 区块：技能包默认折叠，点击包标题（或整行标题区）展开/折叠；包标题右侧有「添加备注 / 编辑备注」按钮。
- 展开后，每个包内技能都支持：查看、备注、打开目录、禁用/启用、移除。
- 未加入技能包的用户技能在 **未分组技能**；内置与其他插件提供的技能在底部 **内置 / 插件提供的技能（只读）** 区块（可加备注）。
- 顶部按钮：刷新、打开技能目录、打开回收目录；安装栏可输入路径或点「浏览…」选择本地技能文件夹。
- 启用、禁用或移除技能后，在输入框 `/` 选择器里生效可能需要刷新页面或新开会话。

### 备注

- 备注保存在 `~/.dsh/skill-manager-notes.json`，key 规则：
  - 用户技能：技能文件夹名
  - 只读技能：`other:<技能名>`
  - 技能包：`pack:<包 id>`
- 每项保存 `{ "note": "...", "updatedAt": 1234567890 }`；空备注会删除该记录。
- 启用、禁用或移除技能不会删除备注；重新安装同名技能会重新关联；技能包备注跟随包 id。
- 备注文件采用临时文件 + 重命名写入；如果 JSON 损坏，会先备份为 `skill-manager-notes.json.corrupt-<时间戳>`，不会覆盖原内容。

### 技能包登记

技能包分组保存在 `~/.dsh/skill-manager-packs.json`（默认不存在；本插件不会自动创建技能包）：

```json
{
  "version": 1,
  "packs": {
    "example/my-skill-pack": {
      "title": "example/my-skill-pack",
      "source": "https://github.com/example/my-skill-pack",
      "skills": ["skill-a", "skill-b"]
    }
  }
}
```

- `skills` 填 `~/.dsh/skills`（或 `skills-disabled`）下的文件夹名。
- 同一个技能只会归入第一个包含它的包；不在任何包中的技能显示为未分组；所有成员都不存在的包会被隐藏。
- 修改文件后刷新页面即可生效。目前没有技能包管理的图形界面。

## 数据与权限

- 只操作以下用户数据：
  - `~/.dsh/skills`（启用中的用户技能）
  - `~/.dsh/skills-disabled`（已禁用的用户技能）
  - `~/.dsh/skills-removed`（回收目录）
  - `~/.dsh/skill-manager-notes.json`（备注）
  - `~/.dsh/skill-manager-packs.json`（技能包登记，只读）
- 内置与插件提供的技能通过 Host `skills` 服务只读列出，不会被修改。
- Host 端路由 `/skill-manager/*` 只由 DSH 的已登录同源页面调用，复用 DSH Web 服务的登录态：
  - `GET /skill-manager/list`
  - `GET /skill-manager/detail?name=<folder>&state=active|disabled`
  - `POST /skill-manager/note`
  - `POST /skill-manager/toggle`
  - `POST /skill-manager/install`
  - `POST /skill-manager/remove`
  - `POST /skill-manager/reveal`
- 不发起任何外部网络请求，没有遥测。
- 「打开目录」会调用系统文件管理器（Windows `explorer.exe`、macOS `open`、Linux `xdg-open`）。
- 「安装本地技能」只复制本地文件夹并读取 `SKILL.md`，不会执行被安装技能里的脚本。
- 「移除」是移到回收目录，不是永久删除；彻底清除请手动删除 `~/.dsh/skills-removed` 中对应文件夹。
- 所有修改类请求使用 POST；技能名/路径会校验，不接受路径分隔符或越界路径。

## 兼容性

- `engines.dsh: ^0.3.0-rc.1`：接受 DSH 0.3.0 预发布版与 0.3.x 正式版；DSH 0.4.0 及以上版本会因不满足声明而拒绝加载（`incompatible-version`），不会破坏技能文件和备注数据；适配新版本后更新 `engines.dsh` 即可重新启用。
- 插件使用 DSH 的 Host `webServer` / `skills` 服务与 Client 的 `plugins.tab` 槽位、`slots` / `locale` / `uiWorkspace` 服务；DSH 升级后这些扩展点如有变化，需要相应调整插件代码。
- 当前只管理用户级技能目录，不包含项目级 `.dsh/skills`；也不提供 SKILL.md 编辑器或技能包管理的图形界面。
- 已在 Windows + DSH Desktop 0.3.0-rc.1 上验证 Host 路由、备注/技能包数据与客户端槽位注册；完整的页面视觉、深浅色主题、macOS/Linux 以及其它 DSH 小版本尚未自动验证。欢迎在 Issue 中反馈。

## 目录结构

```text
.
├── index.js                  # Host 插件：/skill-manager/* 路由
├── client.js                 # Client 模块：注册 plugins.tab 标签页（React）
├── package.json              # DSH bundle 清单与元数据
├── cordis.patch.yml          # 插入 skill-manager 行
├── locale/                   # 插件展示元数据（zh / en）
├── icon.svg                  # 插件图标
├── scripts/check.mjs         # 仓库检查脚本
├── .github/workflows/check.yml
├── README.md
└── LICENSE
```

## 开发与检查

无需构建。Client 模块通过 `window.__ModuleLoader__.load({ id: 'dsh-skill-manager', factory(require) { ... } })` 注册，React 由 DSH 浏览器模块表提供。

本地检查（语法、manifest、导出文件、locale、图标等）：

```bash
node scripts/check.mjs
```

GitHub Actions 在 `main` 分支 push 和 PR 时运行同样的检查。

## English

**dsh-skill-manager** adds a **Skills** tab to the DSH **Plugins** page for user-level skills in `~/.dsh/skills`.

- Group skills into skill packs (top-level pack rows, click to expand); ungrouped skills stay in their own section.
- Search skills and packs; inspect `SKILL.md` and the file list; add/edit/clear notes on skills and packs; enable/disable user skills; install a local skill folder; open folders in the system file manager; remove a skill to `~/.dsh/skills-removed`.
- Built-in and plugin-provided skills are listed read-only and can carry notes.
- UI is bilingual (Chinese / English) and uses DSH theme tokens.

**Requirements:** DSH 0.3.x (`engines.dsh: ^0.3.0-rc.1`); no npm dependencies or build step. Verified on Windows with DSH Desktop 0.3.0-rc.1 (Host routes, notes/pack data and slot registration); full visual rendering and other platforms are not automatically verified.

**Install:** ask the DSH agent to run `plugin_manager` with `action: install_bundle` and `target: github:otatobig-lab/dsh-skill-manager`, or install a local clone from the Plugins page. Restart/refresh if the **Skills** tab does not appear.

**Data:** notes live in `~/.dsh/skill-manager-notes.json`; pack membership lives in `~/.dsh/skill-manager-packs.json`. Skills are moved between `~/.dsh/skills`, `~/.dsh/skills-disabled` and `~/.dsh/skills-removed`. The plugin makes no network requests and never edits built-in/plugin-provided skills.

**Compatibility:** DSH 0.4.0+ refuses to load the plugin until `engines.dsh` is updated and the code is adapted; existing skill files and plugin data are not touched by that refusal.

## License

[MIT](LICENSE) © 2026 otatobig-lab
