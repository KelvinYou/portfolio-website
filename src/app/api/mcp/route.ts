import { createMcpHandler } from "mcp-handler";

import { takeMcpToken } from "@/lib/mcp/rate-limit";
import { INSTRUCTIONS, SERVER_INFO, registerTools } from "@/lib/mcp/server";

// Public, read-only, stateless MCP endpoint over Streamable HTTP. See docs/mcp.md.
const mcpHandler = createMcpHandler(registerTools, {
  serverInfo: SERVER_INFO,
  instructions: INSTRUCTIONS,
});

export const maxDuration = 15;

async function handler(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (!takeMcpToken(ip)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }
  return mcpHandler(req);
}

export { handler as GET, handler as POST };
