// LinkedIn DM Grader: scores a connection note, first message or follow-up.
import { c, score, label, fixes, sentences, words, checklist, footer, publicChecks } from "./common.js";

export const KINDS = { note: "connection note", opener: "first message", follow: "follow-up" };
const LIMITS = { note: [80, 300], opener: [120, 500], follow: [60, 350] };

const badOpen = /^(hi|hello|hey|dear)?[\s,!]*(\w+[\s,!]*)?(i hope (this|you)|hope you('re| are)|my name is|i am|i'm|i wanted to|i came across|quick question|greetings)/i;
const pitch = /\b(our services|we offer|we provide|our agency|our company|we help|i help|book a call|hop on a call|jump on a call|quick call|15[- ]?min|30[- ]?min|calendly|demo|pricing|discount|special offer|free trial)\b/i;
const spam = /\b(guarantee(d)?|100%|risk[- ]free|act now|limited time|10x|explode|skyrocket|no brainer|amazing opportunity|win-win)\b/i;
const personal = /\b(your (post|article|comment|video|podcast|talk|launch|hire|hiring|team|agency|company|work|recent)|saw (that|your)|noticed (that|your)|congrats|congratulations|read your|loved your|enjoyed your|mutual|we both)\b/i;
const linkRe = /(https?:\/\/|www\.|\.com\b|\.io\b|bit\.ly)/i;

export function gradeDm({ message, kind = "opener" }) {
  const msg = String(message || "").trim();
  if (!msg) throw new Error("Paste a message to grade.");
  if (!KINDS[kind]) kind = "opener";
  const [lo, hi] = LIMITS[kind];
  const len = msg.length;
  const you = (msg.match(/\b(you|your|you're|yours)\b/gi) || []).length;
  const me = (msg.match(/\b(i|me|my|we|our|us|i'm|we're)\b/gi) || []).length;
  const qs = (msg.match(/\?/g) || []).length;
  const excl = (msg.match(/!/g) || []).length;
  const emoji = (msg.match(/\p{Extended_Pictographic}/gu) || []).length;
  const sents = sentences(msg);
  const avg = sents.length ? words(msg) / sents.length : 0;
  const name = KINDS[kind];
  const checks = [];

  checks.push(
    kind === "note" && len > 300 ? c("fail", "Too long for a connection note", `LinkedIn cuts notes at 300 characters. You're at ${len}.`, 3)
    : len > hi * 1.4 ? c("fail", "Too long", `${len} characters. A ${name} works best around ${lo} to ${hi}.`, 3)
    : len > hi ? c("warn", "A little long", `${len} characters. Trim toward ${hi} so it reads in one glance.`, 3)
    : len < lo / 2 ? c("warn", "Very short", "Short is good, but add one specific detail so it doesn't look automated.", 3)
    : c("pass", "Good length", `${len} characters reads in one glance on a phone.`, 3)
  );
  checks.push(badOpen.test(msg) ? c("fail", "Generic opening", "Skip \"Hope you're well\" and \"My name is\". Open with something about them.", 3)
    : c("pass", "Opening isn't generic", "It doesn't start like every other message in their inbox.", 3));
  checks.push(personal.test(msg) || /\{\{?\w+\}?\}|\[\w+\]/.test(msg) ? c("pass", "Feels personal", "It references something specific to them.", 4)
    : c("fail", "Not personalised", "Mention their post, hire, launch or company. One real detail beats any template.", 4));
  checks.push(you >= me ? c("pass", "Focused on them", `"You" words: ${you}. "I/we" words: ${me}.`, 3)
    : c("warn", "Too much about you", `${me} "I/we" words outnumber ${you} "you" words. Make it about their world.`, 3));
  checks.push(
    kind !== "follow" && pitch.test(msg) ? c("fail", "Pitching too early", "Selling or asking for a call in the first touch kills replies. Earn the conversation first.", 4)
    : kind === "follow" && pitch.test(msg) ? c("warn", "Soft ask is fine, keep it easy", "Offer a call only if it's easy to say no.", 4)
    : c("pass", "No early pitch", "You're starting a conversation, not a sale.", 4)
  );
  checks.push(qs === 0 ? c("fail", "No question", "End with one easy question about their situation so replying takes no effort.", 3)
    : qs > 2 ? c("warn", "Too many questions", `${qs} questions. Ask one, so the reply is easy.`, 3)
    : /\?\s*$/.test(msg) ? c("pass", "Ends with one clear question", "Easy to answer from a phone.", 3)
    : c("warn", "Put the question last", "Ending on the question makes the next step obvious.", 3));
  checks.push(linkRe.test(msg) && kind !== "follow" ? c("fail", "Remove the link", "Links in early messages look like spam and lower replies.", 2)
    : c("pass", "No early links", "Nothing that looks like a funnel.", 2));
  checks.push(spam.test(msg) || excl > 2 ? c("fail", "Spammy wording", "Cut hype words and extra exclamation marks.", 2)
    : emoji > 2 ? c("warn", "Go easy on emoji", "One emoji at most in B2B outreach.", 2)
    : c("pass", "Clean, professional tone", "No hype words or spam signals.", 2));
  checks.push(avg > 22 ? c("warn", "Long sentences", `About ${Math.round(avg)} words per sentence. Aim for under 15.`, 2)
    : c("pass", "Easy to read", "Short sentences scan well in a chat window.", 2));

  const n = score(checks);
  return {
    tool: "dm-grader",
    kind: name,
    score: n,
    label: label(n),
    checks: publicChecks(checks),
    topFixes: fixes(checks),
    rewritePattern: "[Observation about them]. [Why it made you think of a problem]. [One easy question]?",
    markdown:
      `## DM grade: ${n}/100 (${label(n)})\nGrade for your ${name}.\n\n### What to fix\n${checklist(checks)}\n\n` +
      `**Rewrite pattern:** "[Observation about them]. [Why it made you think of a problem]. [One easy question]?"` +
      footer("dm-grader", "dm-grader.html", "Want messages written for your ICP?"),
  };
}
