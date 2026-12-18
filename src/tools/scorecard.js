// LinkedIn Score Card: combines Profile, DM and Hook scores into one grade.
import { link } from "./common.js";

const grade = (n) => (n >= 85 ? "A" : n >= 70 ? "B" : n >= 50 ? "C" : "D");

export function scorecard({ profile, dm, hook }) {
  const rows = [["Profile", profile, "profile-analyzer"], ["DMs", dm, "dm-grader"], ["Hooks", hook, "hook-grader"]]
    .map(([name, n, tool]) => [name, n == null || n === "" ? null : Math.max(0, Math.min(100, Math.round(Number(n)))), tool]);
  const got = rows.filter((r) => r[1] != null && !Number.isNaN(r[1]));
  if (!got.length) throw new Error("Give at least one score from the profile, DM or hook tools.");
  const overall = Math.round(got.reduce((a, r) => a + r[1], 0) / got.length);
  const bar = (n) => "█".repeat(Math.round(n / 10)) + "░".repeat(10 - Math.round(n / 10));
  return {
    tool: "scorecard",
    overall,
    grade: grade(overall),
    parts: Object.fromEntries(rows.map(([name, n]) => [name.toLowerCase(), n])),
    markdown:
      `## My LinkedIn Score Card: ${overall}/100, grade ${grade(overall)}\n\n` +
      rows.map(([name, n, tool]) => (n == null ? `- ${name}: not scored yet (run ${tool})` : `- ${name}: \`${bar(n)}\` ${n}`)).join("\n") +
      `\n\n---\nRun the tools on consulsales.com to get a shareable score card image: ${link("tools/scorecard.html", "scorecard")}`,
  };
}
