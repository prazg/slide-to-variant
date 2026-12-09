# Slide-to-Variant — Rare & Pediatric Brain Tumor Histogenomic Explorer

[![Verify & Deploy Slide-to-Variant to GitHub Pages](https://github.com/prazg/slide-to-variant/actions/workflows/pages.yml/badge.svg)](https://github.com/prazg/slide-to-variant/actions/workflows/pages.yml)

A zero-build, zero-PHI static ES-module Progressive Web App (PWA) built for GitHub Pages that synchronizes **interactive virtual H&E/IHC whole-slide histopathology** with **genome-wide chromosome CNV, exon-domain structural fusions/ITDs, somatic variant VAF tracks, Kaplan–Meier cohort survival, and SQL `WHERE` cohort querying** across rare and pediatric WHO CNS5 brain tumors.

Part of the [**prazg.github.io**](https://prazg.github.io/) Open-Science & Clinical AI Observatory suite.

## Key Capabilities

1. **Synchronized Specimen Cohort (15 Specimens across 8 WHO CNS5 Entities)**
   - **Supratentorial Ependymoma:** `PBTA-EPN-ZFTA-01` (balanced `CDKN2A/B`), `PBTA-EPN-ZFTA-02` (`CDKN2A/B homdel`), `PBTA-EPN-YAP1-01` (`YAP1::MAMLD1`)
   - **Diffuse Midline Glioma, H3 K27-altered:** `PBTA-DMG-K27-01` (`H3-3A` p.Lys28Met + `PDGFRA`), `PBTA-DMG-EZHIP-02` (H3-WT `EZHIP` + `ACVR1` R206H)
   - **High-Grade Astrocytoma with Piloid Features (HGAP):** `IDC-HGAP-01` (`NF1` + `ATRX` + `CDKN2A/B homdel`), `IDC-HGAP-02` (`FGFR1 K656E` + `ATRX` + `CDKN2A/B homdel`)
   - **Medulloblastoma (4 WHO CNS5 Molecular Groups):** `PBTA-MB-WNT-01` (`CTNNB1` + `-6`), `PBTA-MB-SHH-02` (`TP53` + `PTCH1` + `MYCN`), `PBTA-MB-G3-03` (`MYC` `8q24` + `i(17q)`), `PBTA-MB-G4-04` (`SNCAIP -> PRDM6` + `KDM6A` + `i(17q)`)
   - **Pilocytic Astrocytoma:** `PBTA-PA-BRAF-01` (`KIAA1549::BRAF` `7q34` tandem duplication)
   - **Pleomorphic Xanthoastrocytoma:** `PBTA-PXA-V600E-01` (`BRAF V600E` + `CDKN2A/B homdel`)
   - **Dysembryoplastic Neuroepithelial Tumor:** `PBTA-DNET-FGFR1-01` (`FGFR1` TKD ITD)
   - **Angiocentric Glioma:** `PBTA-LGG-MYB-01` (`MYB::QKI`)

2. **Virtual H&E / IHC Microscope (`js/wsiViewer.js`)**
   - Procedural vector histopathology on HTML5 Canvas (`1x`–`40x` cursor-centric wheel zoom, drag pan, interactive minimap, `μm` scale bar, keyboard navigation).
   - Virtual stain switcher including `H&E` and specimen-specific DAB immunohistochemistry (`H3 K27M`, `H3K27me3` nuclear loss with endothelial internal positive controls, `ATRX` nuclear loss, `p16`, `L1CAM`, `p65/RelA`, `β-catenin`, `GAB1`, `BRAF VE1`, `EMA` paranuclear dots).
   - Clickable Region-of-Interest (ROI) pins that smoothly animate the microscope to diagnostic histology hotspots.
   - Browser-local PNG/JPG/WebP slide import (drag-and-drop or file picker) and optional external IIIF `info.json` / NCI IDC CDSA loader with explicit CORS fallback.

3. **Pure SVG Multi-Track Genomic & Survival Viewer (`js/genomeTracks.js`)**
   - **Track 1:** Genome-wide `chr1–22, X` Log2 copy-number profile highlighting focal amplifications (`> +1.0`) and homozygous deletions (`< -1.2`).
   - **Track 2:** Exon-domain structural fusion / ITD / enhancer-hijacking diagram (with GRCh38 breakpoint coordinates and non-fusion architecture summaries).
   - **Track 3:** Interactive somatic variant lollipop plot comparing VAF (%) against tumor purity (%).
   - **Track 4:** Product-limit Kaplan–Meier overall survival estimator comparing the active filtered cohort against the full baseline cohort with log-rank statistics.

4. **Deterministic SQL `WHERE` Engine & Custom Cohort I/O (`js/sqlEngine.js`)**
   - Zero-eval recursive-descent SQL predicate parser supporting `AND`, `OR`, `NOT`, parentheses, `=`, `!=`, `>`, `>=`, `<`, `<=`, `CONTAINS`, `LIKE`, and `IN (...)`.
   - Local import of custom MAF-style TSV, CSV, or JSON cohorts plus 1-click export (`TSV`, `CSV`, `JSON`) and a 1-page B&W printable Tumor-Board Histogenomic Card.

## Repository Architecture

```text
slide-to-variant/
├── .github/workflows/pages.yml    # 2-job verify (Python 3.12) -> deploy GitHub Pages workflow
├── .gitignore
├── .nojekyll
├── LICENSE                        # MIT License © 2026 Dr Prajwal Ghimire
├── README.md
├── index.html                     # Semantic HTML5 shell & accessibility landmarks
├── manifest.webmanifest           # Standalone PWA manifest
├── sw.js                          # Network-first with offline cache fallback
├── assets/icon.svg                # Self-contained SVG microscope + chromosome icon
├── css/styles.css                 # Obsidian-Navy Dark & Ivory-Slate Light themes + @media print
├── js/
│   ├── cohortData.js              # 15 WHO CNS5 specimens, facets, SQL presets & 7 PMIDs
│   ├── sqlEngine.js               # Zero-eval SQL WHERE tokenizer, AST parser & evaluator
│   ├── wsiViewer.js               # Virtual H&E/IHC WSI canvas, minimap, local/IIIF loaders
│   ├── genomeTracks.js            # Pure SVG CNV, Fusion, Lollipop & Kaplan-Meier tracks
│   └── app.js                     # Application state, filter pipeline, matrix & tumor-board UI
└── tests/
    └── verify_slide_to_variant.py # Static, HTML5, CSS, WCAG, JS, DOM & domain verification gate
```

## Verification Gate

Run locally using Python 3.12+ (standard library only):

```powershell
python tests/verify_slide_to_variant.py
```

## Non-SaMD & Zero-PHI Notice

Slide-to-Variant is provided strictly for academic research, bioinformatic education, and reproducible open science. It is **not certified Software as a Medical Device (Non-SaMD)** and must not be used for primary clinical diagnosis or patient treatment decisions. All processing runs locally inside the user's browser with zero external tracking or PHI upload.
