# MCP Tools API Deep Reference (All 31 FastMCP Tools)

This document provides complete parameter definitions, return types, and usage guidance for all 31 BrainDB FastMCP tools.

---

## 1. `upsert_slot_fact`
*   **Purpose:** Atomically upsert a single key-value working-memory fact with bi-temporal versioning and automatic supersession tracking.
*   **Signature:**
    ```python
    upsert_slot_fact(key: str, value: str, layer: str = "ACTIVE_TASK", project_name: str | None = None) -> str
    ```
*   **Parameters:**
    *   `key`: Canonical key string with prefix (e.g. `task:auth:jwt`, `pref:verbosity`).
    *   `value`: Current value string (e.g. `in_progress`, `DONE`, `concise`).
    *   `layer`: Canonical working-memory layer (`ACTIVE_TASK`, `USER_PREF`).
    *   `project_name`: Name of project (required for `ACTIVE_TASK`).
*   **Latency:** 5–20ms.

---

## 2. `upsert_slot_facts_batch`
*   **Purpose:** Atomically register multiple working-memory facts in a single network round-trip.
*   **Signature:**
    ```python
    upsert_slot_facts_batch(facts: list[dict], project_name: str | None = None) -> str
    ```
*   **Payload Format:**
    ```json
    [
      {"key": "task:auth", "value": "status: active", "layer": "ACTIVE_TASK"},
      {"key": "task:auth:jwt", "value": "status: ready", "layer": "ACTIVE_TASK"}
    ]
    ```
*   **Latency:** 5–20ms.

---

## 3. `get_hot_layer`
*   **Purpose:** Fetch all active facts for a specified working-memory or warm buffer layer (<20ms direct lookup).
*   **Signature:**
    ```python
    get_hot_layer(layer: str = "ACTIVE_TASK", project_name: str | None = None) -> list[dict[str, Any]]
    ```
*   **Supported Layers:** `ACTIVE_TASK`, `USER_PREF`, `COMMUNITY_SUMMARY`, `WARM_TASK`, `WARM_ARCHIVE`.
*   **Output:** JSON list mapping active key-value facts with validity timestamps.

---

## 4. `add_graph_relationships`
*   **Purpose:** Insert explicit domain entities and directed edges into the knowledge graph. Accepts entities as names or dictionary objects.
*   **Signature:**
    ```python
    add_graph_relationships(entities: list[dict | str], relationships: list[dict], project_name: str | None = None) -> str
    ```
*   **Relationship Format:**
    ```json
    {
      "source": "Task_Auth",
      "target": "Task_Crypto",
      "type": "DEPENDS_ON",
      "properties": {"criticality": "high"}
    }
    ```

---

## 5. `log_episode`
*   **Purpose:** Fast enqueue of episodic conversation turns and agent events into the graph, with optional entity and chunk linkages.
*   **Signature:**
    ```python
    log_episode(message: str, topics: list[str] | None = None, project_name: str | None = None, user_id: str | None = None, entity_names: list[str] | None = None, chunk_ids: list[str] | None = None) -> str
    ```

---

## 6. `ingest_context`
*   **Purpose:** Ingest hierarchical Markdown documents, code, or specs into `KNOWLEDGE`. Generates hierarchical chunks, vector embeddings, entities, and semantic index links.
*   **Signature:**
    ```python
    ingest_context(text: str, layer: str = "KNOWLEDGE", project_name: str | None = None, file_path: str | None = None) -> str
    ```
*   **Bi-Temporal Detection:** Supplying `file_path` enables SHA-256 hash checks; skips unchanged files and invalidates stale chunks if changed.

---

## 7. `query_semantic_layer`
*   **Purpose:** Fast vector retrieval filtered strictly to specified semantic layers.
*   **Signature:**
    ```python
    query_semantic_layer(query: str = "", layers: list[str] | str = "KNOWLEDGE", project_name: str | None = None, top_k: int = 20, update_access_stats: bool = True) -> str
    ```
