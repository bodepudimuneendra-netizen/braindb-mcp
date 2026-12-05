#!/usr/bin/env node

/**
 * BrainDB FastMCP Setup & Scaffolding CLI
 * Package: braindb-mcp
 *
 * Automates the installation of BrainDB always-active rules and FastMCP configurations
 * across Cursor, VS Code (Copilot), Claude Code / Desktop, Antigravity, and Windsurf.
 */

const fs = require('fs');
const path = require('path');

const VERSION = '1.0.0';
const DEFAULT_SSE_URL = 'https://mcp.braindb.tech/mcp/sse';

function printHelp() {
  console.log(`
BrainDB FastMCP CLI (v${VERSION})
SOTA Cognitive Memory & GraphRAG Gateway

Usage:
  npx braindb-mcp init [target-dir] [options]
  yarn dlx braindb-mcp init [target-dir] [options]
  braindb-mcp init [target-dir] [options]

Commands:
  init [path]         Scaffold always-active rules and MCP configs into workspace (default: current directory)
  --help, -h          Show this help message
  --version, -v       Show version

Options:
  --client, -c <ide>  Target client: antigravity, cursor, claude, vscode, windsurf, or all (default: all)
  --api-key <key>     Pre-configure your BrainDB API key in MCP templates (default: YOUR_API_KEY)
  --url <endpoint>    Set the FastMCP SSE gateway URL (default: ${DEFAULT_SSE_URL})
  --force, -f         Overwrite existing rule files without prompting
`);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeFileSafe(filePath, content, force = false) {
  ensureDir(path.dirname(filePath));
  if (fs.existsSync(filePath) && !force) {
    console.log(`  [SKIP] ${path.relative(process.cwd(), filePath)} already exists (use --force to overwrite)`);
    return false;
  }
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`  [CREATED] ${path.relative(process.cwd(), filePath)}`);
  return true;
}

function requireFlagValue(args, idx, flagName) {
  const next = args[idx + 1];
  if (!next || next.startsWith('-')) {
    console.error(`Error: Missing value for option '${flagName}'. Run with --help for usage.`);
    process.exit(1);
  }
  return next;
}

