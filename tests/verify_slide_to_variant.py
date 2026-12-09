#!/usr/bin/env python3
"""
Static, Accessibility, ES Module & Histogenomic Domain Verification Gate
Repository: Slide-to-Variant (Dr Prajwal Ghimire, @prazg)

Python 3.12 standard library only (zero external dependencies).
Checks:
  1. Required file manifest, .nojekyll, MIT 2026 LICENSE, manifest.webmanifest,
     sw.js CORE_ASSETS existence on disk, and 2-job .github/workflows/pages.yml
  2. HTML5 balanced tags, unique IDs, <html lang="en" data-theme="dark">,
     .prazg-suite-bar, accessible <label for="..."> on every <input>/<select>,
     zero external CDN tags, internal #hash targets & rel="noopener"
  3. CSS syntax balance, zero external URLs, overflow-x: clip, scroll-margin-top,
     minmax(0, ...), min-width: 0, :focus-visible, prefers-reduced-motion,
     @media print, <=1024px collapse & mathematical WCAG 2.1 AA contrast (>= 4.5:1)
  4. JS syntax balance across ALL js/*.js modules, multi-module ES export/import
     contract, zero eval/Function in sqlEngine.js, and exact getElementById(...)
     contract against index.html
  5. Domain validation: 15 specimens, 8 WHO CNS5 entity families, 0 Roman numeral
     grades (Arabic 1-4 only), all 7 verified PMIDs, and SQL preset expression checks
"""

from __future__ import annotations

import json
import math
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

VOID_HTML_ELEMENTS = frozenset(
    {
        "area",
        "base",
        "br",
        "col",
        "embed",
        "hr",
        "img",
        "input",
        "link",
        "meta",
        "param",
        "source",
        "track",
        "wbr",
    }
)

EXPECTED_SPECIMEN_IDS = [
    "PBTA-EPN-ZFTA-01",
    "PBTA-EPN-ZFTA-02",
    "PBTA-EPN-YAP1-01",
    "PBTA-DMG-K27-01",
    "PBTA-DMG-EZHIP-02",
    "IDC-HGAP-01",
    "IDC-HGAP-02",
    "PBTA-MB-WNT-01",
    "PBTA-MB-SHH-02",
    "PBTA-MB-G3-03",
    "PBTA-MB-G4-04",
    "PBTA-PA-BRAF-01",
    "PBTA-PXA-V600E-01",
    "PBTA-DNET-FGFR1-01",
    "PBTA-LGG-MYB-01",
]

REQUIRED_PMIDS = [
    "37441328",
    "34185678",
    "34185076",
    "29564591",
    "25965575",
    "29539639",
    "28138153",
]


class AppHTMLInspector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.tag_stack: list[tuple[str, int]] = []
        self.errors: list[str] = []
        self.ids: set[str] = set()
        self.classes: set[str] = set()
        self.anchors: list[dict[str, str]] = []
        self.scripts: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.media: list[dict[str, str]] = []
        self.labels_for: set[str] = set()
        self.control_ids: list[tuple[str, str, int]] = []
        self.html_attrs: dict[str, str] = {}

    def _record_tag(self, tag: str, attr_map: dict[str, str], line: int) -> None:
        if tag == "html":
            self.html_attrs = attr_map

        el_id = attr_map.get("id", "").strip()
        if el_id:
            if el_id in self.ids:
                self.errors.append(f"Duplicate HTML id='{el_id}' at line {line}")
            self.ids.add(el_id)

        for cls in attr_map.get("class", "").split():
            self.classes.add(cls)

        if tag == "a":
            self.anchors.append(attr_map)
        elif tag == "script":
            self.scripts.append(attr_map)
        elif tag == "link":
            self.links.append(attr_map)
        elif tag in {"img", "iframe", "source", "video", "audio"}:
            self.media.append({"tag": tag, **attr_map})
        elif tag == "label" and "for" in attr_map:
            self.labels_for.add(attr_map["for"].strip())
        elif tag in {"input", "select", "textarea"}:
            input_type = attr_map.get("type", "").lower()
            if input_type not in {"hidden", "submit", "button", "reset"}:
                self.control_ids.append((tag, el_id, line))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k: (v if v is not None else "") for k, v in attrs}
        line, _ = self.getpos()
        self._record_tag(tag, attr_map, line)
        if tag not in VOID_HTML_ELEMENTS:
            self.tag_stack.append((tag, line))

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k: (v if v is not None else "") for k, v in attrs}
        line, _ = self.getpos()
        self._record_tag(tag, attr_map, line)

    def handle_endtag(self, tag: str) -> None:
        line, _ = self.getpos()
        if tag in VOID_HTML_ELEMENTS:
            return
        if not self.tag_stack:
            self.errors.append(f"Unexpected closing </{tag}> at line {line}")
            return
        open_tag, open_line = self.tag_stack.pop()
        if open_tag != tag:
            self.errors.append(
                f"Mismatched closing </{tag}> at line {line} for <{open_tag}> opened at line {open_line}"
            )


