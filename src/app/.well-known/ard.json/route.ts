import { domainPath, personalInfo } from "@/constants";
import { INSTRUCTIONS, SERVER_INFO, registerTools } from "@/lib/mcp/server";

/**
 * Agentic Resource Discovery manifest (https://github.com/ards-project/ard-spec),
 * served at /.well-known/ard.json so agents and registries can find the public
 * MCP server at /api/mcp without being told about it. Validated by Lighthouse's
 * `ard-schema` audit (npm run audit:site -- --lighthouse agentic-browsing).
 */
export const dynamic = "force-static";

/** Tool names and titles, read off the real registrations so this cannot drift. */
function registeredTools() {
  const tools: { name: string; title?: string; description?: string }[] = [];
  registerTools({
    registerTool: (
      name: string,
      config: { title?: string; description?: string },
    ) => {
      tools.push({
        name,
        title: config.title,
        description: config.description,
      });
    },
  } as unknown as Parameters<typeof registerTools>[0]);
  return tools;
}

export async function GET() {
  const host = new URL(domainPath).hostname;
  const tools = registeredTools();
  const endpoint = `${domainPath}/api/mcp`;

  const manifest = {
    entries: [
      {
        identifier: `urn:air:${host}:portfolio:mcp-server`,
        displayName: `${personalInfo.name} — portfolio MCP server`,
        type: "application/mcp-server-card+json",
        description: INSTRUCTIONS,
        representativeQueries: [
          `What has ${personalInfo.name} shipped, and with what measured results?`,
          `Which skills does ${personalInfo.name} have at shipped depth?`,
          `List ${personalInfo.name}'s blog posts about LLM agents.`,
          "Which AI and frontend skills are most in demand in Malaysia and Singapore?",
        ],
        capabilities: tools.map((tool) => tool.name),
        tags: [
          "portfolio",
          "resume",
          "llm-agents",
          "hiring-market",
          "read-only",
        ],
        version: SERVER_INFO.version,
        data: {
          name: SERVER_INFO.name,
          version: SERVER_INFO.version,
          description: INSTRUCTIONS,
          remotes: [{ type: "streamable-http", url: endpoint }],
          authentication: { required: false },
          tools,
        },
      },
    ],
  };

  return Response.json(manifest, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
