// LinkedIn Profile Analyzer: scores headline, About, activity and visuals.
import { c, score, label, fixes, checklist, footer, publicChecks } from "./common.js";

const buzz = /\b(guru|ninja|rockstar|wizard|passionate|results-driven|motivated|hard-working|visionary|thought leader|synergy)\b/i;
const helpPat = /\b(i help|we help|helping|for\s+(b2b|founders|agencies|consultants|coaches|ceos|saas|teams|companies|businesses)|i work with|we work with)\b/i;
const outcomePat = /\b(grow|book|win|scale|increase|generate|close|save|reduce|get|land|double|triple|build)\b/i;
const numPat = /(\d+[%kKmM+x]?|€|\$|£)/;
const ctaPat = /\b(dm me|message me|send me|book|calendar|calendly|schedule|reach out|get in touch|email|contact|link below|click)\b/i;

export const FEATURED = ["none", "other", "offer"];

export function analyzeProfile({ headline = "", about = "", postsLast30Days = 0, featured = "none", hasPhoto = false, hasBanner = false }) {
  const h = String(headline).trim().slice(0, 220);
  const a = String(about).trim().slice(0, 2600);
  const posts = Math.max(0, Number(postsLast30Days) || 0);
  if (!FEATURED.includes(featured)) featured = "none";
  if (!h && !a) throw new Error("Give at least a headline or an About section.");
  const S = { headline: [], about: [], activity: [], visuals: [] };

  S.headline.push(
    !h ? c("fail", "Add a headline", "Your headline follows you into every comment and DM. Say who you help and how.", 6)
    : h.length < 40 ? c("warn", "Headline is short", "Use the space: who you help, the result, and a proof point. Aim for 60 to 220 characters.", 6)
    : c("pass", "Headline uses the space", `${h.length} characters gives room for audience, result and proof.`, 6)
  );
  S.headline.push(helpPat.test(h) ? c("pass", "Headline names who you help", "Buyers can tell straight away if you're for them.", 8)
    : c("fail", "Say who you help", "Start with your buyer: \"I help B2B agency founders...\" beats a job title.", 8));
  S.headline.push(outcomePat.test(h) ? c("pass", "Headline has an outcome", "A result verb tells people what changes after working with you.", 6)
    : c("warn", "Add the result you deliver", "Use an outcome verb: book, win, grow, scale, close.", 6));
  S.headline.push(numPat.test(h) ? c("pass", "Headline has a proof point", "Numbers make claims believable.", 5)
    : c("warn", "Add a number", "A client count, result or years of experience makes the headline concrete.", 5));
  S.headline.push(buzz.test(h) ? c("fail", "Cut the buzzwords", "Words like \"passionate\" or \"guru\" read as filler. Replace with a specific result.", 5)
    : c("pass", "No buzzwords", "Plain, specific language reads as confident.", 5));

  const first = a.split(/\n/)[0] || "";
  S.about.push(
    !a ? c("fail", "Write an About section", "It's where interested buyers go next. Use it to explain the problem you solve.", 7)
    : a.length < 400 ? c("warn", "About is thin", "Aim for 800 to 2,000 characters: hook, who you help, how, proof, next step.", 7)
    : c("pass", "About has enough depth", `${a.length.toLocaleString("en")} characters.`, 7)
  );
  S.about.push(!a ? c("fail", "Open with a hook", "Only the first lines show before \"see more\".", 7)
    : /^(i am|i'm|my name|hello|hi|welcome|with over|i have)/i.test(first.trim()) ? c("warn", "Open with the reader, not yourself", "Lead with their problem or a sharp claim. Your bio comes after.", 7)
    : first.length > 260 ? c("warn", "Shorten the opening line", "Keep the first line under about 200 characters so it lands before the cut.", 7)
    : c("pass", "Strong opening", "The first line isn't a generic introduction.", 7));
  S.about.push(/\byou(r)?\b/i.test(a) ? c("pass", "Speaks to the reader", "Using \"you\" keeps the focus on the buyer.", 5)
    : c("warn", "Talk to the reader", "Use \"you\" and \"your\" to describe their situation.", 5));
  S.about.push(numPat.test(a) ? c("pass", "Includes proof", "Numbers and results back up the claim.", 6)
    : c("warn", "Add proof", "Client results, years, projects or a named win.", 6));
  S.about.push(ctaPat.test(a) ? c("pass", "Has a next step", "Readers know how to start a conversation.", 6)
    : c("fail", "End with one clear next step", "Tell readers exactly what to do: \"DM me 'pipeline'\" or a booking link.", 6));
  S.about.push((a.match(/\n\s*\n|\n/g) || []).length >= 3 ? c("pass", "Easy to scan", "Short paragraphs read well on mobile.", 4)
    : c("warn", "Break it up", "Use short paragraphs and line breaks. Most visitors read on a phone.", 4));

  S.activity.push(
    posts >= 8 ? c("pass", "Posting consistently", `${posts} posts in 30 days keeps you visible to buyers.`, 20)
    : posts >= 4 ? c("warn", "Post a little more", `${posts} posts in 30 days. Two to three a week builds steady visibility.`, 20)
    : posts >= 1 ? c("warn", "Activity is light", `${posts} ${posts === 1 ? "post" : "posts"} in 30 days. Buyers who check you out want to see recent thinking.`, 20)
    : c("fail", "No recent posts", "A quiet profile makes DMs feel cold. Start with one post a week.", 20)
  );

  S.visuals.push(hasPhoto ? c("pass", "Clear profile photo", "Faces get more profile views and replies.", 5) : c("fail", "Add a clear photo", "A recent, well-lit photo of your face, looking at the camera.", 5));
  S.visuals.push(hasBanner ? c("pass", "Custom banner", "Your banner tells visitors what you do.", 4) : c("warn", "Use your banner", "Replace the default with one line: who you help and the result.", 4));
  S.visuals.push(featured === "offer" ? c("pass", "Featured converts", "Visitors have a next step.", 6)
    : featured === "other" ? c("warn", "Put an offer in Featured", "Pin a lead magnet, case study or booking link first.", 6)
    : c("fail", "Fill your Featured section", "It's prime space. Pin a case study, lead magnet or booking link.", 6));

  const all = [...S.headline, ...S.about, ...S.activity, ...S.visuals];
  const n = score(all);
  const sections = { headline: score(S.headline), about: score(S.about), activity: score(S.activity), visuals: score(S.visuals) };
  return {
    tool: "profile-analyzer",
    score: n,
    label: label(n),
    sections,
    checks: publicChecks(all),
    topFixes: fixes(all),
    markdown:
      `## Profile score: ${n}/100 (${label(n)})\n\n| Section | Score |\n|---|---|\n` +
      Object.entries(sections).map(([k, v]) => `| ${k[0].toUpperCase() + k.slice(1)} | ${v} |`).join("\n") +
      `\n\n### Your fix list\n${checklist(all)}` +
      footer("profile-analyzer", "profile-analyzer.html", n >= 80 ? "Profile ready. Want it to start conversations?" : "Want us to rewrite it with you?"),
  };
}