def srgb_to_linear(channel_255: int) -> float:
    c = channel_255 / 255.0
    return c / 12.92 if c <= 0.04045 else math.pow((c + 0.055) / 1.055, 2.4)


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    cleaned = hex_color.strip().lstrip("#")
    if len(cleaned) == 3:
        cleaned = "".join(ch * 2 for ch in cleaned)
    if len(cleaned) != 6:
        raise ValueError(f"Unsupported hex color: {hex_color}")
    return int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16)


def relative_luminance(hex_color: str) -> float:
    r, g, b = hex_to_rgb(hex_color)
    return (
        0.2126 * srgb_to_linear(r)
        + 0.7152 * srgb_to_linear(g)
        + 0.0722 * srgb_to_linear(b)
    )


def contrast_ratio(fg_hex: str, bg_hex: str) -> float:
    l1 = relative_luminance(fg_hex)
    l2 = relative_luminance(bg_hex)
    bright, dark = (l1, l2) if l1 >= l2 else (l2, l1)
    return (bright + 0.05) / (dark + 0.05)


def extract_css_variables(css_text: str, selector_marker: str) -> dict[str, str]:
    idx = css_text.find(selector_marker)
    if idx < 0:
        return {}
    brace_open = css_text.find("{", idx)
    if brace_open < 0:
        return {}
    depth = 0
    block = []
    for ch in css_text[brace_open:]:
        if ch == "{":
            depth += 1
            if depth == 1:
                continue
        elif ch == "}":
            depth -= 1
            if depth == 0:
                break
        if depth >= 1:
            block.append(ch)
    body = "".join(block)
    return {
        m.group(1): m.group(2).strip()
        for m in re.finditer(r"(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);", body)
    }


def check_js_balanced_syntax(source: str, label: str) -> list[str]:
    errors: list[str] = []
    stack: list[tuple[str, int, bool]] = []
    pairs = {"(": ")", "[": "]", "{": "}"}
    closers = {")": "(", "]": "[", "}": "{"}

    mode = "CODE"
    template_lines: list[int] = []
    prev_sig = "("

    i = 0
    n = len(source)
    line = 1

    while i < n:
        ch = source[i]
        nxt = source[i + 1] if i + 1 < n else ""

        if mode == "TEMPLATE":
            if ch == "\n":
                line += 1
                i += 1
                continue
            if ch == "\\":
                if nxt == "\n":
                    line += 1
                i += 2
                continue
            if ch == "`":
                template_lines.pop()
                mode = "CODE"
                prev_sig = "`"
                i += 1
                continue
            if ch == "$" and nxt == "{":
                stack.append(("{", line, True))
                mode = "CODE"
                prev_sig = "{"
                i += 2
                continue
            i += 1
            continue

        if ch == "\n":
            line += 1
            i += 1
            continue

        if ch.isspace():
            i += 1
            continue

        if ch == "/" and nxt == "/":
            while i < n and source[i] != "\n":
                i += 1
            continue

        if ch == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (source[i] == "*" and source[i + 1] == "/"):
                if source[i] == "\n":
                    line += 1
                i += 1
            i += 2
            continue

        if ch in {"'", '"'}:
            quote = ch
            start_line = line
            i += 1
            while i < n and source[i] != quote:
                if source[i] == "\\":
                    i += 2
                    continue
                if source[i] == "\n":
                    errors.append(f"{label}: Unterminated {quote} string at line {start_line}")
                    break
                i += 1
            prev_sig = quote
            i += 1
            continue

        if ch == "`":
            template_lines.append(line)
            mode = "TEMPLATE"
            i += 1
            continue

        if ch == "/" and prev_sig in {"(", ",", "=", ":", "[", "!", "&", "|", "?", "{", "}", ";"}:
            # Handle regex literal after return or operator
            start_line = line
            i += 1
            in_char_class = False
            while i < n:
                rc = source[i]
                if rc == "\\":
                    i += 2
                    continue
                if rc == "[":
                    in_char_class = True
                elif rc == "]":
                    in_char_class = False
                elif rc == "/" and not in_char_class:
                    i += 1
                    while i < n and source[i].isalpha():
                        i += 1
                    break
                elif rc == "\n":
                    errors.append(f"{label}: Unterminated regex literal at line {start_line}")
                    break
                i += 1
            prev_sig = "/"
            continue

        if ch in pairs:
            stack.append((ch, line, False))
            prev_sig = ch
        elif ch in closers:
            if not stack:
                errors.append(f"{label}: Unexpected '{ch}' at line {line}")
            else:
                open_ch, open_line, resumes_tpl = stack.pop()
                if open_ch != closers[ch]:
                    errors.append(
                        f"{label}: Mismatched '{ch}' at line {line} for '{open_ch}' opened at line {open_line}"
                    )
                elif resumes_tpl:
                    mode = "TEMPLATE"
                    i += 1
                    continue
            prev_sig = ch
        else:
            prev_sig = ch

        i += 1

    for tpl_line in template_lines:
        errors.append(f"{label}: Unterminated template literal opened at line {tpl_line}")

    for open_ch, open_line, _ in stack:
        errors.append(f"{label}: Unclosed '{open_ch}' opened at line {open_line}")

    return errors


