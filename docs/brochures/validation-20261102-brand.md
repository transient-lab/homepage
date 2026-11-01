# Enterprise brand and service revision - 2026-11-02

This revision restores the original product brochure's black and orange surfaces,
large headings and prominent product imagery. The enterprise brochure has eight
pages. The product-only document is unchanged.

- The cover uses a real MixLab capture and two new vector drawings for software
  design and configurable workflows. It no longer uses the original line icons.
- Software development starts with each company's requirements. Use cases are
  reference examples, not a fixed management product.
- AI services start with the company's workflows and data. Examples do not define
  a standard package or imply completed client work.
- Small category eyebrows are removed. The approved icon and two-line wordmark
  are at the top right on all eight pages.

| Check | Result | Evidence or limit |
| --- | --- | --- |
| PDF render | PASS | Enterprise-only render with local fonts and images. |
| Layout bounds | PASS | All eight pages pass the renderer's footer clearance check. |
| Visual review | PASS | Every page was rendered and reviewed after the final render. |
| Required copy | PASS | Approved cover title and company-specific development and AI headings verified in PDF text. |
| Copy conventions | PASS | Eight page numbers verified; no middle dots or prohibited comma-led phrases. |
| Product isolation | PASS | No product HTML or product PDF changes in this revision. |
| Publication dry run | PASS | Final enterprise PDF validated without upload. |
| Application tests and build | NOT_RUN | This revision changes only document sources and assets. |
| Production deployment | NOT_RUN | No production action was requested. |
| Blob publication | NOT_RUN | No release was uploaded. |

A follow-up aligns the page 3 central node with the SVG viewBox midpoint at
x=550. Left and right connector groups are symmetric. The PDF was rendered again;
footer clearance passed and page 3 was visually reviewed after the adjustment.

The team page was subsequently removed at the user's request. The latest PDF has
seven pages. All page numbers were updated, the seven-page render passed footer
clearance, and the complete final contact sheet was visually reviewed.
