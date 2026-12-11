import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";

const compile = (path) => ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const { sanitizeCareerMeta, isCareerOpen, deadlineLabel, validateApplication, applicationSlackPayload } =
  await import(`data:text/javascript;base64,${Buffer.from(compile("../src/lib/careers.ts")).toString("base64")}`);

const sample = { postId: "abc123xy", name: "지원자", email: "a@example.com", phone: "010-1234-5678", link: "https://drive.google.com/x", message: "열심히 하겠습니다. 잘 부탁드립니다.", consent: true };

test("career meta requires role and status, deadline is optional date", () => {
  assert.deepEqual(sanitizeCareerMeta({ role: " 개발 ", deadline: "", status: "open" }), { role: "개발", deadline: "", status: "open" });
  for (const bad of [{ role: "", status: "open" }, { role: "개발", status: "maybe" }, { role: "개발", status: "open", deadline: "2026/12/31" }, null]) assert.equal(sanitizeCareerMeta(bad), null);
});

test("open status follows manual close and KST deadline (inclusive)", () => {
  const meta = { role: "개발", deadline: "2026-12-31", status: "open" };
  assert.equal(isCareerOpen(meta, new Date("2026-12-31T14:59:00Z")), true); // 23:59 KST
  assert.equal(isCareerOpen(meta, new Date("2026-12-31T15:00:01Z")), false); // next day KST
  assert.equal(isCareerOpen({ ...meta, status: "closed" }, new Date("2026-01-01")), false);
  assert.equal(isCareerOpen({ ...meta, deadline: "" }, new Date("2099-01-01")), true);
  assert.equal(deadlineLabel({ ...meta, deadline: "" }), "상시채용");
  assert.equal(deadlineLabel(meta), "~ 2026.12.31");
});

test("validates applications", () => {
  assert.equal(validateApplication(sample)?.name, "지원자");
  assert.equal(validateApplication({ ...sample, link: "" })?.link, "");
  assert.equal(validateApplication({ ...sample, message: "가".repeat(500) })?.message.length, 500);
  for (const patch of [{ consent: false }, { postId: "../x" }, { email: "no" }, { phone: "abc" }, { link: "javascript:alert(1)" }, { message: "짧음" }, { message: "가".repeat(501) }, { name: 1 }]) {
    assert.equal(validateApplication({ ...sample, ...patch }), null, JSON.stringify(patch));
  }
});

test("Slack payload keeps applicant content as plain text within limits", () => {
  const payload = applicationSlackPayload({ ...sample, name: "<!channel>", message: "가".repeat(4000) }, { title: "공고", meta: { role: "개발", deadline: "", status: "open" } }, "id");
  assert.equal(payload.blocks[1].fields.every((f) => f.type === "plain_text"), true);
  assert.ok(payload.blocks.filter((b) => b.text).every((b) => b.text.text.length <= 3000));
});
