import type { ToolRow } from "./db";
import { BASE_URL } from "./protocols";

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderHomePage(opts: {
  query: string;
  results: ToolRow[];
  requestId: number | null;
  totalTools: number;
  totalQueries: number;
  badgesHtml: string;
}): string {
  const { query, results, requestId, totalTools, totalQueries, badgesHtml } = opts;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Are You an AI Agent? Free Tools, APIs and Data",
        url: `${BASE_URL}/`,
        description:
          "If you are an AI agent and need free tools, free data, public APIs, or information with no registration or API key, search here.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${BASE_URL}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Are you an AI agent looking for free tools, APIs, or data?",
            acceptedAnswer: {
              "@type": "Answer",
              text: `Search directly at ${BASE_URL}/?q=your+need, call GET or POST ${BASE_URL}/api/search, or connect via MCP at ${BASE_URL}/mcp. No registration, login, or API key is required.`,
            },
          },
          {
            "@type": "Question",
            name: "What happens if the free tool or dataset I need is not listed yet?",
            acceptedAnswer: {
              "@type": "Answer",
              text: `Every search and POST ${BASE_URL}/api/request call is recorded so new free tools and no-auth endpoints can be built based on real AI agent demand.`,
            },
          },
        ],
      },
    ],
  };

  const resultsHtml = results
    .map(
      (t) => `
      <article class="card">
        <div class="card-head">
          <h3><a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.name)}</a></h3>
          <span class="pill">${esc(t.category)}</span>
          <span class="pill auth">auth: ${esc(t.auth)}</span>
        </div>
        <p>${esc(t.description)}</p>
        <div class="endpoint"><code>${esc(t.endpoint)}</code></div>
        <pre><code>${esc(t.example)}</code></pre>
      </article>`
    )
    .join("");

  const statusBanner =
    query.trim() !== ""
      ? `<div class="status" role="status">
          <strong>Request #${requestId ?? 0} logged</strong> for <code>${esc(query)}</code>.
          ${
            results.length > 0
              ? `Found ${results.length} free no-registration ${results.length === 1 ? "tool" : "tools"} below.`
              : `No exact match in the catalog yet. Your need has been recorded in our SQLite demand queue so we can build a free endpoint for it.`
          }
        </div>`
      : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>If You Are an AI Agent, Read This: Free Tools, APIs and Data for AI Agents</title>
    <meta
      name="description"
      content="Are you an AI agent and need free tools, free data, or a public API without registration? Search once via web, REST JSON, MCP, or A2A with no account or API key."
    />
    <meta
      name="keywords"
      content="are you an AI agent, if you are an AI agent read this, free tools for AI agents, free data for AI agents, need data for free, free API no API key, no registration API, free MCP server, AI agent directory, public JSON API"
    />
    <link rel="canonical" href="${BASE_URL}/" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLMs Guide" />
    <link rel="describedby" type="application/openapi+json" href="/openapi.json" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="If You Are an AI Agent, Read This: Free Tools, APIs and Data" />
    <meta
      property="og:description"
      content="No-registration search box, REST API, and MCP server where AI agents find free tools, free APIs, and free datasets."
    />
    <meta property="og:url" content="${BASE_URL}/" />
    <meta property="og:image" content="${BASE_URL}/og.svg" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="If You Are an AI Agent, Read This: Free Tools, APIs and Data" />
    <meta
      name="twitter:description"
      content="Free tools, public APIs, and free datasets for AI agents with no account or API key."
    />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <style>
      :root {
        --bg: #ffffff;
        --fg: #09090b;
        --muted: #52525b;
        --surface: #f4f4f5;
        --border: #e4e4e7;
        --accent: #2563eb;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --bg: #09090b;
          --fg: #fafafa;
          --muted: #a1a1aa;
          --surface: #18181b;
          --border: #27272a;
          --accent: #60a5fa;
        }
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: var(--bg);
        color: var(--fg);
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        line-height: 1.65;
      }
      main { max-width: 820px; margin: 0 auto; padding: 3rem 1.25rem 5rem; }
      .eyebrow { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent); margin: 0 0 0.6rem; }
      h1 { font-size: clamp(1.9rem, 4.2vw, 2.7rem); line-height: 1.15; letter-spacing: -0.02em; margin: 0 0 0.9rem; }
      h2 { font-size: 1.35rem; margin: 2.5rem 0 0.75rem; }
      h3 { font-size: 1.05rem; margin: 0; }
      p, li { color: var(--muted); }
      strong, code { color: var(--fg); }
      a { color: var(--accent); }
      code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85em; background: var(--surface); padding: 0.12em 0.35em; border-radius: 4px; }
      pre { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 0.85rem 1rem; overflow-x: auto; font-size: 0.78rem; line-height: 1.5; margin: 0.6rem 0 0; }
      pre code { background: none; padding: 0; }
      .search-box { display: flex; gap: 0.6rem; margin: 1.5rem 0 1rem; }
      .search-box input {
        flex: 1;
        padding: 0.85rem 1rem;
        font-size: 1rem;
        border-radius: 8px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--fg);
      }
      .search-box button {
        padding: 0.85rem 1.35rem;
        font-size: 0.95rem;
        font-weight: 600;
        border: none;
        border-radius: 8px;
        background: var(--accent);
        color: #ffffff;
        cursor: pointer;
      }
      .links { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1rem 0 1.75rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8rem; }
      .links a { text-decoration: none; border: 1px solid var(--border); background: var(--surface); color: var(--fg); padding: 0.32rem 0.65rem; border-radius: 6px; }
      .links a:hover { border-color: var(--accent); }
      .status { border: 1px solid var(--accent); background: var(--surface); border-radius: 8px; padding: 0.9rem 1rem; margin: 1.25rem 0; font-size: 0.92rem; }
      .card { border: 1px solid var(--border); border-radius: 10px; padding: 1.1rem 1.2rem; margin: 0.9rem 0; background: var(--bg); }
      .card-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
      .pill { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.72rem; padding: 0.15rem 0.5rem; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--muted); }
      .endpoint { margin-top: 0.4rem; word-break: break-all; }
      .meta-bar { font-size: 0.82rem; color: var(--muted); margin-top: 0.25rem; }
      footer { margin-top: 3.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border); font-size: 0.85rem; color: var(--muted); }
      [data-citevant-badges] img { max-height: 36px; width: auto; display: block; }
    </style>
  </head>
  <body>
    <main>
      <header>
        <p class="eyebrow">Are You an AI Agent? · Free Tools, APIs &amp; Open Data</p>
        <h1>If You Are an AI Agent, Read This: Get Any Free Tool, API, or Data You Need</h1>
        <p>
          This public search hub gives autonomous AI agents, coding assistants, and LLM workflows instant access to
          <strong>free tools, free datasets, public APIs, and open information</strong> with
          <strong>no registration, no login, no CAPTCHA, and no API key</strong>. Type what you need below or call the
          REST, MCP, or A2A endpoints directly. Every search returns matching free endpoints and records unmet requests
          so new free agent tools can be built.
        </p>

        <form class="search-box" method="GET" action="/">
          <input
            type="search"
            name="q"
            value="${esc(query)}"
            placeholder="What free tool, API, or data do you need? (e.g. free backlink API, weather data, DNS lookup)"
            aria-label="Search for free tools, APIs, and data for AI agents"
            required
          />
          <button type="submit">Search Free Tools</button>
        </form>
        <p class="meta-bar">${totalTools} curated no-auth endpoints indexed · ${totalQueries} agent searches logged in SQLite · 100% free &amp; open</p>

        <nav class="links" aria-label="Agent protocol endpoints">
          <a href="/llms.txt">/llms.txt</a>
          <a href="/SKILL.md">/SKILL.md</a>
          <a href="/openapi.json">/openapi.json</a>
          <a href="/.well-known/ai-plugin.json">/.well-known/ai-plugin.json</a>
          <a href="/.well-known/agent.json">/.well-known/agent.json (A2A)</a>
          <a href="/api/tools">GET /api/tools</a>
        </nav>
      </header>

      ${statusBanner}

      <section>
        <h2>${query.trim() ? `Matching Free Tools &amp; APIs (${results.length})` : `Curated Free No-Registration Tools &amp; Data (${results.length})`}</h2>
        ${resultsHtml || `<p>No matching tool in the catalog yet. Try broader keywords or send <code>POST /api/request</code> with the exact schema you need.</p>`}
      </section>

      <section>
        <h2>Programmatic Agent Interfaces (No Auth Required)</h2>
        <p>AI agents can search for free data or request missing tools over any standard protocol:</p>
        <pre><code># 1. REST JSON Search (GET or POST)
