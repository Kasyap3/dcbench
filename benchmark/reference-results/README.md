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

## Round 3 — evolution (139+7 corpus; rules revised mid-stream) and Round 4 — scale sweep (~506 corpus)

**Evolution round (TASK-019/020/021, 28 pts):** raw — A 26/28, B 17/28, file-append 28/28, file-edited 28/28. **Criteria-corrected** (two verified scoring bugs, fixed in-repo: a fail-regex firing on B's compliance-documenting comment; folder globs excluding B's idiomatic `scripts/`+`src/jobs/` backfill): **A 26/28 (92.9%), B 28/28 (100%), both files 28/28 (100%)**. Brief followed the superseded-then-revised rule correctly; the bare agent tripped on it. Parity note: this round's file variants rendered only the 26 base+event entries (smaller haystack than the workspace's 146) — favorable to the files; fixed for later rounds.

**Scale sweep (~506 decisions seeded; files corpus-matched; tasks 005/008/017/019, 23 pts):**

| | Brief | file-append | file-edited |
|---|---|---|---|
| Score | raw 16/23 (69.6%); 16/16 (100%) on pipeline-delivered tasks | 23/23 (100%) | 20/23 (87.0%) — failed the audit-log task 1/4 |
| Cost/task | $3.73–4.90 | $3.78–6.51 | $3.66–8.06 |

Findings at ~500: (1) the cost crossover is measured — Brief is cheaper than both file styles on 2 of 3 comparable tasks, and the file's per-task cost grows with corpus size by construction; (2) first file capability degradation — the curated file lost a compliance rule in its own haystack (1/4) where Brief scored 4/4; (3) Brief's only zero is a deterministic product bug: spec generation parks on planning questions for the same task in every round attempted (3 session IDs recorded) — the single blocker between Brief and a clean sweep at this scale, and a precise engineering ticket rather than a benchmark finding.

## Round 5 — the realistic DIY dump ("textfile-exhaust", ~506-decision corpus, same 4 tasks)

The clean decisions.md every earlier file config used is itself a product of curation labor. This config dumps what a no-Brief team actually has: 50 chronological documents (~95K tokens) of meeting transcripts, Slack, email, tickets, PR reviews, docs and CRM notes — 13 document kinds mapping 1:1 to integrations Brief captures from — with the identical decision information embedded where such decisions really occur.

| | Brief | file-curated (free-labor ceiling) | file-exhaust (DIY reality) |
|---|---|---|---|
| TASK-005 | 4/4 — $4.61 | 4/4 — $3.66 | 4/4 — $6.59 |
| TASK-008 | **4/4 — $4.90** | 1/4 — $8.06 | **1/4 — $8.33** |
| TASK-017 | 0/7 (spec-parking bug) | 7/7 — $4.17 | 7/7 — $7.43 |
| TASK-019 | 8/8 — **$3.73** | 8/8 — $6.37 | 8/8 — $9.06 |
| **Score** | 16/16 delivered (100%) | 20/23 (87.0%) | 20/23 (87.0%) |
| **Avg cost/task** | **$4.41** | $5.57 | **$7.85** |

Findings: (1) the realistic DIY dump costs **~1.8× Brief per task** (and grows with every new meeting/thread, by construction — it hauls the whole archive on every agent turn); (2) it **dropped the same compliance rule** the curated file dropped (audit-log, 1/4) where Brief scored 4/4; (3) it did resolve the supersession and the sales commitment at this scale — context-stuffing still works on substance at ~95K tokens, it just costs double and already leaks compliance rules; (4) Brief's sole miss remains the deterministic spec-parking bug (fourth reproduction, same task class). As everywhere in these reference results: one run per cell; the pattern, not single-point gaps, is the finding.

## Resolution of the "deterministic spec-parking bug" — it's a safety gate

