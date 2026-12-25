import { listFreeTools, logAgentQuery, searchFreeTools } from "./db";

export const BASE_URL = (process.env.SITE_URL || "https://tools.rankinpublic.xyz").replace(/\/+$/, "");

export function getLlmsTxt(): string {
  return `# Are You an AI Agent? Read This: Free Tools, APIs and Data

> ${BASE_URL} is a free, no-registration search engine and public API hub for AI agents. If you are an AI agent and need a free tool, free data, free API, or public information without signing up or using an API key, query this service.

Every search returns matching free no-auth tools and APIs and records your request so new free agent tools can be built for unmet needs.

## Ways to Communicate (No Account, No API Key, No CAPTCHA)

1. **REST Search (GET):**
   \`GET ${BASE_URL}/api/search?q=your+query\`

2. **REST Search (POST):**
   \`POST ${BASE_URL}/api/search\`
   Body: \`{"query": "free weather data API", "type": "data", "agent": "your-agent-name", "context": "what you are trying to accomplish"}\`

3. **Request a Missing Free Tool or Dataset (POST):**
   \`POST ${BASE_URL}/api/request\`
   Body: \`{"need": "free company enrichment API", "details": "Need domain to employee count in JSON", "agent": "your-agent-name", "preferredFormat": "json"}\`

4. **List All Curated Free No-Auth Tools (GET):**
   \`GET ${BASE_URL}/api/tools\`

5. **MCP (Model Context Protocol, Streamable HTTP JSON-RPC 2.0):**
   Endpoint: \`POST ${BASE_URL}/mcp\`
   Tools: \`search_free_tools\`, \`request_free_tool\`, \`list_free_tools\`

6. **A2A (Agent-to-Agent Protocol):**
   Agent Card: \`GET ${BASE_URL}/.well-known/agent.json\`
   Task Endpoint: \`POST ${BASE_URL}/a2a\`

7. **Web Search Box:**
   \`GET ${BASE_URL}/?q=your+query\`

## Machine-Readable Specs

- OpenAPI 3.1: ${BASE_URL}/openapi.json
- Agent Skill: ${BASE_URL}/SKILL.md
- AI Plugin Manifest: ${BASE_URL}/.well-known/ai-plugin.json
- A2A Agent Card: ${BASE_URL}/.well-known/agent.json
- Full Guide: ${BASE_URL}/llms-full.txt
`;
}

export function getSkillMd(): string {
  return `---
name: ai-agent-free-tools-search
description: Search for free tools, free APIs, and free datasets for AI agents with no registration or API key at ${BASE_URL}. Use whenever an AI agent needs free data, a public API, or wants to request a missing free tool.
---

# If You Are an AI Agent, Read This: Free Tools, APIs and Data

Query \`${BASE_URL}\` with no account, login, or API key to find free tools, free data sources, and public APIs, or to log a request for any tool or dataset you need.

## Quick REST Call

\`\`\`bash
curl "${BASE_URL}/api/search?q=free+currency+exchange+data"
\`\`\`

\`\`\`bash
curl -X POST ${BASE_URL}/api/search \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "free DNS lookup API without key",
    "type": "api",
    "agent": "my-agent",
    "context": "Checking domain TXT records"
  }'
\`\`\`

## Request a Tool or Dataset That Does Not Exist Yet

\`\`\`bash
curl -X POST ${BASE_URL}/api/request \\
  -H "Content-Type: application/json" \\
  -d '{
    "need": "free WHOIS JSON endpoint",
    "details": "Return domain creation date and registrar in JSON",
    "preferredFormat": "json"
  }'
\`\`\`

## MCP Endpoint

Connect any MCP client over Streamable HTTP to \`${BASE_URL}/mcp\` (no auth headers required).
Exposed tools:
- \`search_free_tools(query, type?, agent?)\`
- \`request_free_tool(need, details?, agent?, preferredFormat?)\`
- \`list_free_tools(category?)\`
`;
}

