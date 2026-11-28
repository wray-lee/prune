<div align="center">

# ✂️ Prune

### **Keep your AI coding agent's always-loaded context lean, clean, and up to date**

*Snapshot → State → Audit → Apply → Verify → Report*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/Works_with-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![Install with bunx](https://img.shields.io/badge/Install_with-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune Architecture" width="100%" />
</p>

</div>

---

## Why Prune?

If you use Claude Code, Codex, or Gemini CLI for a few weeks, the files that load on **every single turn** quietly pile up: old rules in `CLAUDE.md`, finished tasks lingering in `MEMORY.md`, the same guidelines repeated across `AGENTS.md` and `CLAUDE.md`, wordy skill descriptions, and hooks injecting text you forgot existed.

Every extra kilobyte burns tokens on every turn and competes for the model's attention.

**Prune** audits everything that loads automatically—either for the current project or across your global user setup—backs it all up first, and trims it down to what still matters today.

### Built to be safe by default

- **Full backup before touching anything**: Every file and hook config in scope is copied to a dated snapshot folder (`snap-prune-<YYYYMMDD>/`) before a single line changes.
- **No silent guessing**: Every edit quotes the exact line it's based on. Active user decisions, safety rules, identity, budget caps, and resource limits are explicitly protected.
- **One source of truth across tools**: If a repo has both `AGENTS.md` and `CLAUDE.md` (or `GEMINI.md`), Prune audits them together and consolidates shared rules into one place instead of letting them drift apart.
- **Manual trigger only**: Ships with `disable-model-invocation: true`, so `/prune` only runs when you ask for it—never unexpectedly mid-task.
- **Clean review workflow**: After editing, Prune checks memory links, hook scripts, and config syntax, prints a before/after byte-size table, and leaves `git diff --stat` uncommitted for you to review.

---

## What Gets Cleaned Up?

Prune checks four types of material that silently eat context on every session:

| What | Examples | Why it adds up |
|:---|:---|:---|
| **Instruction & rule files** | `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.cursorrules`, `.agents/rules/*.md` | Unconditional / `always_on` rules get loaded every turn, even after the work they describe is long over. |
| **Auto-loaded memory** | `MEMORY.md` index & linked `memory/*.md` files | Index lines load every session; finished tasks or outdated notes crowd out useful recall. |
| **Skill & subagent descriptions** | `skills/*/SKILL.md`, `agents/*.md` frontmatter | Model-invoked descriptions sit in context every turn; strictly manual skills don't need to be advertised to the model. |
| **Context hooks & plugins** | `SessionStart`, `UserPromptSubmit`, `PreCompact`, `additionalContext` hooks | Hooks silently inject text on lifecycle events; Prune inspects or runs them to measure their actual byte cost. |

---

## Project Mode vs. Global Mode

Prune uses [`HARNESSES.md`](HARNESSES.md) to find the exact files, hooks, plugins, and snapshot locations for each tool:

| Command | What it checks | How it behaves |
|:---|:---|:---|
| `/prune` | **Current project** (auto-detected tool) | Detects which coding agent you're running and also picks up sibling repo docs (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, etc.) to deduplicate them together. Leaves global files alone. |
| `/prune <harness>` | **Current project** (one specific tool) | Restricts the cleanup strictly to one tool (`claude`, `codex`, `agy`, `cursor`, etc.). |
| `/prune all` | **Current project** (all detected tools) | Sweeps every supported tool found in the workspace. |
| `/prune global` | **User-level config** (active tool) | Cleans global configs (plus `~/.agents/skills/` if loaded). Moves project-specific rules down to their project docs and flags orphaned/cached plugin versions on disk. |
| `/prune global all` | **User-level config** (all detected tools) | Audits global configs across every installed tool while keeping upstream plugins and built-in files read-only. |

<details>
<summary><b>Supported tools & paths</b></summary>

- **Shared (`.agents/`)**: `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, `~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**: `CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md`, `~/.claude/projects/<slug>/memory/`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, `.claude/settings*.json`
- **OpenAI Codex (`codex`)**: `AGENTS.md`, `AGENTS.override.md`, `.codex/skills/*/SKILL.md`, `.codex/config.toml`, `~/.codex/rules/*`, `~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**: `GEMINI.md`, `AGENTS.md`, `.agents/` (`.agent/`, `_agents/`, `_agent/`), `~/.gemini/GEMINI.md`, `~/.gemini/config/`, `~/.gemini/antigravity-cli/settings.json`
- **Also discovered when present**: **Cursor** (`.cursorrules`, `.cursor/rules/*.mdc`), **GitHub Copilot** (`.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`), **Windsurf** (`.windsurfrules`, `.windsurf/rules/*.md`), **OpenCode** (`opencode.json`, `~/.config/opencode/AGENTS.md`)

</details>

---

## How It Works

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 6-Step Workflow" width="100%" />
</p>

During the audit step, every item gets one clear verdict based on what is actually live right now:

| Verdict | When it's used | What happens |
|:---:|:---|:---|
| **`KEEP`** | Still live, unique, and actually changes behavior | Kept as-is (including all **Protected** user constraints, authorizations, safety, identity, and budget rules). |
| **`TRIM`** | Useful, but wordy or partly outdated | Shortened with exact replacement text; puts the key trigger word up front on pointers. |
| **`MERGE`** | Repeats something defined elsewhere (including across sibling docs) | Consolidated into one canonical file; duplicate copies removed. |
| **`ARCHIVE`** | Worth keeping on disk (papers, audits, postmortems), not needed every turn | Underlying file stays untouched; its always-loaded index line is dropped. |
| **`DELETE`** | Finished work, overridden decisions, wrong facts, lookupable env cache, or default no-ops | Removed cleanly (after verifying it's in the snapshot). |

> 💡 **Handles large memory folders**: If you have more than ~25 memory files and your agent supports subagents, Step 3 splits the audit across parallel read-only subagents (~20–25 files each plus one for docs) so it stays fast and thorough.

---

## Quick Start

### 1. Install (`bunx` or `npx`)

Install cleanly into your skills folder in one command — no `.git` history or extra docs cluttering `~/.claude/skills/`:

**With `bunx` (Recommended):**
```bash
bunx github:wray-lee/prune
```

**Or with `npx`:**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>Install for other tools or a custom folder</b></summary>

```bash
# OpenAI Codex (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# Antigravity / Gemini CLI (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# Shared cross-agent folder (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# All four locations at once
bunx github:wray-lee/prune --harness all

# Custom path
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

Then reload plugins in Claude Code (or restart your session):

```
/reload-plugins
```

### 2. Run It

```bash
# Clean up the current project (auto-detects your tool + sibling repo docs)
/prune

# Sweep every detected tool in the current project
/prune all

# Clean up your global user-level config for the active tool
/prune global

# Clean up global config for Claude Code only
/prune global claude
```

---

## Repository Structure

```
prune/
├── SKILL.md              # Main 6-step pruning workflow
├── HARNESSES.md          # Lookup map for paths, hooks, plugins & snapshots
├── install.ts            # Multi-harness installer source (TypeScript)
├── install.js            # Compiled CLI entrypoint for bunx / npx
├── tsconfig.json         # TypeScript compiler config
├── package.json          # CLI bin & build configuration
├── LICENSE               # MIT License
├── assets/               # Architecture & workflow diagrams
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## Good to Know

- **Works with `writing-for-agents`**: If you have `writing-for-agents` installed, Prune automatically applies its prompt-writing rules (single source of truth, cutting no-ops, removing stale sediment, short pointers) during the audit.
- **Easy rollback**: The final report always includes a per-file and total byte-size comparison along with the exact snapshot path (`<project>/tmp/snap-prune-<YYYYMMDD>/` or `~/.agents/tmp/snap-prune-<YYYYMMDD>/`) if you ever want to restore anything.

---

## License

Distributed under the [MIT License](LICENSE).

<div align="center">
<sub>Built for <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>, <a href="https://github.com/openai/codex">Codex</a>, and <a href="https://geminicli.com">Antigravity / Gemini CLI</a> · Lean context, sharp recall ✂️</sub>
</div>
