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

---

## BrainDB MultiVoice — NOTSOFAR-1 Small-SDM (Single-Mic Far-Field)

Overview & waitlist: [https://braindb.tech/multivoice](https://braindb.tech/multivoice)

Evaluated in 4-bit precision (`Cohere-Transcribe-2.0` 2.1B + streaming acoustic identity mux, `~1.7 GB` peak ASR inference footprint on a single `8 GB` GPU) across all `80` meetings (`160` single-channel distant microphone recordings, `235,560` reference words, `758` scored speakers):

| Acoustic Bucket | Clips | Ref Words | `tcpWER` | `cpWER` | `SISO WER` | Missed / FA Spk |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `sc_panacast` | 19 | 26,318 | **22.11%** | 21.09% | 28.15% | 4 / 1 |
| `sc_plaza` | 29 | 42,084 | **22.12%** | 20.97% | 30.36% | 1 / 1 |
| `sc_meetup` | 33 | 49,628 | **22.76%** | 21.55% | 30.61% | 2 / 0 |
| `sc_rockfall` | 51 | 75,696 | **24.63%** | 23.25% | 32.09% | 2 / 0 |
| `sc_studio` | 28 | 41,834 | **28.50%** | 27.07% | 34.79% | 3 / 0 |
| **OVERALL (All 160 Clips)** | **160** | **235,560** | **24.19%** | **22.92%** | **31.51%** | **12 / 2** |

- **5-Meeting Comparison (`10` clips, `14,978` reference words):** Offline mode hits **`18.12% tcpWER` / `17.04% cpWER`** (`0` missed, `1` FA) and live streaming mode hits **`18.55% tcpWER` / `17.49% cpWER`** (`0` missed) vs. **`30.10% tcpWER`** zero-shot baseline (`-11.98` percentage points).
