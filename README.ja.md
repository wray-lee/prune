<div align="center">

# ✂️ Prune

### **AI コーディングエージェントの「毎ターン読み込まれる設定・記憶」をすっきり整理するスキル**

*スナップショット → 現状把握 → 精査 → 整理・統合 → 検証 → レポート*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/対応ツール-Claude_%7C_Codex_%7C_Agy_%7C_Cursor-0ea5e9)]()
[![bunx でインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Prune アーキテクチャ概要" width="100%" />
</p>

</div>

---

## 🌟 なぜ Prune が必要か？

Claude Code や Codex、Gemini CLI をしばらく使っていると、**毎回の会話で自動的に読み込まれる情報**がじわじわ溜まっていきます。たとえば `CLAUDE.md` に残った過去の作業ルール、`MEMORY.md` の完了済みメモ、`AGENTS.md` と `CLAUDE.md` に二重に書かれた指示、長すぎるスキル説明、存在を忘れたフックの注入テキストなどです。

こうした不要なバイト数は、**毎ターンのトークン消費**を増やすだけでなく、いま本当に守ってほしいルールの効き目も弱めてしまいます。

**Prune** は、まず必ず丸ごとバックアップを取ったうえで、いま本当に生きている情報だけを残し、古く・重複した記述を安全に削ぎ落とすためのスキルです。

### 🛡️ 安心して使える設計

- **編集前の完全バックアップ**：1行でも書き換える前に、対象ファイルと設定を日付付きフォルダ（`snap-prune-<YYYYMMDD>/`）へすべて複製します。
- **根拠のない削除はしない**：修正・統合・削除の判断には必ず元の行を引用します。ユーザーの許可事項、安全性、アイデンティティ、予算上限、リソース制約は保護対象として残します。
- **複数ツールのルールを1か所に統一**：リポジトリ内に `AGENTS.md`、`CLAUDE.md`、`GEMINI.md` などが共存している場合、まとめてチェックして共通ルールを1つにまとめます。
- **手動実行のみ**：`disable-model-invocation: true` を設定しているため、あなたが `/prune` を打ったときだけ動きます。作業中にモデルが勝手に起動することはありません。
- **仕上げの自動チェック**：メモリのリンク切れ、フックスクリプトの存在、JSON/TOML/YAML の構文、前後のバイト数を再確認し、`git diff --stat` を未コミットのまま残して確認できるようにします。

---

## 📦 整理の対象になるもの

Prune は、セッションごとに自動ロードされる次の 4 種類をチェックします：

| 対象 | 具体例 | 放っておくとどうなるか |
|:---|:---|:---|
| **1. 指示・ルールファイル** | `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.cursorrules`, `.agents/rules/*.md` | 無条件／`always_on` のルールは終わった作業の分まで毎回読み込まれます。 |
| **2. 自動ロードメモリ** | `MEMORY.md` のインデックスとリンク先 `memory/*.md` | インデックス行は毎セッション読み込まれるため、古い記憶が有効な枠を圧迫します。 |
| **3. スキル・サブエージェントの説明** | `skills/*/SKILL.md`, `agents/*.md` の `description` | モデル起動型の説明文は毎ターン消費されます。手動専用のスキルは呼び出し対象から外せます。 |
| **4. コンテキスト注入フック・プラグイン** | `SessionStart`, `UserPromptSubmit`, `PreCompact`, `additionalContext` フックと有効プラグイン | 裏側でテキストを差し込むフックを実行または読取りし、実際のバイト数を計測します。 |

---

## 🔀 プロジェクト単位 vs グローバル単位の使い分け

Prune は [`HARNESSES.md`](HARNESSES.md) を参照し、使っているツールに合わせてパス・フック・プラグイン・スナップショット先を自動で特定します。

| コマンド | 対象範囲 | 動き |
|:---|:---|:---|
| `/prune` | **現在のプロジェクト（既定）** | 実行中のツールを自動判定し、同じリポジトリ内の別ツール用ファイル（`AGENTS.md`, `CLAUDE.md`, `GEMINI.md` など）もまとめて重複整理します。グローバル設定は触りません。 |
| `/prune <ツール名>` | **現在のプロジェクト（ツール指定）** | 指定したツール（`claude`, `codex`, `agy`, `cursor` など）の設定だけに絞って整理します。 |
| `/prune all` | **現在のプロジェクト（全ツール）** | ワークスペース内で見つかったすべてのツール設定をまとめてチェックします。 |
| `/prune global` | **ユーザー全体設定（実行中ツール）** | グローバル設定（`~/.agents/skills/` を含む）を整理します。特定プロジェクト専用のルールはプロジェクト側へ移し、古いプラグインキャッシュも洗い出します。 |
| `/prune global all` | **ユーザー全体設定（全ツール）** | 導入済みの全ツールのグローバル設定をチェックします（上流プラグインや組み込みファイルは読み取り専用）。 |

<details>
<summary><b>🗺️ 対応ツールと探索パス一覧</b></summary>

- **共通（`.agents/`）**：`AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, `~/.agents/skills/*/SKILL.md`
- **Claude Code (`claude`)**：`CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md`, `~/.claude/projects/<slug>/memory/`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, `.claude/settings*.json`
- **OpenAI Codex (`codex`)**：`AGENTS.md`, `AGENTS.override.md`, `.codex/skills/*/SKILL.md`, `.codex/config.toml`, `~/.codex/rules/*`, `~/.codex/plugins/`
- **Antigravity / Gemini CLI (`agy`, `gemini`)**：`GEMINI.md`, `AGENTS.md`, `.agents/` (`.agent/`, `_agents/`, `_agent/`), `~/.gemini/GEMINI.md`, `~/.gemini/config/`, `~/.gemini/antigravity-cli/settings.json`
- **その他（存在すれば自動検出）**：**Cursor** (`.cursorrules`, `.cursor/rules/*.mdc`), **GitHub Copilot** (`.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`), **Windsurf** (`.windsurfrules`, `.windsurf/rules/*.md`), **OpenCode** (`opencode.json`, `~/.config/opencode/AGENTS.md`)

</details>

---

## 🔄 整理の流れ（6ステップ）

<p align="center">
  <img src="assets/workflow.svg" alt="Prune 6ステップの流れ" width="100%" />
</p>

精査ステップでは、すべての項目に次の 5 つのいずれかの判断を下します：

| 判定 | 意味 | 実際の処理 |
|:---:|:---|:---|
| **`KEEP`** | いまも有効で重複がなく、モデルの動きを改善している | そのまま残します（**Protected** なユーザー決定・安全・予算制約は必ず保護）。 |
| **`TRIM`** | 有効だが言い回しが長い、または一部が古い | 簡潔な置換テキストに差し替え、重要なトリガー語を先頭に寄せます。 |
| **`MERGE`** | 他と内容が重複している（別ツールのルールファイル間を含む） | 1つの正規ファイルへ統合し、重複側を削ります。 |
| **`ARCHIVE`** | 監査や論文など残す価値はあるが、毎ターン読む必要はない | ファイル自体はディスクに残したまま、常時ロードされるインデックス行だけ外します。 |
| **`DELETE`** | 完了済みタスク、覆された決定、誤記、都度調べられる環境情報、自明な内容 | スナップショットに入っていることを確認したうえで削除します。 |

> 💡 **メモリファイルが多くても高速**：メモリファイルが約25件を超え、サブエージェントが使える環境では、ステップ3が読み取り専用のサブエージェント（約20〜25件単位＋ドキュメント担当1名）へ自動で並列分散します。

---

## 🚀 クイックスタート

### 1. クリーンインストール（`bunx` または `npx`）

1コマンドでスキルディレクトリに必要ファイルだけを配置します（`.git` やドキュメントでフォルダが汚れません）：

**`bunx` を使う場合（推奨）：**
```bash
bunx github:wray-lee/prune
```

**`npx` を使う場合：**
```bash
npx github:wray-lee/prune
```

<details>
<summary><b>他のツールや任意のフォルダへインストールするオプション</b></summary>

```bash
# OpenAI Codex (~/.codex/skills/prune)
bunx github:wray-lee/prune --harness codex

# Antigravity / Gemini CLI (~/.gemini/config/skills/prune)
bunx github:wray-lee/prune --harness agy

# 共通ディレクトリ (~/.agents/skills/prune)
bunx github:wray-lee/prune --harness agents

# 上記 4 か所すべてにまとめてインストール
bunx github:wray-lee/prune --harness all

# 任意のディレクトリを指定
bunx github:wray-lee/prune --path /custom/path/to/skills/prune
```
</details>

インストール後、Claude Code でプラグインをリロード（またはセッションを再起動）します：

```
/reload-plugins
```

### 2. 使い方

```bash
# 現在のプロジェクトを整理（実行中ツールの自動判定＋兄弟ルール統合）
/prune

# プロジェクト内で見つかった全ツールの設定をまとめて整理
/prune all

# 実行中ツールのグローバル設定を整理
/prune global

# Claude Code のグローバル設定だけを整理
/prune global claude
```

---

## 📁 リポジトリ構成

```
prune/
├── SKILL.md              # 6ステップの整理手順と判断ルール
├── HARNESSES.md          # 各ツールのパス・フック・プラグイン・スナップショット対応表
├── install.ts            # マルチハーネス対応インストーラ（TypeScript ソース）
├── install.js            # bunx / npx 向けにコンパイル済みのエントリポイント
├── tsconfig.json         # TypeScript コンパイル設定
├── package.json          # CLI・ビルド設定
├── LICENSE               # MIT ライセンス
├── assets/               # 構成図・フロー図（SVG）
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📝 補足

- **`writing-for-agents` との連携**：`writing-for-agents` スキルが入っている場合、精査時にその記述ルール（単一情報源・無意味ルールの排除・堆積物の削除・短いポインタ）を自動で適用します。
- **いつでも元に戻せる安心設計**：完了レポートには各ファイルおよび合計の前後バイト比較表、変更サマリーに加えて、復元用スナップショットのパス（`<project>/tmp/snap-prune-<YYYYMMDD>/` または `~/.agents/tmp/snap-prune-<YYYYMMDD>/`）が必ず表示されます。

---

## 📄 ライセンス

[MIT License](LICENSE) の下で公開されています。

<div align="center">
<sub><a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> · <a href="https://github.com/openai/codex">Codex</a> · <a href="https://geminicli.com">Antigravity / Gemini CLI</a> 対応 · 軽快で迷いのないコンテキストを ✂️</sub>
</div>
