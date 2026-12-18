// LinkedIn Hook Grader: scores the opening of a post and shows the "see more" cut.
import { c, score, label, fixes, checklist, footer, publicChecks } from "./common.js";

/** Approximate LinkedIn truncation: 3 visual lines or N characters, whichever comes first. */
export function seeMoreCut(s, mode = "mobile") {
  const arr = Array.from(s);
  const maxChars = mode === "mobile" ? 140 : 210;
  const lineLen = mode === "mobile" ? 46 : 70;
  let lines = 0, i = 0, col = 0, wrapped = false;
  for (; i < arr.length; i++) {
    if (arr[i] === "\n") { if (!wrapped) lines++; col = 0; wrapped = false; }
    else if (++col >= lineLen) { lines++; col = 0; wrapped = true; }
    else wrapped = false;
    if (lines >= 3 || i >= maxChars) break;
  }
  return i < arr.length - 1 ? { shown: arr.slice(0, i).join("").trimEnd(), cut: true } : { shown: s, cut: false };
}

const cliche = /\b(i'?m (so )?(excited|thrilled|humbled|proud) to|thrilled to announce|hot take|unpopular opinion|let that sink in|game[- ]changer|in today'?s (fast[- ]paced|digital) world|agree\?|thoughts\?)/i;
const tension = /\b(mistake|wrong|stop|never|nobody|no one|most|lost|failed|fail|cost|secret|truth|myth|lie|why|how|ignore|quit|fired|broke|hard|problem|instead|actually)\b/i;

export function gradeHook({ text }) {
  const s = String(text || "").trim();
  if (!s) throw new Error("Paste the opening of your post.");
  const lines = s.split("\n").map((l) => l.trim());
  const first = lines.find(Boolean) || "";
  const mobile = seeMoreCut(s, "mobile");
  const desktop = seeMoreCut(s, "desktop");
  const shown = mobile.shown;
  const checks = [];

  checks.push(first.length <= 60 ? c("pass", "Punchy first line", `${first.length} characters. Short first lines stop the scroll.`, 4)
    : first.length <= 110 ? c("warn", "First line could be tighter", `${first.length} characters. Aim for under 60.`, 4)
    : c("fail", "First line is too long", `${first.length} characters. Break it into two short lines.`, 4));
  checks.push(lines.length > 1 && lines[1] === "" ? c("pass", "White space after the hook", "A blank line makes the hook stand alone.", 2)
    : lines.length > 1 ? c("warn", "Add a line break", "Put a blank line after the first sentence.", 2)
    : c("warn", "Single block of text", "Break the opening into 2 or 3 short lines.", 2));
  checks.push(tension.test(shown) ? c("pass", "Creates tension or curiosity", "There's a reason to read on.", 4)
    : c("fail", "No reason to click", "Add a contrast, a mistake, a surprising claim or an open loop.", 4));
  checks.push(/\d/.test(shown) ? c("pass", "Specific", "A number makes the hook concrete.", 3)
    : c("warn", "Make it specific", "Add a number, a timeframe or a named situation.", 3));
  checks.push(/\byou(r)?\b/i.test(shown) || /\b(founders?|agencies|consultants|ceos|teams|you)\b/i.test(shown) ? c("pass", "Clear who it's for", "Readers can tell it's about them.", 3)
    : c("warn", "Name your reader", "Mention who it's for: founders, agency owners, consultants.", 3));
  checks.push(cliche.test(s.slice(0, 220)) ? c("fail", "Cliché opening", "Phrases like \"Excited to announce\" or \"Unpopular opinion\" get scrolled past.", 3)
    : c("pass", "No clichés", "The opening sounds like you, not like every post.", 3));
  checks.push(/^\p{Extended_Pictographic}/u.test(first) ? c("warn", "Don't lead with emoji", "Start with words. Emoji first reads as noise in B2B.", 1)
    : c("pass", "Starts with words", "Clean start.", 1));

  const n = score(checks);
  const pv = (r) => r.shown + (r.cut ? " …see more" : "");
  return {
    tool: "hook-grader",
    score: n,
    label: label(n),
    checks: publicChecks(checks),
    topFixes: fixes(checks),
    preview: { mobile: pv(mobile), desktop: pv(desktop) },
    markdown:
      `## Hook score: ${n}/100 (${label(n)})\n\n### What readers see before "see more" (mobile)\n> ${pv(mobile).replace(/\n/g, "\n> ")}\n\n` +
      `### What to fix\n${checklist(checks)}\n\n**Hook patterns that work:**\n- "Most [audience] think X. It's actually Y."\n- "I [did / lost / learned] [specific thing] in [time]."\n- "Stop [common habit]. Do this instead:"` +
      footer("hook-grader", "hook-grader.html", "Want posts written in your voice?"),
  };
}
