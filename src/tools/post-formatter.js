// LinkedIn Post Formatter: Unicode bold/italic, list helpers, length and "see more" preview.
import { footer } from "./common.js";
import { seeMoreCut } from "./hook-grader.js";

// Mathematical Sans-Serif ranges (render as bold/italic on LinkedIn).
const MAP = { bold: { A: 0x1d5d4, a: 0x1d5ee, 0: 0x1d7ec }, italic: { A: 0x1d608, a: 0x1d622 }, bolditalic: { A: 0x1d63c, a: 0x1d656 } };
const REV = new Map();
for (const s of Object.keys(MAP)) {
  for (let i = 0; i < 26; i++) {
    REV.set(String.fromCodePoint(MAP[s].A + i), String.fromCharCode(65 + i));
    REV.set(String.fromCodePoint(MAP[s].a + i), String.fromCharCode(97 + i));
  }
  if (MAP[s][0]) for (let i = 0; i < 10; i++) REV.set(String.fromCodePoint(MAP[s][0] + i), String(i));
}
export const plain = (s) => Array.from(s).map((ch) => REV.get(ch) || ch).join("");
const styleChar = (ch, style) => {
  const m = MAP[style], cp = ch.codePointAt(0);
  if (cp >= 65 && cp <= 90) return String.fromCodePoint(m.A + cp - 65);
  if (cp >= 97 && cp <= 122) return String.fromCodePoint(m.a + cp - 97);
  if (m[0] && cp >= 48 && cp <= 57) return String.fromCodePoint(m[0] + cp - 48);
  return ch;
};
const styled = (style) => (s) => Array.from(plain(s)).map((ch) => styleChar(ch, style)).join("");
const lines = (prefix) => (s) => s.split("\n").map((l, i) => {
  const clean = l.replace(/^(\s*(•|→|\d+\.)\s+)/, "");
  if (!clean.trim()) return l;
  return (typeof prefix === "function" ? prefix(i) : prefix) + clean;
}).join("\n");

export const STYLES = {
  bold: styled("bold"),
  italic: styled("italic"),
  bolditalic: styled("bolditalic"),
  bullets: lines("• "),
  arrows: lines("→ "),
  numbers: lines((i) => `${i + 1}. `),
  clear: plain,
  none: (s) => s,
};

/**
 * Format a post. `**text**` becomes bold and `_text_` italic inside the post,
 * then an optional whole-post style is applied.
 */
export function formatPost({ text, style = "none", inline = true }) {
  let s = String(text || "");
  if (!s.trim()) throw new Error("Paste the post you want to format.");
  if (!STYLES[style]) style = "none";
  if (inline) {
    s = s.replace(/\*\*\*([^*\n]+)\*\*\*/g, (_, t) => STYLES.bolditalic(t))
      .replace(/\*\*([^*\n]+)\*\*/g, (_, t) => STYLES.bold(t))
      .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?:;])/g, (_, p, t) => p + STYLES.italic(t));
  }
  s = STYLES[style](s);
  const len = Array.from(s).length;
  const mob = seeMoreCut(s, "mobile");
  const warnings = [];
  if (len > 3000) warnings.push(`Too long: ${len} characters. LinkedIn posts max out at 3,000.`);
  if (/[\u{1D5D4}-\u{1D7FF}]{40,}/u.test(s)) warnings.push("Long runs of Unicode bold are hard to read and screen readers skip them. Bold a few words only.");
  return {
    tool: "post-formatter",
    formatted: s,
    characters: len,
    limit: 3000,
    seeMorePreviewMobile: mob.shown + (mob.cut ? " …see more" : ""),
    warnings,
    markdown:
      `## Formatted post (${len.toLocaleString("en")} / 3,000 characters)\n\nCopy everything inside the block:\n\n\`\`\`text\n${s}\n\`\`\`\n\n` +
      `**Before "see more" on mobile:**\n> ${(mob.shown + (mob.cut ? " …see more" : "")).replace(/\n/g, "\n> ")}` +
      (warnings.length ? `\n\n${warnings.map((w) => `⚠️ ${w}`).join("\n")}` : "") +
      footer("post-formatter", "post-formatter.html", "Want posts written and scheduled for you?"),
  };
}
