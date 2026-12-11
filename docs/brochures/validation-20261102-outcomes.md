# Enterprise problem and outcome revision - 2026-11-02

The enterprise brochure now has eight pages. A fictional three-message review
conversation appears before the MixLab workspace. It shows the effort needed to
identify a section, find a version, and collect review results.

Each service connects its capabilities to a concrete workflow outcome. Custom
software and AI remain services designed for each company's requirements. The
examples do not represent completed client projects or measured savings. AI
outputs require review by the responsible person. The team page remains removed.

| Check | Result | Evidence or limit |
| --- | --- | --- |
| PDF render | PASS | Enterprise-only render with local fonts and images. All eight pages pass footer clearance. |
| Visual review | PASS | All eight final PDF pages rendered with PDFium and inspected individually. SVG labels fit their boxes. |
| Copy and numbering | PASS | Eight sequential page numbers, the fictional-conversation label, and no middle-dot separators. |
| Product isolation | PASS | Product HTML and PDF unchanged from the previous branch commit. |
| Download tests | PASS | Five tests in `tests/brochure-download.test.mjs`. |
| Publication dry run | PASS | `node scripts/publish-mixlab-brochure.mjs --enterprise --dry-run` validates the PDF without uploading it. |
| Diff whitespace | PASS | `git diff --check`. |
| Application lint, type check and build | NOT_RUN | This revision changes only brochure source, documentation, and a PDF. No application code changes. |
| Remote CI | NOT_RUN | Local validation does not establish remote CI success. |
| Deployment and Blob publication | NOT_RUN | No merge, deployment, or document upload. |

Use the [render and publication instructions](../../scripts/BROCHURE.md) for the
[editable source](transientlab-enterprise-ko.html) and
[checked-in PDF](../../public/downloads/transientlab-enterprise-ko.pdf).
