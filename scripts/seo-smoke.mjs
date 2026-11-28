// Checks what search engines see in the raw HTML. Run it against a production server (`npm run build && npm start`).
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const baseUrl = (process.env.SEO_BASE_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
const get = (path) => fetch(`${baseUrl}${path}`, { redirect: "manual" });
const pick = (html, pattern) => html.match(pattern)?.[1] ?? "";

// 1. The server-side sanitizer used for article bodies.
const { sanitizeArticleHtml: clean } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
assert.equal(clean('<p onclick="x()">Hi <strong>there</strong></p>'), "<p>Hi <strong>there</strong></p>");
assert.equal(clean("<p>a</p><script>alert(1)</script><SCRIPT>x</SCRIPT><p>b</p>"), "<p>a</p><p>b</p>");
assert.equal(clean('<img src=x onerror="alert(1)">'), "");
assert.equal(clean('<a href="javascript:alert(1)">x</a>'), "<a>x</a>");
assert.equal(clean('<a href="https://example.com/?a=1&b=2" onmouseover="x">x</a>'), '<a href="https://example.com/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">x</a>');
assert.ok(!/<(?!\/?(p|strong)>)/.test(clean('<p title="a>b">ok</p><svg/onload=alert(1)><iframe src=//x>')), "no unexpected tags survive");

// 2. robots.txt and the sitemap.
const robots = await get("/robots.txt");
assert.equal(robots.status, 200);
assert.match(robots.headers.get("content-type"), /^text\/plain/);
const sitemap = await (await get("/sitemap.xml")).text();
const entries = [...sitemap.matchAll(/<url>(.*?)<\/url>/g)].map(([, entry]) => ({ loc: pick(entry, /<loc>(.*?)<\/loc>/), lastmod: pick(entry, /<lastmod>(.*?)<\/lastmod>/) }));
assert.ok(entries.length >= 20, `sitemap lists ${entries.length} URLs`);
for (const entry of entries) assert.ok(entry.lastmod, `${entry.loc} has a lastmod`);
for (const path of ["/privacy-policy", "/terms-of-service", "/case-studies/"]) assert.ok(entries.some((entry) => entry.loc.includes(path)), `sitemap includes ${path}`);

// 3. Every sitemap page arrives fully rendered with its own head tags.
const titles = new Map();
for (const { loc } of entries) {
  const path = new URL(loc).pathname;
  const response = await get(path);
  const html = await response.text();
  assert.equal(response.status, 200, `${path} status`);
  const title = pick(html, /<title[^>]*>([^<]*)<\/title>/);
  const description = pick(html, /<meta name="description" content="([^"]*)"/);
  assert.equal((html.match(/<title/g) || []).length, 1, `${path} has one title`);
  assert.ok(!titles.has(title), `${path} title duplicates ${titles.get(title)}`);
  titles.set(title, path);
  assert.ok(description && description.length <= 160, `${path} description is ${description.length} characters`);
  assert.equal(pick(html, /<link rel="canonical" href="([^"]*)"/), loc, `${path} canonical`);
  assert.match(html, /<div id="root">[\s\S]*<h1[\s>]/, `${path} has a server-rendered h1`);
  assert.doesNotMatch(pick(html, /<div id="root">([\s\S]*)<\/div><script type="application\/json"/), /Loading…/, `${path} is not a loading placeholder`);
  const graph = JSON.parse(pick(html, /<script type="application\/ld\+json" data-seo>([\s\S]*?)<\/script>/))["@graph"];
  assert.ok(graph.some((node) => node["@type"] === "ProfessionalService"), `${path} has Organization data`);
  if (path !== "/") assert.ok(graph.some((node) => node["@type"] === "BreadcrumbList"), `${path} has breadcrumbs`);
  if (path.startsWith("/resources/")) {
    assert.match(html, /<meta property="og:type" content="article"/, `${path} og:type`);
    assert.match(html, /<meta property="article:published_time" content="\d{4}-/, `${path} published time`);
    assert.ok(graph.some((node) => node["@type"] === "BlogPosting" && node.datePublished), `${path} BlogPosting`);
    assert.doesNotMatch(pick(html, /<meta property="og:image" content="([^"]*)"/), /logo/, `${path} share image`);
  }
}

// 4. Missing pages return a real 404 and are not indexable.
for (const path of ["/this-page-does-not-exist", "/resources/missing-article", "/services/missing-service", "/case-studies/missing-study"]) {
  const response = await get(path);
  const html = await response.text();
  assert.equal(response.status, 404, `${path} status`);
  assert.match(html, /<meta name="robots" content="noindex/, `${path} is noindex`);
  assert.doesNotMatch(html, /rel="canonical"/, `${path} has no canonical`);
}

// 5. Admin pages stay out of the index.
assert.match((await get("/admin")).headers.get("x-robots-tag") || "", /noindex/);

console.log(`SEO smoke test passed: ${entries.length} sitemap pages, unique titles, canonicals, structured data, and real 404s.`);