function runInit(args) {
  let targetDir = process.cwd();
  let apiKey = 'YOUR_API_KEY';
  let sseUrl = DEFAULT_SSE_URL;
  let force = false;
  let client = 'all';
  let targetDirSet = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (arg === '--version' || arg === '-v') {
      console.log(`braindb-mcp v${VERSION}`);
      process.exit(0);
    } else if (arg === '--client' || arg === '-c') {
      client = requireFlagValue(args, i, arg).toLowerCase();
      i += 1;
    } else if (arg.startsWith('--client=')) {
      client = arg.slice('--client='.length).toLowerCase();
      if (!client) {
        console.error("Error: Missing value for option '--client'.");
        process.exit(1);
      }
    } else if (arg === '--api-key') {
      apiKey = requireFlagValue(args, i, arg);
      i += 1;
    } else if (arg.startsWith('--api-key=')) {
      apiKey = arg.slice('--api-key='.length);
      if (!apiKey) {
        console.error("Error: Missing value for option '--api-key'.");
        process.exit(1);
      }
    } else if (arg === '--url') {
      sseUrl = requireFlagValue(args, i, arg);
      i += 1;
    } else if (arg.startsWith('--url=')) {
      sseUrl = arg.slice('--url='.length);
      if (!sseUrl) {
        console.error("Error: Missing value for option '--url'.");
        process.exit(1);
      }
    } else if (arg === '--force' || arg === '-f') {
      force = true;
    } else if (arg.startsWith('-')) {
      console.error(`Error: Unknown option '${arg}'. Run with --help for usage.`);
      process.exit(1);
    } else if (!targetDirSet) {
      targetDir = path.resolve(process.cwd(), arg);
      targetDirSet = true;
    } else {
      console.error(`Error: Unexpected positional argument '${arg}'. Run with --help for usage.`);
      process.exit(1);
    }
  }

  let clientNorm = client.trim().toLowerCase().replace(/_/g, '-');
  if (['claude', 'claude-desktop', 'claude-code'].includes(clientNorm)) {
    clientNorm = 'claude';
  } else if (['cursor', 'cursor-ide'].includes(clientNorm)) {
    clientNorm = 'cursor';
  } else if (['antigravity', 'gemini'].includes(clientNorm)) {
    clientNorm = 'antigravity';
  } else if (['vscode', 'code', 'copilot', 'cline'].includes(clientNorm)) {
    clientNorm = 'vscode';
  } else if (['windsurf', 'codeium'].includes(clientNorm)) {
    clientNorm = 'windsurf';
  } else if (clientNorm !== 'all') {
    console.error(`Error: Unknown client '${client}'. Valid options: antigravity, cursor, claude, vscode, windsurf, all.`);
    process.exit(1);
  }

  console.log('\n================================================================');
  console.log('       BRAINDB FASTMCP UNIVERSAL RULE & MCP SCAFFOLDER');
  console.log('================================================================');
  console.log(`Target Workspace: ${targetDir}`);
  console.log(`Target Client:    ${clientNorm.toUpperCase()}\n`);

  ensureDir(targetDir);

  const pkgRoot = path.resolve(__dirname, '..');
  const rulesPath = path.join(pkgRoot, 'rules.md');
  const agentsPath = path.join(pkgRoot, 'AGENTS.md');
  const skillPath = path.join(pkgRoot, 'SKILL.md');
  const toolsApiPath = path.join(pkgRoot, 'mcp_tools_api.md');

  const rulesContent = fs.existsSync(rulesPath)
    ? fs.readFileSync(rulesPath, 'utf-8')
    : '# BrainDB Rules\n\nConnect via FastMCP.';

  const agentsContent = fs.existsSync(agentsPath)
    ? fs.readFileSync(agentsPath, 'utf-8')
    : rulesContent;

  const skillContent = fs.existsSync(skillPath)
    ? fs.readFileSync(skillPath, 'utf-8')
    : '';

  const toolsApiContent = fs.existsSync(toolsApiPath)
    ? fs.readFileSync(toolsApiPath, 'utf-8')
    : '';

  const formattedKey = apiKey.startsWith('bdb_') ? apiKey : `bdb_live_${apiKey}`;

  const standardMcp = JSON.stringify({
    mcpServers: {
      braindb: {
        url: sseUrl,
        headers: {
          Authorization: `Bearer ${formattedKey}`
        }
      }
    }
  }, null, 2);

  const vscodeMcp = JSON.stringify({
    servers: {
      braindb: {
        type: 'sse',
        url: sseUrl,
        headers: {
          Authorization: `Bearer ${formattedKey}`
        }
      }
    }
  }, null, 2);

  const windsurfMcp = JSON.stringify({
    mcpServers: {
      braindb: {
        serverUrl: sseUrl,
        headers: {
          Authorization: `Bearer ${formattedKey}`
        }
      }
    }
  }, null, 2);

  console.log('1. Installing Universal Rule Directives (AGENTS.md):');
  writeFileSafe(path.join(targetDir, 'AGENTS.md'), agentsContent, force);

  if (clientNorm === 'vscode' || clientNorm === 'all') {
    console.log('\n2. Installing VS Code (GitHub Copilot) Instructions & MCP Config:');
    writeFileSafe(
      path.join(targetDir, '.github', 'copilot-instructions.md'),
      `# GitHub Copilot Always-Active Directives for BrainDB\n\n${rulesContent}`,
      force
    );
    writeFileSafe(path.join(targetDir, '.vscode', 'mcp.json'), vscodeMcp, force);
  }

  if (clientNorm === 'cursor' || clientNorm === 'all') {
    console.log('\n3. Installing Cursor IDE Rules (.mdc) & MCP Gateway:');
    const cursorMdc = `---
description: "BrainDB Cognitive Working Memory & GraphRAG Gateway Directives"
alwaysApply: true
---

${rulesContent}`;
    writeFileSafe(path.join(targetDir, '.cursor', 'rules', 'braindb.mdc'), cursorMdc, force);
    writeFileSafe(path.join(targetDir, '.cursor', 'mcp.json'), standardMcp, force);
  }

  if (clientNorm === 'claude' || clientNorm === 'all') {
    console.log('\n4. Installing Claude Code & Claude Desktop Rules:');
    writeFileSafe(path.join(targetDir, 'CLAUDE.md'), rulesContent, force);
    writeFileSafe(path.join(targetDir, '.claude', 'rules', 'braindb.md'), rulesContent, force);
  }

  if (clientNorm === 'antigravity' || clientNorm === 'all') {
    console.log('\n5. Installing Google Antigravity Rules & Skills:');
    const agyRule = `---
trigger: always_on
description: "BrainDB Cognitive Memory Harness & Anti-Amnesia Protocol"
---

${rulesContent}`;
    writeFileSafe(path.join(targetDir, '.agents', 'rules', 'braindb.md'), agyRule, force);
    if (skillContent) {
      writeFileSafe(path.join(targetDir, '.agents', 'skills', 'braindb-memory', 'SKILL.md'), skillContent, force);
    }
    if (toolsApiContent) {
      writeFileSafe(path.join(targetDir, '.agents', 'skills', 'braindb-memory', 'references', 'mcp_tools_api.md'), toolsApiContent, force);
    }
  }

  if (clientNorm === 'windsurf' || clientNorm === 'all') {
    console.log('\n6. Installing Windsurf Rules & MCP Config:');
    const windsurfRule = `---
trigger: always_on
description: "BrainDB Cognitive Working Memory Directives"
---

${rulesContent}`;
    writeFileSafe(path.join(targetDir, '.windsurf', 'rules', 'braindb.md'), windsurfRule, force);
    writeFileSafe(path.join(targetDir, '.windsurf', 'mcp_config.json'), windsurfMcp, force);
  }

  console.log('\n7. Installing Standard Workspace .mcp.json:');
  writeFileSafe(path.join(targetDir, '.mcp.json'), standardMcp, force);

  console.log('\n================================================================');
  console.log(`✓ BrainDB rules & MCP configured for [${clientNorm.toUpperCase()}]!`);
  if (clientNorm === 'claude' || clientNorm === 'all') {
    console.log(`  Claude Desktop bridge: npx -y mcp-remote ${sseUrl} --header "Authorization: Bearer ${formattedKey}"`);
  }
  console.log('================================================================\n');
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  if (command === '--version' || command === '-v') {
    console.log(`braindb-mcp v${VERSION}`);
    process.exit(0);
  }

  if (command === 'init') {
    runInit(args.slice(1));
  } else {
    runInit(args);
  }
}

main();
