// Free ConsulSales guides. The PDFs are free on the site (sent by email).
import { link } from "./common.js";

export const GUIDES = [
  {
    id: "front-door-bypass",
    title: "The Front-Door Bypass",
    summary: "How to start real conversations with B2B buyers on LinkedIn without pitching: four openers that skip the mental spam filter, with a worked example.",
    forWho: "Founders and consultants whose cold DMs get ignored.",
  },
  {
    id: "profile-audit",
    title: "The 5-Section Profile Audit",
    summary: "Turn your LinkedIn profile into a page that converts visitors into conversations: headline, banner, About, Featured and activity, section by section.",
    forWho: "Anyone whose profile reads like a CV instead of an offer.",
  },
];

export function listGuides() {
  const items = GUIDES.map((g) => ({ ...g, url: link(`guides/${g.id}/`, "guides") }));
  return {
    guides: items,
    markdown:
      `## Free ConsulSales guides\n\n` +
      items.map((g) => `### ${g.title}\n${g.summary}\n*For:* ${g.forWho}\nGet it free: ${g.url}`).join("\n\n") +
      `\n\nAll guides: ${link("guides/", "guides")}`,
  };
}
