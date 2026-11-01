# Brochure validation - 2026-11-01

This record covers the homepage branch `feat/enterprise-sales-brochures`.

| Check | Result | Evidence or limit |
| --- | --- | --- |
| PDF render | PASS | 10 product pages and 11 enterprise pages; local images and fonts loaded. |
| PDF visual review | PASS | All pages rendered to contact sheets; no clipping or overlap observed. |
| PDF structure | PASS | Expected page counts, readable text, page footers, and no middle-dot copy. |
| Download unit tests | PASS | 5 tests cover separate fallbacks, filenames, paginated release selection, cross-document isolation, Blob failure and HTML rejection. |
| Existing contact and attribution tests | PASS | 10 tests passed without contacting an external message provider. |
| TypeScript | PASS | `npx tsc --noEmit`. |
| Production build | PASS | `npm run build`; both download routes appear in the build output. |
| Standalone lint | BLOCKED | Existing `npm run lint` invokes an interactive ESLint setup prompt. No configuration was changed. |
| Local responsive check | PASS | Business section inspected at 1440px and 390px; no horizontal page overflow. |
| Local HTTP downloads | PASS | Both endpoints returned HTTP 200, PDF signatures and distinct attachment filenames at both viewport sizes. |
| Publisher validation | PASS | Both publisher commands completed with `--dry-run`; no Blob write occurred. |
| Remote CI | NOT_RUN | Local checks do not establish remote CI status. |
| Production deployment | NOT_RUN | The existing production homepage was not changed. |
| Blob publication | NOT_RUN | No release was uploaded. |

The first local screenshot script timed out while waiting for off-screen reveal
animations. A second attempt used dynamic locator indexes that changed during
scrolling. The corrected script used stable element handles and scrolled each
pending element into view. The completed local checks above use that final run.
