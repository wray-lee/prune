<div align="center">

# ✂️ Prune

### **帮 AI 编程助手清理常驻上下文：删掉过期规则、冗余记忆与无用 Hook**

*备份快照 → 锚定现状 → 逐条审查 → 精简合并 → 校验 Diff → 输出报告*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/支持工具-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![通过 bunx 安装](https://img.shields.io/badge/%E5%AE%89%E8%A3%85%E6%96%B9%E5%BC%8F-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune 工作原理概览" width="100%" />
</p>

</div>

---

## 🌟 为什么需要 Prune？

Claude Code、Codex 这类工具用久了，**每次对话都会自动加载的文件**很容易越堆越多：`CLAUDE.md` 里早就做完的任务约定、`MEMORY.md` 里过期的记忆索引、同一个项目里 `AGENTS.md` 和 `CLAUDE.md` 来回写重复的规则、越来越长的 Skill 触发描述，还有自己都快忘了的上下文注入 Hook。

这些东西只要还在自动加载，就会在**每一轮对话里白白烧 Token**，还会干扰模型对当前真正规则的判断。

**Prune** 就是用来定期做“上下文大扫除”的：它会先完整备份，再逐条核对哪些内容还活着、哪些早就过时或重复，最后只留下当下真正有用的部分。

### 🛡️ 设计得很克制、很安全

- **动手前先全量备份**：修改任何一行之前，先把所有涉及的文件和配置完整复制到带日期的快照目录（`snap-prune-<YYYYMMDD>/`），随时能恢复。
- **每条改动都有原文依据**：任何删减、合并或归档都必须引用原文件里的具体句子；用户的授权决策、安全规范、身份设定、预算上限和资源约定会受到保护，不会误删。
- **跨工具去重不打架**：如果仓库里同时放了 `AGENTS.md`、`CLAUDE.md`、`GEMINI.md`，Prune 会放在一起审查，把共同规则收敛到同一处，各自只保留真正不同的补充。
- **只由你手动触发**：配置了 `disable-model-invocation: true`，只有你主动输入 `/prune` 才会运行，模型不会在干活途中擅自跑去删你的规则。
- **改完自动校验并留出 Diff**：修剪后会检查记忆链接是否有效、Hook 脚本还在不在、JSON/TOML/YAML 语法正不正确，并在 Git 里保留未提交的改动，方便你直接 `git diff` 复核。

---

## 📦 它会清理哪些东西？

Prune 专门盯着四类“每轮都会偷偷占上下文”的东西：

| 类别 | 常见文件 / 配置 | 为什么会越积越重 |
|:---|:---|:---|
| **1. 指令与规则文件** | `AGENTS.md`、`CLAUDE.md`、`CLAUDE.local.md`、`GEMINI.md`、`.cursorrules`、`.agents/rules/*.md` | 无条件或 `always_on` 的规则每次启动都会加载，旧阶段的规范往往忘了删。 |
| **2. 自动加载的记忆** | `MEMORY.md` 索引及关联的 `memory/*.md` | 索引行每轮都会进上下文，已完结的事项会占掉真正有用记忆的位置。 |
| **3. Skill 与子 Agent 描述** | `skills/*/SKILL.md`、`agents/*.md` 头部的 `description` | 允许模型自动调用的描述会常驻上下文；纯手动触发的技能其实没必要占这块空间。 |
| **4. 注入上下文的 Hook 与插件** | `SessionStart`、`UserPromptSubmit`、`PreCompact`、`additionalContext` 及已启用插件 | 不少 Hook 会在后台往对话里塞文本；Prune 会实际运行或读取脚本，算清楚到底注入了多少字节。 |

---

## 🔀 两种用法：只清当前项目 vs 清理全局配置

Prune 会对照 [`HARNESSES.md`](HARNESSES.md) 自动找到对应工具的配置路径、Hook、插件和快照目录：

| 命令 | 清理范围 | 具体会做什么 |
|:---|:---|:---|
| `/prune` | **当前项目（默认）** | 自动识别你正在用的工具，并顺带把同仓库里的兄弟规则文件（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md` 等）一起检查去重；不会改动全局配置。 |
| `/prune <工具名>` | **当前项目（指定工具）** | 只清理指定工具在当前项目下的配置（如 `claude`、`codex`、`agy`、`cursor`）。 |
| `/prune all` | **当前项目（全部工具）** | 把当前项目里能找到的所有 AI 工具配置一次扫完。 |
| `/prune global` | **全局用户配置（当前工具）** | 清理当前工具的用户级目录（包含 `~/.agents/skills/`）。把混在全局里的项目专用规则挪回对应项目，并顺便列出磁盘里残留的旧版插件缓存。 |
| `/prune global all` | **全局用户配置（全部工具）** | 一次性检查本机所有已安装工具的全局配置；上游插件源码和内置技能保持只读，不乱动。 |

<details>
<summary><b>🗺️ 支持的工具与扫描位置一览</b></summary>

- **跨工具共享层 (`.agents/`)**：`AGENTS.md`、`.agents/rules/*.md`、`.agents/skills/*/SKILL.md`、`~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**：`CLAUDE.md`、`CLAUDE.local.md`、`.claude/rules/*.md`、`~/.claude/projects/<slug>/memory/`、`.claude/agents/*.md`、`.claude/skills/*/SKILL.md`、`.claude/settings*.json`
- **OpenAI Codex (`codex`)**：`AGENTS.md`、`AGENTS.override.md`、`.codex/skills/*/SKILL.md`、`.codex/config.toml`、`~/.codex/rules/*`、`~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**：`GEMINI.md`、`AGENTS.md`、`.agents/`（`.agent/`、`_agents/`、`_agent/`）、`~/.gemini/GEMINI.md`、`~/.gemini/config/`、`~/.gemini/antigravity-cli/settings.json`
- **其他常见工具（检测到时自动纳入）**：**Cursor** (`.cursorrules`、`.cursor/rules/*.mdc`)、**GitHub Copilot** (`.github/copilot-instructions.md`、`.github/instructions/*.instructions.md`)、**Windsurf** (`.windsurfrules`、`.windsurf/rules/*.md`)、**OpenCode** (`opencode.json`、`~/.config/opencode/AGENTS.md`)

</details>

---

## 🔄 清理流程是怎么走的？

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 六步清理流程" width="100%" />
</p>

审查时，每一条内容都会拿到一个明确的结论：

| 结论 | 什么时候给这个结论 | 会怎么处理 |
|:---:|:---|:---|
| **`KEEP`** | 现在依然有效、没有重复，且能真实约束模型行为 | 原样保留（用户的授权、安全、身份、预算等受保护规则都会保留）。 |
| **`TRIM`** | 还有用，但写得太啰嗦或部分内容已经过时 | 给出更精炼的替换版本，把关键触发词放到最前面。 |
| **`MERGE`** | 和别处写重了（包括不同工具的规则文件之间） | 合并到同一份主文件里，删掉多余副本。 |
| **`ARCHIVE`** | 属于有价值的参考资料（论文、审计、复盘），但没必要每次对话都加载 | 文件原封不动留在硬盘上，只把 `MEMORY.md` 里的自动加载索引行撤掉。 |
| **`DELETE`** | 已完成的任务、被推翻的决定、写错的信息、可随时查的环境缓存或废话 | 确认已进入快照后直接清理。 |

> 💡 **记忆文件很多也能跑得快**：如果记忆文件超过约 25 个且当前工具支持子 Agent，第 3 步会自动拆成多个只读子 Agent 并行审查（每批约 20–25 个文件 + 1 个专门看文档）。

---

## 🚀 快速上手

### 1. 一行命令洁净安装（`bunx` 或 `npx`）

直接把所需文件放进你的 skills 目录，不会留下 `.git` 或无关文档：

**使用 `bunx`（推荐）：**
```bash
bunx github:wray-lee/prune
```

**或者用 `npx`：**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>安装到其他工具或指定目录</b></summary>

```bash
# 安装到 OpenAI Codex (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# 安装到 Antigravity / Gemini CLI (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# 安装到跨工具共享目录 (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# 一次性安装到上面全部 4 个位置
bunx github:wray-lee/prune --harness all

# 安装到自定义目录
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

装好后在 Claude Code 里重载一下插件（或重启会话）：

```
/reload-plugins
```

### 2. 日常使用

```bash
# 清理当前项目（自动识别当前工具，并顺带去重兄弟规则文件）
/prune

# 一次清理当前项目下的所有工具配置
/prune all

# 清理当前工具的全局用户配置
/prune global

# 只清理 Claude Code 的全局配置
/prune global claude
```

---

## 📁 仓库里有什么？

```
prune/
├── SKILL.md              # 6 步清理流程与判断标准
├── HARNESSES.md          # 各 AI 编程工具的路径、Hook、插件与快照位置表
├── install.ts            # 多工具安装脚本源码（TypeScript）
├── install.js            # 编译后的 bunx / npx 入口文件
├── tsconfig.json         # TypeScript 编译配置
├── package.json          # CLI 与构建配置
├── LICENSE               # MIT 开源协议
├── assets/               # 架构图与流程图
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📝 补充说明

- **配合 `writing-for-agents`**：如果你装了 `writing-for-agents`，Prune 会在审查阶段自动套用它的精简写作规范（单一事实源、去除空话与历史沉淀、短指针写法）。
- **随时一键还原**：每次跑完都会用你的语言输出各文件前后的字节数对比表、改动摘要，以及精确的快照路径（`<project>/tmp/snap-prune-<YYYYMMDD>/` 或 `~/.agents/tmp/snap-prune-<YYYYMMDD>/`），不满意随时回滚。

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。

<div align="center">
<sub>适用于 <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>、<a href="https://github.com/openai/codex">Codex</a> 与 <a href="https://geminicli.com">Antigravity / Gemini CLI</a> · 让上下文保持轻快精准 ✂️</sub>
</div>
