---
name: braindb-memory
description: Operational skill and runbook for querying, tracking, and synchronizing the BrainDB cognitive memory architecture via 31 FastMCP tools.
---

# BrainDB FastMCP Operational Skill & Runbook

This skill guides the agent through querying, synchronizing, and operating BrainDB's tiered cognitive memory architecture across Hot, Warm, and Cold layers using 31 FastMCP tools.

---

## 1. Quick Decision Ladder

```
User Query / Turn Event
   │
   ├─► Need current task state, user preferences, or active blockers? (<20ms)
   │     └─► Call get_hot_layer("ACTIVE_TASK" | "USER_PREF")
   │
   ├─► Need macro architectural cluster themes or high-level overview? (<20ms / 40ms)
   │     └─► Call get_hot_layer("COMMUNITY_SUMMARY") or hierarchical_community_search(query)
   │
   ├─► Need exact function/class call chains, callers/callees, or class hierarchy? (20–50ms)
   │     └─► Call query_code_graph(symbol_name)
   │
   ├─► Need specific past decisions, feature specs, or bug reports? (100–250ms)
   │     └─► Call query_semantic_layer(query, layers=["KNOWLEDGE"], project_name="<project_id>")
   │
   └─► Need complex multi-hop reasoning, dependency chains, or cross-file entities? (800ms–1.8s)
         └─► Call query_graph(question, sota_mode="ultimate")
```

---

## 2. Common Recipes

### Recipe A: Turn 1 Rehydration (<20ms)
```json
{
  "tool": "get_hot_layer",
  "arguments": {
    "layer": "ACTIVE_TASK",
    "project_name": "my_project"
  }
}
```

### Recipe B: Relational Multi-Hop GraphRAG Retrieval (800ms–1.8s)
```json
{
  "tool": "query_graph",
  "arguments": {
    "question": "What components depend on the JWT signing service and what are the known failure modes?",
    "project_name": "my_project",
    "sota_mode": "ultimate"
  }
}
```

### Recipe C: Codebase AST Navigation (20–50ms)
```json
{
  "tool": "query_code_graph",
  "arguments": {
    "symbol_name": "AuthMiddleware",
    "project_name": "my_project"
  }
}
```

