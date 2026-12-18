#!/usr/bin/env sh
# Builds desktop/consulsales-tools.mcpb, a one-click install file for Claude Desktop.
set -e
cd "$(dirname "$0")/.."
npm run build
rm -rf desktop/.stage && mkdir -p desktop/.stage/server
cp desktop/manifest.json desktop/icon.png desktop/.stage/
cp dist/consulsales-mcp.mjs desktop/.stage/server/
npx -y @anthropic-ai/mcpb pack desktop/.stage desktop/consulsales-tools.mcpb
rm -rf desktop/.stage
