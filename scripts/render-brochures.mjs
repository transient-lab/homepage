// Render only local, reviewed HTML. This command does not publish documents.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(process.env.BROCHURE_NODE_MODULES
  ? path.join(process.env.BROCHURE_NODE_MODULES, "package.json") : import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const output = path.resolve(args.find(arg => !arg.startsWith("--")) || path.join(root, "public/downloads"));
const documents = args.includes("--enterprise")
  ? ["transientlab-enterprise-ko"] : ["mixlab-product-ko", "transientlab-enterprise-ko"];
const types = { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const target = path.resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try { res.setHeader("Content-Type", types[path.extname(target)] || "application/octet-stream"); res.end(await readFile(target)); }
  catch { res.writeHead(404).end(); }
});
await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
let browser;
try {
  await mkdir(output, { recursive: true });
  browser = await chromium.launch({ headless: true });
  for (const name of documents) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const failures = [];
    page.on("response", response => { if (!response.ok()) failures.push(response.url()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/docs/brochures/${name}.html`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    if (failures.length) throw new Error(`Missing brochure assets: ${failures.join(", ")}`);
    const overflow = await page.locator("section").evaluateAll(sections => sections.flatMap((section, index) => {
      const footer = section.querySelector("footer").getBoundingClientRect();
      return [...section.children].filter(child => child.tagName !== "FOOTER")
        .filter(child => child.getBoundingClientRect().bottom > footer.top - 8)
        .map(() => index + 1);
    }));
    if (overflow.length) throw new Error(`Content reaches footer on pages: ${overflow.join(", ")}`);
    await page.pdf({ path: path.join(output, `${name}.pdf`), printBackground: true, preferCSSPageSize: true, tagged: true });
    console.log(`Rendered ${name}.pdf (${await page.locator("section").count()} pages)`);
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
