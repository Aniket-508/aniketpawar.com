#!/usr/bin/env node
import process from "node:process";

const origin = "https://www.aniketpawar.com";
const itemName = /^[a-z0-9-]+$/u;
const usage = `Usage:
  aniket search <query>     Search the portfolio (JSON)
  aniket read <path-or-url> Read a public page (Markdown)
  aniket registry [name]    List items or retrieve one item (JSON)

Documentation: ${origin}/cli`;

const requestUrl = (command, value) => {
  if (command === "search" && value?.trim()) {
    const url = new URL("/api/v1/search", origin);
    url.searchParams.set("q", value);
    return url;
  }
  if (command === "read" && value?.trim()) {
    return new URL(value, origin);
  }
  if (command === "registry" && (value === undefined || itemName.test(value))) {
    return new URL(`/r/${value ?? "registry"}.json`, origin);
  }
  throw new Error(usage);
};

const fetchSite = async (url, accept, signal, redirectsLeft = 5) => {
  if (url.origin !== origin || url.username || url.password) {
    throw new Error(`Use a path or a URL on ${origin}.`);
  }
  const response = await fetch(url, {
    headers: { Accept: accept },
    redirect: "manual",
    signal,
  });
  const location = response.headers.get("location");
  if (!location || ![301, 302, 303, 307, 308].includes(response.status)) {
    return response;
  }
  await response.body?.cancel();
  if (redirectsLeft === 0) {
    throw new Error("Too many redirects.");
  }
  return fetchSite(new URL(location, url), accept, signal, redirectsLeft - 1);
};

const run = async () => {
  const [command, value, extra] = process.argv.slice(2);
  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(`${usage}\n`);
    return;
  }
  if (extra !== undefined) {
    throw new Error(usage);
  }
  const accept = command === "read" ? "text/markdown" : "application/json";
  const response = await fetchSite(
    requestUrl(command, value),
    accept,
    AbortSignal.timeout(15_000)
  );
  if (!response.ok) {
    const delay = response.headers.get("retry-after");
    const hint = delay ? ` Retry in ${delay} seconds.` : "";
    throw new Error(`HTTP ${response.status} ${response.statusText}.${hint}`);
  }
  if (response.headers.get("content-type")?.split(";")[0] !== accept) {
    throw new Error(`Expected ${accept}. Check the requested path.`);
  }
  const output =
    command === "read"
      ? await response.text()
      : JSON.stringify(await response.json(), null, 2);
  process.stdout.write(`${output}\n`);
};

try {
  await run();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
