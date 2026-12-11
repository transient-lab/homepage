# Pretendard loading

The homepage uses Pretendard v1.3.9 static dynamic subsets. The family remains
`Pretendard`. The existing CSS weights, font sizes and layout are unchanged.
The upstream stylesheet retains all nine static weights. The browser downloads
only the Unicode subsets required by the page's text.

Source: [Pretendard v1.3.9 dynamic subsets](https://github.com/orioncactus/pretendard/tree/v1.3.9#다이나믹-서브셋).

The stylesheet remains on the existing jsDelivr origin. This change does not
self-host fonts, switch to a variable font, or alter DNS. It also does not change
the enterprise brochure branch.

## Validation - 2026-11-02

A local production build was tested at 1440px desktop width and with an iPhone 13
viewport. Fresh browser contexts had their browser cache disabled. Simulated mobile
conditions used 1.6 Mbps download, 150 ms latency, and 4x CPU slowdown.
The baseline used the same page and build with the former full-font stylesheet
fulfilled by the browser test. Font files came from their real upstream URLs.
The optimized case used the new public subset stylesheet and real font files.

| Metric | Full fonts | Static dynamic subsets |
| --- | ---: | ---: |
| Desktop font transfer | 3,921,476 bytes | 529,115 bytes |
| Mobile font transfer | 3,921,432 bytes | 529,082 bytes |
| Mobile font requests | 5 | 43 |
| Simulated mobile load event | 21.07 s | 4.36 s |

Font transfer fell about 86.5%. This is a local controlled comparison, not a
production field percentile. The load event includes background font downloads;
it is not the time before text first appears. Baseline stylesheet interception
makes first-paint timing unsuitable for a strict before/after comparison.

- PASS: Sample glyph width, ascent and descent match at weights 400, 500, 600,
  700 and 800. The sample contains Korean, Latin letters and digits.
- PASS: All 62 compared text elements have identical positions, dimensions,
  computed font families, weights and sizes. Line wrapping is unchanged.
- PASS: Full-page screenshot review found no visible typeface or layout change.
  The images are not pixel-identical: 0.23% of pixels differ by more than 10/255.
  Do not describe this as a pixel-exact comparison.
- PASS: No request failures in either comparison case.
- PASS: 10 existing contact and attribution tests.
- PASS: `npx tsc --noEmit` and `npm run build`.
- BLOCKED: Standalone lint uses the existing unconfigured interactive ESLint
  setup. No unrelated lint configuration was added.
- NOT_RUN: Production deployment and real-device Safari testing.

## Future changes

Keep the upstream version pinned. Compare Korean and Latin text after any font
source change. If self-hosting is added later, retain the upstream license and all
Unicode ranges needed by user-authored notice content. Do not generate a subset
from the current homepage's characters alone.
