// LinkedIn Pipeline Calculator: funnel maths from requests to revenue.
import { footer } from "./common.js";

const WEEKS = 52 / 12;
const eur = (n) => "€" + Math.round(n).toLocaleString("en-IE");
const num = (n, d = 1) => (n >= 10 ? Math.round(n).toLocaleString("en-IE") : n.toFixed(d).replace(/\.0$/, ""));
const pct = (v) => Math.max(0, Math.min(100, Number(v) || 0)) / 100;

export function calculatePipeline({ requestsPerWeek = 100, acceptRatePct = 30, replyRatePct = 15, bookingRatePct = 30, closeRatePct = 25, dealValueEur = 3000, monthlyGoalEur = 10000 }) {
  const req = Math.max(0, Number(requestsPerWeek) || 0);
  const acc = pct(acceptRatePct), rep = pct(replyRatePct), book = pct(bookingRatePct), close = pct(closeRatePct);
  const deal = Math.max(0, Number(dealValueEur) || 0), goal = Math.max(0, Number(monthlyGoalEur) || 0);

  const perMonth = req * WEEKS;
  const accepted = perMonth * acc;
  const replies = accepted * rep;
  const calls = replies * book;
  const clients = calls * close;
  const revenue = clients * deal;
  const perRequest = acc * rep * book * close;
  const neededClients = deal ? goal / deal : 0;
  const neededReqWeek = perRequest && deal ? neededClients / perRequest / WEEKS : 0;
  const onTrack = revenue >= goal;

  const verdict = !deal || !goal ? "Add your deal value and goal to see what it takes."
    : onTrack ? `On track. At these rates you'd add about ${eur(revenue - goal)} above your goal each month.`
    : neededReqWeek > 150 ? `Volume alone won't get you there. You'd need about ${Math.ceil(neededReqWeek)} requests a week, above LinkedIn's usual weekly invitation limits. Raise reply and booking rates with better targeting, messaging and content instead.`
    : `Gap of ${eur(goal - revenue)} a month. Raise requests to about ${Math.ceil(neededReqWeek)} a week, or lift your reply or booking rate.`;

  const funnel = { requests: perMonth, accepted, replies, calls, clients };
  return {
    tool: "pipeline-calculator",
    perMonth: { ...Object.fromEntries(Object.entries(funnel).map(([k, v]) => [k, +v.toFixed(2)])), revenueEur: Math.round(revenue) },
    requestsPerWeekNeeded: neededReqWeek ? Math.ceil(neededReqWeek) : null,
    goalProgressPct: goal ? Math.min(100, Math.round((revenue / goal) * 100)) : null,
    onTrack,
    verdict,
    markdown:
      `## Your monthly LinkedIn funnel\n\n| Stage | Per month |\n|---|---|\n` +
      Object.entries(funnel).map(([k, v]) => `| ${k[0].toUpperCase() + k.slice(1)} | ${num(v)} |`).join("\n") +
      `\n| **New revenue** | **${eur(revenue)}** |\n\n` +
      `Inputs: ${req} requests/week, accept ${Math.round(acc * 100)}%, reply ${Math.round(rep * 100)}%, book ${Math.round(book * 100)}%, close ${Math.round(close * 100)}%, deal ${eur(deal)}, goal ${eur(goal)}/month.\n\n` +
      `Requests a week needed for the goal: **${neededReqWeek ? Math.ceil(neededReqWeek) : "n/a"}**\n\n**${verdict}**` +
      footer("pipeline-calculator", "pipeline-calculator.html", "Want help lifting reply and booking rates?"),
  };
}
