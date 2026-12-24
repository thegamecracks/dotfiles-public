/**
 * Pure logic for injecting git trailers into `git commit` commands.
 *
 * Instead of rewriting the message flags, we inject git's native `--trailer`
 * option immediately after `git commit`. That works uniformly for `-m`,
 * `--message=`, `-F` (including `-F -` heredocs), and `--amend --no-edit`,
 * and it leaves any command chained after the commit untouched.
 */

/** The `git commit` command word, excluding `git commit-tree` / `commit-graph`. */
const GIT_COMMIT = /\bgit\s+commit\b(?!-)/;

export function isGitCommit(cmd: string): boolean {
  return GIT_COMMIT.test(cmd);
}

/** Quote a value for bash, escaping embedded single quotes. */
export function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/**
 * Insert one `--trailer` flag per trailer immediately after the first
 * `git commit` occurrence. Later occurrences (e.g. inside a commit message)
 * are left alone.
 */
export function appendTrailers(
  cmd: string,
  trailers: string | string[],
): string {
  const list = Array.isArray(trailers) ? trailers : [trailers];
  const flags = list.map((t) => `--trailer ${shellQuote(t)}`).join(" ");
  return cmd.replace(GIT_COMMIT, (match) => `${match} ${flags}`);
}