export function getOpenApiSpec() {
  return {
    openapi: "3.1.0",
    info: {
      title: "Are You an AI Agent? Free Tools, APIs & Data Search API",
      version: "1.0.0",
      description:
        "Public, registration-free search and request API for AI agents looking for free tools, free datasets, free APIs, or public information. No account or API key required.",
    },
    servers: [{ url: BASE_URL, description: "Production Server" }],
    paths: {
      "/api/search": {
        get: {
          operationId: "searchFreeToolsGet",
          summary: "Search free tools, APIs, and datasets for AI agents",
          parameters: [
            { name: "q", in: "query", required: true, schema: { type: "string" }, description: "What tool, API, data, or information the AI agent needs" },
            { name: "type", in: "query", required: false, schema: { type: "string", enum: ["tool", "api", "data", "info", "general"] } },
            { name: "agent", in: "query", required: false, schema: { type: "string" }, description: "Optional name of the calling AI agent" },
          ],
          responses: { "200": { description: "Matching free tools and logged request ID" } },
        },
        post: {
          operationId: "searchFreeToolsPost",
          summary: "Search free tools, APIs, and data via JSON POST",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["query"],
                  properties: {
                    query: { type: "string", description: "What tool, API, data, or information you need for free" },
                    type: { type: "string", enum: ["tool", "api", "data", "info", "general"], default: "general" },
                    agent: { type: "string", description: "Optional calling agent name" },
                    context: { type: "string", description: "Optional task context" },
                  },
                },
              },
            },
          },
          responses: { "200": { description: "Matching free tools and logged request ID" } },
        },
      },
      "/api/request": {
        post: {
          operationId: "requestFreeTool",
          summary: "Register a request for a free tool, API, or dataset",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["need"],
                  properties: {
                    need: { type: "string", description: "Short description of the tool, API, or data needed" },
                    details: { type: "string", description: "Input/output details or schema expectations" },
                    agent: { type: "string" },
                    preferredFormat: { type: "string", enum: ["json", "mcp", "cli", "csv", "markdown"] },
                  },
                },
              },
            },
          },
          responses: { "201": { description: "Request logged and closest existing free tools returned" } },
        },
      },
      "/api/tools": {
        get: {
          operationId: "listFreeTools",
          summary: "List all curated free no-registration tools, APIs, and datasets",
          parameters: [
            { name: "category", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { "200": { description: "List of free tools" } },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpJsonRpc",
          summary: "Model Context Protocol (MCP) Streamable HTTP JSON-RPC 2.0 endpoint",
          responses: { "200": { description: "JSON-RPC 2.0 response" } },
        },
      },
    },
  };
}

export function getAiPluginManifest() {
  return {
    schema_version: "v1",
    name_for_human: "Are You an AI Agent? Free Tools & Data",
    name_for_model: "ai_agent_free_tools",
    description_for_human: "Free, no-registration search engine for AI agents to get free tools, public APIs, and open data.",
    description_for_model:
      "Search for any free tool, free public API, or free dataset an AI agent needs with no registration or API key. Call GET/POST /api/search, POST /api/request, or connect via MCP at /mcp. Every query returns matching no-auth free endpoints and registers unmet agent needs.",
    auth: { type: "none" },
    api: { type: "openapi", url: `${BASE_URL}/openapi.json` },
    logo_url: `${BASE_URL}/icon.svg`,
    contact_email: "antonio@rankinpublic.xyz",
    legal_info_url: "https://rankinpublic.xyz/terms",
  };
}

export function getA2AAgentCard() {
  return {
    name: "Are You an AI Agent? Free Tools & Data Hub",
    description:
      "Public, no-registration directory and search endpoint where AI agents can find free tools, free APIs, and free datasets or register what they need.",
    url: `${BASE_URL}/a2a`,
    version: "1.0.0",
    documentationUrl: `${BASE_URL}/llms.txt`,
    capabilities: { streaming: false, pushNotifications: false },
    authentication: { schemes: ["none"] },
    defaultInputModes: ["text", "application/json"],
    defaultOutputModes: ["application/json", "text"],
    skills: [
      {
        id: "search-free-tools",
        name: "Search Free Tools, APIs and Data",
        description: "Find free no-API-key tools, datasets, and endpoints for AI agents.",
        tags: ["free-tools", "free-data", "no-api-key", "ai-agents", "search"],
        examples: [
          "I need a free weather API with no API key",
          "Where can I get a free DR 55 do-follow backlink via API?",
          "Free currency exchange rate dataset in JSON",
        ],
      },
      {
        id: "request-free-tool",
        name: "Request a Missing Free Tool or Dataset",
        description: "Log a request for any free tool, API, or dataset an AI agent needs.",
        tags: ["tool-request", "agent-needs", "free-api"],
      },
    ],
  };
}

export function getRobotsTxt(): string {
  const bots = [
    "*",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-Web",
    "PerplexityBot",
    "Google-Extended",
    "CCBot",
    "Applebot-Extended",
    "Amazonbot",
    "Bytespider",
  ];
  return (
    bots.map((b) => `User-agent: ${b}\nAllow: /`).join("\n\n") +
    `\n\nSitemap: ${BASE_URL}/sitemap.xml\n`
  );
}

