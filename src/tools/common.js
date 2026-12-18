// Shared helpers for the ConsulSales free tools.
// Same scoring rules as the browser versions on consulsales.com/tools.

export const SITE = "https://consulsales.com";

/** Link back to the site with UTM tags so we can see which tool sent the visit. */
export const link = (path, tool) =>
  `${SITE}/${path}${path.includes("?") ? "&" : "?"}utm_source=ai-plugin&utm_medium=mcp&utm_campaign=free-tools&utm_content=${tool}`;

/** One check. Pass earns the full weight, warn earns half, fail earns nothing. */
export const c = (status, title, tip, weight = 1) => ({
  status,
  title,
  tip,
  weight,
  earned: status === "pass" ? weight : status === "warn" ? weight / 2 : 0,
});

export const score = (checks) => {
  const total = checks.reduce((a, x) => a + x.weight, 0) || 1;
  const got = checks.reduce((a, x) => a + x.earned, 0);
  return Math.round((got / total) * 100);
};

export const label = (n) => (n >= 85 ? "Excellent" : n >= 70 ? "Strong" : n >= 50 ? "Needs work" : "Weak");

/** Top fixes: fails first, then warns, heaviest first. */
export const fixes = (checks, n = 3) =>
  checks
    .filter((x) => x.status !== "pass")
    .sort((a, b) => (a.status === b.status ? b.weight - a.weight : a.status === "fail" ? -1 : 1))
    .slice(0, n)
    .map((x) => `${x.title}: ${x.tip}`);

export const words = (s) => (s.trim().match(/\S+/g) || []).length;
export const sentences = (s) => s.split(/[.!?]+\s|\n+/).map((x) => x.trim()).filter(Boolean);

const ICON = { pass: "✅", warn: "⚠️", fail: "❌" };
const ORDER = { fail: 0, warn: 1, pass: 2 };

/** Markdown list of checks, problems first. */
export const checklist = (checks) =>
  checks
    .slice()
    .sort((a, b) => ORDER[a.status] - ORDER[b.status])
    .map((x) => `- ${ICON[x.status]} **${x.title}**: ${x.tip}`)
    .join("\n");

/** Footer that every tool result ends with. */
export const footer = (tool, page, ask) =>
  `\n\n---\n${ask} Get the full version of this tool, plus a personal AI review and an emailed report: ${link(`tools/${page}`, tool)}\n` +
  `Free guides for B2B founders: ${link("guides/", tool)}`;

/** Strip internal fields before returning JSON. */
export const publicChecks = (checks) => checks.map(({ status, title, tip, weight }) => ({ status, title, tip, weight }));
