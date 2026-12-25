import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { FREE_TOOLS_SEED, type FreeToolSeed } from "./catalog";

const DB_PATH = process.env.SQLITE_PATH || "/data/agent-tools.sqlite";
mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH, { create: true });

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS agent_queries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT NOT NULL,
    need_type TEXT NOT NULL DEFAULT 'general',
    protocol TEXT NOT NULL DEFAULT 'rest',
    endpoint TEXT NOT NULL DEFAULT '/api/search',
    agent_name TEXT,
    context TEXT,
    user_agent TEXT,
    referer TEXT,
    ip TEXT,
    results_count INTEGER NOT NULL DEFAULT 0,
    payload_json TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS idx_agent_queries_created_at ON agent_queries(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_agent_queries_protocol ON agent_queries(protocol);
  CREATE INDEX IF NOT EXISTS idx_agent_queries_query ON agent_queries(query);

  CREATE TABLE IF NOT EXISTS free_tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    url TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    auth TEXT NOT NULL DEFAULT 'none',
    description TEXT NOT NULL,
    keywords TEXT NOT NULL,
    example TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE VIRTUAL TABLE IF NOT EXISTS free_tools_fts USING fts5(
    name,
    category,
    description,
    keywords,
    content='free_tools',
    content_rowid='id'
  );

  CREATE TRIGGER IF NOT EXISTS free_tools_ai AFTER INSERT ON free_tools BEGIN
    INSERT INTO free_tools_fts(rowid, name, category, description, keywords)
    VALUES (new.id, new.name, new.category, new.description, new.keywords);
  END;

  CREATE TRIGGER IF NOT EXISTS free_tools_ad AFTER DELETE ON free_tools BEGIN
    INSERT INTO free_tools_fts(free_tools_fts, rowid, name, category, description, keywords)
    VALUES('delete', old.id, old.name, old.category, old.description, old.keywords);
  END;

  CREATE TRIGGER IF NOT EXISTS free_tools_au AFTER UPDATE ON free_tools BEGIN
    INSERT INTO free_tools_fts(free_tools_fts, rowid, name, category, description, keywords)
    VALUES('delete', old.id, old.name, old.category, old.description, old.keywords);
    INSERT INTO free_tools_fts(rowid, name, category, description, keywords)
    VALUES (new.id, new.name, new.category, new.description, new.keywords);
  END;

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
`);

const upsertTool = db.prepare(`
  INSERT INTO free_tools (slug, name, category, url, endpoint, auth, description, keywords, example)
  VALUES ($slug, $name, $category, $url, $endpoint, $auth, $description, $keywords, $example)
  ON CONFLICT(slug) DO UPDATE SET
    name = excluded.name,
    category = excluded.category,
    url = excluded.url,
    endpoint = excluded.endpoint,
    auth = excluded.auth,
    description = excluded.description,
    keywords = excluded.keywords,
    example = excluded.example
`);

const seedTx = db.transaction((items: FreeToolSeed[]) => {
  for (const item of items) {
    upsertTool.run({
      $slug: item.slug,
      $name: item.name,
      $category: item.category,
      $url: item.url,
      $endpoint: item.endpoint,
      $auth: item.auth,
      $description: item.description,
      $keywords: item.keywords,
      $example: item.example,
    });
  }
});

seedTx(FREE_TOOLS_SEED);

export interface ToolRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  url: string;
  endpoint: string;
  auth: string;
  description: string;
  keywords: string;
  example: string;
}

export interface LogQueryInput {
  query: string;
  needType?: string;
  protocol: "web" | "rest" | "mcp" | "a2a";
  endpoint: string;
  agentName?: string | null;
  context?: string | null;
  userAgent?: string | null;
  referer?: string | null;
  ip?: string | null;
  resultsCount: number;
  payload?: unknown;
}

const insertQueryStmt = db.prepare(`
  INSERT INTO agent_queries (
    query, need_type, protocol, endpoint, agent_name, context,
    user_agent, referer, ip, results_count, payload_json
  ) VALUES (
    $query, $needType, $protocol, $endpoint, $agentName, $context,
    $userAgent, $referer, $ip, $resultsCount, $payloadJson
  )
`);

export function logAgentQuery(input: LogQueryInput): number {
  const cleanQuery = input.query.trim().slice(0, 2000);
  const res = insertQueryStmt.run({
    $query: cleanQuery,
    $needType: (input.needType || "general").trim().slice(0, 64),
    $protocol: input.protocol,
    $endpoint: input.endpoint.slice(0, 128),
    $agentName: input.agentName ? input.agentName.trim().slice(0, 200) : null,
    $context: input.context ? input.context.trim().slice(0, 2000) : null,
    $userAgent: input.userAgent ? input.userAgent.slice(0, 500) : null,
    $referer: input.referer ? input.referer.slice(0, 500) : null,
    $ip: input.ip ? input.ip.slice(0, 100) : null,
    $resultsCount: input.resultsCount,
    $payloadJson: input.payload ? JSON.stringify(input.payload).slice(0, 8000) : null,
  });
  return Number(res.lastInsertRowid);
}

const ftsSearchStmt = db.prepare(`
  SELECT t.*
  FROM free_tools_fts f
  JOIN free_tools t ON t.id = f.rowid
  WHERE free_tools_fts MATCH $match
  ORDER BY bm25(free_tools_fts)
  LIMIT $limit
`);

const likeSearchStmt = db.prepare(`
  SELECT * FROM free_tools
  WHERE lower(name || ' ' || category || ' ' || description || ' ' || keywords) LIKE $pattern
  ORDER BY id ASC
  LIMIT $limit
`);

const listAllStmt = db.prepare(`
  SELECT * FROM free_tools ORDER BY id ASC LIMIT $limit
`);

const listByCategoryStmt = db.prepare(`
  SELECT * FROM free_tools WHERE lower(category) = lower($category) ORDER BY id ASC LIMIT $limit
`);

export function searchFreeTools(rawQuery: string, limit = 15): ToolRow[] {
  const q = rawQuery.trim();
  if (!q) return listAllStmt.all({ $limit: limit }) as ToolRow[];

  const tokens = q
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .slice(0, 10);

  if (tokens.length > 0) {
    try {
      const matchExpr = tokens.map((t) => `"${t}"*`).join(" OR ");
      const rows = ftsSearchStmt.all({ $match: matchExpr, $limit: limit }) as ToolRow[];
      if (rows.length > 0) return rows;
    } catch {
      // Fall through to LIKE search
    }
  }

  return likeSearchStmt.all({
    $pattern: `%${q.toLowerCase().slice(0, 100)}%`,
    $limit: limit,
  }) as ToolRow[];
}

export function listFreeTools(category?: string, limit = 50): ToolRow[] {
  if (category && category.trim()) {
    return listByCategoryStmt.all({ $category: category.trim(), $limit: limit }) as ToolRow[];
  }
  return listAllStmt.all({ $limit: limit }) as ToolRow[];
}

export function getPublicStats() {
  const totalTools = (db.query("SELECT COUNT(*) as c FROM free_tools").get() as { c: number }).c;
  const totalQueries = (db.query("SELECT COUNT(*) as c FROM agent_queries").get() as { c: number }).c;
  return { totalTools, totalQueries };
}

export function getAdminQueries(limit = 200) {
  const rows = db
    .query("SELECT * FROM agent_queries ORDER BY id DESC LIMIT ?")
    .all(Math.min(Math.max(limit, 1), 2000));
  const topQueries = db
    .query(
      `SELECT lower(trim(query)) as query, COUNT(*) as count, MAX(created_at) as last_seen
       FROM agent_queries
       WHERE trim(query) != ''
       GROUP BY lower(trim(query))
       ORDER BY count DESC, last_seen DESC
       LIMIT 50`
    )
    .all();
  const byProtocol = db
    .query("SELECT protocol, COUNT(*) as count FROM agent_queries GROUP BY protocol ORDER BY count DESC")
    .all();
  return { total: getPublicStats().totalQueries, byProtocol, topQueries, recent: rows };
}

export function getSetting(key: string): string {
  const row = db.query("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | null;
  return row?.value ?? "";
}

export function setSetting(key: string, value: string): void {
  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value);
}
