<div align="center">

# ✂️ Prune

### **Surgical Context Hygiene & Prompt Pruning Skill for AI Coding Agents**

*Snapshot → State → Audit → Apply → Verify → Report*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/Harnesses-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![Install with bunx](https://img.shields.io/badge/Install_with-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune Context Hygiene Architecture" width="100%" />
</p>

</div>

---

## 🌟 Overview: Why Prune?

Over time, AI coding agents accumulate **always-loaded context sediment** — stale project instructions, superseded `MEMORY.md` entries, redundant sibling harness rules (`AGENTS.md` + `CLAUDE.md` + `GEMINI.md`), verbose model-invoked skill descriptions, and forgotten context-injecting hooks. Every extra byte burns tokens on **every single turn** and dilutes model attention.

**Prune** cuts always-loaded prompt material down to what is still live, using a **snapshot-first, evidence-quoted, single-source-of-truth** workflow across your projects and global harness configurations.

### 🎯 Core Principles

1. **Snapshot Before Any Edit**: Every in-scope file and settings config is copied to a dated snapshot directory (`snap-prune-<YYYYMMDD>/`) before a single line is touched.
2. **Evidence-Quoted Verdicts**: Every change (`TRIM`, `MERGE`, `ARCHIVE`, `DELETE`) quotes the exact line it rests on and preserves protected user authorizations, safety, identity, budget, and resource constraints.
3. **Single Source of Truth (SSOT)**: Coexisting sibling repo files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, etc.) are audited together so shared rules live in one canonical file instead of drifting across harnesses.
4. **Manual-Only Execution**: Shipped with `disable-model-invocation: true` so `/prune` only runs when you explicitly invoke it — never autonomously mid-task.
5. **Uncommitted Diff & Verification**: Validates every memory link, hook script path, JSON/TOML/YAML syntax, remeasures byte sizes, and leaves `git diff --stat` uncommitted for your review.

---

## 📦 What Is in Scope? (4 Universal Categories)

| Category | Examples | Why It Matters |
|:---|:---|:---|
| **1. Instruction & Rule Files** | `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.cursorrules`, `.agents/rules/*.md` | Unconditional / `always_on` rules load into every session turn. |
| **2. Auto-Loaded Memory** | `MEMORY.md` index & linked `memory/*.md` files | Index lines load automatically; stale or finished items waste recall slots. |
| **3. Skill & Subagent Pointers** | `skills/*/SKILL.md`, `agents/*.md` frontmatter `description` | Model-invoked descriptions sit in context every turn; manual skills shouldn't. |
| **4. Context Hooks & Plugins** | `SessionStart`, `UserPromptSubmit`, `PreCompact`, `additionalContext` hooks & enabled plugins | Hooks silently inject text on lifecycle events; Prune runs or inspects scripts to measure real payload bytes. |

---

## 🔀 Two Modes & Multi-Harness Targeting

Prune reads [`HARNESSES.md`](HARNESSES.md) at discovery time to map each harness to exact paths, hook configurations, plugins, and snapshot roots:

| Command | Scope | Behavior |
|:---|:---|:---|
| `/prune` | **Project (Default)** | Auto-detects the active harness + sweeps sibling repo instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, etc.) together for cross-file deduplication. Global files remain untouched. |
| `/prune <harness>` | **Project (Targeted)** | Restricts project sweep strictly to a single harness (`claude`, `codex`, `agy`, `cursor`, etc.). |
| `/prune all` | **Project (All Harnesses)** | Sweeps every detected harness in the current workspace in full. |
| `/prune global` | **Global (Active Harness)** | Audits user-level material for the active harness (plus `~/.agents/skills/` if loaded). Moves project-specific rules down to project docs; lists orphaned/cached plugin versions. |
| `/prune global all` | **Global (All Harnesses)** | Audits user-level configs across every detected harness while keeping upstream plugins & built-in files read-only. |

<details>
<summary><b>🗺️ Supported Harnesses & Discovery Map</b></summary>

