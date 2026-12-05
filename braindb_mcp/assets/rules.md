# BrainDB Universal AI Agent Rules Directive (rules.md)

Universal operational directives compatible with ANY development environment, editor, IDE, or autonomous AI coding agent connecting via FastMCP.

---

## 🧭 Navigation Map: What to Read, When to Read It, and For What

| Document | When to Read | Purpose / What It Contains |
| :--- | :--- | :--- |
| **`rules.md` / `AGENTS.md`** | **Turn 1 (Always Active)** | Core operating rules, DOs/DON'Ts, pre-commitment gate, and decision ladder. |
| **`SKILL.md`** | **Before Executing Tasks** | Step-by-step tool recipes: Turn 1 rehydration, multi-hop GraphRAG, and AST navigation. |
| **`instructions.md`** | **When Managing Spec Tasks** | The deterministic 3-step lifecycle: spec hash verification, slot transitions, commit gate. |
| **`mcp_tools_api.md`** | **On-Demand (When Calling Tools)** | Deep reference: parameter schemas, payloads, and return types for all 31 FastMCP tools. |
| **`README.md`** | **Onboarding & Setup** | Quickstart setup for Cursor, Claude Desktop, Antigravity, and verified SOTA benchmarks. |

> [!TIP]
> **Token Optimization:** Never proactively read all of `mcp_tools_api.md` into context. Read `rules.md` at startup, refer to `SKILL.md` for recipes, and inspect `mcp_tools_api.md` only on-demand when calling a specific tool.

---

## ⚡ Core Operating Directives (Mandatory on Every Turn)

You are connected to BrainDB via 31 FastMCP tools. You must enforce these operational rules across all turns:

1. **Pre-Commitment Specification (`specs/<task>.md`):**
   - Before editing code or creating scripts for any multi-step task, author `specs/<task>.md` with strict heading hierarchy (`#`, `##`, `###`) and task checkboxes (`- [ ] Task`).
   - Immediately call `start_spec_task(spec_path, task_key, project_name)` to pre-commit 100% of tasks into Hot Layer (`ACTIVE_TASK`) as `TODO` slots.

2. **Dual-Track Execution Gate:**
   - NEVER touch code without transitioning the active subtask from `TODO` to `in_progress` via `upsert_slot_fact`.
   - When finished with each step, mark `DONE` via `upsert_slot_fact` AND check off `- [x]` in `specs/<task>.md`.

3. **Single-Ingest Commit Gate (`sync_and_complete_task`):**
   - When all subtasks are finished, call `sync_and_complete_task`.
   - Ingests the spec into Cold `KNOWLEDGE` once, retires the task to Warm memory with provenance linkage, and guarantees zero amnesia.

4. **Zero Cold Task Duplication:**
   - Active tasks retire strictly: `HOT -> WARM (cap=50) -> WARM_ARCHIVE (cap=100) -> Pruned`.
   - Tasks STOP at Warm and are NEVER duplicated as synthetic chunks in Cold storage.

5. **Mandatory Grounding:**
   - Ground active tasks and preferences via `get_hot_layer("ACTIVE_TASK" | "USER_PREF")`.
   - Ground code navigation via `query_code_graph(symbol_name)`.
   - Ground complex queries via `query_graph(question, project_name)`.
