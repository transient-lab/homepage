import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";

const compile = (path) => ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const moduleUrl = (code) => `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
const contactUrl = moduleUrl(compile("../src/lib/contact.ts"));
const { validateInquiry, slackPayload } = await import(contactUrl);
const sample = { kind: "partnership", name: "테스트", email: "test@example.com", organization: "Test", message: "홈페이지 문의 연동 테스트입니다.", consent: true, website: "" };
const request = (value = sample, extra = {}) => new Request("https://www.transientlab.kr/api/contact-inquiries", { method: "POST", headers: { "content-type": "application/json", origin: "https://www.transientlab.kr", ...extra }, body: JSON.stringify(value) });
async function handler() {
  return (await import(moduleUrl(compile("../src/app/api/contact-inquiries/route.ts").replace('"@/lib/contact"', JSON.stringify(contactUrl))) + `#${randomUUID()}`)).POST;
}
function configure(t, webhook) {
  const before = process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL;
  if (webhook) process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL = webhook;
  else delete process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL;
  t.after(() => { if (before === undefined) delete process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL; else process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL = before; });
}

test("validates required fields, consent, kind and limits", () => {
  assert.equal(validateInquiry(sample)?.name, "테스트");
  for (const patch of [{ consent: false }, { kind: "other" }, { name: " " }, { email: "no-email" }, { message: "short" }, { message: "가".repeat(4001) }, { organization: 123 }]) assert.equal(validateInquiry({ ...sample, ...patch }), null);
});
test("Slack identifies homepage source and keeps user content as plain text", () => {
  const payload = slackPayload({ ...sample, name: "<!channel>", message: "가".repeat(4000) }, "test-id");
  assert.match(payload.text, /트랜지언트랩 홈페이지/);
  assert.equal(payload.blocks[1].fields[1].type, "plain_text");
  assert.equal(payload.blocks.filter(b => b.type === "section" && b.text).length, 2);
  assert.ok(payload.blocks.filter(b => b.text).every(b => b.text.text.length <= 3000));
});
test("unconfigured delivery cannot report success", async t => {
  configure(t);
  assert.equal((await (await handler())(request())).status, 503);
});
test("rejects origins, invalid bodies and oversized requests", async () => {
  const post = await handler();
  assert.equal((await post(request(sample, { origin: "https://other.example" }))).status, 403);
  assert.equal((await post(request({ ...sample, consent: false }))).status, 400);
  assert.equal((await post(request({ ...sample, message: "x".repeat(25000) }))).status, 413);
});
test("honeypot is ignored without contacting Slack", async t => {
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("unexpected call"); });
  assert.equal((await (await handler())(request({ ...sample, website: "spam" }))).status, 201);
  assert.equal(fetch.mock.calls.length, 0);
});
test("accepts only after Slack returns ok and limits repeated submissions", async t => {
  configure(t, "https://hooks.slack.com/services/test/only/not-a-real-secret");
  let posted;
  t.mock.method(globalThis, "fetch", async (_url, options) => { posted = JSON.parse(options.body); return new Response("ok"); });
  const post = await handler();
  for (let n = 0; n < 4; n++) assert.equal((await post(request())).status, 201);
  assert.match(posted.text, /협업 및 제휴/);
  assert.equal((await post(request())).status, 429);
});
test("Slack failures are not presented as accepted inquiries", async t => {
  configure(t, "https://hooks.slack.com/services/test/only/not-a-real-secret");
  t.mock.method(globalThis, "fetch", async () => new Response("invalid_payload", { status: 400 }));
  assert.equal((await (await handler())(request())).status, 502);
});
