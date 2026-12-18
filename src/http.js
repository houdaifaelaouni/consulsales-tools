// Stateless Streamable HTTP transport, for remote MCP clients such as ChatGPT connectors.
import { createServer as createHttpServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

export async function startHttp(createServer, port) {
  const http = createHttpServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/" || url.pathname === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ok: true, name: "consulsales-tools", mcp: "/mcp" }));
    }
    if (url.pathname !== "/mcp") { res.writeHead(404).end(); return; }
    if (req.method !== "POST") {
      res.writeHead(405, { allow: "POST", "content-type": "application/json" });
      return res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed" }, id: null }));
    }
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 1e6) { res.writeHead(413).end(); return; } }
    let json;
    try { json = JSON.parse(body); } catch { res.writeHead(400).end(); return; }
    const server = createServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => { transport.close(); server.close(); });
    await server.connect(transport);
    await transport.handleRequest(req, res, json);
  });
  await new Promise((r) => http.listen(port, r));
  console.error(`consulsales-tools MCP server on http://localhost:${port}/mcp`);
}
