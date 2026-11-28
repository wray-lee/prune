<div align="center">

# ✂️ Prune

### AI コーディングエージェント向け・常時ロードコンテキストの外科的剪定スキル

*Snapshot → State → Audit → Apply → Verify → Report*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/Harnesses-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![bunx でインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune コンテキスト衛生アーキテクチャ" width="100%" />
</p>

</div>

---

## 🌟 概要：なぜ Prune が必要なのか？

開発が進むにつれて、AI コーディングエージェントの**常時ロードされるコンテキスト（Always-loaded Material）**には、完了済みタスクの指示、陳腐化した `MEMORY.md` エントリ、複数ハーネス共存による重複ルール（`AGENTS.md` + `CLAUDE.md` + `GEMINI.md`）、冗長なスキル説明、不要なコンテキスト注入フックなどの「堆積物」が蓄積します。これらは**毎ターンのトークン浪費**と注意力の希薄化を招きます。

**Prune** は、**スナップショット先行・根拠引用・信頼できる唯一の情報源（SSOT）統合**の6ステップで、プロジェクトおよびグローバル設定の常時ロード領域を「いま生きている必要最小限」へ安全に剪定します。

### 🎯 5つのコア原則

1. **編集前の完全スナップショット**：1行も編集する前に、対象ファイルと設定ファイルを日付付きスナップショット（`snap-prune-<YYYYMMDD>/`）へ複製します。
2. **根拠に基づく判定**：すべての `TRIM` / `MERGE` / `ARCHIVE` / `DELETE` 判定に該当行を引用し、ユーザーの承認事項・安全性・アイデンティティ・予算・リソース制約（**Protected**）を厳格に保護します。
3. **信頼できる唯一の情報源（SSOT）**：同一リポジトリ内の兄弟ファイル（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md` 等）を横断監査し、共通ルールを1つの正規ファイルに統合します。
4. **手動トリガー限定**：`disable-model-invocation: true` により、ユーザーが明示的に `/prune` を呼び出した場合のみ実行されます。
5. **自動検証と未コミット Diff**：メモリリンク整合性、フックスクリプト実在確認、JSON/TOML/YAML 構文チェック、バイト数再計測を行い、`git diff --stat` を未コミット状態で残します。

---

## 📦 監査対象（4つの普遍カテゴリ）

| カテゴリ | 対象例 | 影響 |
|:---|:---|:---|
| **1. 指示・ルールファイル** | `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.cursorrules`, `.agents/rules/*.md` | 無条件 / `always_on` ルールは毎セッション・毎ターン読み込まれます。 |
| **2. 自動ロードメモリ** | `MEMORY.md` インデックスとリンクされた `memory/*.md` | インデックス行が毎回ロードされ、古い記録が有効な想起枠を圧迫します。 |
| **3. スキル・エージェントポインタ** | `skills/*/SKILL.md`, `agents/*.md` のフロントマター `description` | モデル起動型の説明文は毎ターン消費されます。手動スキルはユーザー起動へ分離します。 |
| **4. コンテキスト注入フック・プラグイン** | `SessionStart`, `UserPromptSubmit`, `PreCompact`, `additionalContext` フックおよび有効化プラグイン | ライフサイクルフックが注入する実テキスト量をスクリプト実行または読取で計測します。 |

---

## 🔀 2つのモードとマルチハーネス対応

Prune はステップ1で [`HARNESSES.md`](HARNESSES.md) を参照し、各ハーネス固有のパス・フック設定・プラグイン・スナップショット先を正確に特定します。

| コマンド | モード | 動作 |
|:---|:---|:---|
| `/prune` | **プロジェクト（既定）** | 実行中ハーネスを自動検出し、ワークスペース内の兄弟指示ファイル（`AGENTS.md`, `CLAUDE.md`, `GEMINI.md` 等）もまとめて重複排除。グローバル設定は変更しません。 |
| `/prune <harness>` | **プロジェクト（指定）** | 指定した単一ハーネス（`claude`, `codex`, `agy`, `cursor` 等）のみに限定して監査。 |
| `/prune all` | **プロジェクト（全ハーネス）** | ワークスペース内で検出されたすべてのハーネスを完全監査。 |
| `/prune global` | **グローバル（実行中ハーネス）** | ユーザーレベル設定（+ `~/.agents/skills/`）を監査。プロジェクト固有ルールをプロジェクト側へ降格し、孤立・キャッシュ済み旧プラグイン版を一覧化します。 |
| `/prune global all` | **グローバル（全ハーネス）** | 検出された全ハーネスのユーザー設定を監査（上流プラグイン・組込ファイルは読み取り専用）。 |

<details>
<summary><b>🗺️ 対応ハーネスと検出パス一覧</b></summary>

- **共通クロスエージェント (`.agents/`)**：`AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, `~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**：`CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md`, `~/.claude/projects/<slug>/memory/`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, `.claude/settings*.json`
- **OpenAI Codex (`codex`)**：`AGENTS.md`, `AGENTS.override.md`, `.codex/skills/*/SKILL.md`, `.codex/config.toml`, `~/.codex/rules/*`, `~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**：`GEMINI.md`, `AGENTS.md`, `.agents/` (`.agent/`, `_agents/`, `_agent/`), `~/.gemini/GEMINI.md`, `~/.gemini/config/`, `~/.gemini/antigravity-cli/settings.json`
- **その他自動検出**：**Cursor** (`.cursorrules`, `.cursor/rules/*.mdc`), **GitHub Copilot** (`.github/copilot-instructions.md`), **Windsurf** (`.windsurfrules`), **OpenCode** (`opencode.json`, `~/.config/opencode/AGENTS.md`)

</details>

---

## 🔄 6ステップ閉ループパイプライン

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 6ステップパイプライン" width="100%" />
</p>

### ⚖️ 5段階の監査判定（Verdicts）

| 判定 | 基準 | 適用アクション |
|:---:|:---|:---|
| **`KEEP`** | 現在有効で重複がなく、既定動作を改善するルール | そのまま保持（**Protected** なユーザー決定・安全・予算制約は常に保護）。 |
| **`TRIM`** | 有効だが冗長または一部が古い | 厳密な置換テキストを提示して圧縮し、先頭キーワードを前倒し配置。 |
| **`MERGE`** | 他項目と重複（兄弟ハーネスファイル間を含む） | 1つの正規ファイルへ統合し、重複側を削除。 |
| **`ARCHIVE`** | 歴史的価値はあるが毎ターン不要な記録（監査・論文・事後分析） | ファイル自体はディスクに残し、常時ロードインデックス行のみ削除。 |
| **`DELETE`** | 完了済み作業、失効した決定、誤記、環境キャッシュ、既定で遵守される自明事項 | スナップショット確認後に削除。 |

> 💡 **大規模メモリの並列監査**：メモリファイルが約25件を超え、ハーネスがサブエージェントに対応している場合、ステップ3は読み取り専用サブエージェント（約20〜25件/バッチ + ドキュメント監査1名）へ並列分散します。

---

## 🚀 クイックスタート

### 1. クリーンインストール（`bunx` または `npx`）

1コマンドでスキルディレクトリへ直接配置（`.git` やドキュメント等の不要ファイルなし）：

**`bunx` を使用（推奨）：**
```bash
bunx github:wray-lee/prune
```

**または `npx` を使用：**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>マルチハーネス・カスタムパス指定オプション</b></summary>

```bash
# OpenAI Codex 向けにインストール (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# Antigravity / Gemini CLI 向けにインストール (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# 共通ディレクトリへインストール (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# Claude Code / Codex / Antigravity / .agents/ すべてへ一括インストール
bunx github:wray-lee/prune --harness all

# 任意のディレクトリを指定してインストール
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

インストール後、Claude Code 内でプラグインをリロード（またはセッションを再起動）してください：

```
/reload-plugins
```

### 2. 使い方

```bash
# 現在のプロジェクトを監査・剪定（実行中ハーネス自動判定＋兄弟ドキュメント統合）
/prune

# プロジェクト内で検出された全ハーネスを横断監査
/prune all

# 実行中ハーネスのグローバル設定を監査・剪定
/prune global

# Claude Code のグローバル設定のみを監査・剪定
/prune global claude
```

---

## 📁 リポジトリ構成

```
prune/
├── SKILL.md              # 6ステップ剪定プロトコル・判定基準定義
├── HARNESSES.md          # ハーネス別パス・フック・プラグイン・スナップショット対応表
├── install.js            # bunx / npx 用マルチハーネス対応インストーラ
├── package.json          # CLI 実行エントリー定義
├── LICENSE               # MIT ライセンス
├── assets/               # アーキテクチャ・パイプライン SVG 図解
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📝 補足

- **`writing-for-agents` 連携**：`writing-for-agents` スキルが導入されている場合、ステップ3の前に読み込み、単一情報源・無意味ルール排除・堆積物除去の書式ルールを自動適用します。
- **即時ロールバック**：完了レポートには各ファイルおよび合計の前後バイト比較表、変更サマリー、保護項目の理由とともに、復元用スナップショットパスが必ず出力されます。

---

## 📄 ライセンス

[MIT License](LICENSE) の下で公開されています。

<div align="center">
<sub><a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> · <a href="https://github.com/openai/codex">Codex</a> · <a href="https://geminicli.com">Antigravity / Gemini CLI</a> 対応 · 研ぎ澄まされたコンテキストを ✂️</sub>
</div>
