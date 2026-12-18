<p align="center">
  <img src="desktop/icon.png" width="72" alt="ConsulSales">
</p>

<h1 align="center">ConsulSales Free LinkedIn Tools</h1>

<p align="center">
  The free tools from <a href="https://consulsales.com/tools/?utm_source=github&utm_medium=readme&utm_campaign=free-tools">consulsales.com/tools</a>, inside your own AI.<br>
  Works with Claude Code, Claude Desktop, Cursor, VS Code, Windsurf, ChatGPT and any other MCP client.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5e6ad2" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/MCP-server-5e6ad2" alt="MCP server">
  <img src="https://img.shields.io/badge/API%20keys-none-27a644" alt="No API keys">
</p>

---

Ask your AI things like *"grade this LinkedIn DM"*, *"audit my profile"* or *"how many connection requests do I need to hit €10K a month?"* and it runs the same scoring rules we use at ConsulSales.

**Private by design.** Every tool runs on your machine. No API keys, no account, no tracking, nothing is sent anywhere.

## The tools

| Tool | What it does |
|---|---|
| `analyze_linkedin_profile` | Scores your headline, About, activity and visuals out of 100, with a prioritised fix list |
| `grade_linkedin_dm` | Grades a connection note, first message or follow-up: length, personalisation, early pitching, questions, tone |
| `grade_linkedin_hook` | Scores the opening of a post and shows exactly what readers see before "see more" |
| `calculate_linkedin_pipeline` | Turns requests per week and funnel rates into calls, clients and revenue, and the volume you need for your goal |
| `build_icp` | Builds a one-page Ideal Client Profile with positioning line, headline, DM openers and post ideas |
| `format_linkedin_post` | Unicode **bold**, *italic*, bullets and numbers that work on LinkedIn, with a 3,000 character check |
| `linkedin_scorecard` | Combines your profile, DM and hook scores into one grade |
| `list_free_guides` | Our free guides for B2B founders |

Two ready-made prompts are included too: **Full LinkedIn audit** and **Grade and rewrite a DM**.

## Install

You need [Node.js](https://nodejs.org) 18 or newer for every option except the Claude Desktop one-click file.

### Claude Code (plugin, recommended)

The plugin adds the MCP server plus six skills (profile audit, DM review, post coach, pipeline plan, ICP builder, score card).

```bash
claude plugin marketplace add houdaifaelaouni/consulsales-tools
claude plugin install consulsales-tools@consulsales
```

Or from inside a session: `/plugin marketplace add houdaifaelaouni/consulsales-tools`, then `/plugin install consulsales-tools@consulsales`.

Only want the MCP server?

```bash
claude mcp add consulsales -- npx -y github:houdaifaelaouni/consulsales-tools
```

### Claude Desktop

**One click:** download [`desktop/consulsales-tools.mcpb`](desktop/consulsales-tools.mcpb) and double-click it (or drag it into Settings, Extensions). Claude Desktop ships its own Node, so nothing else to install.

**Manual:** open Settings, Developer, Edit Config, and add:

```json
{
  "mcpServers": {
    "consulsales": {
      "command": "npx",
      "args": ["-y", "github:houdaifaelaouni/consulsales-tools"]
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "consulsales": {
      "command": "npx",
      "args": ["-y", "github:houdaifaelaouni/consulsales-tools"]
    }
  }
}
```

### VS Code (GitHub Copilot agent mode)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "consulsales": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:houdaifaelaouni/consulsales-tools"]
    }
  }
}
```

### Windsurf

Add the same `mcpServers` block as Cursor to `~/.codeium/windsurf/mcp_config.json`.

### OpenAI Codex CLI

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.consulsales]
command = "npx"
args = ["-y", "github:houdaifaelaouni/consulsales-tools"]
```

### Gemini CLI

Add to `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "consulsales": {
      "command": "npx",
      "args": ["-y", "github:houdaifaelaouni/consulsales-tools"]
    }
  }
}
```

### ChatGPT and other remote clients

ChatGPT connects to MCP servers over HTTPS, so run the server in HTTP mode somewhere public (any Node host, such as Render, Railway, Fly.io or a VPS):

```bash
npx -y github:houdaifaelaouni/consulsales-tools --http --port 3000
# MCP endpoint: http://localhost:3000/mcp
```

Then in ChatGPT, turn on developer mode (Settings, Apps and Connectors, Advanced), create a connector and paste your `https://your-host/mcp` URL. The server is stateless and needs no auth because it stores nothing.

## Use it as a library

```js
import { gradeDm, analyzeProfile, formatPost } from "consulsales-tools";

const r = gradeDm({ message: "Saw your post about hiring. How are you ramping new SDRs?", kind: "opener" });
console.log(r.score, r.topFixes);
```

Each function returns structured data plus a ready-to-show `markdown` field.

## Develop

```bash
npm install
npm test            # unit tests
npm run build       # bundles dist/consulsales-mcp.mjs (used by the plugin and npx)
sh desktop/build.sh # rebuilds the Claude Desktop .mcpb
```

```
src/tools/        one file per tool, pure functions, no dependencies
src/server.js     MCP server (stdio, or --http)
skills/           Claude Code skills
.claude-plugin/   Claude Code plugin and marketplace manifests
desktop/          Claude Desktop extension (.mcpb)
```

Run `npm run build` and commit `dist/` after changing anything in `src/`, because the Claude Code plugin runs the bundled file.

## Want more than the free tools?

These tools tell you what to fix. If you'd rather have the fixing done for you, [ConsulSales](https://consulsales.com/?utm_source=github&utm_medium=readme&utm_campaign=free-tools) runs LinkedIn outreach and content for B2B agency and consultancy founders.

- More free tools and a shareable score card: [consulsales.com/tools](https://consulsales.com/tools/?utm_source=github&utm_medium=readme&utm_campaign=free-tools)
- Free guides: [consulsales.com/guides](https://consulsales.com/guides/?utm_source=github&utm_medium=readme&utm_campaign=free-tools)

## License

[MIT](LICENSE). Use it, fork it, ship it.
