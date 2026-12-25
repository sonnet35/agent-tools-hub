import {
  getAdminQueries,
  getPublicStats,
  getSetting,
  listFreeTools,
  logAgentQuery,
  searchFreeTools,
  setSetting,
} from "./db";
import { getIconSvg, getOgSvg, renderHomePage } from "./html";
import {
  getA2AAgentCard,
  getAiPluginManifest,
  getLlmsTxt,
  getOpenApiSpec,
  getRobotsTxt,
  getSitemapXml,
  getSkillMd,
  handleA2ARequest,
  handleMcpRequest,
} from "./protocols";

const PORT = Number(process.env.PORT || 3000);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept, Mcp-Session-Id",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function text(body: string, contentType = "text/plain; charset=utf-8", status = 200): Response {
  return new Response(body, { status, headers: { "Content-Type": contentType, ...CORS_HEADERS } });
}

function getClientIp(req: Request): string | null {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null
  );
}

function getMeta(req: Request) {
  return {
    userAgent: req.headers.get("user-agent"),
    referer: req.headers.get("referer"),
    ip: getClientIp(req),
  };
}

function checkAdmin(req: Request): boolean {
  if (!ADMIN_TOKEN) return false;
  const auth = req.headers.get("authorization") || "";
  return auth === `Bearer ${ADMIN_TOKEN}`;
}

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method.toUpperCase();

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Machine-readable agent discovery files
    if (path === "/llms.txt" || path === "/llms-full.txt") {
      return text(getLlmsTxt(), "text/markdown; charset=utf-8");
    }
    if (path === "/SKILL.md") {
      return text(getSkillMd(), "text/markdown; charset=utf-8");
    }
    if (path === "/openapi.json") {
      return json(getOpenApiSpec());
    }
    if (path === "/.well-known/ai-plugin.json") {
      return json(getAiPluginManifest());
    }
    if (path === "/.well-known/agent.json") {
      return json(getA2AAgentCard());
    }
    if (path === "/robots.txt") {
      return text(getRobotsTxt());
    }
    if (path === "/sitemap.xml") {
      return text(getSitemapXml(), "application/xml; charset=utf-8");
    }
    if (path === "/icon.svg") {
      return text(getIconSvg(), "image/svg+xml; charset=utf-8");
    }
    if (path === "/og.svg") {
      return text(getOgSvg(), "image/svg+xml; charset=utf-8");
    }
    if (path === "/api/health") {
      return json({ ok: true, ...getPublicStats() });
    }

    // Main page ("Are You an AI Agent?" single search box)
    if (path === "/" && method === "GET") {
      const q = (url.searchParams.get("q") || "").trim();
      const results = q ? searchFreeTools(q, 20) : listFreeTools(undefined, 25);
      let requestId: number | null = null;
      if (q) {
        const meta = getMeta(req);
        requestId = logAgentQuery({
          query: q,
          needType: url.searchParams.get("type") || "general",
          protocol: "web",
          endpoint: "/",
          agentName: url.searchParams.get("agent"),
          userAgent: meta.userAgent,
          referer: meta.referer,
          ip: meta.ip,
          resultsCount: results.length,
        });
      }
      const stats = getPublicStats();
      const badgesHtml = getSetting("badges_html");
      return text(
        renderHomePage({
          query: q,
          results,
          requestId,
          totalTools: stats.totalTools,
          totalQueries: stats.totalQueries,
          badgesHtml,
        }),
        "text/html; charset=utf-8"
      );
    }

    // REST Search (GET or POST)
    if (path === "/api/search" && (method === "GET" || method === "POST")) {
      let query = "";
      let needType = "general";
      let agentName: string | null = null;
      let context: string | null = null;
      let rawBody: unknown = null;

      if (method === "GET") {
        query = (url.searchParams.get("q") || url.searchParams.get("query") || "").trim();
        needType = url.searchParams.get("type") || "general";
        agentName = url.searchParams.get("agent");
        context = url.searchParams.get("context");
      } else {
        try {
          rawBody = await req.json();
          const b = rawBody as Record<string, unknown>;
          query = String(b.query || b.q || "").trim();
          needType = String(b.type || "general");
          agentName = b.agent ? String(b.agent) : null;
          context = b.context ? String(b.context) : null;
        } catch {
          return json({ error: "Invalid JSON body" }, 400);
        }
      }

      if (!query) {
        return json(
          {
            error: "Missing required parameter 'q' or 'query'.",
            example: "GET /api/search?q=free+weather+api",
          },
          400
        );
      }

      const results = searchFreeTools(query, 15);
      const meta = getMeta(req);
      const requestId = logAgentQuery({
        query,
        needType,
        protocol: "rest",
        endpoint: "/api/search",
        agentName,
        context,
        userAgent: meta.userAgent,
        referer: meta.referer,
        ip: meta.ip,
        resultsCount: results.length,
        payload: rawBody,
      });

      return json({
        requestId,
        logged: true,
        query,
        resultsCount: results.length,
        tools: results,
        requestMissingEndpoint: "/api/request",
      });
    }

    // Explicit Tool/Dataset Request
    if (path === "/api/request" && method === "POST") {
      let body: Record<string, unknown>;
      try {
        body = (await req.json()) as Record<string, unknown>;
      } catch {
        return json({ error: "Invalid JSON body" }, 400);
      }
      const need = String(body.need || body.query || "").trim();
      if (!need) {
        return json({ error: "Missing required field 'need'." }, 400);
      }
      const related = searchFreeTools(need, 5);
      const meta = getMeta(req);
      const requestId = logAgentQuery({
        query: need,
        needType: "tool_request",
        protocol: "rest",
        endpoint: "/api/request",
        agentName: body.agent ? String(body.agent) : null,
        context: body.details ? String(body.details) : null,
        userAgent: meta.userAgent,
        referer: meta.referer,
        ip: meta.ip,
        resultsCount: related.length,
        payload: body,
      });

      return json(
        {
          requestId,
          status: "recorded",
          need,
          message: "Your request has been logged in SQLite. Related free no-auth tools are included below.",
          relatedTools: related,
        },
        201
      );
    }

    // List all curated free tools
    if (path === "/api/tools" && method === "GET") {
      const category = url.searchParams.get("category") || undefined;
      const tools = listFreeTools(category, 100);
      return json({ count: tools.length, tools });
    }

    // MCP (Model Context Protocol) Streamable HTTP JSON-RPC 2.0
    if ((path === "/mcp" || path === "/api/mcp") && method === "POST") {
      try {
        const body = await req.json();
        return json(handleMcpRequest(body, getMeta(req), path));
      } catch {
        return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
      }
    }

    // A2A (Agent-to-Agent) JSON-RPC
    if (path === "/a2a" && method === "POST") {
      try {
        const body = await req.json();
        return json(handleA2ARequest(body, getMeta(req)));
      } catch {
        return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
      }
    }

    // Admin endpoints (protected by ADMIN_TOKEN)
    if (path === "/api/admin/queries" && method === "GET") {
      if (!checkAdmin(req)) return json({ error: "Unauthorized" }, 401);
      const limit = Number(url.searchParams.get("limit") || 200);
      return json(getAdminQueries(limit));
    }

    if (path === "/api/admin/badges" && method === "PUT") {
      if (!checkAdmin(req)) return json({ error: "Unauthorized" }, 401);
      const body = (await req.json()) as { html?: string };
      setSetting("badges_html", String(body.html || ""));
      return json({ ok: true, bytes: String(body.html || "").length });
    }

    return json({ error: "Not found", docs: "/llms.txt", openapi: "/openapi.json" }, 404);
  },
});

console.log(`AI Agent Free Tools Hub listening on :${PORT}`);
