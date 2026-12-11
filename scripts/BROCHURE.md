# Brochure publication

The homepage provides two independent documents.

| Audience | Download endpoint | Editable source | Checked-in PDF |
| --- | --- | --- | --- |
| MixLab users | `/api/downloads/mixlab` | `docs/brochures/mixlab-product-ko.html` | `public/downloads/mixlab-product-ko.pdf` |
| Enterprise buyers | `/api/downloads/enterprise` | `docs/brochures/transientlab-enterprise-ko.html` | `public/downloads/transientlab-enterprise-ko.pdf` |

The Products section links to the MixLab document. The Business section links to
the enterprise document. Both files use Korean copy. The English website labels
these downloads as Korean documents.

## Edit and render

1. Edit the relevant HTML source.
2. Make Playwright available to Node, with its Chromium browser installed.
3. Run `node scripts/render-brochures.mjs` from the repository root.
4. Inspect every page of both PDFs before review.

To render only the enterprise document, run
`node scripts/render-brochures.mjs --enterprise`. This leaves the product PDF
unchanged.

If Playwright is provided by an external tool runtime, set `BROCHURE_NODE_MODULES`
to its absolute `node_modules` directory. The renderer uses local fonts and assets.
It checks asset loads and content near page footers. It does not publish files.
An optional positional output directory keeps draft renders outside `public/`.

## Publish

Only publish approved PDFs. Rendering HTML or saving a draft does not update the
live Blob documents. Deploying changes to the checked-in fallback does change the
file served when the configured release folder is empty.

1. Run `node scripts/publish-mixlab-brochure.mjs --dry-run` for the product PDF.
2. Run `node scripts/publish-mixlab-brochure.mjs --enterprise --dry-run` for the enterprise PDF.
3. Obtain approval to publish the reviewed documents.
4. Run the same command for each approved document without `--dry-run`.

An optional positional path selects another reviewed PDF. The publisher and
runtime use `src/lib/brochures.json` as their shared configuration. The homepage
and publisher must use the same Blob store through `BLOB_READ_WRITE_TOKEN`.
Keep the token in environment variables. The publisher also reads `.env.local`.

Each publication creates an immutable release. The download endpoint selects the
latest PDF in that document's prefix. It disables response caching. Previous
releases remain in Blob storage. A Blob lookup error or failed PDF fetch returns
503 instead of silently serving a stale fallback.

### Product document cutover

The product-only document uses `brochures/mixlab-product-ko/releases/`.
The former mixed product/enterprise document used `brochures/mixlab-ko/releases/`.
The new route does not select those historical releases. This prevents an old
mixed document from overriding the new product-only fallback after deployment.
No historical Blob object is deleted. Deploy the new route and fallback together.

The enterprise prefix is `brochures/transientlab-enterprise-ko/releases/`.
Deploy its endpoint and checked-in PDF together before sharing the new URL.
