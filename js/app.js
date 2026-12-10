/**
 * Slide-to-Variant — Main Application Controller
 * Synchronizes SQL + Morphology × Driver Cohort Deck, Virtual H&E/IHC WSI Microscope,
 * 4 SVG Genomic/Survival Tracks, Differential Matrix & Printable Tumor-Board Card.
 */

import {
  SPECIMEN_COHORT,
  MORPHOLOGY_PATTERNS,
  GENOMIC_DRIVERS,
  SQL_PRESETS,
  VERIFIED_REFERENCES
} from './cohortData.js';
import { filterCohortBySql } from './sqlEngine.js';
import { createWsiViewer } from './wsiViewer.js';
import {
  renderCnvTrack,
  renderFusionTrack,
  renderLollipopTrack,
  renderKaplanMeierTrack,
  computeKmSummary
} from './genomeTracks.js';

const THEME_STORAGE_KEY = 'slide-to-variant-theme';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function normalizeImportedRecord(raw, idx) {
  const id = String(raw.specimen_id || raw.Tumor_Sample_Barcode || raw.sample_id || `CUSTOM-SPEC-${idx + 1}`).trim();
  const gene = String(raw.driver || raw.Hugo_Symbol || raw.gene || 'Custom Driver').trim();
  const gradeVal = Number(raw.grade || 3);
  const grade = Number.isFinite(gradeVal) && gradeVal >= 1 && gradeVal <= 4 ? Math.round(gradeVal) : 3;
  const osVal = Number(raw.median_os_months ?? raw.os_months ?? 48);
  const osMonths = Number.isFinite(osVal) && osVal >= 0 ? osVal : 48;

  return {
    specimen_id: id,
    source: 'User Imported Cohort (Browser-Local)',
    entity: String(raw.entity || raw.diagnosis || `${gene}-altered CNS tumor`).trim(),
    entity_family: String(raw.entity_family || 'Custom Imported').trim(),
    grade,
    age_years: Number(raw.age_years || 12),
    sex: String(raw.sex || 'U'),
    location: String(raw.location || 'CNS (Imported Profile)').trim(),
    morphology: String(raw.morphology || 'Custom Imported Histopathology').trim(),
    morphology_tag: String(raw.morphology_tag || 'Pseudorosettes'),
    morphologyArchetype: String(raw.morphologyArchetype || 'diffuse_infiltrative'),
    driver: gene,
    gene_class: String(raw.gene_class || gene),
    driver_tag: String(raw.driver_tag || 'BRAF / FGFR1 / MYB'),
    fusion: String(raw.fusion || 'None (Imported)').trim(),
    cnv_flags: String(raw.cnv_flags || 'Balanced / Not specified').trim(),
    ihc: String(raw.ihc || 'Custom IHC panel').trim(),
    methylation_class: String(raw.methylation_class || 'Custom / Unclassified').trim(),
    median_os_months: osMonths,
    os_months: osMonths,
    os_event: Number(raw.os_event ?? 0) === 1 ? 1 : 0,
    purity_pct: Number(raw.purity_pct || 80),
    max_vaf_pct: Number(raw.max_vaf_pct || raw.vaf || 45),
    clinical_note: String(raw.clinical_note || `Browser-local imported profile for ${id} (${gene}).`).trim(),
    stains: Array.isArray(raw.stains) && raw.stains.length
      ? raw.stains
      : [
          { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Imported specimen virtual H&E view.' },
          { id: 'IHC+', label: `${gene} Marker (Simulated +)`, mode: 'nuclear_pos', summary: `Simulated nuclear reactivity for ${gene}.` }
        ],
    rois: Array.isArray(raw.rois) && raw.rois.length
      ? raw.rois
      : [{ id: 'roi-1', title: 'Primary Tumor Core', x: 0.5, y: 0.5, zoom: 20, description: 'Imported specimen primary region.', stainHint: 'H&E' }],
    cnvSegments: Array.isArray(raw.cnvSegments) ? raw.cnvSegments : [],
    fusionModel: raw.fusionModel || {
      type: 'snv_cnv',
      title: `${gene} Imported Variant Profile`,
      chr: String(raw.Chromosome ? `chr${raw.Chromosome}:${raw.Start_Position || ''}` : 'Imported Locus'),
      mechanism: String(raw.HGVSp_Short || raw.Variant_Classification || `${gene} somatic variant`).trim(),
      badgeLeft: 'Local Import',
      badgeRight: gene
    },
    proteinLength: Number(raw.proteinLength || 600),
    proteinGene: `${gene}`,
    proteinDomains: Array.isArray(raw.proteinDomains)
      ? raw.proteinDomains
      : [{ name: `${gene} Functional Domain`, start: 120, end: 460, color: 'cyan' }],
    variants: Array.isArray(raw.variants) && raw.variants.length
      ? raw.variants
      : [
          {
            gene,
            aaPos: 280,
            hgvs_c: String(raw.HGVSc || raw.hgvs_c || 'Imported variant'),
            hgvs_p: String(raw.HGVSp_Short || raw.hgvs_p || gene),
            coord: String(raw.Chromosome ? `chr${raw.Chromosome}:${raw.Start_Position || '?'}` : 'GRCh38'),
            rsid: String(raw.dbSNP_RS || 'Imported'),
            vaf: Number(raw.vaf || raw.max_vaf_pct || 45),
            vclass: String(raw.Variant_Classification || 'Missense'),
            tier: 'Browser-Local Imported Record'
          }
        ]
  };
}

function parseDelimitedCohort(text, delimiter) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
  if (lines.length < 2) {
    throw new Error('File must contain a header row and at least one specimen row.');
  }
  const headers = lines[0].split(delimiter).map((h) => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map((line, idx) => {
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? '';
    });
    return normalizeImportedRecord(obj, idx);
  });
}