*   **Latency:** 100–250ms.
*   **Side-effect:** Optionally updates retrieval recency metadata on returned chunks.

---

## 8. `query_graph`
*   **Purpose:** Relational Multi-Hop GraphRAG Traversal combining hybrid vector search, subgraph expansion, hierarchical document context, semantic reranking, and grounded answer synthesis.
*   **Signature:**
    ```python
    query_graph(question: str, project_name: str | None = None, max_depth: int = 4, sota_mode: str = "ultimate", audit_mode: bool = False, user_id: str | None = None, scopes: list[str] | None = None) -> str
    ```
*   **Latency:** 800ms–1.8s.
*   **Side-effect:** Updates retrieval recency metadata on returned chunks.

---

## 9. `resolve_and_link_entities`
*   **Purpose:** Semantic entity resolution and equivalence graph linking across project entities.
*   **Signature:**
    ```python
    resolve_and_link_entities(entities: list[str], similarity_threshold: float | None = None, project_name: str | None = None) -> str
    ```
*   **Latency:** <20ms.

---

## 10. `run_sleep_consolidation`
*   **Purpose:** Background memory consolidation cycle. Prunes orphaned temporary entities older than the configured retention period and refreshes memory retention state.
*   **Signature:**
    ```python
    run_sleep_consolidation(project_name: str | None = None, min_age_seconds: int | None = None) -> str
    ```
*   **Latency:** Background / 5–25s.

---

## 11. `ingest_codebase_graph`
*   **Purpose:** Deterministic AST extraction of files, classes, functions, and their dependency relationships into the project code graph.
*   **Signature:**
    ```python
    ingest_codebase_graph(directory_path: str, project_name: str | None = None) -> str
    ```
*   **Latency:** 2–7s for whole repositories.

---

## 12. `query_code_graph`
*   **Purpose:** Query incoming callers, outgoing callees, line ranges, signatures, and linked documentation for any function or class symbol.
*   **Signature:**
    ```python
    query_code_graph(symbol_name: str, depth: int = 2, project_name: str | None = None) -> str
    ```
*   **Latency:** 40–120ms.

---

## 13. `build_hierarchical_communities`
*   **Purpose:** Builds a multi-level hierarchical community index across project modules using your configured summary model, and caches the architectural overview in `COMMUNITY_SUMMARY`.
*   **Signature:**
    ```python
    build_hierarchical_communities(project_name: str | None = None) -> str
    ```
*   **Latency:** 10–30s.

---

## 14. `hierarchical_community_search`
*   **Purpose:** Coarse-to-fine top-down search across architectural summaries, module clusters, entities, and code symbols without LLM token overhead.
*   **Signature:**
    ```python
    hierarchical_community_search(query: str, beam_width: int = 3, project_name: str | None = None) -> str
    ```
*   **Latency:** 120–250ms.

---

## 15. `reinforce_memory`
*   **Purpose:** Reinforces salience and retention priority on frequently traversed chunks and entities so key context remains prioritized during retrieval.
*   **Signature:**
    ```python
    reinforce_memory(chunk_ids: list[str] | None = None, entity_names: list[str] | None = None, project_name: str | None = None) -> str
    ```
*   **Latency:** 10–30ms.

---

## 16. `archive_completed_tasks`
*   **Purpose:** Consolidate and retire completed tasks from `ACTIVE_TASK` into the Warm task buffer (`WARM_TASK` / `WARM_ARCHIVE`) without duplicating task entries into Cold `KNOWLEDGE` storage.
*   **Signature:**
    ```python
    archive_completed_tasks(project_name: str | None = None) -> str
    ```
*   **Latency:** 10–25ms.

---

