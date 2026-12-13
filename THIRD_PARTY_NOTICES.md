# Third-party notices

This repository includes or ships the third-party material listed below. Each entry names the files it
covers, the copyright holder and the license; full license texts are in `third_party/licenses/`.

### Poppins (lettering of the Lawlean logo)
- Files: `public/brand/*.svg`, `public/favicon.svg`, `mkdocs/docs/assets/brand/*.svg`, social cards `og-*.png`
- The lettering in these SVGs is glyph outlines of Poppins Bold and Poppins Regular.
- Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins).
- License: SIL Open Font License 1.1, `third_party/licenses/Poppins-OFL.txt`.

### Pretendard
- Files: the font files bundled into the built extra pages (`pretendard` npm package, 1.3.9); lettering of
  the social cards `og-*.png`.
- Copyright (c) 2021, Kil Hyung-jin (https://github.com/orioncactus/pretendard), with Reserved Font Name Pretendard.
- License: SIL Open Font License 1.1, `third_party/licenses/Pretendard-OFL.txt`.

### Material for MkDocs 9.8.2.dist and what its built assets contain
The documentation pages are built with Material for MkDocs, which copies its scripts, styles and icons into
the output.
| Component | Copyright | License | Text |
|---|---|---|---|
| Material for MkDocs | (c) 2016-2025 Martin Donath | MIT | `mkdocs-material.txt` |
| RxJS | (c) 2015-2025 Ben Lesh, Google, Inc., Netflix, Inc., Microsoft Corp. and contributors | Apache-2.0 | `rxjs.txt` |
| clipboard.js | Zeno Rocha | MIT | `clipboard.txt` |
| escape-html | (c) 2012-2013 TJ Holowaychuk, (c) 2015 Andreas Lubbe, (c) 2015 Tiancheng "Timothy" Gu | MIT | `escape-html.txt` |
| focus-visible polyfill | W3C contributors | W3C Software and Document License | `focus-visible.txt` |
| tslib | Microsoft Corporation | 0BSD | `tslib.txt` |
| lunr.js (search) | (C) 2013 Oliver Nightingale | MIT | `lunr.txt` |
| lunr-languages (`assets/javascripts/lunr/min/`) | Mihai Valentin and contributors | MPL-1.1 | `lunr-languages.txt` |
| wordcut (`lunr/wordcut.js`, Thai segmentation; bundles MIT code by Thomas Robinson and Joyent) | Vee Satayamas | LGPL-3.0 | `wordcut.txt` |
| TinySegmenter (`lunr/tinyseg.js`) | (c) 2008 Taku Kudo | BSD (new) | header of the file |
| Material Design Icons (inline icons) | Pictogrammers | Pictogrammers Free License | `material-design-icons.txt` |
| Font Awesome Free (inline icons) | Fonticons, Inc. | Icons CC BY 4.0 | `font-awesome.txt` |

The shipped files are unmodified copies; their sources are the upstream projects named above.

### Loaded from a CDN, not shipped
The mkdocs pages load Pretendard (OFL 1.1) and Mermaid (MIT) from jsDelivr when they are viewed.