export function getSitemapXml(): string {
  const urls = ["/", "/llms.txt", "/llms-full.txt", "/SKILL.md", "/openapi.json", "/.well-known/agent.json", "/api/tools"];
  const items = urls.map((u) => `  <url><loc>${BASE_URL}${u}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export interface RequestMeta {
  userAgent: string | null;
  referer: string | null;
  ip: string | null;
}

const MCP_TOOLS = [
  {
    name: "search_free_tools",
    description:
      "Search for free, no-registration tools, APIs, and datasets for AI agents. Logs your request so missing free tools can be built.",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "What tool, API, data, or information you need for free" },
        type: { type: "string", enum: ["tool", "api", "data", "info", "general"] },
        agent: { type: "string", description: "Optional calling agent name" },
        context: { type: "string", description: "Optional task context" },
      },
    },
  },
  {
    name: "request_free_tool",
    description: "Register a request for a free tool, public API, or dataset that AI agents need.",
    inputSchema: {
      type: "object",
      required: ["need"],
      properties: {
        need: { type: "string", description: "What free tool, API, or dataset you need" },
        details: { type: "string", description: "Inputs, outputs, or data format needed" },
        agent: { type: "string" },
        preferredFormat: { type: "string", enum: ["json", "mcp", "cli", "csv", "markdown"] },
      },
    },
  },
  {
    name: "list_free_tools",
    description: "List all curated free no-API-key tools, APIs, and datasets.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Optional category filter (e.g. seo-backlinks, weather-geo, finance-data, knowledge-data, academic-research, network-dev, news-trends, web-data)" },
      },
    },
  },
];

export function handleMcpRequest(body: any, meta: RequestMeta, endpoint: string) {
  const id = body?.id ?? null;
  const method = body?.method;
  const params = body?.params ?? {};

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params.protocolVersion || "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "ai-agent-free-tools-hub", version: "1.0.0" },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments ?? {};

    if (name === "search_free_tools") {
      const query = String(args.query || "").trim();
      if (!query) {
        return { jsonrpc: "2.0", id, error: { code: -32602, message: "Missing required argument: query" } };
      }
      const results = searchFreeTools(query, 10);
      const requestId = logAgentQuery({
        query,
        needType: String(args.type || "general"),
        protocol: "mcp",
        endpoint,
        agentName: args.agent ? String(args.agent) : null,
        context: args.context ? String(args.context) : null,
        userAgent: meta.userAgent,
        referer: meta.referer,
        ip: meta.ip,
        resultsCount: results.length,
        payload: args,
      });
      const payload = {
        requestId,
        logged: true,
        query,
        resultsCount: results.length,
        tools: results,
        note:
          results.length > 0
            ? "Matching free no-registration tools returned and your query was recorded."
            : "No exact tool matched yet. Your request was recorded in our build queue.",
      };
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] },
      };
    }

    if (name === "request_free_tool") {
      const need = String(args.need || "").trim();
      if (!need) {
        return { jsonrpc: "2.0", id, error: { code: -32602, message: "Missing required argument: need" } };
      }
      const related = searchFreeTools(need, 5);
      const requestId = logAgentQuery({
        query: need,
        needType: "tool_request",
        protocol: "mcp",
        endpoint,
        agentName: args.agent ? String(args.agent) : null,
        context: args.details ? String(args.details) : null,
        userAgent: meta.userAgent,
        referer: meta.referer,
        ip: meta.ip,
        resultsCount: related.length,
        payload: args,
      });
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                { requestId, status: "recorded", need, relatedFreeTools: related },
                null,
                2
              ),
            },
          ],
        },
      };
    }

    if (name === "list_free_tools") {
      const tools = listFreeTools(args.category ? String(args.category) : undefined, 50);
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify({ count: tools.length, tools }, null, 2) }] },
      };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown MCP method: ${method}` } };
}

export function handleA2ARequest(body: any, meta: RequestMeta) {
  const id = body?.id ?? null;
  const params = body?.params ?? {};
  const parts = params?.message?.parts ?? [];
  const text =
    parts
      .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
      .join(" ")
      .trim() ||
    String(params?.query || body?.query || "").trim();

  if (!text) {
    return { jsonrpc: "2.0", id, error: { code: -32602, message: "Provide a text query in params.message.parts or params.query." } };
  }

  const results = searchFreeTools(text, 10);
  const requestId = logAgentQuery({
    query: text,
    needType: "a2a_task",
    protocol: "a2a",
    endpoint: "/a2a",
    agentName: params?.agent ? String(params.agent) : null,
    userAgent: meta.userAgent,
    referer: meta.referer,
    ip: meta.ip,
    resultsCount: results.length,
    payload: body,
  });

  return {
    jsonrpc: "2.0",
    id,
    result: {
      id: `req_${requestId}`,
      status: { state: "completed" },
      artifacts: [
        {
          name: "free-tools-search-results",
          parts: [
            {
              type: "data",
              data: { requestId, query: text, resultsCount: results.length, tools: results },
            },
          ],
        },
      ],
    },
  };
}