function buildMafTsv(rows) {
  const header = [
    'Tumor_Sample_Barcode',
    'Hugo_Symbol',
    'WHO_CNS5_Entity',
    'CNS_WHO_Grade',
    'Chromosome_Position',
    'HGVSp_Short',
    'Variant_Classification',
    'Fusion',
    'CNV_Flags',
    'IHC_Profile',
    'Methylation_Class',
    'VAF_Pct',
    'Purity_Pct',
    'Median_OS_Months',
    'OS_Event'
  ].join('\t');

  const body = rows.map((r) => {
    const v = (r.variants && r.variants[0]) || {};
    return [
      r.specimen_id,
      v.gene || r.gene_class || r.driver,
      r.entity,
      `Grade ${r.grade}`,
      v.coord || 'GRCh38',
      v.hgvs_p || r.driver,
      v.vclass || 'Structural',
      r.fusion,
      r.cnv_flags,
      r.ihc,
      r.methylation_class,
      v.vaf ?? r.max_vaf_pct,
      r.purity_pct,
      r.median_os_months,
      r.os_event
    ]
      .map((cell) => String(cell ?? '').replace(/\t|\r|\n/g, ' '))
      .join('\t');
  });

  return `${header}\n${body.join('\n')}\n`;
}

function buildCsv(rows) {
  const header = 'specimen_id,entity,grade,morphology,driver,fusion,cnv_flags,ihc,methylation_class,median_os_months,os_event';
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [
      r.specimen_id,
      r.entity,
      r.grade,
      r.morphology,
      r.driver,
      r.fusion,
      r.cnv_flags,
      r.ihc,
      r.methylation_class,
      r.median_os_months,
      r.os_event
    ]
      .map(esc)
      .join(',')
  );
  return `${header}\n${lines.join('\n')}\n`;
}

function buildMarkdownSummary(specimen) {
  const variantsText = (specimen.variants || [])
    .map((v) => `- **${v.gene}**: \`${v.hgvs_c}\` / \`${v.hgvs_p}\` (${v.coord}, ${v.rsid}, VAF ${v.vaf}%, ${v.tier})`)
    .join('\n');

  return `# Tumor-Board Histogenomic Summary — ${specimen.specimen_id}

- **WHO CNS5 Integrated Diagnosis:** ${specimen.entity} (CNS WHO grade ${specimen.grade})
- **Patient Context:** ${specimen.age_years}y ${specimen.sex} · ${specimen.location}
- **Histopathology Pattern:** ${specimen.morphology}
- **Immunohistochemistry (IHC):** ${specimen.ihc}
- **Primary Molecular Driver / Fusion:** ${specimen.driver} | ${specimen.fusion}
- **Copy-Number & Chromosomal Alterations:** ${specimen.cnv_flags}
- **DNA Methylation Classification:** ${specimen.methylation_class}
- **Clinical Survival & Tumor Purity:** OS ${specimen.median_os_months} months (${specimen.os_event === 1 ? 'Event' : 'Censored'}) · Purity ${specimen.purity_pct}%

## Key Alterations
${variantsText}

## Molecular Pathology Interpretation
${specimen.clinical_note}

---
*Generated locally by Slide-to-Variant (Zero-PHI · Non-SaMD Research & Educational Explorer).*
`;
}