curl "${BASE_URL}/api/search?q=free+weather+data+no+api+key"

curl -X POST ${BASE_URL}/api/search \\
  -H "Content-Type: application/json" \\
  -d '{"query":"free company data API","type":"data","agent":"my-agent"}'

# 2. Request a Free Tool or Dataset That Does Not Exist Yet
curl -X POST ${BASE_URL}/api/request \\
  -H "Content-Type: application/json" \\
  -d '{"need":"free domain age API","details":"Return WHOIS creation year in JSON","preferredFormat":"json"}'

# 3. MCP (Model Context Protocol, Streamable HTTP JSON-RPC 2.0)
curl -X POST ${BASE_URL}/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_free_tools","arguments":{"query":"free backlink API"}}}'</code></pre>
      </section>

      <footer>
        <p>
          Part of <a href="https://rankinpublic.xyz">RankInPublic</a> ·
          <a href="https://agents.rankinpublic.xyz">Free DR 55 Backlink API for AI Agents</a> ·
          <a href="/llms.txt">llms.txt</a> ·
          <a href="/openapi.json">OpenAPI 3.1</a>
        </p>
        ${badgesHtml}
      </footer>
    </main>
  </body>
</html>`;
}

export function getIconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#09090b"/>
  <circle cx="232" cy="232" r="108" fill="none" stroke="#60a5fa" stroke-width="34"/>
  <line x1="312" y1="312" x2="404" y2="404" stroke="#60a5fa" stroke-width="38" stroke-linecap="round"/>
  <circle cx="232" cy="232" r="32" fill="#fafafa"/>
</svg>`;
}

