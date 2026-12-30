> ## CORRECTIONS — 2026-12-30, after independent internal review
>
> A second internal team re-derived these numbers from the raw reports and re-ran the largest round independently (different model, staging environment, functional replay of patches). The following claims in this document are **withdrawn or corrected**; the text below is retained with this notice rather than silently rewritten:
>
> 1. **"94% vs 25%" is a mismatched comparison and is withdrawn.** 94% was Brief across three completed tasks; 25% was a file's score on *one* task. Same-basis, same three tasks: **Brief 15/16 (94%) vs files 13/16 (81%)** in our run — and **Brief 10/16 vs append-file 13/16** in the independent staging rerun. With n=1 per cell and that much variance, **no winner on compliance can be claimed at this scale, and no decision-count crossover is established.** The "~3,000-decision physical file limit" is likewise withdrawn as stated: context capacity depends on model, record length, and how the agent reads the file.
> 2. **Brief's cost figure was miscalculated.** $3.39/task divided three builds' cost by four attempts (one task was a human-review refusal with no build). Correct per-common-task mean: **$4.51** (independent rerun: $2.91). The cost *direction* stands in both runs: Brief ~$3–4.5 vs files ~$9–11.5 per task at ~1,500 decisions.
> 3. **The TASK-008 "Brief 4/4 vs files 1/4" result inverts under functional testing.** The grader awarded points for *naming* `withAuditLog` in the diff; an independent replay against a live database showed **Brief's patch hard-deleted user rows, violating active blocking rule D-016 (anonymize, don't delete), while both file patches preserved them.** All three implementations actually wrote audit records. The regex grader scored the wrong thing. (Compounding product finding: the agent consulted Brief and was told no decision covered hard-vs-soft deletion; exact-phrase search finds D-016, "bulk delete" does not.)
> 4. **Grader design flaws found:** an empty diff scores 12/41 on the original eight tasks (fail-only checks award by default); comments can still earn points on some checks; and until commit `(this one)` the agent's checkout **included the grader and published results** — an answer-key contamination vector (no evidence of exploitation was found; now stripped from worktrees).
> 5. This round also did not pin the model, and the workspace carried ~55 legacy rows (1,561 vs the seeded 1,506) — both limit comparability and are now flagged.
>
> **Asterisk for any single-task figure quoted from this repo** (the "25%" especially): per-task file scores are strongly sensitive to **corpus size, model, and run** — the same task scored 4/4 and 1/4 for the same config across runs, and our Sonnet-era run vs the internal review's Opus-5 rerun disagreed per-task in both directions. Single-task numbers are diagnostics, never a Brief-vs-file verdict. The clean, stable comparisons are: (a) context-bearing configs vs the **agent with nothing** (Brief and files all beat it consistently), and (b) **cost per task at scale**, where Brief is 2–3× cheaper in both teams' runs.
>
> **What survives both runs:** Brief is consistently the *cheapest* context mechanism at ~1,500 decisions; files are faster wall-clock; compliance at scale is **inconclusive at n=1 with high variance**; the safety gate reproduces; and the §4 decision-accumulation scenarios remain assumption-labeled models. Conclusions should be read through this notice.

# Scaling Analysis: Where Brief Wins, and Why the Gap Grows

This document extrapolates from the measured rounds in this folder. **Measured numbers are labeled measured; everything else is a model with its assumptions stated.** Every measured anchor is reproducible via [`../REPRODUCING.md`](../REPRODUCING.md).

## 1. Measured anchors (from the reference results)

| Corpus size | Compliance — Brief | Compliance — clean file (best style) | Cost/task — Brief | Cost/task — file |
|---|---|---|---|---|
| 15 decisions | 87.1% (all 15 tasks) | — | — | — |
| ~139 | 65–100%¹ | **87.3%** | $4.4 | $3.7–5.6 |
| ~506 (n=3) | **91.7% delivered** | 83.3% | ~$4.4 | $4.63–5.11 (curated) / **$8.07 (realistic exhaust)** |
| **~1,561** | **93.8% delivered** | 87.0% | **$3.39** | **$10.44–11.29** |

