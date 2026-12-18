<!-- mcp-name: io.github.bodepudimuneendra-netizen/braindb-mcp -->

# braindb-mcp — FastMCP CLI & Agent Memory Bundle for BrainDB Cloud

[![npm](https://img.shields.io/npm/v/braindb-mcp?color=06B6D4)](https://www.npmjs.com/package/braindb-mcp)
[![PyPI](https://img.shields.io/pypi/v/braindb-mcp?color=2563EB)](https://pypi.org/project/braindb-mcp/)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-Published-10B981)](https://registry.modelcontextprotocol.io)
[![FastMCP SSE](https://img.shields.io/badge/FastMCP-SSE%20Live-06B6D4)](https://braindb.tech/docs)
[![License](https://img.shields.io/badge/License-Apache%202.0-10B981)](./LICENSE)

**Live Control Plane:** [braindb.tech](https://braindb.tech/) · **MultiVoice (Waitlist):** [braindb.tech/multivoice](https://braindb.tech/multivoice) · **npm:** [npmjs.com/package/braindb-mcp](https://www.npmjs.com/package/braindb-mcp) · **PyPI:** [pypi.org/project/braindb-mcp](https://pypi.org/project/braindb-mcp/) · **Benchmarks:** [braindb.tech/benchmarks](https://braindb.tech/benchmarks) · **31-Tool Docs:** [braindb.tech/docs](https://braindb.tech/docs) · **For AI Agents:** [braindb.tech/for-ai](https://braindb.tech/for-ai) · **Compare:** [braindb.tech/vs](https://braindb.tech/vs)

`braindb-mcp` connects Cursor, Claude Code, Claude Desktop, VS Code, Windsurf, and Google Antigravity to **[BrainDB Cloud](https://braindb.tech/)** over Server-Sent Events (`https://mcp.braindb.tech/mcp/sse`). Nothing heavy runs on your laptop — the CLI configures your IDE MCP endpoint and installs lean agent rule files (`AGENTS.md`, `.cursor/rules/braindb.mdc`, `CLAUDE.md`, `.github/copilot-instructions.md`) so your coding assistant checks live task state before touching source code.

---

## Why BrainDB Cloud Exists (vs. `dimknaf/braindb` & `brainmcp.dev`)

Several separate open-source projects show up when searching "braindb", "brain db", or "brain-mcp", and they solve completely different problems:

- **`brainmcp.dev` (`mordechaipotash/brain-mcp`)** archives local Claude Code / Codex JSONL transcripts into local DuckDB on a single workstation with 7 search/backup tools.
- **`dimknaf/braindb`** is a self-hosted Rust and PostgreSQL personal knowledge base (`supports`, `contradicts`, temporal decay).
- **`braindb.tech` (BrainDB Cloud, this repo's hosted gateway)** gives agents and multi-machine IDEs a shared Neo4j cognitive memory layer over **31 FastMCP tools**: a sub-15ms hot working-memory gate (`ACTIVE_TASK`, `USER_PREF`), Warm task ring buffers, cold HNSW + codebase AST caller/callee graphs (`KNOWLEDGE`), and Encrypted Cloud Vault BYOK (0% LLM markup) + BYODB Neo4j isolation.

Skip BrainDB Cloud if air-gapped compliance blocks outbound SSE calls and you just want local transcript grep on one laptop. Choose BrainDB Cloud when work spans machines, requires multi-hop relational retrieval across large document sets, or loses context mid-session during compaction. See the full breakdown at [braindb.tech/vs](https://braindb.tech/vs).

---

## 30-Second Quickstart

```bash
# Interactive wizard (Node.js)
npx braindb-mcp init --api-key bdb_live_YOUR_API_KEY
yarn dlx braindb-mcp init --api-key bdb_live_YOUR_API_KEY

# Standalone Python CLI
pip install braindb-mcp && braindb-mcp init --api-key bdb_live_YOUR_API_KEY
```

### Target One Editor Non-Interactively

```bash
npx braindb-mcp init --client cursor --api-key bdb_live_YOUR_API_KEY
npx braindb-mcp init --client claude --api-key bdb_live_YOUR_API_KEY
npx braindb-mcp init --client vscode --api-key bdb_live_YOUR_API_KEY
npx braindb-mcp init --client windsurf --api-key bdb_live_YOUR_API_KEY
npx braindb-mcp init --client antigravity --api-key bdb_live_YOUR_API_KEY
```

Existing IDE configs and rule files are skipped unless `--force` is passed, and generated MCP entries point to `https://mcp.braindb.tech/mcp/sse`. Full manual JSON examples for every client live at [braindb.tech/docs](https://braindb.tech/docs).

---

## Measured Benchmark Results

Pure cosine similarity breaks when answers span multiple files or later user corrections supersede early facts. Wiring Neo4j entity links and deterministic hot slots behind FastMCP produced these numbers (see [BENCHMARKS.md](./BENCHMARKS.md) and [braindb.tech/benchmarks](https://braindb.tech/benchmarks)):

| Suite | Judge / Model | BrainDB Score | Reference Baseline | Gain |
| :--- | :--- | :--- | :--- | :--- |
| **GraphRAG Bench (Novel)** | `GPT-4o-mini` | **89.5%** | FalkorDB `66.09%` | `+23.41 pts` |
| **ZeroSets Atlas v0** | `Gemini 2.5 Flash` | **87.4%** | ZeroSets `66.00%` | `+21.40 pts` |
| **LegalBench RAG (R@1)** | `GPT-4o-mini` | **65.67%** | Vector baseline `4.94%` | `+60.73 pts` |
| **LongMemEval v2** | `GPT-5.6 Luna` | **75.83%** | OpenAI Codex `69.30%` | `+6.53 pts` |
| **PrecisionMemBench v4** | `GPT-4o-mini` | **93% (83/89)** | Prior pipeline `87.6%` | `+5.40 pts` |

On PrecisionMemBench v4 over FastMCP SSE gateway, 83/89 adversarial cases passed; the 6 remaining misses occurred on ambiguous cross-turn pronouns sharing a `project_id` without explicit entity grounding. Separating deterministic state (`ACTIVE_TASK`) from semantic retrieval (`KNOWLEDGE`) prevents fuzzy vector search from guessing task completion.

---

## BrainDB MultiVoice (Early Access Waitlist)

[BrainDB MultiVoice](https://braindb.tech/multivoice) extends BrainDB Cloud with single-microphone, far-field multi-speaker transcription (`Cohere-Transcribe-2.0` 4-bit + streaming acoustic identity mux, running inside `~1.7 GB` ASR inference VRAM on a single `8 GB` GPU) feeding structured turns directly into Neo4j GraphRAG:

- **Friend-Proof Voice Prompting & Multi-Dictation:** Prompt LLMs or coding agents even when people talk nearby or interrupt, and cleanly attribute simultaneous multi-person dictation.
- **Physical Room Reconstruction:** Virtual calls already separate audio tracks—physical rooms, depositions, and table discussions have one microphone. MultiVoice reconstructs chronological speaker order and overlaps for up to 8 speakers.
- **Group Discussions With AI Agents:** Let autonomous agents follow multi-party meetings and commit speaker decisions straight into GraphRAG.
- **NOTSOFAR-1 Small-SDM (Full 160-Clip / 80-Meeting / 235,560-Word Eval):** **`24.19% tcpWER`** / **`22.92% cpWER`** (`31.51% SISO WER`) with only **`2` false-alarm speakers** across `758` scored speakers (`5`-meeting subset: `18.12% tcpWER` offline / `18.55% tcpWER` live streaming), plus SWGDE-aligned SHA-256 WAV and RTTM/SRT/JSON forensic exports.

Hosted MultiVoice GPU access and self-hosted `8 GB` GPU Docker pilots are onboarding via waitlist — [create a free BrainDB Cloud account to reserve your waitlist spot](https://braindb.tech/?waitlist=multivoice#auth-form-heading).

---

## Included Agent Guidance Bundle & 31 FastMCP Tools

Agents shouldn't burn prompt context pasting every tool signature at startup. This bundle uses progressive disclosure:

1. **[`rules.md`](./rules.md) / [`AGENTS.md`](./AGENTS.md)** — Always-on startup rules: query `ACTIVE_TASK` and `USER_PREF` in <15 ms (0 tokens) and gate file edits behind `start_spec_task`.
2. **[`SKILL.md`](./SKILL.md)** — Execution recipes for Turn 1 recovery, multi-hop retrieval, and AST code lookup.
3. **[`instructions.md`](./instructions.md)** — Spec SHA-256 verification and `sync_and_complete_task` commit workflow.
4. **[`mcp_tools_api.md`](./mcp_tools_api.md)** — Full parameter reference for all 31 FastMCP tools (ingestion, GraphRAG retrieval, code ASTs, hot working memory, episodic belief revision, and encrypted BYOK/BYODB vault management), fetched only when needed.

---

## Repository Scope Notice

This public repository contains the Apache-2.0 licensed client CLI (`bin/cli.js`, `braindb_mcp/cli.py`), IDE templates, rule/skill markdown bundle, and public benchmark documentation for BrainDB Cloud ([braindb.tech](https://braindb.tech/)). Hosted backend gateway services remain in BrainDB Cloud's private infrastructure.
