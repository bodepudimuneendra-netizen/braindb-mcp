# BrainDB Cloud — Empirical Benchmarks & Methodology Notes

Canonical web report: [https://braindb.tech/benchmarks](https://braindb.tech/benchmarks)

## Headline Evaluations (December 2026)

1. **GraphRAG Bench (Novel):** **89.5%** using `GPT-4o-mini` difference-percentage scoring (`+23.41 percentage points` vs FalkorDB's `66.09%` baseline on cross-document multi-hop queries).
2. **ZeroSets Atlas v0:** **87.4%** using `Gemini 2.5 Flash` difference-percentage scoring (`+21.40 percentage points` vs ZeroSets' `66.00%` baseline on schema-less heterogeneous extraction).
3. **LegalBench RAG:** **65.67% Recall@1** using `GPT-4o-mini` (`+60.73 percentage points` above a `4.94%` vector-only baseline on exact clause linkage).
4. **LongMemEval v2:** **75.83%** using `GPT-5.6 Luna` (`+6.53 percentage points` vs OpenAI Codex's `69.30%` on cross-session state continuity).
5. **PrecisionMemBench v4:** **93% (83/89 passed)** over FastMCP SSE gateway using `GPT-4o-mini` (`+5.4 percentage points` above BrainDB's earlier `87.6%` pipeline), covering `project_id` namespace isolation, superseded beliefs, recency ranking, and multi-turn drift.

## Where PrecisionMemBench v4 Missed (6/89 Cases)

Six adversarial cases failed when ambiguous pronouns crossed adjacent conversation turns inside the same `project_id` namespace without explicit entity grounding, or when soft temporal phrasing conflicted with explicit invalidation timestamps. Keeping deterministic task state in working-memory slots (`get_hot_layer("ACTIVE_TASK")`) ensures workflow state never depends on fuzzy vector similarity.

## Transport & BYOK/BYODB Isolation

When connecting an IDE via `npx braindb-mcp init` or `pip install braindb-mcp`, extraction and retrieval execute remotely through FastMCP SSE (`https://mcp.braindb.tech/mcp/sse`) against your configured BYOK provider (`OpenRouter`, `NVIDIA NIM`, `OpenAI`, `Anthropic`, `Gemini`, `DeepSeek` — 0% BrainDB markup) and either managed Aura storage or your own Neo4j instance (BYODB).
