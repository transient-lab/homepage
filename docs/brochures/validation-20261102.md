# Enterprise brochure redesign - 2026-11-02

The enterprise brochure now has eight pages. The MixLab product brochure is
unchanged. The cover uses the approved two-line title and shows three services.
Subsequent pages use an actual product capture, an illustrative system view,
an integration diagram, AI input/output flows, a delivery timeline and team photos.

| Check | Result | Evidence or limit |
| --- | --- | --- |
| Enterprise-only render | PASS | `node scripts/render-brochures.mjs --enterprise` rendered eight pages with local fonts and images. |
| Footer clearance | PASS | The renderer checked content bounds on every page. Initial overflow on pages 2 and 3 was corrected before the final render. |
| Visual review | PASS | Every final page was rendered to PNG and inspected. |
| Cover and page copy | PASS | Approved title, three service names, eight page numbers and punctuation checked in extracted PDF text with whitespace normalization. |
| Product isolation | PASS | The product source and PDF have no changes in this revision. |
| Publication dry run | PASS | Enterprise publisher validated the final PDF without a Blob write. |
| Application tests and build | NOT_RUN | This revision changes brochure sources and an optional render flag. Application behavior is unchanged. Prior validation is recorded separately. |
| Remote CI | NOT_RUN | No remote CI result is claimed. |
| Production deployment | NOT_RUN | No merge or production deployment was requested. |
| Blob publication | NOT_RUN | No document was published to Blob storage. |

The custom system and integration visuals are proposed configurations. The AI
flows are development examples. They do not represent completed customer work
or features included in a MixLab subscription.