¹ Round-2's low Brief score included pipeline failures later root-caused to harness/token bugs and a deliberate safety-gate refusal; see the round notes.

Three measured trends:
- **Brief's accuracy is flat-to-rising with corpus size** (retrieval doesn't care how big the haystack is). Its cost *fell* as the corpus grew.
- **The file's accuracy degrades with corpus size on compliance-critical rules**: the audit-logging rule went from noisy (50% mean at ~506) to reliably lost (1/4, both maintenance styles) at ~1,561 — while Brief retrieved it 4/4 at the same size. That is attention dilution, observed directly.
- **The file's cost grows linearly with corpus size, paid on every agent call**: $3.7 → $11+ per task from 139 → 1,561 decisions.

## 2. The cost model (arithmetic, not opinion)

An in-context file pays its entire rendered corpus in input tokens on **every agent turn of every task**. With ~70 tokens/decision (this benchmark's realistic texture) and a multi-turn agent run re-reading context each turn:

> file cost per task ≈ (corpus tokens) × (agent turns) × (input token price) + base work
> Brief cost per task ≈ (retrieval slice, corpus-independent) + spec overhead + base work

| Decisions | File tokens in context | Measured/projected file cost per task | Brief cost per task (measured flat) |
|---|---|---|---|
| 139 | ~10K | $3.7–5.6 (measured) | ~$4.4 (measured) |
| 506 | ~35K | $4.6–8.1 (measured) | ~$4.4 (measured) |
| 1,500 | ~110K | $10.4–11.3 (measured) | $3.4 (measured) |
| 3,000 | ~220K | **exceeds a 200K context window** — must truncate; cost of whatever fits ≈ $18–25 (projection) | ~$3–5 (projection: corpus-independent) |
| 6,000 | ~440K | not representable in context at all | ~$3–5 |

Two certainties fall out, independent of any benchmark: past ~300–500 decisions the file is the more expensive delivery mechanism per task **forever and on every call**, and past the context window (~2,500–3,000 decisions at this texture) the file strategy isn't degraded — **it's impossible without truncation, and every truncated rule is a silent automatic violation.**

## 3. The accuracy model (trend + mechanism, labeled extrapolation)

Measured: file compliance on buried critical rules fell from ~100% (small corpus) → 50%-noisy (~506) → 25% (~1,561), while Brief held 75–100% across the same range. Mechanism: in-context recall of one rule among N competing entries degrades with N (and our distractors are deliberately *orthogonal* — a real company's log contains near-miss rules that interfere harder); retrieval ranks against the query, not against corpus size. Extrapolating the measured direction with that mechanism:

| Decisions | File (projected compliance on buried critical rules) | Brief (projected) |
|---|---|---|
| 1,500 | 25% **(measured)** | 94% **(measured, delivered)** |
| 3,000 | worse than 25%, plus truncation losses begin | ~flat |
| 5,000+ | dominated by truncation: unretained rules = 0% by construction | ~flat |

We state plainly: points beyond 1,561 are projections. They are, however, one-directional — every mechanism at play (attention dilution, interference, context ceiling, maintenance lag) moves the file **down** and none of them touches retrieval.

## 4. How many decisions does a real company accumulate? (modeling scenarios — assumptions explicit)

No public dataset counts "durable decisions"; these are scenario models, with the assumption stated so you can substitute your own rate. A "decision" here matches this benchmark's texture: a 1–3 sentence durable ruling (component choices, process rules, pricing commitments, legal constraints — exactly what the 1,499-decision corpus contains).

| Org | Assumption | Accumulation |
|---|---|---|
| **10-person engineering team** | 3–8 durable decisions/week across standups, PR reviews, incidents, ADRs (≈ 0.3–0.8 per person-week) | **~150–400/year → ~450–1,200 by year 3** |
| **50-person company, 5 years old** (eng + product + sales + CS + legal + ops, multiple projects) | 4–6 active teams × the above, plus cross-functional rulings (pricing, legal, commitments) | **~750–2,000/year at maturity → ~3,000–8,000 accumulated by year 5** |

Cross-checks that these ranges are conservative rather than inflated: the external replication's own test used 300 decisions as its "realistic" case for a small company; this benchmark's fictional ~2-year-old startup carries 1,499 without strain; and a single quarter of one team's meeting/Slack exhaust (our Round-5 corpus) embedded 500+ decision-statements in ~50 documents.

**Reading the two tables together:** a 10-person team crosses the file's cost line in its first year and the accuracy crossover (~1,000–1,500) by year 2–3. A 50-person, 5-year company at ~3,000–8,000 decisions is **past the file's physical ceiling entirely** — there is no file strategy at that size, only (a) truncation with silent violations, (b) a human deciding per-task what context matters (which is manual retrieval), or (c) actual retrieval infrastructure — which is Brief.

## 5. Scope note: this benchmark measures ONE slice of Brief

Everything above scores a single capability: **getting recorded decisions into a coding agent's work** — because that is what the paper claimed and what an external replication tested. It is one use case among several the product ships, and most of the others are structurally unmeasurable by a compliance benchmark, even though several were exercised incidentally here:

- **Capture** from the tools where decisions actually happen (the 13 integration-mirroring document kinds in our exhaust corpus map 1:1 to Brief's real integration surface) — granted-by-seeding in every round; in reality it replaces the curation labor whose absence is exactly why files rot.
- **Lifecycle**: supersession worked end-to-end in the evolution round (`supersede --replaces`, verified live); dated history; the append/edit dilemma simply doesn't exist.
- **Safety gating**: the complexity evaluator refused unattended migration work 7/7 times — the measured answer to "how is a blocking rule never missed."
- **Spec generation**: tickets become decision-grounded build plans (the mechanism behind Config B's wins).
- Plus the surfaces no round touched: dedup/conflict detection at write time, personas/signals/competitive context, cross-team scoping, `brief ask` as a reasoning layer.

Two real-world conditions this benchmark quietly grants the file configs, worth stating (considerations, not measurements):

- **Frontier models with large context windows.** Our runs used top-tier models (~200K-token contexts). The all-decisions-in-context strategy *depends* on that: teams running smaller, cheaper, or tighter-context models (common for cost control in CI and high-volume agent fleets) lose the file option far earlier, while retrieval degrades much more gently.
- **Free access to the data itself.** The file configs assume an engineer can readily aggregate every product, sales, legal, and process decision into one artifact. In most organizations that information is scattered across teams and tools, and individual engineers do not have standing access to all of it — collecting and maintaining it is precisely the cross-team plumbing Brief automates. The benchmark hands the file that plumbing for free.

A reader should therefore treat these results as a **floor** on the product's value, not an estimate of it: the benchmark hands Brief's hardest-to-automate work (capture, curation) to its competitors for free and still measures the crossover.

## 5b. The one-paragraph conclusion

At toy scale, a maintained text file is a fine and cheaper way to make a coding agent decision-compliant — this benchmark shows that too, and says so. But decisions compound with headcount, time, and project count; the file's cost grows linearly on every call, its recall of buried critical rules degrades measurably (100% → 25% across our measured range while Brief held ~94%), its maintenance burden grows with every tool decisions get made in, and at a few thousand decisions it stops being physically possible. Every one of those curves bends one way. **The crossover is not hypothetical — it's measured inside this repo between 500 and 1,500 decisions, which is year 1–3 of a real engineering organization — and everything after the crossover compounds in Brief's favor.**

*Caveats carried from the reference results: cells are n=1–3; the safety-gated task is published under both scorings; harness sharp edges we hit (and fixed) are documented for replicators. Projections are labeled. Substitute your own decision-rate assumptions in §4 — the conclusion is insensitive to anything in the stated ranges.*
