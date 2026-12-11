import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";

async function handler(blobs = []) {
  const source = ts.transpileModule(readFileSync(new URL("../src/app/api/downloads/mixlab/route.ts", import.meta.url), "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText
    .replace('import { list } from "@vercel/blob";', `const list = async () => ({ blobs: ${JSON.stringify(blobs)}, hasMore: false });`)
    .replace('import { NextResponse } from "next/server";', 'const NextResponse = { json: (body, init) => Response.json(body, init) };');
  return (await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`)).GET;
}
function configure(t, driveId, blobToken) {
  for (const [key, value] of Object.entries({ MIXLAB_BROCHURE_DRIVE_FILE_ID: driveId, BLOB_READ_WRITE_TOKEN: blobToken })) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
}
const request = () => new Request("https://www.transientlab.kr/api/downloads/mixlab");

test("Drive takes precedence and preserves attachment headers", async t => {
  configure(t, "drive-file-12345", "configured");
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(new URL(url).hostname, "drive.google.com");
    assert.equal(new URL(url).searchParams.get("id"), "drive-file-12345");
    assert.equal(options.cache, "no-store");
    assert.ok(options.signal instanceof AbortSignal);
    return new Response("%PDF-test", { headers: { "content-type": "application/pdf" } });
  });
  const response = await (await handler())(request());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-disposition"), /attachment/);
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(await response.text(), "%PDF-test");
});
test("login pages and upstream errors return 503 without fallback", async t => {
  configure(t, "drive-file-12345", "configured");
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("Sign in", { headers: { "content-type": "text/html" } }));
  const get = await handler();
  assert.equal((await get(request())).status, 503);
  assert.equal(fetch.mock.calls.length, 1);
  fetch.mock.mockImplementation(async () => { throw new Error("timeout"); });
  assert.equal((await get(request())).status, 503);
});
test("invalid configured IDs fail without fetching", async t => {
  configure(t, "https://example.com/file");
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected fetch"); });
  assert.equal((await (await handler())(request())).status, 503);
  assert.equal(fetch.mock.calls.length, 0);
});
test("unconfigured Drive preserves Blob and static sources", async t => {
  configure(t, undefined, "configured");
  const urls = [];
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(String(url));
    return new Response("%PDF-test", { headers: { "content-type": "application/pdf" } });
  });
  await (await handler([{ pathname: "release/001.pdf", url: "https://blob.example/old.pdf" }, { pathname: "release/002.pdf", url: "https://blob.example/new.pdf" }]))(request());
  assert.equal(urls.pop(), "https://blob.example/new.pdf");
  delete process.env.BLOB_READ_WRITE_TOKEN;
  await (await handler())(request());
  assert.equal(urls.pop(), "https://www.transientlab.kr/downloads/mixlab-product-ko.pdf");
});
