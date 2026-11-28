<div align="center">

# ✂️ Prune

### 面向 AI 编程助手的外科手术式常驻上下文治理与精简技能

*Snapshot 快照 → State 锚定 → Audit 审计 → Apply 收敛 → Verify 校验 → Report 报告*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/Harnesses-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![通过 bunx 安装](https://img.shields.io/badge/%E5%AE%89%E8%A3%85%E6%96%B9%E5%BC%8F-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune 上下文治理架构图" width="100%" />
</p>

</div>

---

## 🌟 核心理念：为什么需要 Prune？

随着项目推进，AI 编程助手的**常驻提示词（Always-loaded Context）**会不断累积“历史沉积物”：已完结工作的规则残留、过时的 `MEMORY.md` 索引条目、多个 Agent 框架并存导致的重复规则（`AGENTS.md` + `CLAUDE.md` + `GEMINI.md`）、冗长的 Skill 触发描述，以及悄悄向对话注入文本的 Hooks。每多出一个无用字节，都会在**每一轮对话中持续消耗 Token**并稀释模型注意力。

**Prune** 通过**先快照、再取证、单一事实源（SSOT）收敛**的闭环流程，把项目级或全局级的常驻上下文精准修剪至“当前仍然生效”的最小集合。

### 🎯 五大核心原则

1. **修改前必全量快照**：在改动任何一行内容之前，将所有纳入范围的文件与配置完整备份至带日期的快照目录（`snap-prune-<YYYYMMDD>/`），随时一键回滚。
2. **逐条引证的裁决机制**：每一项 `TRIM`、`MERGE`、`ARCHIVE`、`DELETE` 裁决都必须引用原文件精确文本作为依据；用户的授权决策、安全、身份、预算与资源硬约束受严格保护。
3. **跨工具单一事实源（SSOT）**：当仓库中同时存在 `AGENTS.md`、`CLAUDE.md`、`GEMINI.md` 等兄弟指令文件时，统一纳入审计并收敛重复规则，告别多份文档互相漂移。
4. **仅限手动显式触发**：内置 `disable-model-invocation: true`，仅在用户主动输入 `/prune` 时执行，绝不会在任务途中被模型误触发。
5. **自动校验与未提交 Diff**：修剪后校验所有记忆链接、Hook 脚本存在性、JSON/TOML/YAML 语法与字节前后对比，并将 Git 变更保持在未提交状态供人工复核。

---

## 📦 审计覆盖范围（四大常驻类别）

| 类别 | 典型文件与配置 | 影响 |
|:---|:---|:---|
| **1. 指令与规则文件** | `AGENTS.md`、`CLAUDE.md`、`CLAUDE.local.md`、`GEMINI.md`、`.cursorrules`、`.agents/rules/*.md` | 无条件 / `always_on` 规则会在每次会话启动或每轮对话中全量加载。 |
| **2. 自动加载记忆** | `MEMORY.md` 索引及关联的 `memory/*.md` 文件 | 索引行每轮自动加载；已完结或过期条目会挤占有效记忆召回槽位。 |
| **3. Skill 与子 Agent 指针** | `skills/*/SKILL.md`、`agents/*.md` 头部的 `description` | 模型自动调用型技能的描述会常驻上下文；纯手动技能应设为仅用户触发。 |
| **4. 上下文注入 Hooks 与插件** | `SessionStart`、`UserPromptSubmit`、`PreCompact`、`additionalContext` 等钩子及启用插件 | 生命周期钩子会在后台注入隐藏文本；Prune 会直接运行或读取脚本测量真实字节开销。 |

---

## 🔀 双模式与跨 Harness 精准路由

Prune 在第 1 步读取 [`HARNESSES.md`](HARNESSES.md) 映射表，自动识别当前运行的 AI 编码工具及其路径、Hooks、插件与快照目录：

| 命令 | 模式 | 行为说明 |
|:---|:---|:---|
| `/prune` | **项目模式（默认）** | 自动检测当前 Harness，并联动扫描仓库内共存的兄弟指令文件（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md` 等）进行跨文件去重；全局配置文件保持只读不动。 |
| `/prune <harness>` | **项目模式（指定工具）** | 严格限定只审计当前项目下指定工具（如 `claude`、`codex`、`agy`、`cursor`）的文件。 |
| `/prune all` | **项目模式（全量扫盘）** | 全面扫描当前工作区内检测到的所有 Harness 配置。 |
| `/prune global` | **全局模式（当前工具）** | 审计当前 Harness 的用户级配置（含 `~/.agents/skills/`）。将项目专属规则下沉回对应项目文档，并列出磁盘中残留的旧版插件缓存。 |
| `/prune global all` | **全局模式（全量工具）** | 跨所有已安装 Harness 审计用户级常驻配置；上游插件源码与内置技能保持只读。 |

<details>
<summary><b>🗺️ 支持的 Harness 与发现路径总览</b></summary>

- **跨 Agent 共享层 (`.agents/`)**：`AGENTS.md`、`.agents/rules/*.md`、`.agents/skills/*/SKILL.md`、`~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**：`CLAUDE.md`、`CLAUDE.local.md`、`.claude/rules/*.md`、`~/.claude/projects/<slug>/memory/`、`.claude/agents/*.md`、`.claude/skills/*/SKILL.md`、`.claude/settings*.json` Hooks 与插件
- **OpenAI Codex (`codex`)**：`AGENTS.md`、`AGENTS.override.md`、`.codex/skills/*/SKILL.md`、`.codex/config.toml`、`~/.codex/rules/*`、`~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**：`GEMINI.md`、`AGENTS.md`、`.agents/`（`.agent/`、`_agents/`、`_agent/`）、`~/.gemini/GEMINI.md`、`~/.gemini/config/`、`~/.gemini/antigravity-cli/settings.json`
- **其他工具自动发现**：**Cursor** (`.cursorrules`、`.cursor/rules/*.mdc`)、**GitHub Copilot** (`.github/copilot-instructions.md`、`.github/instructions/*.instructions.md`)、**Windsurf** (`.windsurfrules`、`.windsurf/rules/*.md`)、**OpenCode** (`opencode.json`、`~/.config/opencode/AGENTS.md`)

</details>

---

## 🔄 六步闭环治理流水线

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 六步闭环流程图" width="100%" />
</p>

### ⚖️ 五种审计裁决（Verdicts）

| 裁决 | 判定标准 | 执行动作 |
|:---:|:---|:---|
| **`KEEP`** | 当前有效、内容唯一且能真实改变模型默认行为 | 完整保留（所有 **Protected** 用户授权、安全、身份、预算及资源约束默认受保护）。 |
| **`TRIM`** | 仍然有效但表述冗长或部分过时 | 给出精确替换文本，压缩指针并把核心触发词前置（Front-load）。 |
| **`MERGE`** | 与其他条目重复（含跨 Harness 兄弟文件重复） | 合并收敛至单一权威目标文件，移除冗余副本。 |
| **`ARCHIVE`** | 仍有参考价值的历史资料（论文、审计、复盘），无需每轮加载 | 保留磁盘原文件，仅从常驻加载索引（如 `MEMORY.md`）中移除入口行。 |
| **`DELETE`** | 已完成任务、被推翻的旧决策、错误事实、可即时查询的环境缓存或模型默认已知的废话 | 在确认快照完整后彻底清理。 |

> 💡 **大规模记忆并发审计**：当记忆文件超过 ~25 个且当前 Harness 支持子 Agent 时，第 3 步会自动分片派发多个只读子 Agent（每批约 20–25 个记忆文件 + 1 个文档审计员）并行返回结构化裁决。

---

## 🚀 快速上手

### 1. 洁净安装（通过 `bunx` 或 `npx`）

一行命令直接安装至本地技能目录，零冗余（不附带 `.git` 或文档杂项）：

**使用 `bunx`（推荐）：**
```bash
bunx github:wray-lee/prune
```

**或使用 `npx`：**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>多 Harness 安装与自定义路径参数</b></summary>

```bash
# 安装到 OpenAI Codex (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# 安装到 Antigravity / Gemini CLI (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# 安装到跨 Agent 共享目录 (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# 一次性安装到 Claude Code、Codex、Antigravity 与 .agents/
bunx github:wray-lee/prune --harness all

# 指定自定义安装目录
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

随后在 Claude Code 中重载插件（或重启你的编程工具会话）：

```
/reload-plugins
```

### 2. 使用方法

```bash
# 审计并精简当前项目（自动识别当前 Harness 及兄弟规则文件）
/prune

# 全量扫描当前项目下的所有 Harness 配置
/prune all

# 审计并精简当前 Harness 的全局用户级配置
/prune global

# 仅审计并精简 Claude Code 的全局配置
/prune global claude
```

---

## 📁 仓库结构

```
prune/
├── SKILL.md              # 六步修剪协议与五级裁决规范
├── HARNESSES.md          # 跨 Harness 路径、Hooks、插件与快照根目录映射表
├── install.js            # 支持多 Harness 的洁净安装脚本（bunx / npx 入口）
├── package.json          # CLI 可执行配置
├── LICENSE               # MIT 开源协议
├── assets/               # 架构与流水线矢量 SVG 图表
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📝 使用提示

- **与 `writing-for-agents` 联动**：如果环境中已安装 `writing-for-agents` 技能，Prune 会在审计阶段自动应用其提示词精简规范（单一事实源、去除无意义规则、清理沉积物、短指针）。
- **即时可逆报告**：每次运行结束都会使用你的语言输出逐项及总计的前后字节对比表、变更摘要、受保护项说明以及精确的快照恢复路径。

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。

<div align="center">
<sub>专为 <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>、<a href="https://github.com/openai/codex">Codex</a> 与 <a href="https://geminicli.com">Antigravity / Gemini CLI</a> 打造 · 轻装上阵，精准召回 ✂️</sub>
</div>