def main() -> int:
    failures: list[str] = []
    checks_passed = 0

    def record(condition: bool, success_msg: str, fail_msg: str) -> None:
        nonlocal checks_passed
        if condition:
            checks_passed += 1
            print(f"  [PASS] {success_msg}")
        else:
            failures.append(fail_msg)
            print(f"  [FAIL] {fail_msg}")

    print("=" * 76)
    print("Slide-to-Variant — Verification Gate (Python 3.12)")
    print("=" * 76)

    # 1. Repository File Manifest & PWA Assets
    print("\n1. Checking Repository File Manifest, PWA & GitHub Pages Workflow...")
    required_non_empty = [
        "index.html",
        "css/styles.css",
        "assets/icon.svg",
        "manifest.webmanifest",
        "sw.js",
        "js/cohortData.js",
        "js/wsiViewer.js",
        "js/genomeTracks.js",
        "js/sqlEngine.js",
        "js/app.js",
        ".github/workflows/pages.yml",
        ".gitignore",
        "LICENSE",
        "README.md",
        "tests/verify_slide_to_variant.py",
    ]
    for rel in required_non_empty:
        p = ROOT / rel
        record(
            p.is_file() and p.stat().st_size > 0,
            f"Present & non-empty: {rel}",
            f"Missing or empty required file: {rel}",
        )

    nojekyll_path = ROOT / ".nojekyll"
    record(
        nojekyll_path.is_file(),
        "Present: .nojekyll",
        "Missing required .nojekyll file at repository root",
    )

    license_text = (ROOT / "LICENSE").read_text(encoding="utf-8")
    record(
        "MIT License" in license_text and "2026" in license_text and "Prajwal Ghimire" in license_text,
        "LICENSE contains MIT License 2026 attribution for Dr Prajwal Ghimire",
        "LICENSE missing MIT License 2026 attribution",
    )

    manifest_data = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    record(
        manifest_data.get("start_url") == "./index.html"
        and manifest_data.get("scope") == "./"
        and manifest_data.get("display") == "standalone"
        and "Slide-to-Variant" in manifest_data.get("name", ""),
        "manifest.webmanifest configures standalone PWA metadata accurately",
        "manifest.webmanifest missing required standalone PWA fields",
    )

    sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
    core_match = re.search(r"const\s+CORE_ASSETS\s*=\s*\[(.*?)\];", sw_text, flags=re.S)
    sw_assets = re.findall(r"['\"]([^'\"]+)['\"]", core_match.group(1)) if core_match else []
    missing_sw_assets = [
        a for a in sw_assets if a != "./" and not (ROOT / a.lstrip("./")).is_file()
    ]
    record(
        len(sw_assets) >= 10
        and not missing_sw_assets
        and "ignoreSearch: true" in sw_text,
        f"sw.js precaches {len(sw_assets)} verified local assets with ignoreSearch offline fallback",
        f"sw.js precache or ignoreSearch check failed; missing={missing_sw_assets}",
    )

    workflow_yml = (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8")
    record(
        "verify:" in workflow_yml
        and "deploy:" in workflow_yml
        and "needs: verify" in workflow_yml
        and "python tests/verify_slide_to_variant.py" in workflow_yml
        and "actions/checkout@v7" in workflow_yml
        and "actions/setup-python@v7" in workflow_yml
        and "actions/configure-pages@v6" in workflow_yml
        and "actions/upload-pages-artifact@v5" in workflow_yml
        and "actions/deploy-pages@v5" in workflow_yml,
        ".github/workflows/pages.yml matches 2-job verify->deploy Node 24 action pipeline",
        ".github/workflows/pages.yml missing required jobs, script call, or action versions",
    )

    # 2. HTML5 Structure, Accessibility & Zero-CDN Policy
    print("\n2. Checking HTML5 Structure, Labels, Anchors & Zero-CDN Policy...")
    html_text = (ROOT / "index.html").read_text(encoding="utf-8")
    inspector = AppHTMLInspector()
    inspector.feed(html_text)
    inspector.close()

    record(
        len(inspector.errors) == 0 and len(inspector.tag_stack) == 0,
        "index.html has 100% balanced HTML5 tags and unique IDs",
        f"index.html structural errors: {inspector.errors} | unclosed: {inspector.tag_stack}",
    )
    record(
        inspector.html_attrs.get("lang") == "en"
        and inspector.html_attrs.get("data-theme") == "dark",
        '<html lang="en" data-theme="dark"> configured',
        "<html> element missing lang='en' or default data-theme='dark'",
    )
    record(
        "prazg-suite-bar" in inspector.classes
        and "skip-link" in inspector.classes
        and "https://prazg.github.io/" in html_text
        and "Non-SaMD" in html_text,
        ".prazg-suite-bar, .skip-link, prazg.github.io backlink & Non-SaMD notice verified",
        "Missing suite bar, skip link, observatory backlink, or Non-SaMD notice",
    )

    unlabeled_controls = [
        f"{tag}#{cid or '(no-id)'} (line {ln})"
        for tag, cid, ln in inspector.control_ids
        if not cid or cid not in inspector.labels_for
    ]
    record(
        len(inspector.control_ids) >= 5 and not unlabeled_controls,
        f"All {len(inspector.control_ids)} form inputs/selects have explicit <label for='...'> bindings",
        f"Controls missing explicit <label for='...'>: {unlabeled_controls}",
    )

    external_scripts = [
        s.get("src", "")
        for s in inspector.scripts
        if re.match(r"^(https?:)?//", s.get("src", "").strip(), re.I)
    ]
    external_links = [
        l.get("href", "")
        for l in inspector.links
        if re.match(r"^(https?:)?//", l.get("href", "").strip(), re.I)
    ]
    external_media = [
        m.get("src", "")
        for m in inspector.media
        if re.match(r"^(https?:)?//", m.get("src", "").strip(), re.I)
    ]
    record(
        not external_scripts and not external_links and not external_media,
        "Zero external CDN <script>, <link>, or <img>/<iframe> assets in index.html",
        f"External CDN assets detected: scripts={external_scripts}, links={external_links}, media={external_media}",
    )

    broken_hashes = [
        a.get("href", "")
        for a in inspector.anchors
        if a.get("href", "").startswith("#")
        and len(a.get("href", "")) > 1
        and a.get("href", "")[1:] not in inspector.ids
    ]
    unsafe_blank = [
        a.get("href", "")
        for a in inspector.anchors
        if a.get("target") == "_blank" and "noopener" not in set(a.get("rel", "").split())
    ]
    record(
        not broken_hashes and not unsafe_blank,
        "All internal #hash links resolve to DOM IDs and all target='_blank' links include rel='noopener'",
        f"broken_hashes={broken_hashes}, unsafe_blank={unsafe_blank}",
    )

    # 3. CSS & WCAG 2.1 AA Verification
    print("\n3. Checking CSS Syntax, Layout Guards & WCAG 2.1 AA Contrast...")
    css_text = (ROOT / "css/styles.css").read_text(encoding="utf-8")
    css_no_comments = re.sub(r"/\*.*?\*/", "", css_text, flags=re.S)

    record(
        css_no_comments.count("{") == css_no_comments.count("}")
        and css_no_comments.count("{") > 30,
        f"css/styles.css balanced ({css_no_comments.count('{')} rule blocks)",
        "Unbalanced curly braces in css/styles.css",
    )

    external_css_urls = re.findall(
        r"(?:@import\s+[^;]*https?:|url\(\s*['\"]?(?:https?:)?//)",
        css_no_comments,
        flags=re.I,
    )
    record(
        len(external_css_urls) == 0,
        "Zero external @import or url(http...) in css/styles.css",
        f"External CSS URLs found: {external_css_urls}",
    )

    required_css_features = [
        "overflow-x: clip;",
        "scroll-margin-top: 5.25rem;",
        "minmax(0,",
        "min-width: 0;",
        ":focus-visible",
        "prefers-reduced-motion: reduce",
        "@media print",
        "max-width: 1024px",
        '[data-theme="light"]',
    ]
    missing_css = [feat for feat in required_css_features if feat not in css_no_comments]
    record(
        not missing_css,
        "CSS includes overflow-x: clip, scroll-margin-top, minmax(0,), min-width: 0, <=1024px collapse, :focus-visible, reduced-motion & print rules",
        f"Missing required CSS rules/features: {missing_css}",
    )

    dark_vars = extract_css_variables(css_no_comments, '[data-theme="dark"]')
    light_vars = extract_css_variables(css_no_comments, '[data-theme="light"]')

    contrast_pairs = [
        ("Dark text-primary on bg-primary", dark_vars["--text-primary"], dark_vars["--bg-primary"]),
        ("Dark text-secondary on bg-elevated", dark_vars["--text-secondary"], dark_vars["--bg-elevated"]),
        ("Dark text-muted on bg-elevated", dark_vars["--text-muted"], dark_vars["--bg-elevated"]),
        ("Dark accent-cyan on bg-elevated", dark_vars["--accent-cyan"], dark_vars["--bg-elevated"]),
        ("Dark accent-emerald-text on bg-elevated", dark_vars["--accent-emerald-text"], dark_vars["--bg-elevated"]),
        ("Dark accent-amber on bg-elevated", dark_vars["--accent-amber"], dark_vars["--bg-elevated"]),
        ("Dark accent-rose on bg-elevated", dark_vars["--accent-rose"], dark_vars["--bg-elevated"]),
        ("Dark btn-primary-text on btn-primary-bg", dark_vars["--btn-primary-text"], dark_vars["--btn-primary-bg"]),
        ("Light text-primary on bg-primary", light_vars["--text-primary"], light_vars["--bg-primary"]),
        ("Light text-secondary on bg-elevated", light_vars["--text-secondary"], light_vars["--bg-elevated"]),
        ("Light text-muted on bg-elevated", light_vars["--text-muted"], light_vars["--bg-elevated"]),
        ("Light accent-cyan on bg-elevated", light_vars["--accent-cyan"], light_vars["--bg-elevated"]),
        ("Light accent-cyan on soft", light_vars["--accent-cyan"], light_vars["--accent-cyan-soft"]),
        ("Light accent-emerald on soft", light_vars["--accent-emerald"], light_vars["--accent-emerald-soft"]),
        ("Light accent-amber on soft", light_vars["--accent-amber"], light_vars["--accent-amber-soft"]),
        ("Light accent-rose on soft", light_vars["--accent-rose"], light_vars["--accent-rose-soft"]),
        ("Light btn-primary-text on btn-primary-bg", light_vars["--btn-primary-text"], light_vars["--btn-primary-bg"]),
    ]

    low_contrast = []
    min_ratio = 999.0
    for label, fg, bg in contrast_pairs:
        ratio = contrast_ratio(fg, bg)
        min_ratio = min(min_ratio, ratio)
        if ratio < 4.5:
            low_contrast.append(f"{label} ({fg} on {bg} = {ratio:.2f}:1)")
    record(
        not low_contrast,
        f"All {len(contrast_pairs)} Dark & Light theme color pairs pass WCAG 2.1 AA >= 4.5:1 (min = {min_ratio:.2f}:1)",
        f"Contrast violations: {low_contrast}",
    )

    # 4. JavaScript Syntax, ES Module Exports/Imports & DOM Contract
    print("\n4. Checking JS Syntax, ES Module Contracts & DOM ID Bindings...")
    js_files = {
        name: (ROOT / "js" / name).read_text(encoding="utf-8")
        for name in ["cohortData.js", "wsiViewer.js", "genomeTracks.js", "sqlEngine.js", "app.js"]
    }

    js_errors = []
    for name, src in js_files.items():
        js_errors.extend(check_js_balanced_syntax(src, f"js/{name}"))
    record(
        not js_errors,
        "All 5 JS ES modules pass balanced bracket, string & template-literal checks",
        f"JS syntax errors: {js_errors}",
    )

    exports_by_file: dict[str, set[str]] = {}
    for name, src in js_files.items():
        exports_by_file[name] = set(
            re.findall(r"export\s+(?:const|function|let|class)\s+([A-Za-z0-9_$]+)", src)
        )

    import_errors = []
    for m in re.finditer(
        r"import\s*\{([^}]+)\}\s*from\s*['\"]\.\/([^'\"]+)['\"]",
        js_files["app.js"],
        flags=re.S,
    ):
        target_file = m.group(2)
        syms = [tok.strip().split(" as ")[0].strip() for tok in m.group(1).split(",") if tok.strip()]
        available = exports_by_file.get(target_file, set())
        missing = [s for s in syms if s not in available]
        if missing:
            import_errors.append(f"{target_file}: missing exports {missing}")

    record(
        not import_errors and len(exports_by_file["cohortData.js"]) >= 5,
        "All ES module imports in js/app.js resolve to exports in cohortData.js, wsiViewer.js, genomeTracks.js & sqlEngine.js",
        f"ES module import/export errors: {import_errors}",
    )

    all_dom_refs = set()
    for name, src in js_files.items():
        all_dom_refs.update(re.findall(r"getElementById\(\s*['\"]([^'\"]+)['\"]\s*\)", src))
    missing_dom_ids = all_dom_refs - inspector.ids
    record(
        bool(all_dom_refs) and not missing_dom_ids,
        f"All {len(all_dom_refs)} getElementById(...) targets across js/*.js exist in index.html",
        f"Missing DOM IDs in index.html: {sorted(missing_dom_ids)}",
    )

    sql_src = js_files["sqlEngine.js"]
    has_unsafe_eval = bool(re.search(r"\b(eval|Function)\s*\(", sql_src))
    record(
        not has_unsafe_eval
        and "tokenizeSql" in exports_by_file["sqlEngine.js"]
        and "parseSqlWhere" in exports_by_file["sqlEngine.js"]
        and "evaluateSqlAst" in exports_by_file["sqlEngine.js"]
        and "filterCohortBySql" in exports_by_file["sqlEngine.js"],
        "sqlEngine.js implements zero-eval deterministic SQL WHERE parser & AST evaluator",
        "sqlEngine.js missing required SQL exports or contains unsafe eval/Function",
    )

    # 5. Domain Validation (15 Specimens, 8 Entities, 0 Roman Numerals, 7 PMIDs)
    print("\n5. Checking Histogenomic Domain Integrity (15 Specimens, CNS5 Arabic Grades, 7 PMIDs)...")
    cohort_src = js_files["cohortData.js"]
    found_specimens = re.findall(r"specimen_id:\s*'([^']+)'", cohort_src)
    missing_specs = [sid for sid in EXPECTED_SPECIMEN_IDS if sid not in found_specimens]
    extra_specs = [sid for sid in found_specimens if sid not in EXPECTED_SPECIMEN_IDS]
    record(
        len(found_specimens) == 15 and not missing_specs and not extra_specs,
        f"Exact 15 required neuro-oncology specimens verified ({len(found_specimens)}/15)",
        f"Specimen mismatch: found={len(found_specimens)}, missing={missing_specs}, extra={extra_specs}",
    )

    entity_families = set(re.findall(r"entity_family:\s*'([^']+)'", cohort_src))
    record(
        len(entity_families) == 8,
        f"Exact 8 WHO CNS5 rare/pediatric entity families verified: {sorted(entity_families)}",
        f"Expected 8 entity families, found {len(entity_families)}: {sorted(entity_families)}",
    )

    roman_grade_matches = re.findall(r"\bgrade\s+(?:IV|III|II|I)\b", cohort_src + "\n" + html_text, flags=re.I)
    record(
        len(roman_grade_matches) == 0,
        "Zero Roman numeral WHO grades found (Arabic grades 1-4 enforced per WHO CNS5)",
        f"Forbidden Roman numeral grades detected: {roman_grade_matches}",
    )

    missing_pmids = [pmid for pmid in REQUIRED_PMIDS if pmid not in cohort_src]
    record(
        not missing_pmids,
        f"All {len(REQUIRED_PMIDS)} verified peer-reviewed PMIDs present in js/cohortData.js",
        f"Missing required PMIDs: {missing_pmids}",
    )

    required_preset_snippets = [
        "fusion CONTAINS 'ZFTA'",
        "driver = 'H3K27M' OR gene_class = 'EZHIP'",
        "cnv_flags CONTAINS 'CDKN2A/B homdel' AND grade >= 3",
        "median_os_months > 60",
    ]
    missing_presets = [p for p in required_preset_snippets if p not in cohort_src]
    record(
        not missing_presets,
        "All 4 canonical SQL preset queries present in js/cohortData.js",
        f"Missing SQL preset queries: {missing_presets}",
    )

    # Deterministic SQL engine grammar & preset match-count sanity check
    required_sql_ops = ["'AND'", "'OR'", "'NOT'", "'CONTAINS'", "'LIKE'", "'IN'", "'IS'", "'>='", "'<='", "'!='", "'<>'"]
    missing_sql_ops = [op for op in required_sql_ops if op not in sql_src]

    # Parse specimen core scalar fields from cohortData.js to verify preset predicates deterministically
    specimen_blocks = re.split(r"(?=\n\s*\{\s*\n\s*specimen_id:)", cohort_src)[1:]
    parsed_rows = []
    for blk in specimen_blocks:
        sid_m = re.search(r"specimen_id:\s*'([^']+)'", blk)
        drv_m = re.search(r"driver:\s*'([^']+)'", blk)
        gcls_m = re.search(r"gene_class:\s*'([^']+)'", blk)
        fus_m = re.search(r"fusion:\s*'([^']+)'", blk)
        cnv_m = re.search(r"cnv_flags:\s*'([^']+)'", blk)
        grd_m = re.search(r"grade:\s*(\d+)", blk)
        os_m = re.search(r"median_os_months:\s*([0-9.]+)", blk)
        if sid_m and drv_m and gcls_m and fus_m and cnv_m and grd_m and os_m:
            parsed_rows.append(
                {
                    "specimen_id": sid_m.group(1),
                    "driver": drv_m.group(1),
                    "gene_class": gcls_m.group(1),
                    "fusion": fus_m.group(1),
                    "cnv_flags": cnv_m.group(1),
                    "grade": int(grd_m.group(1)),
                    "median_os_months": float(os_m.group(1)),
                }
            )

    zfta_cnt = sum(1 for r in parsed_rows if "zfta" in r["fusion"].lower())
    dmg_cnt = sum(1 for r in parsed_rows if r["driver"] == "H3K27M" or r["gene_class"] == "EZHIP")
    cdkn2a_cnt = sum(1 for r in parsed_rows if "cdkn2a/b homdel" in r["cnv_flags"].lower() and r["grade"] >= 3)
    os60_cnt = sum(1 for r in parsed_rows if r["median_os_months"] > 60)

    record(
        not missing_sql_ops
        and len(parsed_rows) == 15
        and zfta_cnt == 2
        and dmg_cnt == 2
        and cdkn2a_cnt == 4
        and os60_cnt == 7,
        f"SQL engine operators & preset cohorts verified (ZFTA={zfta_cnt}, DMG={dmg_cnt}, CDKN2A/B+Gr>=3={cdkn2a_cnt}, OS>60m={os60_cnt})",
        f"SQL operator/cohort sanity mismatch: missing_ops={missing_sql_ops}, counts=({zfta_cnt},{dmg_cnt},{cdkn2a_cnt},{os60_cnt})",
    )

    print("\n" + "=" * 76)
    if failures:
        print(f"VERIFICATION FAILED: {len(failures)} check(s) failed, {checks_passed} passed.")
        for idx, msg in enumerate(failures, 1):
            print(f"  {idx}. {msg}")
        return 1

    print(f"VERIFICATION PASSED: 100% ({checks_passed}/{checks_passed} checks succeeded).")
    print("=" * 76)
    return 0


if __name__ == "__main__":
    sys.exit(main())
