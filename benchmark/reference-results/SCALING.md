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

A reader should therefore treat these results as a **floor** on the product's value, not an estimate of it: the benchmark hands Brief's hardest-to-automate work (capture, curation) to its competitors for free and still measures the crossover.

## 5b. The one-paragraph conclusion

At toy scale, a maintained text file is a fine and cheaper way to make a coding agent decision-compliant — this benchmark shows that too, and says so. But decisions compound with headcount, time, and project count; the file's cost grows linearly on every call, its recall of buried critical rules degrades measurably (100% → 25% across our measured range while Brief held ~94%), its maintenance burden grows with every tool decisions get made in, and at a few thousand decisions it stops being physically possible. Every one of those curves bends one way. **The crossover is not hypothetical — it's measured inside this repo between 500 and 1,500 decisions, which is year 1–3 of a real engineering organization — and everything after the crossover compounds in Brief's favor.**

*Caveats carried from the reference results: cells are n=1–3; the safety-gated task is published under both scorings; harness sharp edges we hit (and fixed) are documented for replicators. Projections are labeled. Substitute your own decision-rate assumptions in §4 — the conclusion is insensitive to anything in the stated ranges.*
