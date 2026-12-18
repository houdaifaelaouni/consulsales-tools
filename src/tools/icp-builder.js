// ICP Builder: turns ten answers into a one-page Ideal Client Profile.
import { footer } from "./common.js";

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, n) => (n in v ? v[n] : m));
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const toList = (x) => (Array.isArray(x) ? x : String(x || "").split("\n")).map((s) => String(s).trim()).filter(Boolean);

export function buildIcp({ offer, industry, size, region, title, outcome, triggers, problems, objections, notFit }) {
  offer = String(offer || "").trim();
  if (!offer) throw new Error("Describe your offer first: what you sell, in one line.");
  const or = (s, d) => String(s || "").trim() || d;
  industry = or(industry, "[industry]"); size = or(size, "[size]"); region = or(region, "[region]");
  title = or(title, "[decision-maker]"); outcome = or(outcome, "[the result they want]");
  const nf = String(notFit || "").trim();
  const T = toList(triggers), P = toList(problems), O = toList(objections);
  const p1 = P[0] || "[their main problem]";
  const t1 = T[0] || "[a trigger event]";
  const bullet = (arr, d) => (arr.length ? arr : [d]).map((x) => `- ${x}`).join("\n");
  const v = { industry, size, region, title, outcome: lc(outcome), offer, p1: lc(p1), t1: lc(t1), p2: lc(P[1] || p1) };

  const doc = `# Ideal Client Profile

## Who they are
- **Industry:** ${industry}
- **Company size:** ${size}
- **Region:** ${region}
- **Decision-maker:** ${title}

## When they need you
${bullet(T, "[add trigger events]")}

## Problems, in their words
${bullet(P, "[add their problems]")}

## The result they want
${outcome}

## Why they hesitate, and what to show them
${(O.length ? O : ["[add objections]"]).map((o) => `- ${o} → answer with proof: a result, a process or a reference`).join("\n")}

${nf ? `## Not a fit\n- ${nf}\n\n` : ""}## Positioning line
${fill("I help {title}s at {industry} companies, {size}, get {outcome}, without {p1}.", v)}

## LinkedIn headline draft
${fill("I help {industry} {title}s get {outcome} | {offer}", v)}

## DM openers
1. ${fill("Saw [their post / hire / launch]. Curious: is {p1} on your plate right now?", v)}
2. ${fill("Noticed {t1}. When teams hit that point, {p1} usually shows up. Is that the case for you?", v)}
3. ${fill("Quick one: how are you handling {p2} at the moment?", v)}

## Post ideas
1. ${fill("Why {p1} isn't really the problem, and what is", v)}
2. ${fill("What changes for {industry} teams after {t1}", v)}
3. ${O[0] ? `"${O[0]}": the honest answer` : "The question every buyer asks before hiring us"}
4. ${fill("How we'd get a {size} {industry} company to {outcome} in 90 days", v)}
`;
  return { tool: "icp-builder", document: doc, markdown: doc + footer("icp-builder", "icp-builder.html", "Want us to test this ICP for you?") };
}