## 17. `start_spec_task`
*   **Purpose:** Non-blocking task initiation (<15ms, 0 token cost). Reads and validates the Markdown specification file on disk (`specs/<feature>.md`), verifies heading discipline and checklist structure, and registers `in_progress` in `ACTIVE_TASK`. Opens the task execution gate immediately without blocking on Cold ingestion.
*   **Signature:**
    ```python
    start_spec_task(
        spec_path: str,
        task_key: str | None = None,
        project_name: str | None = None,
        initial_status: str = "in_progress"
    ) -> str
    ```
*   **Parameters:**
    *   `spec_path`: Relative or absolute path to the workspace Markdown spec file (e.g. `specs/auth.md`).
    *   `task_key`: Optional explicit key for working memory (defaults to `task:<feature_name>`).
    *   `project_name`: Isolation boundary project name.
    *   `initial_status`: Status string recorded in working memory (default: `in_progress`).
*   **Latency:** 5–15ms.

---

## 18. `sync_and_complete_task`
*   **Purpose:** Single-Ingest Commit Gate. Enforces that 100% of checklist items in the Markdown spec on disk are marked completed (`- [x]`). Ingests the finished spec into `KNOWLEDGE` **once**, retires the active task into Warm memory, and records an atomic provenance link to the ingested specification. Zero duplication, zero drift.
*   **Signature:**
    ```python
    sync_and_complete_task(
        spec_path: str,
        task_key: str | None = None,
        project_name: str | None = None,
        require_all_checked: bool = True,
        summary: str | None = None,
        retire_now: bool = True
    ) -> str
    ```
*   **Parameters:**
    *   `spec_path`: Relative or absolute path to the completed workspace Markdown spec file.
    *   `task_key`: Optional explicit key of the active task to retire (auto-derived from spec if omitted).
    *   `project_name`: Isolation boundary project name.
    *   `require_all_checked`: If True, raises validation error if any `- [ ]` unchecked item remains.
    *   `summary`: Optional brief completion summary for the provenance record.
    *   `retire_now`: If True (default), retires the task immediately to `WARM_TASK`.
*   **Latency:** 15–30ms (task retirement & validation) + single Cold spec ingestion.

---

## 19. `health_check`
*   **Purpose:** Diagnostic tool that pings the Neo4j connection pool, measures query round-trip latency, and validates active LLM/embedding models.
*   **Signature:**
    ```python
    health_check() -> dict[str, Any]
    ```
*   **Latency:** 5–15ms.

---

## 20. `reconcile_spec_task`
*   **Purpose:** Bidirectional Spec Reconciliation. Compares the live disk spec against the stored SHA-256 fingerprint, auto-registers user-added checklist items as `TODO`, and refreshes the fingerprint cleanly.
*   **Signature:**
    ```python
    reconcile_spec_task(spec_path: str, task_key: str | None = None, project_name: str | None = None) -> str
    ```
*   **Latency:** <15ms.

---

## 21. `initialize_project_layers`
*   **Purpose:** Pre-initializes the canonical 5-layer cognitive schema container nodes (`ACTIVE_TASK`, `USER_PREF`, `WARM_TASK`, `WARM_ARCHIVE`, `KNOWLEDGE`) for a project namespace.
*   **Signature:**
    ```python
    initialize_project_layers(project_name: str | None = None) -> str
    ```
*   **Latency:** 10–25ms.

---

## 22. `ingest_corpus`
*   **Purpose:** Universal whole-corpus ingestion for a single document file or an entire directory. Coordinates document parsing, cross-document entity linking, community indexing, and semantic shortcut pointers.
*   **Signature:**
    ```python
    ingest_corpus(file_path: str, project_id: str | None = None, corpus_type: str = "general") -> str
    ```
*   **Latency:** Staged (sub-second per file; 5–15s for batches).

---

