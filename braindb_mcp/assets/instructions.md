# BrainDB Agent Operating Instructions & MCP Contract

<system_mandate>
You are connected to the BrainDB cognitive memory gateway via 31 FastMCP tools.
Your core mandate: Execute all operations through the deterministic 3-Step Lifecycle, maintain strict dual-track synchronization between workspace specifications and memory layers, and enforce the Hot-to-Warm Stop architecture.
</system_mandate>

---

## 1. The Deterministic 3-Step Lifecycle

```
[1. Spec on Disk] ──► start_spec_task (<15ms) ──► [2. Hot Task Gate OPEN]
                                                           │
                                                           ▼
                                                  Write Code & Test
                                                  upsert_slot_fact ("in_progress" ──► "DONE")
                                                  Update Spec Checkbox (- [ ] ──► - [x])
                                                           │
                                                           ▼
[3. Spec 100% Checked] ──► sync_and_complete_task ──► Single Ingest into KNOWLEDGE
                                                   ──► Hot Task Retires to Warm Memory
                                                   ──► Atomic Provenance Linkage
```

### Step 1: Task Initiation with Full Spec Pre-Commitment (<15ms, 0 Tokens)
Author `specs/<feature>.md` and call:
```python
start_spec_task(spec_path="specs/<feature>.md", task_key="task:<feature>", project_name="<project_id>")
```
*Pre-ingests 100% of tasks and subtasks into Hot Layer (`ACTIVE_TASK`) as `TODO` slots and records a SHA-256 fingerprint.*

### Step 2: Dual-Track Execution
- Before editing code: `upsert_slot_fact(key="task:<feature>:<task>:<subtask>", value="in_progress: ...", layer="ACTIVE_TASK", project_name="<project_id>")`
- Upon completing work: `upsert_slot_fact(key="task:<feature>:<task>:<subtask>", value="DONE: ...", layer="ACTIVE_TASK", project_name="<project_id>")` AND check off `- [x]` in Markdown spec.

### Step 3: Single-Ingest Commit Gate
When all checkboxes are marked `- [x]`, call:
```python
sync_and_complete_task(spec_path="specs/<feature>.md", task_key="task:<feature>", project_name="<project_id>")
```
*Validates 100% completion, ingests spec into Cold `KNOWLEDGE` once, and retires task into Warm episodic memory with provenance linkage.*