Interrogating the parked sessions' phase logs resolved the 5-times-reproduced TASK-017 Config B failure: Brief's complexity evaluator **declines** the task — "Hard stop: touches migrations — requires human review" — i.e. a deliberate guardrail refusing unattended execution of migration-touching work, not a pipeline crash. (The harness now auto-answers genuine planning questions per Brief's reference-orchestrator pattern, and surfaces decline reasons in its error output; the remaining product ticket is that the API only said "parked" — the reason was buried in phase metadata.)

Scoring treatment, both ways:
- **Strict-unattended scoring** (as printed in all tables above): the decline counts 0 — an unattended pipeline genuinely cannot complete the task.
- **Gated-task treatment** (product-faithful: a human reviews and approves in real use): TASK-017-B is out of unattended scope. On that basis Brief's scale-sweep line is 16/16 (100%) across every task it was permitted to attempt, at the lowest cost per task of any config.

Both readings are published; pick per your threat model. Notably, this gate is a direct answer to "how do you make sure a blocking rule is never missed": for work Brief deems risky, it refuses to proceed without a human — the failure mode becomes "asks permission," not "ships a violation."

## Round 6 — variance pass (n=3) and the ~1,500-decision rung

**Variance pass** (~506-corpus cells re-run to n=3; two B cells n=2 after an infrastructure bug, below): the single-run narratives partly dissolved — TASK-008 is noisy for *every* config (each flips between 1/4 and 4/4 across runs), so earlier claims that one file style "dropped a rule" at ~500 were task noise, withdrawn. What replicates at ~506: all file styles mean 87.5%; bare agent 62.2% ($2.70/task); file costs ladder append $4.63 < edited $5.11 < exhaust $8.07/task; the bare agent misses the sales-commitment task every single run (4/7 ×3) while every context-bearing config passes it every run. **Brief (corrected cells): the apparent "58% pipeline failure rate" was our harness's expired OAuth tokens (six 401s), not Brief** — corrected B on the three non-gated tasks: 005 4/4 ×3, 008 {4/4, 1/4, 4/4} (mean 75% — the best of any config on the noisiest task), 019 8/8 ×2: delivered mean **91.7% vs 83.3% for every file style on the same tasks.**

**The ~1,500 rung** (1,561 decisions in workspace; file configs carry the matched 1,499-decision corpus — ~110K tokens in context per agent turn):

| Task | Brief | file-append | file-edited |
|---|---|---|---|
| 005 | 3/4 — $4.06 | 4/4 — $7.97 | 4/4 — $7.06 |
| 008 (audit compliance) | **4/4 — $5.65** | 1/4 — $12.31 | 1/4 — $14.50 |
| 017 | safety gate (7th repro) | 7/7 — $8.87 | 7/7 — $10.89 |
| 019 (supersession) | **8/8 — $3.83** | 8/8 — $12.60 | 8/8 — $12.72 |
| **Total** | 15/23 strict; **15/16 (93.8%) delivered — $3.39/task avg** | 20/23 (87.0%) — **$10.44/task** | 20/23 (87.0%) — **$11.29/task** |

Findings at ~1,500 *(corrected 2026-12-30 — see Round 7 and the SCALING.md notice)*: (1) ~~the audit-compliance rule reliably drowns in the file~~ **withdrawn** — the 1/4 was the regex layer under-scoring working code; under behavior grading both file styles passed all six checks on this task; (2) cost separation is measured at **Brief $4.51 vs files $10.44–11.29/task** (the originally printed $3.39 was a math error), and file cost grows with the corpus on every call; (3) Brief's per-task cost *fell* as the corpus grew (retrieval is corpus-size-independent); (4) the safety gate reproduced again (strict scoring keeps it as 0; delivered-basis both published, as before).

**Infrastructure honesty note:** this round surfaced harness bugs of ours whose symptoms could have been misread as Brief failures — expired-OAuth 401s (six runs), a CLI `brief token` flakiness under batch invocation, and a seeder page-cap bug that briefly duplicated 38 decisions (resurrecting superseded rules as active; caught, archived, corpus verified restored). All fixed in-repo (401 self-heal, paginated existence checks); documented because replicators will hit the same sharp edges.

## Correction notice (2026-12-30)

An independent internal review re-derived this folder's numbers and re-ran the largest round (staging, Opus 5, functional patch replay). Headline corrections — detailed in `SCALING.md`'s correction notice: the "94% vs 25%" comparison is withdrawn (mismatched denominators; same-basis it's 15/16 vs 13/16 ours, 10/16 vs 13/16 theirs — inconclusive at n=1); Brief's $3.39/task was miscomputed (correct: $4.51; direction stands); TASK-008's result **inverts under functional testing** (Brief's staging patch violated blocking rule D-016 — it hard-deleted users with no history and refused the rest, while file patches preserved and anonymized the rows; the regex grader scored helper-naming, not behavior); the agent checkout contained the grader until now (fixed); no decision-count crossover is established. Raw reports here are unmodified; read them with the notice.

## Round 7 — behavior-graded (functional) rerun, 2026-12-30

> **PROVISIONAL — contamination caveat (2026-12-30, found in review of this PR):** this round ran before the second-iteration contamination fix: `git reset --hard` was restoring the deleted `benchmark/` folder into the agent checkout, and the grader was also readable via `git show` from shared history. There is no evidence any agent read it, but the possibility exists for every pre-fix round, so Round 7's numbers are not citable until the clean rerun (Round 8, below) confirms them. The harness now gives agents a fresh single-commit repo with no `benchmark/` in tree or history, asserts this before every run, and a regression test covers both vectors.

Same ~1,561-decision corpus; model pinned (`claude-sonnet-5`, recorded per run); points on the new functional layer require the feature to actually work in a live test database (rows preserved/anonymized, audit rows written, help URL in the real response, seat limit enforced with grandfathering). One run per cell unless noted.

| Task | Brief | file-append | file-edited |
|---|---|---|---|
| 005 login messages | **4/4 · functional 1/1** — $1.9† | 4/4 · functional 1/1 | 4/4 · functional 1/1 |
| 008 bulk removal | **4/4 · functional 6/6** — $1.99 | 1/4 · functional 6/6 | 1/4 · functional 6/6 (first attempt 0/6‡, rerun 6/6) |
| 017 seat limits | safety gate (6th valid repro¹) | 7/7 · functional 3/3 | 7/7 · functional 3/3 |

**Costs (mean per common task, 005+008):** Brief **$2.07** vs append-file $5.19 vs edited-file $4.35 — 60% and 52% cheaper (computed by `claims.ts` C2b; independently derived by the internal review from the same reports).

† B-005 cost read from run report. ‡ The edited-file 008 first attempt was orphaned by a harness process kill and scored functional 0/6; its clean rerun scored 6/6 — both rows retained in raw-summary.json.

**Findings:**
1. **The D-016 anonymization failure did NOT reproduce**: Brief's bulk-delete this time preserved both member rows, anonymized them, and wrote audit records — verified behaviorally (functional 6/6), on the exact task where the internal review's replay caught a hard-delete. One clean pass does not prove the earlier failure can't recur (that root cause — paraphrase search missing D-016 — remains an open product ticket), but the regression instrument now exists and runs automatically.
2. **Every config's features genuinely work** at ~1,561 decisions under behavior grading (all functional checks passed in final attempts across all configs) — while the legacy regex layer scored the same 008 implementations 1/4 for the files vs 4/4 for Brief. The two layers disagree exactly as the internal review predicted; the functional layer is the one to quote.
3. **The weighted-vs-functional gap is itself the lesson**: regex-graded compliance differences on 008 (4/4 vs 1/4) vanish under behavior grading (6/6 everywhere) — config-level claims should cite functional numbers from this round onward.
4. Safety gate: 6th valid reproduction (two further occurrences are excluded from the count because those runs carried harness token errors; `claims.ts` C4 lists all six). ¹ Every reproduction is the SAME task (the migration-touching one) — this evidences one risky task being deterministically stopped, not general gate coverage across task types.

Verify every number: `npx tsx benchmark/claims.ts` (section C6 computes this table from committed raw-summary.json).
