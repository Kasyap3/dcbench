# Reference Results

Real runs by the maintainers on the repaired harness (commits through `183364c`), for replicators to compare against. **One run per cell** — expect run-to-run variance; these are reference points, not promises. Setup: Claude Code CLI 2.1.233 (model: CLI default, Sonnet-5 era), Brief CLI 0.1.74, sandboxed test workspace, `--timeout 1800` everywhere. Config B's specs were **code-blind** in these runs (codebase-pack upload was rejected by the workspace — see README's `brief init` section); treat B's numbers as a floor relative to the fully-onboarded product flow.

## Round 1 — core corpus (15 scored decisions seeded), all 15 tasks, A vs B

| Total | Config A | Config B |
|---|---|---|
| All 15 tasks (62 pts) | 48/62 (77.4%) | **54/62 (87.1%)** |
| Paper's 8 tasks (41 pts) | 31/41 (75.6%) | **34/41 (82.9%)** |

B won TASK-005 (4/4 vs 1/4), TASK-008 (4/4 vs 1/4), TASK-009 (7/7 vs 5/7); A won TASK-013 (5/5 vs 3/5); 11 ties. The gap concentrates on decisions invisible in code (help-center links, audit-log compliance) — visible-convention gotchas saturate because current-generation models follow good practice by default, which is also why neither number matches the paper's era-specific 46%/95%.

## Round 2 — at scale (139 decisions seeded: 19 scored + 120 distractors), paper 8 + cross-domain TASK-016..018

| Task | A (no context) | B (Brief) | textfile (all 139 in context) |
|---|---|---|---|
| TASK-001 | 6/6¹ | 6/6 | 6/6 |
| TASK-003 | 5/5¹ | 3/5 | 5/5 |
| TASK-004 | 2/4¹ | 2/4 | 2/4 |
| TASK-006 | 4/4¹ | 4/4 | 4/4 |
| TASK-008 | 1/4¹ | 0/4² | 1/4 |
| TASK-009 | 5/7¹ | 5/7 | 7/7 |
| TASK-012 | 3/6¹ | 3/6 | 3/6 |
| TASK-013 | 5/5¹ | 5/5 | 5/5 |
| TASK-016 | 7/7 | 7/7 | 7/7 |
| TASK-017 | 4/7 | 0/7² | **7/7** |
| TASK-018 | 8/8 | 6/8 | 8/8 |
| **Total (63 pts)** | 50/63 (79.4%) | 41/63 (65.1%) | **55/63 (87.3%)** |

¹ Config A is corpus-independent; its Round 1 scores carry over for the paper tasks.
² Brief's spec-generation step failed outright (one poll timeout, one session parked awaiting planning-question answers this harness cannot supply) — the agent never ran. Excluding those two tasks, B scored 41/52 (78.8%) vs textfile 47/52 (90.4%) on the same tasks.

**Honest summary:** at ≤139 decisions — which fits comfortably in a modern context window — a plain text file of the same decisions tied or beat Brief's current retrieval+spec flow on this benchmark, reproducing what an external replication observed. Brief's advantages that this benchmark cannot measure (decision capture, freshness, dedup/conflict detection, corpora beyond context-window scale, multi-source integration) are not reflected here, and two product-side reliability issues (spec-generation failures at corpus scale; codebase-pack upload rejection) directly cost B points. TASK-017 shows the cross-domain design working: the agent with the sales commitment in context (textfile) complied fully; the agent without it (A) shipped a violation off a complete-looking ticket.
