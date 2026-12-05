/**
 * BrainDB FastMCP Node SDK & Path Provider
 * Package: braindb-mcp
 */

const path = require('path');
const fs = require('fs');

function formatBearerHeader(apiKey = 'YOUR_API_KEY') {
  const token = apiKey.startsWith('bdb_') ? apiKey : `bdb_live_${apiKey}`;
  return `Bearer ${token}`;
}

module.exports = {
  version: '1.0.0',
  paths: {
    agents: path.resolve(__dirname, 'AGENTS.md'),
    rules: path.resolve(__dirname, 'rules.md'),
    skill: path.resolve(__dirname, 'SKILL.md'),
    instructions: path.resolve(__dirname, 'instructions.md'),
    toolsApi: path.resolve(__dirname, 'mcp_tools_api.md'),
    templates: path.resolve(__dirname, 'templates')
  },
  getRules() {
    return fs.readFileSync(this.paths.rules, 'utf-8');
  },
  getAgents() {
    return fs.readFileSync(this.paths.agents, 'utf-8');
  },
  getSkill() {
    return fs.readFileSync(this.paths.skill, 'utf-8');
  },
  getInstructions() {
    return fs.readFileSync(this.paths.instructions, 'utf-8');
  },
  getToolsApi() {
    return fs.readFileSync(this.paths.toolsApi, 'utf-8');
  },
  getCursorConfig(apiKey = 'YOUR_API_KEY', url = 'https://mcp.braindb.tech/mcp/sse') {
    return {
      mcpServers: {
        braindb: {
          url,
          headers: {
            Authorization: formatBearerHeader(apiKey)
          }
        }
      }
    };
  },
  getClaudeDesktopConfig(apiKey = 'YOUR_API_KEY', url = 'https://mcp.braindb.tech/mcp/sse') {
    return {
      mcpServers: {
        braindb: {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            url,
            '--header',
            `Authorization: ${formatBearerHeader(apiKey)}`
          ]
        }
      }
    };
  },
  getVscodeConfig(apiKey = 'YOUR_API_KEY', url = 'https://mcp.braindb.tech/mcp/sse') {
    return {
      servers: {
        braindb: {
          type: 'sse',
          url,
          headers: {
            Authorization: formatBearerHeader(apiKey)
          }
        }
      }
    };
  },
  getWindsurfConfig(apiKey = 'YOUR_API_KEY', url = 'https://mcp.braindb.tech/mcp/sse') {
    return {
      mcpServers: {
        braindb: {
          serverUrl: url,
          headers: {
            Authorization: formatBearerHeader(apiKey)
          }
        }
      }
    };
  }
};
