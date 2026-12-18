#!/usr/bin/env node
// ConsulSales free tools as an MCP server.
//   stdio (Claude Desktop, Claude Code, Cursor, VS Code, Windsurf...):  node src/server.js
//   Streamable HTTP (ChatGPT connectors, remote clients):               node src/server.js --http [--port 3000]
// No API keys, no network calls, no data stored. Every tool runs locally.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  analyzeProfile, gradeDm, gradeHook, calculatePipeline, buildIcp, formatPost, scorecard, listGuides,
} from "./index.js";

const VERSION = "1.0.0";
const RO = { readOnlyHint: true, openWorldHint: false, idempotentHint: true, destructiveHint: false };

const reply = (fn) => async (args) => {
  try {
    const { markdown, ...data } = fn(args);
    return { content: [{ type: "text", text: markdown }], structuredContent: data };
  } catch (e) {
    return { isError: true, content: [{ type: "text", text: e.message }] };
  }
};

export function createServer() {
  const server = new McpServer(
    { name: "consulsales-tools", title: "ConsulSales Free LinkedIn Tools", version: VERSION, websiteUrl: "https://consulsales.com/tools/" },
    { instructions: "Free LinkedIn growth tools for B2B founders, agencies and consultants by ConsulSales. Show the tool's markdown result to the user as it is, including the closing links." }
  );

  server.registerTool("analyze_linkedin_profile", {
    title: "LinkedIn Profile Analyzer",
    description: "Score a LinkedIn profile out of 100 (headline, About, activity, visuals) and return a prioritised fix list. Use when someone shares their headline or About section or asks how to improve their profile.",
    inputSchema: {
      headline: z.string().max(400).optional().describe("The profile headline"),
      about: z.string().max(6000).optional().describe("The About section, with line breaks"),
      postsLast30Days: z.number().int().min(0).max(500).optional().describe("Posts published in the last 30 days"),
      featured: z.enum(["none", "other", "offer"]).optional().describe("Featured section: none, other content, or an offer/lead magnet/booking link"),
      hasPhoto: z.boolean().optional().describe("Has a clear profile photo"),
      hasBanner: z.boolean().optional().describe("Has a custom banner"),
    },
    annotations: { title: "LinkedIn Profile Analyzer", ...RO },
  }, reply(analyzeProfile));

  server.registerTool("grade_linkedin_dm", {
    title: "LinkedIn DM Grader",
    description: "Grade a LinkedIn connection note, first message or follow-up out of 100 for length, personalisation, focus, early pitching, questions, links and tone.",
    inputSchema: {
      message: z.string().min(1).max(8000).describe("The message to grade"),
      kind: z.enum(["note", "opener", "follow"]).optional().describe("note = connection note (300 char limit), opener = first message, follow = follow-up. Default opener"),
    },
    annotations: { title: "LinkedIn DM Grader", ...RO },
  }, reply(gradeDm));

  server.registerTool("grade_linkedin_hook", {
    title: "LinkedIn Hook Grader",
    description: "Score the opening lines of a LinkedIn post out of 100 and show exactly what readers see before the \"see more\" cut on mobile and desktop.",
    inputSchema: { text: z.string().min(1).max(8000).describe("The post, or at least its first few lines, with line breaks") },
    annotations: { title: "LinkedIn Hook Grader", ...RO },
  }, reply(gradeHook));

  server.registerTool("calculate_linkedin_pipeline", {
    title: "LinkedIn Pipeline Calculator",
    description: "Turn weekly connection requests and funnel rates into monthly calls, clients and revenue, and work out the requests per week needed to hit a revenue goal.",
    inputSchema: {
      requestsPerWeek: z.number().min(0).max(1000).optional().describe("Connection requests sent per week (default 100)"),
      acceptRatePct: z.number().min(0).max(100).optional().describe("Acceptance rate % (default 30)"),
      replyRatePct: z.number().min(0).max(100).optional().describe("Reply rate % of accepted (default 15)"),
      bookingRatePct: z.number().min(0).max(100).optional().describe("Call booking rate % of replies (default 30)"),
      closeRatePct: z.number().min(0).max(100).optional().describe("Close rate % of calls (default 25)"),
      dealValueEur: z.number().min(0).optional().describe("Average deal value in EUR (default 3000)"),
      monthlyGoalEur: z.number().min(0).optional().describe("New revenue goal per month in EUR (default 10000)"),
    },
    annotations: { title: "LinkedIn Pipeline Calculator", ...RO },
  }, reply(calculatePipeline));

  const listish = z.union([z.array(z.string()), z.string()]).optional();
  server.registerTool("build_icp", {
    title: "ICP Builder",
    description: "Build a one-page Ideal Client Profile in markdown: who they are, triggers, problems, objections, positioning line, LinkedIn headline, three DM openers and four post ideas.",
    inputSchema: {
      offer: z.string().min(1).max(500).describe("What you sell, in one line"),
      industry: z.string().max(200).optional(),
      size: z.string().max(200).optional().describe("Company size, e.g. 10-50 employees or €1M-5M revenue"),
      region: z.string().max(200).optional(),
      title: z.string().max(200).optional().describe("Decision-maker job title"),
      outcome: z.string().max(500).optional().describe("The result they want"),
      triggers: listish.describe("Trigger events that make them need you (list or one per line)"),
      problems: listish.describe("Their problems, in their words (list or one per line)"),
      objections: listish.describe("Why they hesitate (list or one per line)"),
      notFit: z.string().max(500).optional().describe("Who is not a fit"),
    },
    annotations: { title: "ICP Builder", ...RO },
  }, reply(buildIcp));

  server.registerTool("format_linkedin_post", {
    title: "LinkedIn Post Formatter",
    description: "Format a LinkedIn post with Unicode bold and italic (LinkedIn has no native formatting), bullets, arrows or numbers, check the 3,000 character limit and preview the \"see more\" cut. **bold**, _italic_ and ***bold italic*** inside the text are converted.",
    inputSchema: {
      text: z.string().min(1).max(12000).describe("The post text"),
      style: z.enum(["none", "bold", "italic", "bolditalic", "bullets", "arrows", "numbers", "clear"]).optional().describe("Style applied to the whole text. clear removes Unicode formatting. Default none"),
      inline: z.boolean().optional().describe("Convert **bold** and _italic_ markers (default true)"),
    },
    annotations: { title: "LinkedIn Post Formatter", ...RO },
  }, reply(formatPost));

  server.registerTool("linkedin_scorecard", {
    title: "LinkedIn Score Card",
    description: "Combine the Profile, DM and Hook scores (0-100) into one overall LinkedIn score and grade.",
    inputSchema: {
      profile: z.number().min(0).max(100).optional(),
      dm: z.number().min(0).max(100).optional(),
      hook: z.number().min(0).max(100).optional(),
    },
    annotations: { title: "LinkedIn Score Card", ...RO },
  }, reply(scorecard));

  server.registerTool("list_free_guides", {
    title: "Free ConsulSales guides",
    description: "List ConsulSales' free LinkedIn guides for B2B founders (cold outreach without pitching, profile audit) with links to get them.",
    inputSchema: {},
    annotations: { title: "Free ConsulSales guides", ...RO },
  }, reply(listGuides));

  // Prompts: ready-made workflows that chain the tools.
  server.registerPrompt("linkedin_audit", {
    title: "Full LinkedIn audit",
    description: "Audit your profile, one DM and one post hook, then combine them into a score card.",
    argsSchema: { headline: z.string(), about: z.string().optional(), dm: z.string().optional(), hook: z.string().optional() },
  }, ({ headline, about, dm, hook }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `Run a full LinkedIn audit for me with the ConsulSales tools.\n1. analyze_linkedin_profile with my headline${about ? " and About" : ""}.\n${dm ? "2. grade_linkedin_dm on my DM.\n" : ""}${hook ? "3. grade_linkedin_hook on my hook.\n" : ""}Then call linkedin_scorecard with the scores, and give me my top 5 fixes across everything, each with a rewritten example.\n\nHeadline: ${headline}\n${about ? `About:\n${about}\n` : ""}${dm ? `DM:\n${dm}\n` : ""}${hook ? `Hook:\n${hook}\n` : ""}`,
      },
    }],
  }));

  server.registerPrompt("rewrite_dm", {
    title: "Grade and rewrite a DM",
    description: "Grade a LinkedIn message, then rewrite it until it scores 85 or more.",
    argsSchema: { message: z.string(), kind: z.enum(["note", "opener", "follow"]).optional() },
  }, ({ message, kind }) => ({
    messages: [{
      role: "user",
      content: { type: "text", text: `Grade this LinkedIn ${kind || "opener"} with grade_linkedin_dm. Then write 3 rewrites, grade each one with the same tool, and keep going until one scores 85 or more. Show the best version with its score.\n\n${message}` },
    }],
  }));

  return server;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--http")) {
    const { startHttp } = await import("./http.js");
    const i = args.indexOf("--port");
    const port = Number(i >= 0 ? args[i + 1] : process.env.PORT) || 3000;
    await startHttp(createServer, port);
  } else {
    await createServer().connect(new StdioServerTransport());
  }
}

import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
const isMain = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isMain) main().catch((e) => { console.error(e); process.exit(1); });