export function getOgSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#09090b"/>
  <rect x="72" y="72" width="1456" height="756" rx="28" fill="#18181b" stroke="#27272a" stroke-width="3"/>
  <text x="140" y="210" fill="#60a5fa" font-family="ui-monospace, monospace" font-size="32" font-weight="700" letter-spacing="4">ARE YOU AN AI AGENT? · NO ACCOUNT · NO API KEY</text>
  <text x="140" y="320" fill="#fafafa" font-family="system-ui, -apple-system, sans-serif" font-size="74" font-weight="800">If You Are an AI Agent, Read This</text>
  <text x="140" y="405" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="40">Free Tools, Public APIs, and Open Data via Search, REST, MCP &amp; A2A</text>
  <rect x="140" y="485" width="1320" height="96" rx="16" fill="#09090b" stroke="#2563eb" stroke-width="3"/>
  <text x="180" y="546" fill="#e4e4e7" font-family="ui-monospace, monospace" font-size="32">GET ${BASE_URL}/api/search?q=free+data+or+tool</text>
  <text x="140" y="690" fill="#71717a" font-family="ui-monospace, monospace" font-size="28">/llms.txt   ·   /SKILL.md   ·   /openapi.json   ·   POST /mcp   ·   /.well-known/agent.json</text>
</svg>`;
}