- **Shared Cross-Agent (`.agents/`)**: `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, `~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**: `CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md`, `~/.claude/projects/<slug>/memory/`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, `.claude/settings*.json` hooks & plugins
- **OpenAI Codex (`codex`)**: `AGENTS.md`, `AGENTS.override.md`, `.codex/skills/*/SKILL.md`, `.codex/config.toml`, `~/.codex/rules/*`, `~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**: `GEMINI.md`, `AGENTS.md`, `.agents/` (`.agent/`, `_agents/`, `_agent/`), `~/.gemini/GEMINI.md`, `~/.gemini/config/`, `~/.gemini/antigravity-cli/settings.json`
- **Additional Discovery**: **Cursor** (`.cursorrules`, `.cursor/rules/*.mdc`), **GitHub Copilot** (`.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`), **Windsurf** (`.windsurfrules`, `.windsurf/rules/*.md`), **OpenCode** (`opencode.json`, `~/.config/opencode/AGENTS.md`)

</details>

---

## 🔄 6-Step Closed-Loop Pipeline

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 6-Step Pipeline" width="100%" />
</p>

### ⚖️ The 5 Audit Verdicts

| Verdict | Meaning | Action Taken |
|:---:|:---|:---|
| **`KEEP`** | Live, unique, and changes model behavior vs. default | Preserved (including all **Protected** user decisions, safety, identity, budget, and resource constraints). |
| **`TRIM`** | Live but wordy or partially stale | Replaced with exact tighter wording; front-loads leading keywords on pointers. |
| **`MERGE`** | Duplicates another item (including sibling harness files) | Consolidated into one canonical target file; duplicate lines removed. |
| **`ARCHIVE`** | Useful history (papers, audits, postmortems) not needed every turn | Underlying file kept safely on disk; always-loaded index line dropped. |
| **`DELETE`** | Finished work, superseded decision, wrong fact, env cache, or default no-op | Removed cleanly (after snapshot verification). |

> 💡 **Large Memory Scaling**: When more than ~25 memory files exist and the harness supports subagents, Step 3 automatically shards the audit across parallel read-only subagents (~20–25 files per batch + 1 document auditor) returning structured verdicts.

---

## 🚀 Quick Start

### 1. Clean Installation (via `bunx` or `npx`)

Install directly into your skills directory with a single command — zero bloat, no `.git` folder or docs cluttering your skills folder:

**Using `bunx` (Recommended):**
```bash
bunx github:wray-lee/prune
```

**Or using `npx`:**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>Multi-harness & custom path installation flags</b></summary>

```bash
# Install for OpenAI Codex (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# Install for Antigravity / Gemini CLI (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# Install into shared cross-agent skills (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# Install across Claude Code, Codex, Antigravity, and .agents/ at once
bunx github:wray-lee/prune --harness all

# Specify a custom target directory
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

Then reload plugins inside Claude Code (or restart your harness session):

```
/reload-plugins
```

### 2. Usage

```bash
# Audit & prune the current project (auto-detects active harness + sibling docs)
/prune

# Sweep every detected harness in the current project
/prune all

# Audit & prune user-level global configs for the active harness
/prune global

# Audit & prune user-level configs for Claude Code only
/prune global claude
```

---

## 📁 Repository Structure

```
prune/
├── SKILL.md              # 6-step pruning protocol & verdict specification
├── HARNESSES.md          # Cross-harness path, hook, plugin & snapshot lookup map
├── install.js            # Clean multi-harness installer executed by bunx / npx
├── package.json          # CLI executable definition for bunx / npx
├── LICENSE               # MIT License
├── assets/               # Architecture & pipeline vector SVG diagrams
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📝 Notes

- **`writing-for-agents` Synergy**: If you have a `writing-for-agents` skill installed, Prune automatically applies its conciseness rules (single source of truth, no-ops, sediment removal, short pointers) during the audit.
- **Instant Rollback**: Every run prints the exact snapshot path (`<project>/tmp/snap-prune-<YYYYMMDD>/` or `~/.agents/tmp/snap-prune-<YYYYMMDD>/`) in the final report alongside a before/after byte-size table.

---

## 📄 License

Distributed under the [MIT License](LICENSE).

<div align="center">
<sub>Built for <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>, <a href="https://github.com/openai/codex">Codex</a>, and <a href="https://geminicli.com">Antigravity / Gemini CLI</a> · Lean context, sharp recall ✂️</sub>
</div>