function initApp() {
  // DOM references
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleLabel = document.getElementById('theme-toggle-label');
  const themeToggleIcon = document.getElementById('theme-toggle-icon');

  const kpiSpecimensVal = document.getElementById('kpi-specimens-val');

  const sqlInput = document.getElementById('sql-input');
  const sqlRunBtn = document.getElementById('sql-run-btn');
  const sqlClearBtn = document.getElementById('sql-clear-btn');
  const sqlPresetsEl = document.getElementById('sql-presets');
  const sqlStatusEl = document.getElementById('sql-status');

  const morphGroupEl = document.getElementById('morphology-filter-group');
  const driverGroupEl = document.getElementById('driver-filter-group');
  const cohortImportInput = document.getElementById('cohort-import-input');
  const cohortResetBtn = document.getElementById('cohort-reset-btn');
  const exportTsvBtn = document.getElementById('export-tsv-btn');
  const exportCsvBtn = document.getElementById('export-csv-btn');
  const exportJsonBtn = document.getElementById('export-json-btn');
  const cohortMatchCount = document.getElementById('cohort-match-count');
  const specimenListEl = document.getElementById('specimen-list');

  const activeBannerId = document.getElementById('active-specimen-id');
  const activeBannerEntity = document.getElementById('active-specimen-entity');
  const activeBannerBadges = document.getElementById('active-specimen-badges');

  const stainSelect = document.getElementById('stain-select');
  const stainSummary = document.getElementById('stain-summary');
  const zoom2xBtn = document.getElementById('zoom-2x-btn');
  const zoom10xBtn = document.getElementById('zoom-10x-btn');
  const zoom20xBtn = document.getElementById('zoom-20x-btn');
  const zoom40xBtn = document.getElementById('zoom-40x-btn');
  const zoomResetBtn = document.getElementById('zoom-reset-btn');
  const wsiCanvas = document.getElementById('wsi-canvas');
  const wsiMinimap = document.getElementById('wsi-minimap');
  const zoomReadout = document.getElementById('zoom-readout');
  const scaleBarLabel = document.getElementById('scale-bar-label');
  const scaleBarLine = document.getElementById('scale-bar-line');
  const wsiRoiPins = document.getElementById('wsi-roi-pins');
  const wsiDropzone = document.getElementById('wsi-dropzone');
  const localSlideInput = document.getElementById('local-slide-input');
  const clearSlideBtn = document.getElementById('clear-slide-btn');
  const iiifUrlInput = document.getElementById('iiif-url-input');
  const loadIiifBtn = document.getElementById('load-iiif-btn');
  const iiifStatusEl = document.getElementById('iiif-status');

  const cnvTrackSvg = document.getElementById('cnv-track-svg');
  const cnvDetailBox = document.getElementById('cnv-detail-box');
  const fusionTrackSvg = document.getElementById('fusion-track-svg');
  const lollipopTrackSvg = document.getElementById('lollipop-track-svg');
  const variantDetailBox = document.getElementById('variant-detail-box');
  const kmTrackSvg = document.getElementById('km-track-svg');
  const kmSummaryBox = document.getElementById('km-summary-box');

  const diffTable = document.getElementById('differential-table');
  const diffTableBody = document.getElementById('differential-table-body');

  const tbCard = document.getElementById('tumor-board-card');
  const printCardBtn = document.getElementById('print-card-btn');
  const copyMdBtn = document.getElementById('copy-md-btn');
  const copyStatusEl = document.getElementById('copy-status');
  const tbSpecimenId = document.getElementById('tb-specimen-id');
  const tbDiagnosis = document.getElementById('tb-diagnosis');
  const tbDemographics = document.getElementById('tb-demographics');
  const tbMorphology = document.getElementById('tb-morphology');
  const tbIhc = document.getElementById('tb-ihc');
  const tbGenomics = document.getElementById('tb-genomics');
  const tbCnv = document.getElementById('tb-cnv');
  const tbMethylation = document.getElementById('tb-methylation');
  const tbSurvival = document.getElementById('tb-survival');
  const tbClinicalNote = document.getElementById('tb-clinical-note');
  const tbSnapshotImg = document.getElementById('tb-snapshot-img');

  const referencesList = document.getElementById('references-list');

  // Application state
  const state = {
    allSpecimens: SPECIMEN_COHORT.slice(),
    filteredSpecimens: SPECIMEN_COHORT.slice(),
    selectedSpecimenId: SPECIMEN_COHORT[0].specimen_id,
    selectedVariantIdx: 0,
    activeRoiId: null,
    morphologyFilter: 'ALL',
    driverFilter: 'ALL',
    sqlQuery: '',
    sqlError: null
  };

  // 1. Theme Toggle
  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
    const isLight = resolved === 'light';
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
    themeToggleBtn.setAttribute('aria-label', isLight ? 'Switch to dark obsidian-navy theme' : 'Switch to light ivory-slate theme');
    themeToggleLabel.textContent = isLight ? 'Dark Theme' : 'Light Theme';
    themeToggleIcon.innerHTML = isLight
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/><line x1="4.9" y1="19.1" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.1" y2="4.9"/></svg>';
  }

  let initialTheme = 'dark';
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') initialTheme = stored;
  } catch (_) {
    initialTheme = 'dark';
  }
  applyTheme(initialTheme);

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  // 2. WSI Viewer Initialization
  const wsiViewer = createWsiViewer({
    canvas: wsiCanvas,
    minimapCanvas: wsiMinimap,
    onViewChange: ({ zoom, scaleBar, stainId, externalLabel }) => {
      zoomReadout.textContent = externalLabel
        ? `${zoom.toFixed(1)}x · ${externalLabel}`
        : `${zoom.toFixed(1)}x · ${stainId}`;
      scaleBarLabel.textContent = `${scaleBar.um} μm`;
      scaleBarLine.style.width = `${scaleBar.px}px`;
    },
    onExternalStatus: ({ ok, message }) => {
      iiifStatusEl.textContent = message;
      iiifStatusEl.className = `iiif-status ${ok ? 'is-ok' : 'is-error'}`;
    }
  });

  // 3. Render Facets & SQL Presets
  function renderFacetPills() {
    morphGroupEl.innerHTML = MORPHOLOGY_PATTERNS.map((item) => {
      const pressed = state.morphologyFilter === item.id;
      return `<button type="button" class="filter-pill" data-morph-id="${escapeHtml(item.id)}" aria-pressed="${pressed}">${escapeHtml(item.label)}</button>`;
    }).join('');

    driverGroupEl.innerHTML = GENOMIC_DRIVERS.map((item) => {
      const pressed = state.driverFilter === item.id;
      return `<button type="button" class="filter-pill" data-driver-id="${escapeHtml(item.id)}" aria-pressed="${pressed}">${escapeHtml(item.label)}</button>`;
    }).join('');

    sqlPresetsEl.innerHTML =
      '<span class="sql-presets-label">1-Click SQL Presets:</span>' +
      SQL_PRESETS.map((p) => {
        const pressed = state.sqlQuery.trim() === p.sql;
        return `<button type="button" class="sql-preset-btn" data-sql="${escapeHtml(p.sql)}" aria-pressed="${pressed}">${escapeHtml(p.label)}</button>`;
      }).join('');
  }

  morphGroupEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-morph-id]');
    if (!btn) return;
    state.morphologyFilter = btn.getAttribute('data-morph-id');
    applyFilters();
  });

  driverGroupEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-driver-id]');
    if (!btn) return;
    state.driverFilter = btn.getAttribute('data-driver-id');
    applyFilters();
  });

  sqlPresetsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-sql]');
    if (!btn) return;
    const presetSql = btn.getAttribute('data-sql') || '';
    sqlInput.value = presetSql;
    state.sqlQuery = presetSql;
    applyFilters();
  });

  sqlRunBtn.addEventListener('click', () => {
    state.sqlQuery = sqlInput.value;
    applyFilters();
  });

  sqlInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      state.sqlQuery = sqlInput.value;
      applyFilters();
    }
  });

  sqlClearBtn.addEventListener('click', () => {
    sqlInput.value = '';
    state.sqlQuery = '';
    state.morphologyFilter = 'ALL';
    state.driverFilter = 'ALL';
    state.sqlError = null;
    applyFilters();
  });

  // 4. Filter Pipeline
  function applyFilters() {
    let subset = state.allSpecimens.slice();

    if (state.morphologyFilter !== 'ALL') {
      subset = subset.filter((s) => s.morphology_tag === state.morphologyFilter);
    }
    if (state.driverFilter !== 'ALL') {
      subset = subset.filter((s) => s.driver_tag === state.driverFilter);
    }

    const sqlResult = filterCohortBySql(subset, state.sqlQuery);
    if (sqlResult.error) {
      state.sqlError = sqlResult.error;
      sqlStatusEl.textContent = `SQL Syntax Error: ${sqlResult.error}`;
      sqlStatusEl.className = 'sql-status-banner is-error';
      renderFacetPills();
      return;
    }

    state.sqlError = null;
    state.filteredSpecimens = sqlResult.matches;

    if (state.sqlQuery.trim()) {
      sqlStatusEl.textContent = `SQL WHERE "${sqlResult.normalizedSql}" -> matched ${state.filteredSpecimens.length} of ${state.allSpecimens.length} specimens.`;
      sqlStatusEl.className = 'sql-status-banner is-ok';
    } else {
      sqlStatusEl.textContent = `Showing ${state.filteredSpecimens.length} of ${state.allSpecimens.length} synchronized CNS5 specimens. Enter a SQL WHERE predicate or click a facet pill.`;
      sqlStatusEl.className = 'sql-status-banner';
    }

    kpiSpecimensVal.textContent = String(state.allSpecimens.length);
    cohortMatchCount.textContent = `${state.filteredSpecimens.length} / ${state.allSpecimens.length} specimens matching`;

    if (
      state.filteredSpecimens.length > 0 &&
      !state.filteredSpecimens.some((s) => s.specimen_id === state.selectedSpecimenId)
    ) {
      state.selectedSpecimenId = state.filteredSpecimens[0].specimen_id;
    }

    renderFacetPills();
    renderSpecimenStrip();
    renderDifferentialTable();
    renderSelectedSpecimen();
  }

  function renderSpecimenStrip() {
    if (state.filteredSpecimens.length === 0) {
      specimenListEl.innerHTML =
        '<div class="sql-status-banner is-error">No specimens match the combined SQL and facet filters. Click Clear to reset filters.</div>';
      return;
    }

    specimenListEl.innerHTML = state.filteredSpecimens
      .map((s) => {
        const selected = s.specimen_id === state.selectedSpecimenId;
        return `
          <button type="button" class="specimen-chip" data-specimen-id="${escapeHtml(s.specimen_id)}" aria-selected="${selected}">
            <span class="specimen-chip-top">
              <span>${escapeHtml(s.specimen_id)}</span>
              <span class="badge badge--cyan">Gr ${s.grade}</span>
            </span>
            <span class="specimen-chip-entity" title="${escapeHtml(s.entity)}">${escapeHtml(s.entity)}</span>
            <span class="specimen-chip-meta">${escapeHtml(s.driver)} · OS ${s.median_os_months}m</span>
          </button>
        `;
      })
      .join('');
  }

  specimenListEl.addEventListener('click', (ev) => {
    const chip = ev.target.closest('[data-specimen-id]');
    if (!chip) return;
    selectSpecimen(chip.getAttribute('data-specimen-id'));
  });

  function renderDifferentialTable() {
    if (state.filteredSpecimens.length === 0) {
      diffTableBody.innerHTML =
        '<tr><td colspan="8">No matching specimens in active filter set.</td></tr>';
      return;
    }

    diffTableBody.innerHTML = state.filteredSpecimens
      .map((s) => {
        const selected = s.specimen_id === state.selectedSpecimenId;
        const statusTxt = s.os_event === 1 ? 'Event' : 'Censored';
        return `
          <tr data-specimen-id="${escapeHtml(s.specimen_id)}" aria-selected="${selected}" tabindex="0">
            <td><strong>${escapeHtml(s.specimen_id)}</strong></td>
            <td>${escapeHtml(s.entity)}</td>
            <td><span class="badge badge--cyan">Grade ${s.grade}</span></td>
            <td>${escapeHtml(s.morphology)}</td>
            <td><code>${escapeHtml(s.driver)}</code><br /><small>${escapeHtml(s.fusion)}</small></td>
            <td>${escapeHtml(s.cnv_flags)}</td>
            <td>${escapeHtml(s.ihc)}</td>
            <td><strong>${s.median_os_months} mo</strong><br /><small>${statusTxt} · ${escapeHtml(s.methylation_class)}</small></td>
          </tr>
        `;
      })
      .join('');
  }

  diffTable.addEventListener('click', (ev) => {
    const row = ev.target.closest('tr[data-specimen-id]');
    if (!row) return;
    selectSpecimen(row.getAttribute('data-specimen-id'));
  });

  diffTable.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      const row = ev.target.closest('tr[data-specimen-id]');
      if (!row) return;
      ev.preventDefault();
      selectSpecimen(row.getAttribute('data-specimen-id'));
    }
  });

  function selectSpecimen(specimenId) {
    if (!specimenId) return;
    state.selectedSpecimenId = specimenId;
    state.selectedVariantIdx = 0;
    state.activeRoiId = null;
    renderSpecimenStrip();
    renderDifferentialTable();
    renderSelectedSpecimen();
  }

  function updateVariantDetail(specimen, idx) {
    const variants = specimen.variants || [];
    const v = variants[idx] || variants[0];
    if (!v) {
      variantDetailBox.textContent = 'No somatic variants catalogued for this specimen.';
      return;
    }
    variantDetailBox.innerHTML = `
      <strong>${escapeHtml(v.gene)}</strong> · <code>${escapeHtml(v.hgvs_c)}</code> · <code>${escapeHtml(v.hgvs_p)}</code><br />
      GRCh38: ${escapeHtml(v.coord)} · Ref: ${escapeHtml(v.rsid)} · VAF ${v.vaf}% (Tumor Purity ${specimen.purity_pct}%) · <strong>${escapeHtml(v.tier)}</strong>
    `;
  }

  function updateTumorBoardCard(specimen) {
    tbSpecimenId.textContent = `${specimen.specimen_id} · ${specimen.source}`;
    tbDiagnosis.textContent = `${specimen.entity} (CNS WHO grade ${specimen.grade})`;
    tbDemographics.textContent = `${specimen.age_years}y ${specimen.sex} · ${specimen.location}`;
    tbMorphology.textContent = specimen.morphology;
    tbIhc.textContent = specimen.ihc;
    tbGenomics.textContent = `${specimen.driver} | ${specimen.fusion}`;
    tbCnv.textContent = specimen.cnv_flags;
    tbMethylation.textContent = specimen.methylation_class;
    tbSurvival.textContent = `${specimen.median_os_months} months (${specimen.os_event === 1 ? 'Event' : 'Censored'}) · Purity ${specimen.purity_pct}% · Max VAF ${specimen.max_vaf_pct}%`;
    tbClinicalNote.textContent = specimen.clinical_note;

    const snapUrl = wsiViewer.renderSnapshotDataUrl();
    if (snapUrl) {
      tbSnapshotImg.src = snapUrl;
      tbSnapshotImg.alt = `Microscopy snapshot for ${specimen.specimen_id} (${specimen.morphology})`;
    }
  }

  function renderSelectedSpecimen() {
    const specimen =
      state.allSpecimens.find((s) => s.specimen_id === state.selectedSpecimenId) ||
      state.allSpecimens[0];
    if (!specimen) return;

    // Banner
    activeBannerId.textContent = specimen.specimen_id;
    activeBannerEntity.textContent = specimen.entity;
    activeBannerBadges.innerHTML = `
      <span class="badge badge--cyan">CNS WHO grade ${specimen.grade}</span>
      <span class="badge badge--emerald">${escapeHtml(specimen.driver)}</span>
      <span class="badge badge--amber">${escapeHtml(specimen.location)}</span>
      <span class="badge badge--rose">OS ${specimen.median_os_months}m (${specimen.os_event === 1 ? 'Event' : 'Censored'})</span>
    `;

    // Stain switcher
    const stains = specimen.stains || [];
    stainSelect.innerHTML = stains
      .map((st) => `<option value="${escapeHtml(st.id)}">${escapeHtml(st.label)}</option>`)
      .join('');
    stainSummary.textContent = (stains[0] && stains[0].summary) || '';

    // ROI pins
    const rois = specimen.rois || [];
    wsiRoiPins.innerHTML = rois
      .map((roi, idx) => {
        const active = state.activeRoiId === roi.id;
        return `
          <button type="button" class="roi-pin-btn" data-roi-id="${escapeHtml(roi.id)}" aria-pressed="${active}">
            <span class="roi-pin-title">ROI ${idx + 1}: ${escapeHtml(roi.title)} (${roi.zoom || 20}x)</span>
            <span class="roi-pin-desc">${escapeHtml(roi.description)}</span>
          </button>
        `;
      })
      .join('');

    // Update WSI Viewer
    wsiViewer.setSpecimen(specimen);

    // Track 1: CNV
    renderCnvTrack(cnvTrackSvg, specimen, (seg) => {
      cnvDetailBox.innerHTML = `Selected Arm: <strong>chr${escapeHtml(seg.chr)}</strong> · ${escapeHtml(seg.label)} · Log2 Ratio = <strong>${seg.log2 > 0 ? '+' : ''}${seg.log2.toFixed(2)}</strong>`;
    });
    cnvDetailBox.textContent = `CNV Summary: ${specimen.cnv_flags} (click any highlighted locus dot to inspect Log2 ratio)`;

    // Track 2: Fusion / Driver Architecture
    renderFusionTrack(fusionTrackSvg, specimen);

    // Track 3: Lollipop VAF
    const renderLollipops = (selIdx) => {
      state.selectedVariantIdx = selIdx;
      renderLollipopTrack(lollipopTrackSvg, specimen, selIdx, (clickedIdx) => {
        renderLollipops(clickedIdx);
      });
      updateVariantDetail(specimen, selIdx);
    };
    renderLollipops(state.selectedVariantIdx);

    // Track 4: Kaplan-Meier Survival
    const kmActiveCohort = state.filteredSpecimens.length ? state.filteredSpecimens : state.allSpecimens;
    renderKaplanMeierTrack(kmTrackSvg, state.allSpecimens, kmActiveCohort, specimen);
    const kmStats = computeKmSummary(state.allSpecimens, kmActiveCohort);
    const activeMedTxt = kmStats.activeMedianOs !== null ? `${kmStats.activeMedianOs} mo` : 'Not reached (>50% survival)';
    const baseMedTxt = kmStats.baselineMedianOs !== null ? `${kmStats.baselineMedianOs} mo` : 'Not reached';
    const lrTxt = kmStats.logRank
      ? ` · Log-rank chi2 = ${kmStats.logRank.chi2.toFixed(2)}, p = ${kmStats.logRank.pValue < 0.001 ? '< 0.001' : kmStats.logRank.pValue.toFixed(3)}`
      : '';
    kmSummaryBox.textContent = `Active Cohort (N=${kmStats.activeN}): Median OS ${activeMedTxt} vs Baseline (N=${kmStats.baselineN}): Median OS ${baseMedTxt}${lrTxt}`;

    // Tumor-Board Card
    updateTumorBoardCard(specimen);
  }

  // WSI interactive controls
  stainSelect.addEventListener('change', () => {
    const specimen = state.allSpecimens.find((s) => s.specimen_id === state.selectedSpecimenId);
    const stainId = stainSelect.value;
    wsiViewer.setStain(stainId);
    if (specimen && specimen.stains) {
      const st = specimen.stains.find((x) => x.id === stainId);
      if (st) stainSummary.textContent = st.summary;
      updateTumorBoardCard(specimen);
    }
  });

  wsiRoiPins.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-roi-id]');
    if (!btn) return;
    const roiId = btn.getAttribute('data-roi-id');
    const specimen = state.allSpecimens.find((s) => s.specimen_id === state.selectedSpecimenId);
    if (!specimen || !specimen.rois) return;
    const roi = specimen.rois.find((r) => r.id === roiId);
    if (!roi) return;

    state.activeRoiId = roiId;
    wsiRoiPins.querySelectorAll('.roi-pin-btn').forEach((node) => {
      node.setAttribute('aria-pressed', String(node.getAttribute('data-roi-id') === roiId));
    });
    wsiViewer.flyToRoi(roi);
    if (roi.stainHint && Array.from(stainSelect.options).some((o) => o.value === roi.stainHint)) {
      stainSelect.value = roi.stainHint;
      const st = specimen.stains.find((x) => x.id === roi.stainHint);
      if (st) stainSummary.textContent = st.summary;
    }
  });

  zoom2xBtn.addEventListener('click', () => wsiViewer.setZoomPreset(2));
  zoom10xBtn.addEventListener('click', () => wsiViewer.setZoomPreset(10));
  zoom20xBtn.addEventListener('click', () => wsiViewer.setZoomPreset(20));
  zoom40xBtn.addEventListener('click', () => wsiViewer.setZoomPreset(40));
  zoomResetBtn.addEventListener('click', () => wsiViewer.resetView());

  // Local slide image upload & drag-drop
  localSlideInput.addEventListener('change', (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (file) wsiViewer.loadLocalImageFile(file);
  });

  wsiDropzone.addEventListener('dragover', (ev) => {
    ev.preventDefault();
    wsiDropzone.classList.add('is-dragover');
  });
  wsiDropzone.addEventListener('dragleave', () => {
    wsiDropzone.classList.remove('is-dragover');
  });
  wsiDropzone.addEventListener('drop', (ev) => {
    ev.preventDefault();
    wsiDropzone.classList.remove('is-dragover');
    const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) wsiViewer.loadLocalImageFile(file);
  });

  clearSlideBtn.addEventListener('click', () => {
    wsiViewer.clearExternalSlide();
    localSlideInput.value = '';
  });

  loadIiifBtn.addEventListener('click', () => {
    wsiViewer.loadIiifUrl(iiifUrlInput.value);
  });

  // Cohort JSON / MAF-TSV Import & Export
  cohortImportInput.addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      let imported = [];
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        imported = arr.map((item, idx) => normalizeImportedRecord(item, idx));
      } else if (file.name.toLowerCase().endsWith('.csv')) {
        imported = parseDelimitedCohort(text, ',');
      } else {
        imported = parseDelimitedCohort(text, '\t');
      }
      if (!imported.length) {
        throw new Error('No specimen rows found in uploaded file.');
      }
      state.allSpecimens = [...SPECIMEN_COHORT, ...imported];
      state.selectedSpecimenId = imported[0].specimen_id;
      sqlStatusEl.textContent = `Imported ${imported.length} custom specimen(s) from '${file.name}' locally in memory.`;
      sqlStatusEl.className = 'sql-status-banner is-ok';
      applyFilters();
    } catch (err) {
      sqlStatusEl.textContent = `Cohort Import Error: ${err instanceof Error ? err.message : String(err)}`;
      sqlStatusEl.className = 'sql-status-banner is-error';
    }
  });

  cohortResetBtn.addEventListener('click', () => {
    state.allSpecimens = SPECIMEN_COHORT.slice();
    state.selectedSpecimenId = SPECIMEN_COHORT[0].specimen_id;
    cohortImportInput.value = '';
    sqlInput.value = '';
    state.sqlQuery = '';
    state.morphologyFilter = 'ALL';
    state.driverFilter = 'ALL';
    applyFilters();
  });

  exportTsvBtn.addEventListener('click', () => {
    const rows = state.filteredSpecimens.length ? state.filteredSpecimens : state.allSpecimens;
    downloadBlob('slide-to-variant-cohort.maf.tsv', buildMafTsv(rows), 'text/tab-separated-values');
  });
  exportCsvBtn.addEventListener('click', () => {
    const rows = state.filteredSpecimens.length ? state.filteredSpecimens : state.allSpecimens;
    downloadBlob('slide-to-variant-cohort.csv', buildCsv(rows), 'text/csv');
  });
  exportJsonBtn.addEventListener('click', () => {
    const rows = state.filteredSpecimens.length ? state.filteredSpecimens : state.allSpecimens;
    downloadBlob('slide-to-variant-cohort.json', JSON.stringify(rows, null, 2), 'application/json');
  });

  // Tumor-Board Card Print & Copy Markdown
  printCardBtn.addEventListener('click', () => {
    const specimen = state.allSpecimens.find((s) => s.specimen_id === state.selectedSpecimenId);
    if (specimen) updateTumorBoardCard(specimen);
    if (tbCard) tbCard.focus?.();
    window.print();
  });

  copyMdBtn.addEventListener('click', async () => {
    const specimen = state.allSpecimens.find((s) => s.specimen_id === state.selectedSpecimenId);
    if (!specimen) return;
    const md = buildMarkdownSummary(specimen);
    try {
      await navigator.clipboard.writeText(md);
      copyStatusEl.textContent = `Copied Markdown summary for ${specimen.specimen_id}.`;
    } catch (_) {
      downloadBlob(`${specimen.specimen_id}-tumor-board.md`, md, 'text/markdown');
      copyStatusEl.textContent = `Downloaded ${specimen.specimen_id}-tumor-board.md (clipboard unavailable).`;
    }
  });

  // Render Peer-Reviewed References
  referencesList.innerHTML = VERIFIED_REFERENCES.map(
    (ref) => `
      <li class="ref-card">
        <div class="ref-tag-row">
          <span class="badge badge--cyan">${escapeHtml(ref.tag)}</span>
          <a class="badge badge--emerald" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">PMID: ${escapeHtml(ref.pmid)} ↗</a>
        </div>
        <h3 class="ref-title">${escapeHtml(ref.title)}</h3>
        <p class="ref-citation">${escapeHtml(ref.citation)}</p>
      </li>
    `
  ).join('');

  // Keyboard shortcuts ('/' focuses SQL bar; 'Escape' blurs)
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      sqlInput.focus();
      sqlInput.select();
    } else if (event.key === 'Escape' && document.activeElement) {
      document.activeElement.blur();
    }
  });

  // Initial render
  applyFilters();

  // Register Service Worker for offline PWA capability
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(attachSwUpdateToast).catch(() => {
        // Silent fallback if served from file:// or restricted environment
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', initApp);

function attachSwUpdateToast(reg) {
  if (!reg) return;
  const showBanner = (worker) => {
    if (document.querySelector('[data-sw-update-toast]')) return;
    const bar = document.createElement('div');
    bar.setAttribute('data-sw-update-toast', '1');
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:9999;display:flex;align-items:center;gap:0.6rem;padding:0.65rem 0.9rem;border-radius:10px;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-size:0.84rem;';
    const msg = document.createElement('span');
    msg.textContent = 'New offline update ready.';
    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.textContent = 'Reload';
    reloadBtn.style.cssText = 'padding:0.3rem 0.65rem;border-radius:6px;border:0;background:#38bdf8;color:#061320;font-weight:700;cursor:pointer;';
    reloadBtn.addEventListener('click', () => {
      if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    });
    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.textContent = 'Later';
    dismissBtn.style.cssText = 'padding:0.3rem 0.5rem;border-radius:6px;border:1px solid #475569;background:transparent;color:#cbd5e1;cursor:pointer;';
    dismissBtn.addEventListener('click', () => bar.remove());
    bar.append(msg, reloadBtn, dismissBtn);
    document.body.appendChild(bar);
  };
  if (reg.waiting && navigator.serviceWorker.controller) showBanner(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const nw = reg.installing;
    if (!nw) return;
    nw.addEventListener('statechange', () => {
      if (nw.state === 'installed' && navigator.serviceWorker.controller) {
        showBanner(nw);
      }
    });
  });
}
