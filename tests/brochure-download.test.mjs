import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";

const catalog = JSON.parse(readFileSync(new URL("../src/lib/brochures.json", import.meta.url), "utf8"));
const compiled = ts.transpileModule(readFileSync(new URL("../src/lib/brochure-download.ts", import.meta.url), "utf8"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
let sequence = 0;
async function handler(t, { blobs, fetch, token = true } = {}) {
  const previous = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) process.env.BLOB_READ_WRITE_TOKEN = "test-token";
  else delete process.env.BLOB_READ_WRITE_TOKEN;
  t.after(() => {
    if (previous === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = previous;
    delete globalThis.__brochureList;
  });
  globalThis.__brochureList = blobs || (() => { throw new Error("Unexpected Blob access"); });
  t.mock.method(globalThis, "fetch", fetch);
  const code = compiled.replace('import { list } from "@vercel/blob";', 'const list = (...args) => globalThis.__brochureList(...args);')
    .replace('import brochures from "./brochures.json";', `const brochures = ${JSON.stringify(catalog)};`);
  return (await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}#${sequence++}`)).downloadBrochure;
}
const request = new Request("https://www.transientlab.kr/api/downloads/mixlab");
const pdf = () => new Response("%PDF-1.7\n%%EOF", { headers: { "content-type": "application/pdf" } });

test("each document has its own static fallback and attachment name", async t => {
  const urls = [];
  const get = await handler(t, { token: false, fetch: async url => { urls.push(url); return pdf(); } });
  for (const kind of ["mixlab", "enterprise"]) {
    const response = await get(request, kind);
    assert.equal(response.status, 200);
    assert.equal(urls.at(-1), `https://www.transientlab.kr${catalog[kind].fallback}`);
    assert.match(response.headers.get("content-disposition"), new RegExp(catalog[kind].filename));
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  }
});
test("selects the latest release across pages without serving another document", async t => {
  const prefix = catalog.enterprise.prefix;
  const queries = [];
  const get = await handler(t, {
    blobs: async query => {
      queries.push(query);
      return query.cursor ? { blobs: [
        { pathname: `${prefix}200-b.pdf`, url: "https://blob.example/new.pdf" },
        { pathname: `${catalog.mixlab.prefix}999-z.pdf`, url: "https://blob.example/wrong.pdf" },
      ], hasMore: false } : { blobs: [{ pathname: `${prefix}100-a.pdf`, url: "https://blob.example/old.pdf" }], hasMore: true, cursor: "next" };
    },
    fetch: async url => { assert.equal(url, "https://blob.example/new.pdf"); return pdf(); },
  });
  assert.equal((await get(request, "enterprise")).status, 200);
  assert.deepEqual(queries, [{ prefix, cursor: undefined }, { prefix, cursor: "next" }]);
});
test("an empty release folder uses that document's checked-in PDF", async t => {
  const get = await handler(t, {
    blobs: async () => ({ blobs: [], hasMore: false }),
    fetch: async url => { assert.equal(url, `https://www.transientlab.kr${catalog.enterprise.fallback}`); return pdf(); },
  });
  assert.equal((await get(request, "enterprise")).status, 200);
});
test("Blob errors cannot silently serve an older fallback", async t => {
  let fetched = false;
  const get = await handler(t, { blobs: async () => { throw new Error("Unavailable"); }, fetch: async () => { fetched = true; return pdf(); } });
  assert.equal((await get(request, "mixlab")).status, 503);
  assert.equal(fetched, false);
});
test("an HTML error page cannot be downloaded as a PDF", async t => {
  const get = await handler(t, { token: false, fetch: async () => new Response("<html>Not found</html>", { headers: { "content-type": "text/html" } }) });
  const response = await get(request, "enterprise");
  assert.equal(response.status, 503);
  assert.match(response.headers.get("cache-control"), /no-store/);
});
