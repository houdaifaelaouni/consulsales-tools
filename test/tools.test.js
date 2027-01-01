import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeProfile, gradeDm, gradeHook, calculatePipeline, buildIcp, formatPost, plain, scorecard, listGuides, seeMoreCut } from "../src/index.js";

test("dm grader flags a generic pitch", () => {
  const r = gradeDm({ message: "Hi John, I hope you are well. We help agencies grow. Book a call?" });
  assert.ok(r.score < 60);
  assert.ok(r.checks.some((c) => c.title === "Pitching too early" && c.status === "fail"));
  assert.match(r.markdown, /consulsales\.com\/tools\/dm-grader\.html/);
});

test("dm grader likes a personal question", () => {
  const r = gradeDm({ message: "Saw your post about hiring your first SDR. Curious, how are you ramping them on LinkedIn right now?", kind: "opener" });
  assert.ok(r.score >= 85, `score ${r.score}`);
});

test("connection note over 200 chars fails", () => {
  const r = gradeDm({ message: "a".repeat(201), kind: "note" });
  assert.notEqual(gradeDm({ message: "a".repeat(200), kind: "note" }).checks[0].title, "Too long for a connection note");
  assert.equal(r.checks[0].title, "Too long for a connection note");
});

test("hook grader and see-more cut", () => {
  const r = gradeHook({ text: "Most founders get LinkedIn wrong.\n\nI lost 3 clients before I saw why." });
  assert.ok(r.score >= 85, `score ${r.score}`);
  const cut = seeMoreCut("x".repeat(400), "mobile");
  assert.equal(cut.cut, true);
});

test("profile analyzer scores sections", () => {
  const r = analyzeProfile({ headline: "I help B2B agency founders book 15 qualified calls a month", about: "You know referrals dry up.\nHere is how we fix it.\n120 clients served.\nDM me 'pipeline'.", postsLast30Days: 9, featured: "offer", hasPhoto: true, hasBanner: true });
  assert.ok(r.score >= 80, `score ${r.score}`);
  assert.deepEqual(Object.keys(r.sections), ["headline", "about", "activity", "visuals"]);
  assert.throws(() => analyzeProfile({}));
});

test("pipeline maths", () => {
  const r = calculatePipeline({ requestsPerWeek: 100, acceptRatePct: 30, replyRatePct: 15, bookingRatePct: 30, closeRatePct: 25, dealValueEur: 3000, monthlyGoalEur: 10000 });
  assert.equal(r.perMonth.calls, +(100 * 52 / 12 * 0.3 * 0.15 * 0.3).toFixed(2));
  assert.equal(r.onTrack, false);
  assert.ok(r.requestsPerWeekNeeded > 100);
});

test("icp builder", () => {
  const r = buildIcp({ offer: "LinkedIn outreach for agencies", industry: "marketing agency", problems: ["Referrals dried up"], objections: "Tried an agency before" });
  assert.match(r.document, /# Ideal Client Profile/);
  assert.match(r.document, /referrals dried up/);
  assert.throws(() => buildIcp({}));
});

test("post formatter round-trips", () => {
  const r = formatPost({ text: "**Stop** this. _Now_ 2026" });
  assert.notEqual(r.formatted, "**Stop** this. _Now_ 2026");
  assert.equal(plain(r.formatted), "Stop this. Now 2026");
  assert.equal(formatPost({ text: "a\nb", style: "numbers" }).formatted, "1. a\n2. b");
});

test("scorecard", () => {
  const r = scorecard({ profile: 80, dm: 60 });
  assert.equal(r.overall, 70);
  assert.equal(r.grade, "B");
});

test("guides link to the site", () => {
  assert.ok(listGuides().guides.every((g) => g.url.startsWith("https://consulsales.com/guides/")));
});

test("no em dashes in user-facing copy", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  for (const f of readdirSync(new URL("../src/tools/", import.meta.url))) {
    assert.ok(!readFileSync(new URL(`../src/tools/${f}`, import.meta.url), "utf8").includes("—"), f);
  }
});
