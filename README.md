# Silhouette Offset Studio

![Original symbolic silhouette offset plate](site/art/cover.svg)

Independent fictional graphic art portfolio and actual 7×7 binary silhouette morphology bench. Four independently authored artificial motifs can be edited and transformed using bounded local neighborhoods. This is symbolic digital shape topology, not physical offsetting, measurement, engineering, cutting or fabrication.

## Contents
- [Live site](https://brajesh31-dev.github.io/silhouette-offset-studio/)
- [Motif archive](site/work.html)
- [Offset bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact binary operators
The local grid is seven rows by seven columns of 0/1 cells. Outside is empty on every pass. A cross neighborhood includes center and four axial neighbors; square includes all nine cells. Dilation fills output whenever any neighborhood input is filled; erosion fills only when all are filled. Opening performs erosion then dilation; closing performs dilation then erosion. One/two passes per stage, applied sequentially to the finite grid. Original leaves input unchanged.

Receipts count filled cells, exposed four-neighbor unit edges and connected components under four-neighbor adjacency. The display is an actual grid: each SVG rect has source x25+50*column,y25+50*row,width49,height49. Both empty and filled cells are explicit. Text output rows supplement the color-coded silhouettes. No physical measurements are inferred.

Default Arch cross-dilation1 starts13 cells, perimeter28, components1; outputs39/36/1. Toggle top-left cell adds one isolated source cell (14 cells,2 components). Square-dilation2 gives full49/perimeter28/components1. Arch cross-erosion1 gives empty0/0/0. Archive Islands source11 cells/3 components; cross-dilation1 yields34/32/1.

## Interaction
Choose a motif to begin its original draft, select operation, kernel and passes. Toggle cells with actual native buttons using click, Tab/Space or Enter. Apply commits source and operator settings and recomputes actual SVG grids and topology. Undo restores up to30 applied states; Reset restores Arch cross dilation1. Archive links use an allowlisted motif key. Draft/history disappear on reload.

```mermaid
flowchart LR
 A[Draft source cells] --> B[Draft operation neighborhood passes]
 B --> C[Apply and history]
 C --> D[Finite neighborhood passes]
 D --> E[Actual SVG output]
 D --> F[Topology receipts]
```

## Verification
Runtime uses local HTML/CSS/ES modules/SVG with no runtime dependency. Node24 model tests4 original motifs×50 unchanged/single-cell edit states×5 operations×2 kernels×2 step counts=4000 states. Independent oracle considers occupied-coordinate distances for dilation and required finite neighborhood counts for erosion, then applies stage order. A separate topology oracle merges four-neighbor groups and computes perimeter4n−2*adjacent-pairs.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser checks all49 source/output SVG cell geometry, computed fills, exact topology receipts, native keyboard toggle/focus retention, touch Apply, draft/undo/reset/archive, art/canonical routes/404/errors/no overflow at four widths and both motion preferences. Pinned Pages verifies Node and Chromium before deploying, CodeQL scans JavaScript and Actions with full extractor opt-in. Observe actual final hosted runs independently.

## Original work
Official Framer [Quadro Studio](https://www.framer.com/marketplace/templates/quadro-studio/) public listing informed broad editorial graphic portfolio hierarchy only. All original silhouettes, SVG plates, source, layout and narrative were authored independently. No copied logos, historic motifs, proprietary assets/fonts, real clients, physical offset, measurements, fabrication, audio, licensing grant, release or registry publication.

## Verified launch evidence (2026-12-29 UTC)

**Live:** [Offset bench](https://brajesh31-dev.github.io/silhouette-offset-studio/bench.html) · [Motif archive](https://brajesh31-dev.github.io/silhouette-offset-studio/work.html)

The initial complete source snapshot was commit `29b38f17a8ad7d57f64c50cb932ac622e09feed6` (36 files, 82,510 bytes). Its complete manifest was checked by path, Git mode, byte size and blob SHA. The following are completed runs of that exact source revision, not promises or decorative badges:

| Check | Observed result |
| --- | --- |
| [Pages verification and deployment](https://github.com/brajesh31-dev/silhouette-offset-studio/actions/runs/52563936780) | Passed Node model tests, eight Chromium journeys and deployment |
| [CodeQL analysis](https://github.com/brajesh31-dev/silhouette-offset-studio/actions/runs/52563936987) | Passed JavaScript/TypeScript and Actions; analysis results uploaded |
| Independent bitwise oracle | 9,120 transformed grids, 446,880 exact output bits and 54,720 exact topology metrics matched |
| Live interaction | Native Space toggling, retained cell focus, isolated draft, Apply, Undo, empty erosion and Islands archive preset verified |
| Repository health | Main only, no open issues or pull requests; zero open CodeQL, Dependabot, malware and secret-scanning alerts at the verification time |

### Reading a topology receipt

The cells are pixels in an artificial binary matrix; the reported edge total counts exposed unit edges rather than measuring a physical object. For example, the 13-cell Arch source has 28 exposed edges and one connected component. Its cross-dilation result has 39 filled cells, 36 edges and one component. A draft edit at the upper-left must not change either applied diagram until Apply is pressed. Once the square kernel and two passes are applied to that edit, the 14-cell source has two components and the result is a full 49-cell grid with 28 exposed edges and one component. Undo restores the prior source and operator. Erosion of the original Arch with the cross kernel results in an empty grid; the receipt must read 0/0/0 rather than stale values. Loading Islands from the archive generates a distinct 11-cell source with three components and a 34-cell result with one component.

The galleries and solver run locally in the browser with no authentication, background service, runtime package dependency, personal data collection, physical modeling or audio. Source-only publication; no npm or independent package/release is implied. See [verification details](docs/TESTING.md) for the precise distinction between hosted and manual checks.
