#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

const args = process.argv.slice(2);

let customPath = null;
let harness = 'claude';

function printHelp() {
  console.log(`
Usage: prune [options]

Options:
  --harness, -H <target>   Target harness: claude (default), codex, agy, agents, all
  --path, -p <dir>         Install directly into a custom skill directory
  --help, -h               Show this help message
`);
}

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--path' || arg === '-p') {
    customPath = args[++i];
  } else if (arg === '--harness' || arg === '-H') {
    harness = (args[++i] || '').toLowerCase();
  } else if (arg === '--help' || arg === '-h') {
    printHelp();
    process.exit(0);
  } else if (['claude', 'codex', 'agy', 'gemini', 'agents', 'all'].includes(arg.toLowerCase())) {
    harness = arg.toLowerCase();
  }
}

const home = os.homedir();
const srcDir = __dirname;
const skillFiles = ['SKILL.md', 'HARNESSES.md'];

const HARNESS_DIRS = {
  claude: path.join(home, '.claude', 'skills', 'prune'),
  codex: path.join(home, '.codex', 'skills', 'prune'),
  agy: path.join(home, '.gemini', 'config', 'skills', 'prune'),
  gemini: path.join(home, '.gemini', 'config', 'skills', 'prune'),
  agents: path.join(home, '.agents', 'skills', 'prune'),
};

function installTo(targetDir, label) {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of skillFiles) {
    const src = path.join(srcDir, file);
    const dest = path.join(targetDir, file);
    if (!fs.existsSync(src)) {
      console.error(`\x1b[31m✖ Error: source file not found at ${src}\x1b[0m`);
      process.exit(1);
    }
    fs.copyFileSync(src, dest);
  }
  console.log(`\x1b[32m✔ Installed ${label}\x1b[0m -> ${targetDir}`);
}

console.log(`\x1b[36m✂️  Installing Prune skill...\x1b[0m\n`);

if (customPath) {
  installTo(path.resolve(customPath), 'prune (custom path)');
} else if (harness === 'all') {
  installTo(HARNESS_DIRS.claude, 'Claude Code');
  installTo(HARNESS_DIRS.codex, 'OpenAI Codex');
  installTo(HARNESS_DIRS.agy, 'Antigravity / Gemini CLI');
  installTo(HARNESS_DIRS.agents, 'Shared (.agents)');
} else if (HARNESS_DIRS[harness]) {
  installTo(HARNESS_DIRS[harness], harness);
} else {
  console.error(`\x1b[31m✖ Unknown harness: ${harness}\x1b[0m`);
  printHelp();
  process.exit(1);
}

console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[36m👉 Run '/prune' in your current project, or '/prune global' to audit user-level config.\x1b[0m\n`);
