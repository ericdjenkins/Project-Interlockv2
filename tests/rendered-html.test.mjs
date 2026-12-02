import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import test, { after, before } from "node:test";

const pagePaths = ["/", "/why", "/about", "/the-pathway", "/faq", "/get-involved"];
const expectedPageCopy = new Map([
  ["/", ["Talent is everywhere.", "Building toward a 2027 pilot."]],
  ["/why", ["Why representation matters", "Black and Latino", "47%", "51%"]],
  ["/about", ["About Project Interlock", "The opportunity gap is measurable."]],
  ["/the-pathway", ["Learn. Support. Mentor. Experience. Launch.", "Available now", "Coming in 2027"]],
  ["/faq", ["What to know before launch.", "Who is the pilot designed for?"]],
  ["/get-involved", ["Help shape the 2027 pilot.", "Where do you want to plug in?"]],
]);

let server;
let baseUrl;
const htmlByPath = new Map();

before(async () => {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  baseUrl = `http://127.0.0.1:${port}`;

  const next = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
  const env = process.env.INTERLOCK_TEST_MYSQL === "1" ? process.env : {
    ...process.env,
    DB_USER: "",
    DB_PASSWORD: "",
    DB_NAME: "",
  };
  server = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", String(port)], { env });
  let logs = "";
  server.stdout.on("data", chunk => { logs += chunk; });
  server.stderr.on("data", chunk => { logs += chunk; });

  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    try {
      const response = await request("/");
      await response.body.cancel();
      return;
    } catch {
      await delay(100);
    }
  }
  assert.fail(`Production server failed to start.
${logs}`);
});

after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
});

function request(path, init = {}) {
  return fetch(new URL(path, baseUrl), init);
}

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"');
}

for (const path of pagePaths) {
  test(`renders ${path} with shared navigation and current pilot content`, async () => {
    const response = await request(path, { headers: { accept: "text/html" } });
    const html = await response.text();
    htmlByPath.set(path, html);

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    assert.doesNotMatch(html, /codex-preview/);
    assert.match(html, /Project Interlock/);
    assert.match(html, /Work in progress:/);
    assert.match(html, /2027/);
    assert.match(html, /<nav[^>]*aria-label="Primary navigation"/);
    assert.match(html, /<footer/);

    for (const copy of expectedPageCopy.get(path) ?? []) {
      assert.ok(decodeHtml(html).includes(copy), `${path} is missing expected copy: ${copy}`);
    }
  });
}

test("all internal page and anchor links resolve", async () => {
  for (const path of pagePaths) {
    if (!htmlByPath.has(path)) {
      const response = await request(path, { headers: { accept: "text/html" } });
      htmlByPath.set(path, await response.text());
    }
  }

  for (const [sourcePath, html] of htmlByPath) {
    const hrefs = [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map((match) => decodeHtml(match[1]));
    for (const href of hrefs) {
      if (/^(?:https?:|mailto:|tel:)/i.test(href)) continue;
      const target = new URL(href, `http://localhost${sourcePath}`);
      const targetPath = target.pathname.replace(/\/$/, "") || "/";
      assert.ok(pagePaths.includes(targetPath), `${sourcePath} links to missing page ${targetPath}`);
      if (target.hash) {
        const targetHtml = htmlByPath.get(targetPath) ?? "";
        const id = target.hash.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        assert.match(targetHtml, new RegExp(`\\bid=["']${id}["']`), `${sourcePath} links to missing anchor ${target.href}`);
      }
    }
  }
});

test("returns a real 404 for an unknown page", async () => {
  const response = await request("/not-a-real-page", { headers: { accept: "text/html" } });
  assert.equal(response.status, 404);
});

test("interest endpoint rejects invalid submissions before persistence", async () => {
  const response = await request("/api/interest", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ role: "Student", name: "A", email: "invalid", involvement: "" }),
  });
  assert.equal(response.status, 400);
});

test("interest endpoint safely accepts bot-trap submissions", async () => {
  const response = await request("/api/interest", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ website: "https://spam.example" }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("required brand and audience images are present and valid PNG files", async () => {
  const assets = [
    "project-interlock-hero.png",
    "project-interlock-logo.png",
    "project-interlock-mark.png",
    "project-interlock-stacked.png",
    "why-college-students-black-latino.png",
    "why-professionals-black-latino.png",
    "why-young-students-black-latino.png",
  ];
  for (const asset of assets) {
    const url = new URL(`../public/assets/${asset}`, import.meta.url);
    const response = await request(`/assets/${asset}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^image\/png\b/);
    const served = Buffer.from(await response.arrayBuffer());
    assert.deepEqual(served, await readFile(url), `${asset} differs from the checked-in image`);
  }
});

test("serves the locally bundled font and canonical metadata", async () => {
  const html = htmlByPath.get("/");
  assert.match(html, /property="og:url" content="https:\/\/projectinterlock\.org"/);
  const font = html.match(/href="([^"]+\.woff2)"/)?.[1];
  assert.ok(font?.startsWith("/_next/static/"));
  const response = await request(font);
  assert.equal(response.status, 200);
  assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0, 4).toString(), "wOF2");
});

test("legacy pathway URLs redirect to the current pathway page", async () => {
  for (const path of ["/programs", "/pathways"]) {
    const response = await request(path, { redirect: "manual" });
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "/the-pathway");
  }
});

test("interest endpoint handles a valid submission", async () => {
  const response = await request("/api/interest", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      role: "Student",
      name: "Test Student",
      email: "interest-test@example.com",
      organization: "Test College",
      involvement: "Interested in engineering and AI.",
    }),
  });
  if (process.env.INTERLOCK_TEST_MYSQL === "1") {
    assert.equal(response.status, 201);
    assert.equal((await response.json()).ok, true);
  } else {
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "Interest list is unavailable." });
  }
});
