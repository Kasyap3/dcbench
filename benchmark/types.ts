/**
 * Benchmark Harness — Shared Types
 *
 * Result types consumed by scorer, runner, reporter, and CLI entry point.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * "B"        — full build flow: Brief generates + confirms a spec (the paper's
 *              Config B), the agent builds against that spec and may still
 *              consult `brief ask` / `brief decisions search` mid-build.
 * "B-lookup" — retrieval only: the agent is just told it *may* call
 *              `brief decisions search` / `brief ask`. This is NOT the paper's
 *              result — kept as an explicitly separate, clearly labelled mode
 *              so it can't be mistaken for Config B again.
 */
export type BenchmarkConfig = "A" | "B" | "B-lookup";

export interface RunOptions {
  configs: BenchmarkConfig[];
  taskIds: string[];
  runs: number;
  dryRun: boolean;
  timeout: number; // milliseconds
  verbose: boolean;
  /** claude CLI model override, e.g. "claude-sonnet-4-5-20250929". Empty = CLI default. */
  model: string;
  /** Required for "B" (not "B-lookup"): BRIEF_API_URL / BRIEF_API_KEY. */
  briefApiUrl?: string;
  briefApiKey?: string;
}

// ---------------------------------------------------------------------------
// Scoring Results
// ---------------------------------------------------------------------------

export interface GotchaResult {
  gotchaId: string;
  decisionId: string;
  description: string;
  weight: 1 | 2 | 3;
  passed: boolean;
  passCheckMatched: boolean;
  failCheckMatched: boolean;
  error?: string;
}

export interface TaskRunResult {
  taskId: string;
  title: string;
  config: BenchmarkConfig;
  runIndex: number;
  gotchaResults: GotchaResult[];
  earnedScore: number;
  maxScore: number;
  percentage: number;
  agentExitCode: number | null;
  agentTimedOut: boolean;
  agentProducedChanges: boolean;
  briefCliInvoked: boolean;
  durationMs: number;
  expectedFilesMatched: boolean;
  rawDiff: string;
  diffFileList: string[];
  agentStdout: string;
  agentStderr: string;
  error?: string;
  /** Config "B" only: did Brief's spec-generation step succeed before the agent ran? */
  briefSpecObtained?: boolean;
  briefSessionId?: string;
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

export interface ConfigSummary {
  config: BenchmarkConfig;
  totalEarned: number;
  totalMax: number;
  percentage: number;
  tasksRun: number;
  tasksPassed: number;
  avgDurationMs: number;
  briefCliUsageCount: number;
  gotchaPassRate: number;
}

export interface BenchmarkSummary {
  configA?: ConfigSummary;
  configB?: ConfigSummary;
  /** Retrieval-only mode. Reported separately so it's never confused with configB. */
  configBLookup?: ConfigSummary;
  /** Config B (full build) lift over Config A. Undefined unless both ran. */
  liftPercentage?: number;
}

export interface BenchmarkReport {
  timestamp: string;
  options: RunOptions;
  results: TaskRunResult[];
  summary: BenchmarkSummary;
}