## 23. `ingest_raw_text`
*   **Purpose:** Ingests raw markdown or plaintext strings directly into BrainDB with hierarchical chunking, entity extraction, and shortcut pointer generation.
*   **Signature:**
    ```python
    ingest_raw_text(text: str, doc_id: str, title: str | None = None, project_id: str | None = None, corpus_type: str = "general", layer: str = "KNOWLEDGE") -> str
    ```
*   **Latency:** 1–3s.

---

## 24. `query_brain_db`
*   **Purpose:** Unified Relational GraphRAG Retrieval with dynamic token budget packing. Combines hybrid vector and graph search with semantic reranking and grounded answer synthesis.
*   **Signature:**
    ```python
    query_brain_db(
        query: str,
        project_id: str | None = None,
        budget_ceiling: int | None = None,
        audit_mode: bool = False,
        max_depth: int | None = None,
        user_id: str | None = None,
        scopes: list[str] | None = None
    ) -> str
    ```
*   **Latency:** 800ms–1.8s.

---

## 25. `audit_epistemic_revisions`
*   **Purpose:** Audits active epistemic amendments, controlling chunks, and superseded provisions across the project knowledge graph.
*   **Signature:**
    ```python
    audit_epistemic_revisions(project_id: str | None = None, doc_id: str | None = None, project_name: str | None = None) -> list[dict[str, Any]]
    ```
*   **Latency:** 20–60ms.

---

## 26. `compute_bottom_pointers`
*   **Purpose:** Computes and persists forward semantic shortcuts for leaf chunks across non-adjacent sections.
*   **Signature:**
    ```python
    compute_bottom_pointers(project_name: str | None = None, threshold: float | None = None, top_k: int = 5) -> dict[str, Any]
    ```
*   **Latency:** 1–3s.

---

## 27. `compute_bottom_reverse_pointers`
*   **Purpose:** Computes and persists reverse semantic shortcuts with cross-document diversity filtering.
*   **Signature:**
    ```python
    compute_bottom_reverse_pointers(project_name: str | None = None, cap: int | None = None, cross_doc_diversity: bool = True) -> dict[str, Any]
    ```
*   **Latency:** 1–2s.

---

## 28. `get_bottom_pointers`
*   **Purpose:** Queries forward and reverse semantic shortcuts for a specific chunk.
*   **Signature:**
    ```python
    get_bottom_pointers(chunk_id: str, project_name: str | None = None) -> dict[str, Any]
    ```
*   **Latency:** 10–25ms.

---

## 29. `manage_vault_credentials`
*   **Purpose:** Inspect, test, or update BYOK / BYODB credentials and multi-model pipeline routing over MCP (requires agent vault management permission enabled in dashboard settings).
*   **Signature:**
    ```python
    manage_vault_credentials(
        action: str = "get",
        llm_provider: str | None = None,
        llm_model: str | None = None,
        extractor_model: str | None = None,
        summary_model: str | None = None,
        reranker_model: str | None = None,
        llm_api_key: str | None = None,
        neo4j_uri: str | None = None,
        neo4j_user: str | None = None,
        neo4j_password: str | None = None,
        neo4j_database: str | None = None
    ) -> dict[str, Any]
    ```
*   **Actions:** `'get'`, `'test'`, `'update'`.

---

## 30. `manage_agent_keys`
*   **Purpose:** List, create, or revoke scoped FastMCP API keys (`bdb_live_...`) for connected AI agents (requires agent vault management permission enabled in dashboard settings for mutations).
*   **Signature:**
    ```python
    manage_agent_keys(
        action: str = "list",
        name: str | None = None,
        key_id: str | None = None
    ) -> dict[str, Any]
    ```
*   **Actions:** `'list'`, `'create'`, `'revoke'`.

---

## 31. `get_account_telemetry`
*   **Purpose:** Retrieve account tier, rate-limit burst/refill capacity, active key count, 30-day invocation counts, average latency, and recent audit logs.
*   **Signature:**
    ```python
    get_account_telemetry() -> dict[str, Any]
    ```
*   **Latency:** 10–30ms.
