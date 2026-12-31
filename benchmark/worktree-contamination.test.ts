/**
 * Regression test for the grader-contamination bug the internal review
 * caught twice: (1) `git reset --hard` restoring a deleted benchmark/
 * before the agent started, and (2) `git show HEAD:benchmark/...` reading
 * the grader out of shared history even when the tree was clean.
 *
 * Checks BOTH properties from inside the agent's folder, through a full
 * create → reset cycle (the exact sequence that reintroduced the folder).
 */
import { describe, it, expect, afterAll } from "vitest";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import { createWorktree, destroyWorktree, assertUncontaminated } from "./runner";

const repoPath = path.resolve(__dirname, "..");
let agentDir: string | undefined;

afterAll(() => {
  if (agentDir) destroyWorktree(agentDir, repoPath);
});

describe("agent checkout never contains the grader", () => {
  it("tree and git history are both free of benchmark/, surviving a reset", () => {
    const wt = createWorktree(repoPath);
    agentDir = wt.path;

    // The sequence that caused the bug: a hard reset to base after creation.
    execSync(`git -C "${wt.path}" reset --hard ${wt.baseSha}`, { stdio: "pipe" });
    execSync(`git -C "${wt.path}" clean -fd`, { stdio: "pipe" });

    // (1) Working tree: no grader and no answer-key docs after the reset.
    for (const leak of ["benchmark", "README.md", "CONTRIBUTING.md"]) {
      expect(fs.existsSync(path.join(wt.path, leak))).toBe(false);
    }

    // (2) History: `git show` from inside the agent folder must fail for the
    // grader across every commit the repo can reach.
    const commits = execSync(`git -C "${wt.path}" rev-list --all`, { encoding: "utf-8" })
      .trim().split("\n").filter(Boolean);
    expect(commits.length).toBeGreaterThan(0);
    for (const sha of commits) {
      for (const leaked of ["benchmark/tasks.ts", "benchmark/scorer.ts", "README.md", "CONTRIBUTING.md"]) {
        expect(() =>
          execSync(`git -C "${wt.path}" show ${sha}:${leaked}`, { stdio: "pipe" }),
        ).toThrow();
      }
    }

    // (2b) node_modules must not be an escape hatch into a checkout that
    // contains the grader (symlink-following agents).
    const nm = path.join(wt.path, "node_modules");
    const target = fs.realpathSync(nm);
    expect(fs.existsSync(path.join(target, "..", "benchmark", "tasks.ts"))).toBe(false);

    // (3) The runtime guard agrees (it runs before every agent spawn).
    expect(() => assertUncontaminated(wt.path)).not.toThrow();

    // (4) The app the agent works on is actually present.
    expect(fs.existsSync(path.join(wt.path, "src"))).toBe(true);
    expect(fs.existsSync(path.join(wt.path, "package.json"))).toBe(true);
  });
});
