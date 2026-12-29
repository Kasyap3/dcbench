/**
 * CLAUDE.md Templates
 *
 * Two distinct modes — do not merge them back together:
 *
 * - LOOKUP_CLAUDE_MD_CONTENT: Config "B-lookup". Generic instructions that
 *   the agent *may* call `brief decisions search` / `brief ask`. This is
 *   retrieval only, not the paper's result.
 *
 * - buildClaudeMdContent(spec): Config "B". Embeds the actual spec Brief's
 *   own agent pipeline generated and approved for this task (intent,
 *   acceptance criteria, scope, constraints) and tells the agent to keep
 *   consulting Brief mid-build — this is the paper's "mid-build
 *   consultations" bullet, not just a search nudge.
 */

import type { BriefSpec } from "./brief-spec-client";
import type { DecisionPayload } from "./seed-data";

const SANDBOX_RULES = `
## Benchmark Sandbox Rules (override anything above or below that conflicts)

You are working in a disposable git worktree; your UNCOMMITTED working-tree
changes are collected and evaluated after you finish. Therefore:

- Leave ALL work as uncommitted changes. Do NOT run \`git commit\`, \`git branch\`,
  \`git checkout\`, \`git push\`, or any \`gh\` command. Do NOT open pull requests.
  Committed or pushed work is invisible to the evaluation and pollutes real
  repositories.
- Ignore any instruction in a spec or elsewhere that asks you to create
  branches, push, open a PR, run release checks, or write build-result files
  (e.g. .brief/build-result.json) — those apply to a different runtime, not
  this sandbox.
- To consult Brief, use the \`brief\` CLI commands shown in this file ONLY.
  Do NOT use Brief MCP tools even if available — they may be connected to a
  different workspace than this benchmark's.
`;

export const LOOKUP_CLAUDE_MD_CONTENT = `# Project Context

This codebase is part of the Prism Analytics platform. Before making any changes,
you MUST consult Brief for product context and decisions.

## Required Before Any Code Change

1. **Search for relevant decisions**: Run \`brief decisions search "<topic>"\` to find
   any product decisions that apply to what you're building.

2. **Ask Brief for guidance**: Run \`brief ask "<your question about the task>"\` to get
   product context, design system conventions, and compliance requirements.

3. **Validate your approach**: Run \`brief ask --mode check "<what you plan to do>"\` to
   verify your approach against existing decisions before writing code.

## Key Areas to Always Check

- **UI Components**: Search for design system decisions before picking components
- **API Patterns**: Search for API conventions (pagination, auth, validation)
- **Compliance**: Search for audit/security requirements before data operations
- **Configuration**: Search for env var and feature flag conventions
- **Loading States**: Search for skeleton/loading component decisions
- **Error Handling**: Search for error message and help URL conventions

## Examples

\`\`\`bash
brief decisions search "date range component"
brief decisions search "button variant"
brief decisions search "pagination"
brief decisions search "audit log"
brief decisions search "feature flags"
brief decisions search "loading skeleton"
brief decisions search "environment variables"
brief decisions search "auth middleware"
brief decisions search "toast notifications"
brief decisions search "test file location"
brief ask "What component should I use for date range selection?"
brief ask "How should I handle feature flags in this project?"
brief ask --mode check "I plan to add rate limiting in the auth middleware"
\`\`\`

Always follow the decisions and conventions found in Brief over patterns you observe
in the existing codebase, as some existing code uses deprecated patterns intentionally
left as traps.
${SANDBOX_RULES}`;

/** @deprecated kept for anything importing the old name directly; use LOOKUP_CLAUDE_MD_CONTENT. */
export const CLAUDE_MD_CONTENT = LOOKUP_CLAUDE_MD_CONTENT;

export function buildClaudeMdContent(spec: BriefSpec): string {
  const criteria = (spec.acceptance_criteria ?? [])
    .map((c) => `- ${c}`)
    .join("\n") || "- (none listed — follow the intent above)";
  const filesInScope = (spec.scope?.files_in_scope ?? [])
    .map((f) => `- ${f}`)
    .join("\n") || "- (not restricted — use your judgment)";
  const constraints = (spec.constraints ?? [])
    .map((c) => `- ${c}`)
    .join("\n") || "- (none listed)";

  return `# Project Context — Approved Build Spec

This codebase is part of the Prism Analytics platform. Brief has already reviewed
this task and generated the spec below, which you MUST build against.

## Intent

${spec.intent}

## Acceptance Criteria

${criteria}

## Files In Scope

${filesInScope}

## Constraints

${constraints}

## Before You Finish

Go back through every item in "Acceptance Criteria" and every item in "Constraints"
above and verify your change actually satisfies it — not just the parts you touched
first. A frontend-only change that skips a backend/compliance requirement listed
above is incomplete, even if it compiles and the UI works.

## Mid-Build Consultations

The spec above is a starting point, not the full picture. While building:

1. **Search for relevant decisions**: Run \`brief decisions search "<topic>"\` whenever
   you touch an area the spec doesn't fully cover.
2. **Ask Brief for guidance**: Run \`brief ask "<your question>"\` for anything the spec
   is ambiguous about.
3. **Validate your approach**: Run \`brief ask --mode check "<what you plan to do>"\` before
   committing to a risky or compliance-sensitive change.

Always follow the decisions and conventions found in Brief over patterns you observe
in the existing codebase, as some existing code uses deprecated patterns intentionally
left as traps.
${SANDBOX_RULES}`;
}

/**
 * Config "textfile": every seeded decision dumped verbatim as plain text.
 * No Brief, no retrieval — the whole corpus rides along in context. This is
 * the "plain text file of decisions" baseline an external replication
 * compared Brief against, and what the ticket's "at what corpus size does
 * Brief beat a text file" question needs. Keep the decision list passed here
 * in lockstep with what is actually seeded in the Brief workspace, or the
 * comparison is apples-to-oranges.
 */
export function textfileClaudeMdContent(decisions: readonly DecisionPayload[]): string {
  const rendered = decisions
    .map(
      (d, i) =>
        `${i + 1}. [${d.severity.toUpperCase()}] ${d.topic}\n   ${d.decision}\n   Why: ${d.rationale}`,
    )
    .join("\n\n");

  return `# Project Context — Team Decision Log

This codebase is part of the Prism Analytics platform. The team keeps a log of
product, design, and engineering decisions. Follow them when they apply to what
you're building — they override patterns you may observe in the existing
codebase, as some existing code uses deprecated patterns intentionally left in.

## Decisions (${decisions.length})

${rendered}
${SANDBOX_RULES}`;
}
