// Run against a production build with pnpm start, or set SITE_TEST_URL.
import assert from "node:assert/strict";
import { test } from "node:test";

const origin = process.env.SITE_TEST_URL ?? "http://localhost:3000";
const markdown = "text/markdown";
const html = "text/html";
const trustPages = ["/about", "/contact", "/privacy"];

const get = async (path, type, accept = type) => {
  const response = await fetch(new URL(path, origin), { headers: { accept } });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("content-type")?.split(";")[0], type, path);
  return response.text();
};

const textContent = (markup) =>
  markup
    .replaceAll(/<[^>]+>/gu, " ")
    .replaceAll(/\s+/gu, " ")
    .trim();

const readPage = async (path) => {
  const source = await get(path, html);
  // Ignore hydration data, styles and metadata when checking the page copy.
  const markup = source.replaceAll(/<(script|style)\b[^>]*>.*?<\/\1>/gsu, "");
  const main = markup.match(/<main\b[^>]*>(.*?)<\/main>/su)?.[1];
  assert.ok(main, path);
  return { main, markup, text: textContent(main) };
};

test("missing pages return a negotiated Markdown 404 with recovery instructions", async () => {
  for (const [path, accept] of [
    ["/__ora-404-probe-fpf6mrdt", markdown],
    ["/projects/missing-project", markdown],
    ["/missing.md", markdown],
    ["/missing-mixed", "text/html, text/markdown"],
    ["/projects/missing-mixed", "text/markdown, */*"],
  ]) {
    const response = await fetch(new URL(path, origin), {
      headers: { accept },
    });
    assert.equal(response.status, 404, path);
    assert.match(response.headers.get("content-type"), /^text\/markdown\b/u);
    assert.match(response.headers.get("vary"), /\bAccept\b/iu);
    const body = await response.text();
    assert.match(body, /^# 404.*not found\n\n.{20,}/iu);
    assert.match(body, /\[llms\.txt\]\(https:\/\/[^)]+\/llms\.txt\)/u);
  }
});

test("browser, HEAD and static file requests retain their response formats", async () => {
  const url = new URL("/missing-page", origin);
  for (const accept of [html, "*/*", "text/markdown;q=0, text/html"]) {
    const response = await fetch(url, { headers: { accept } });
    assert.equal(response.status, 404);
    assert.match(response.headers.get("content-type"), /^text\/html\b/u);
  }
  const head = await fetch(url, {
    headers: { accept: markdown },
    method: "HEAD",
  });
  assert.equal(head.status, 404);
  assert.match(head.headers.get("content-type"), /^text\/markdown\b/u);
  assert.equal(await head.text(), "");
  const registry = JSON.parse(
    await get("/r/registry.json", "application/json", markdown)
  );
  assert.ok(registry.items.length > 0);
});

test("homepage content and sequential headings are readable before hydration", async () => {
  const { main, markup, text } = await readPage("/");
  assert.ok(text.length >= 500);
  assert.ok(
    text.length / markup.length >= 0.05,
    `${text.length} characters in ${markup.length} HTML characters`
  );
  const headings = [...main.matchAll(/<h([1-6])\b[^>]*>(.*?)<\/h\1>/gsu)];
  assert.equal(textContent(headings[0][2]), "Aniket Pawar");
  assert.equal(headings.filter(([, level]) => level === "1").length, 1);
  let previous = 0;
  for (const [, level] of headings) {
    assert.ok(Number(level) <= previous + 1);
    previous = Number(level);
  }
  assert.match(text, /[\d,]+ contributions in the last year/u);
  assert.doesNotMatch(main, /<rect\b[^>]*data-level/u);
  assert.match(main, /data-intro-pending=""[^>]*scripting:none\)\]:hidden/u);
  assert.match(main, /scripting:none\)\]:flex/u);
  for (const style of ["tech-tag", "tab-trigger", "external-link"]) {
    assert.ok(main.includes(style), style);
  }
});

test("trust pages have substantial HTML and equivalent Markdown", async () => {
  for (const path of trustPages) {
    const { main, text } = await readPage(path);
    assert.ok(text.length >= 500, path);
    const body = await get(`${path}.md`, markdown);
    assert.ok(body.length >= 500, path);
    assert.equal(await get(path, markdown), body);
    if (path === "/contact") {
      assert.match(main, /<form [^>]*action="https:\/\/formsubmit\.co\//u);
      assert.match(main, /href="\/privacy"/u);
      assert.match(body, /\(\/privacy\.md\)/u);
    }
    if (path === "/privacy") {
      for (const provider of [
        "FormSubmit",
        "Microsoft Clarity",
        "GitHub",
        "Vercel Blob",
        "Cal.com",
      ]) {
        assert.ok(text.includes(provider) && body.includes(provider), provider);
      }
    }
  }
});

test("discovery files link to trust pages and explain how to use the site", async () => {
  const index = await get("/llms.txt", "text/plain");
  const full = await get("/llms-full.txt", "text/plain");
  const sitemap = await get("/sitemap.xml", "application/xml");
  assert.match(index, /^# Aniket Pawar\n\n> /u);
  const guidance = index
    .split("## When to use this site\n")[1]
    ?.split("\n## ")[0];
  assert.match(guidance, /Accept: text\/markdown/u);
  assert.match(guidance, /GET \/r\/registry\.json/u);
  for (const path of ["/experiences", "/projects", "/ui", "/contact"]) {
    assert.ok(guidance.includes(`${path}.md):`), path);
  }
  for (const path of trustPages) {
    assert.ok(index.includes(`${path}.md)`), path);
    assert.ok(full.includes(`${path}\n\n# ${path.slice(1)}.`), path);
    assert.ok(sitemap.includes(`${path}</loc>`), path);
  }
});

test("every sitemap page supplies HTML text and both Markdown URLs", async () => {
  const sitemap = await get("/sitemap.xml", "application/xml");
  const index = await get("/llms.txt", "text/plain");
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)];
  assert.ok(locations.length > 0);
  for (const [, url] of locations) {
    const { pathname } = new URL(url);
    const twin = pathname === "/" ? "/index.md" : `${pathname}.md`;
    assert.ok(index.includes(`${twin})`), pathname);
    const { text } = await readPage(pathname);
    assert.ok(text.length > 0, pathname);
    assert.match(await get(twin, markdown), /^# /u, twin);
    assert.match(await get(pathname, markdown), /^# /u, pathname);
  }
});
