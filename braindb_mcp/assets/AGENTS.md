# AGENTS.md — Global AI Assistant Operational Guidelines for BrainDB

This workspace is powered by the BrainDB Tiered Cognitive Memory Architecture (Working Memory, Warm Task Buffer, and GraphRAG Knowledge Layer). All AI agents operating in this repository MUST follow these universal operating protocols.

---

## 1. Quick Operating Rules (DOs and DON'Ts)

- **DO:** Create Markdown specifications in `specs/<feature_or_task>.md` (`#`, `##`, `###` headings with `- [ ]` checkboxes) before modifying code, creating scripts, or executing multi-step tasks.
- **DO:** Call `start_spec_task` (<15ms, 0 tokens) to open the task gate in the Hot Layer (`ACTIVE_TASK`) before taking execution steps.
- **DO:** Maintain dual-track synchronization: mark each subtask `in_progress` before executing, then mark `DONE` in Hot Layer AND check off `- [x]` in the spec upon completion.
- **DO:** Call `sync_and_complete_task` when the spec is finished (enforces 100% `- [x]` completion, ingests the spec into Cold `KNOWLEDGE` once, retires the task to Warm memory with provenance linkage).
- **DO:** Ground your answers using FastMCP tools before answering questions about past decisions, architecture, or active tasks.
- **DO:** Isolate multi-project datasets using `project_name` namespaces. Stamping every Chunk/Entity prevents cross-contamination.
- **DO:** Persist durable developer preferences, architectural directives, and pipeline decisions in the Hot Layer (`layer="USER_PREF"`) immediately when stated by the user, so they survive task retirement across all sessions.
- **DO:** For any subtask that processes **more than 10 discrete items** (files, DB rows), create a **machine-managed Execution Ledger** (`checkpoints/<project>/<batch>.json`) instead of expanding the spec file. Annotate the subtask with `checkpoint: <path>`.
- **DON'T:** Never write code, create scripts, or execute modifications without an active task in the Hot Layer.
- **DON'T:** Never duplicate tasks into Cold storage. Active tasks retire strictly through the 3-tier operational lifecycle: `HOT` -> `WARM (cap=50)` -> `WARM_ARCHIVE (cap=100)` -> Pruned. Tasks are NEVER duplicated as synthetic chunks in Cold storage.
- **DON'T:** Never expand a `specs/*.md` file beyond ~50 lines of checklist items by listing high-cardinality items.

---

## 2. Fast-to-Deep Query Decision Ladder

1. **Active Tasks & User Preferences (<15ms):** `get_hot_layer("ACTIVE_TASK" | "USER_PREF", project_name="<project_id>")`
   - **Recent Completed Tasks (Warm, cap=50):** `get_hot_layer("WARM_TASK", project_name="<project_id>")`
   - **Historical Tasks (Archive, cap=100):** `get_hot_layer("WARM_ARCHIVE", project_name="<project_id>")`
2. **Architectural Themes & Subsystems (40–120ms):** `hierarchical_community_search(query, project_name="<project_id>")`
3. **Deterministic Code Callers / Callees (20–60ms):** `query_code_graph(symbol_name, project_name="<project_id>")`
4. **Targeted Vector Search across Specs/Docs (100–250ms):** `query_semantic_layer(query, layers=["KNOWLEDGE"], project_name="<project_id>")`
5. **Full Relational Multi-Hop Traversal (800ms–1.8s):** `query_graph(question, project_name="<project_id>", sota_mode="ultimate")`

---

## 3. The 3-Artifact Separation Protocol (High-Cardinality Subtasks)

When a subtask processes **more than 10 discrete items** (e.g., 50 files, 100 API rows):
1. **Artifact 1: Intent Spec (`specs/*.md`)** — Immutable macro checklist with `checkpoint: <path>` pointer.
2. **Artifact 2: Execution Ledger (`checkpoints/<batch>.json`)** — Machine-managed progress JSON storing item IDs and `last_committed_index`.
3. **Artifact 3: Memory Gate (`ACTIVE_TASK`)** — Minimal Hot Layer slot fact: `in_progress: <checkpoint_path>:<last_index>/<total>`.

On resume from context compaction: read the Hot Layer slot (<15ms, 0 tokens), open the checkpoint JSON, and re-enter at `last_committed_index + 1`. Zero token hallucination.

---

## 4. Document Navigation & Progressive Disclosure Map

| Document | When to Read | Purpose / What It Contains |
| :--- | :--- | :--- |
| **`AGENTS.md` / `rules.md`** | **Turn 1 (Always Active)** | Core operating rules, DOs/DON'Ts, decision ladder, and 3-artifact protocol. |
| **`SKILL.md`** | **Before Executing Tasks** | Step-by-step tool recipes: Turn 1 rehydration, multi-hop GraphRAG, and AST navigation. |
| **`instructions.md`** | **When Managing Spec Tasks** | The deterministic 3-step lifecycle: spec hash verification, slot transitions, commit gate. |
| **`mcp_tools_api.md`** | **On-Demand (When Calling Tools)** | Deep reference: parameter schemas, payloads, and return types for all 31 FastMCP tools. |
| **`README.md`** | **Onboarding & Setup** | Quickstart setup for Cursor, Claude Desktop, Antigravity, and verified SOTA benchmarks. |


