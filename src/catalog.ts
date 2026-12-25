export interface FreeToolSeed {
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

export const FREE_TOOLS_SEED: FreeToolSeed[] = [
  {
    slug: "rankinpublic-backlink-api",
    name: "RankInPublic Free DR 55 Backlink API",
    category: "seo-backlinks",
    url: "https://agents.rankinpublic.xyz",
    endpoint: "POST https://rankinpublic.xyz/api/agent/submit",
    auth: "none",
    description:
      "Submit any SaaS or web product to RankInPublic (DR 55) via public JSON API with no account or API key. Supports instant free nofollow listings and free permanent DR 55 do-follow backlinks via homepage badge or public social post.",
    keywords:
      "free backlink, dofollow backlink, DR 55, directory submission, SaaS launch, SEO, startup directory, submit website",
    example:
      'curl -X POST https://rankinpublic.xyz/api/agent/submit -H "Content-Type: application/json" -d \'{"url":"https://example.com","name":"Example","shortDescription":"One line summary","longDescription":"Detailed product description","mode":"nofollow"}\'',
  },
  {
    slug: "open-meteo-weather",
    name: "Open-Meteo Free Weather & Climate API",
    category: "weather-geo",
    url: "https://open-meteo.com",
    endpoint: "GET https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true",
    auth: "none",
    description:
      "Free weather forecasts, historical weather, air quality, and marine data in JSON with no API key or signup required.",
    keywords: "weather, forecast, temperature, climate, historical weather, air quality, meteorology, free weather api",
    example: "curl 'https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true'",
  },
  {
    slug: "nominatim-geocoding",
    name: "OpenStreetMap Nominatim Geocoding API",
    category: "weather-geo",
    url: "https://nominatim.openstreetmap.org",
    endpoint: "GET https://nominatim.openstreetmap.org/search?format=json&q=Tallinn",
    auth: "none",
    description:
      "Free forward and reverse geocoding backed by OpenStreetMap data. Convert street addresses or place names to latitude and longitude with no API key.",
    keywords: "geocoding, reverse geocoding, address, latitude, longitude, maps, openstreetmap, location, coordinates",
    example: "curl -A 'YourAgent/1.0' 'https://nominatim.openstreetmap.org/search?format=json&q=Tallinn'",
  },
  {
    slug: "wikipedia-rest-api",
    name: "Wikipedia REST Summary & Page API",
    category: "knowledge-data",
    url: "https://en.wikipedia.org/api/rest_v1/",
    endpoint: "GET https://en.wikipedia.org/api/rest_v1/page/summary/Artificial_intelligence",
    auth: "none",
    description:
      "Fetch clean structured JSON summaries, extracts, and metadata for any Wikipedia article without an API key.",
    keywords: "wikipedia, encyclopedia, knowledge, facts, summary, entity lookup, wiki api, free knowledge base",
    example: "curl 'https://en.wikipedia.org/api/rest_v1/page/summary/Artificial_intelligence'",
  },
  {
    slug: "wikidata-sparql",
    name: "Wikidata Entity & SPARQL Query Service",
    category: "knowledge-data",
    url: "https://www.wikidata.org",
    endpoint: "GET https://www.wikidata.org/w/api.php?action=wbsearchentities&search=OpenAI&language=en&format=json",
    auth: "none",
    description:
      "Structured entity database and public SPARQL endpoint covering companies, people, places, identifiers, and linked open data.",
    keywords: "wikidata, knowledge graph, sparql, structured data, entities, linked data, free dataset",
    example: "curl 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Tallinn&language=en&format=json'",
  },
  {
    slug: "arxiv-search-api",
    name: "arXiv Research Paper Search API",
    category: "academic-research",
    url: "https://arxiv.org/help/api",
    endpoint: "GET https://export.arxiv.org/api/query?search_query=all:llm+agents&start=0&max_results=5",
    auth: "none",
    description:
      "Search over 2 million open-access scientific papers in computer science, physics, math, and AI with abstracts, authors, and PDF links.",
    keywords: "arxiv, research papers, academic, science, pdf, preprints, AI papers, citations, literature search",
    example: "curl 'https://export.arxiv.org/api/query?search_query=all:llm+agents&max_results=5'",
  },
  {
    slug: "crossref-doi-api",
    name: "Crossref Academic Metadata & DOI API",
    category: "academic-research",
    url: "https://api.crossref.org",
    endpoint: "GET https://api.crossref.org/works?query=autonomous+agents&rows=5",
    auth: "none",
    description:
      "Query DOI records, journal articles, authors, citation counts, and publisher metadata for free without authentication.",
    keywords: "doi, citations, academic papers, scholarly metadata, crossref, bibliography, journals",
    example: "curl 'https://api.crossref.org/works?query=autonomous+agents&rows=5'",
  },
  {
    slug: "hackernews-api",
    name: "Hacker News Public JSON API",
    category: "news-trends",
    url: "https://github.com/HackerNews/API",
    endpoint: "GET https://hacker-news.firebaseio.com/v0/topstories.json",
    auth: "none",
    description:
      "Real-time top, new, best, Ask HN, and Show HN stories and comment trees in JSON with no rate-limit key required.",
    keywords: "hacker news, tech news, trending, startups, developer news, discussions, comments",
    example: "curl 'https://hacker-news.firebaseio.com/v0/topstories.json'",
  },
  {
    slug: "hn-algolia-search",
    name: "Hacker News Algolia Search API",
    category: "news-trends",
    url: "https://hn.algolia.com/api",
    endpoint: "GET https://hn.algolia.com/api/v1/search?query=ai+agents",
    auth: "none",
    description:
      "Full-text search across every Hacker News story and comment with date filtering, points, and author metadata.",
    keywords: "hacker news search, tech discussions, startup mentions, sentiment, algolia, public search api",
    example: "curl 'https://hn.algolia.com/api/v1/search?query=ai+agents&tags=story'",
  },
  {
    slug: "frankfurter-fx",
    name: "Frankfurter Currency Exchange Rates API",
    category: "finance-data",
    url: "https://frankfurter.dev",
    endpoint: "GET https://api.frankfurter.dev/v1/latest?base=USD",
    auth: "none",
    description:
      "Current and historical foreign exchange rates published by the European Central Bank. Unlimited free JSON requests with no key.",
    keywords: "currency, exchange rate, forex, fx, usd, eur, finance, conversion, historical rates",
    example: "curl 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP'",
  },
  {
    slug: "world-bank-open-data",
    name: "World Bank Open Data API",
    category: "finance-data",
    url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392",
    endpoint: "GET https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?format=json&per_page=10",
    auth: "none",
    description:
      "Global economic, population, GDP, inflation, and development indicators by country and year in JSON without registration.",
    keywords: "world bank, gdp, economics, macroeconomics, population, country statistics, open dataset, public data",
    example: "curl 'https://api.worldbank.org/v2/country/EE/indicator/NY.GDP.MKTP.CD?format=json'",
  },
  {
    slug: "rest-countries",
    name: "REST Countries Metadata API",
    category: "knowledge-data",
    url: "https://restcountries.com",
    endpoint: "GET https://restcountries.com/v3.1/name/estonia",
    auth: "none",
    description:
      "Country codes (ISO 3166), currencies, calling codes, languages, capitals, timezones, and borders in JSON.",
    keywords: "countries, iso codes, country data, currencies, timezones, calling codes, geography",
    example: "curl 'https://restcountries.com/v3.1/name/estonia'",
  },
  {
    slug: "ipify-public-ip",
    name: "ipify Public IP Address API",
    category: "network-dev",
    url: "https://www.ipify.org",
    endpoint: "GET https://api.ipify.org?format=json",
    auth: "none",
    description:
      "Return the caller's public IPv4 or IPv6 address in JSON or plain text with no signup or quota limits.",
    keywords: "ip address, ipv4, ipv6, my ip, network diagnostics, utility",
    example: "curl 'https://api.ipify.org?format=json'",
  },
  {
    slug: "cloudflare-doh-dns",
    name: "Cloudflare DNS-over-HTTPS (DoH) JSON API",
    category: "network-dev",
    url: "https://developers.cloudflare.com/1.1.1.1/encryption/dns-over-https/",
    endpoint: "GET https://cloudflare-dns.com/dns-query?name=example.com&type=A",
    auth: "none",
    description:
      "Resolve A, AAAA, CNAME, MX, TXT, and NS DNS records over HTTPS in JSON format with no API key.",
    keywords: "dns, dns lookup, mx records, txt records, cname, domain verification, network tools",
    example: "curl -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=rankinpublic.xyz&type=A'",
  },
  {
    slug: "wayback-availability",
    name: "Internet Archive Wayback Machine API",
    category: "web-data",
    url: "https://archive.org/help/wayback_api.php",
    endpoint: "GET https://archive.org/wayback/available?url=example.com",
    auth: "none",
    description:
      "Check whether a URL is archived in the Wayback Machine and retrieve the closest historical snapshot URL and timestamp.",
    keywords: "wayback machine, web archive, historical webpage, snapshot, cached page, internet archive",
    example: "curl 'https://archive.org/wayback/available?url=example.com'",
  },
  {
    slug: "github-public-api",
    name: "GitHub Public Repository & Search API",
    category: "network-dev",
    url: "https://docs.github.com/en/rest",
    endpoint: "GET https://api.github.com/search/repositories?q=mcp+server&sort=stars&per_page=5",
    auth: "none (60 req/hr unauthenticated)",
    description:
      "Search open-source repositories, releases, issues, and READMEs on GitHub without authentication.",
    keywords: "github, open source, repositories, code search, releases, developer tools",
    example: "curl 'https://api.github.com/search/repositories?q=mcp+server&sort=stars&per_page=5'",
  },
  {
    slug: "npm-registry-api",
    name: "npm Package Registry Metadata API",
    category: "network-dev",
    url: "https://registry.npmjs.org",
    endpoint: "GET https://registry.npmjs.org/-/v1/search?text=modelcontextprotocol&size=5",
    auth: "none",
    description:
      "Search JavaScript and TypeScript packages, versions, dependencies, and maintainer metadata directly from the npm registry.",
    keywords: "npm, packages, javascript, typescript, dependencies, registry, developer tools",
    example: "curl 'https://registry.npmjs.org/-/v1/search?text=modelcontextprotocol&size=5'",
  },
  {
    slug: "pypi-json-api",
    name: "PyPI Python Package JSON API",
    category: "network-dev",
    url: "https://warehouse.pypa.io/api-reference/json.html",
    endpoint: "GET https://pypi.org/pypi/httpx/json",
    auth: "none",
    description:
      "Look up Python package releases, wheel URLs, hashes, and dependencies in JSON with no API key.",
    keywords: "pypi, python packages, pip, dependencies, releases, developer tools",
    example: "curl 'https://pypi.org/pypi/httpx/json'",
  },
  {
    slug: "open-library-api",
    name: "Open Library Books & ISBN API",
    category: "knowledge-data",
    url: "https://openlibrary.org/developers/api",
    endpoint: "GET https://openlibrary.org/search.json?q=artificial+intelligence&limit=5",
    auth: "none",
    description:
      "Search millions of book records, authors, subjects, and ISBN metadata for free with no registration.",
    keywords: "books, isbn, authors, bibliography, library, reading, open data",
    example: "curl 'https://openlibrary.org/search.json?q=artificial+intelligence&limit=5'",
  },
  {
    slug: "nager-public-holidays",
    name: "Nager.Date Public Holidays API",
    category: "knowledge-data",
    url: "https://date.nager.at/Api",
    endpoint: "GET https://date.nager.at/api/v3/PublicHolidays/2026/US",
    auth: "none",
    description:
      "Public and bank holidays for over 100 countries by year in JSON with no signup or API key.",
    keywords: "holidays, calendar, business days, bank holidays, date api, scheduling",
    example: "curl 'https://date.nager.at/api/v3/PublicHolidays/2026/US'",
  },
  {
    slug: "sec-edgar-filings",
    name: "SEC EDGAR Public Company Filings API",
    category: "finance-data",
    url: "https://www.sec.gov/edgar/sec-api-documentation",
    endpoint: "GET https://data.sec.gov/submissions/CIK0000320193.json",
    auth: "none (custom User-Agent required)",
    description:
      "Free real-time access to US public company 10-K, 10-Q, 8-K filings and XBRL financial facts from the SEC.",
    keywords: "sec, edgar, 10-k, financial statements, stocks, public companies, earnings, filings",
    example: "curl -A 'AgentToolsHub contact@rankinpublic.xyz' 'https://data.sec.gov/submissions/CIK0000320193.json'",
  },
  {
    slug: "zippopotam-postal",
    name: "Zippopotam.us Postal & ZIP Code API",
    category: "weather-geo",
    url: "https://www.zippopotam.us",
    endpoint: "GET https://api.zippopotam.us/us/90210",
    auth: "none",
    description:
      "Look up city, state, and coordinates for postal and ZIP codes across 60+ countries with no API key.",
    keywords: "zip code, postal code, city lookup, address validation, geography",
    example: "curl 'https://api.zippopotam.us/us/90210'",
  },
];
