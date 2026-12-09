/**
 * Slide-to-Variant — Curated Rare & Pediatric Brain Tumor Histogenomic Cohort
 * 15 synchronized specimens across 8 WHO CNS5 entity families (Arabic grades 1-4).
 * Zero PHI; research/educational demonstration profiles grounded in OpenPBTA,
 * NCI Imaging Data Commons (IDC), WHO CNS5, Capper methylation & CIViC literature.
 */

export const MORPHOLOGY_PATTERNS = [
  { id: 'ALL', label: 'All Morphologies' },
  { id: 'Pseudorosettes', label: 'Perivascular Pseudorosettes' },
  { id: 'Diffuse Midline', label: 'Diffuse Midline Infiltrative' },
  { id: 'Piloid & Rosenthal', label: 'Piloid & Rosenthal Fibers' },
  { id: 'Embryonal / Rosettes', label: 'Embryonal & Homer Wright' },
  { id: 'Xanthomatous / Glioneuronal', label: 'Xanthomatous & Glioneuronal' }
];

export const GENOMIC_DRIVERS = [
  { id: 'ALL', label: 'All Drivers' },
  { id: 'ZFTA / YAP1', label: 'ZFTA / YAP1 Fusions' },
  { id: 'H3 K27-altered', label: 'H3K27M / EZHIP' },
  { id: 'MAPK / ATRX', label: 'HGAP (MAPK + ATRX)' },
  { id: 'WNT / SHH / MYC', label: 'MB (WNT / SHH / G3 / G4)' },
  { id: 'BRAF / FGFR1 / MYB', label: 'BRAF / FGFR1 / MYB' }
];

export const SQL_PRESETS = [
  {
    id: 'preset-zfta',
    label: 'ZFTA Fusions',
    sql: "fusion CONTAINS 'ZFTA'"
  },
  {
    id: 'preset-dmg',
    label: 'H3K27M or EZHIP DMG',
    sql: "driver = 'H3K27M' OR gene_class = 'EZHIP'"
  },
  {
    id: 'preset-cdkn2ab',
    label: 'CDKN2A/B Homdel & Grade >= 3',
    sql: "cnv_flags CONTAINS 'CDKN2A/B homdel' AND grade >= 3"
  },
  {
    id: 'preset-os60',
    label: 'Favorable OS > 60 mo',
    sql: 'median_os_months > 60'
  }
];

export const VERIFIED_REFERENCES = [
  {
    pmid: '37441328',
    tag: 'Pediatric Neuro-Oncology Atlas',
    title: 'OpenPBTA: An open pediatric brain tumor atlas',
    citation: 'Shapiro JA, Gaonkar KS, Bethell CJ, et al. Cell Genomics. 2023;3(7):100340.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37441328/'
  },
  {
    pmid: '34185678',
    tag: 'WSI & Imaging Infrastructure',
    title: 'NCI Imaging Data Commons',
    citation: 'Fedorov A, Longabaugh WJR, Pot D, et al. Cancer Research. 2021;81(16):4188-4193.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/34185678/'
  },
  {
    pmid: '34185076',
    tag: 'WHO CNS5 Taxonomy',
    title: 'The 2021 WHO Classification of Tumors of the Central Nervous System: a summary',
    citation: 'Louis DN, Perry A, Wesseling P, et al. Neuro-Oncology. 2021;23(8):1231-1251.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/34185076/'
  },
  {
    pmid: '29564591',
    tag: 'HGAP Molecular Entity',
    title: 'Anaplastic astrocytoma with piloid features, a novel molecular class of IDH wildtype glioma with recurrent MAPK pathway, CDKN2A/B and ATRX alterations',
    citation: 'Reinhardt A, Stichel D, Schrimpf D, et al. Acta Neuropathologica. 2018;136(2):273-291.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29564591/'
  },
  {
    pmid: '25965575',
    tag: 'Ependymoma Molecular Subgroups',
    title: 'Molecular Classification of Ependymal Tumors across All CNS Compartments, Histopathological Grades, and Age Groups',
    citation: 'Pajtler KW, Witt H, Sill M, et al. Cancer Cell. 2015;27(5):728-743.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25965575/'
  },
  {
    pmid: '29539639',
    tag: 'DNA Methylation Classifier',
    title: 'DNA methylation-based classification of central nervous system tumours',
    citation: 'Capper D, Jones DTW, Sill M, et al. Nature. 2018;555(7697):469-474.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29539639/'
  },
  {
    pmid: '28138153',
    tag: 'Variant Clinical Interpretation',
    title: 'CIViC is a community knowledgebase for expert crowdsourcing the clinical interpretation of variants in cancer',
    citation: 'Griffith M, Spies NC, Krysiak K, et al. Nature Genetics. 2017;49(2):170-174.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28138153/'
  }
];

export const SPECIMEN_COHORT = [
  {
    specimen_id: 'PBTA-EPN-ZFTA-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Supratentorial ependymoma, ZFTA fusion-positive',
    entity_family: 'Supratentorial Ependymoma',
    grade: 3,
    age_years: 8,
    sex: 'F',
    location: 'Left frontal lobe',
    morphology: 'Perivascular Pseudorosettes & Clear Cell',
    morphology_tag: 'Pseudorosettes',
    morphologyArchetype: 'pseudorosettes_clear',
    driver: 'ZFTA::RELA',
    gene_class: 'ZFTA',
    driver_tag: 'ZFTA / YAP1',
    fusion: 'ZFTA (ex1-2)::RELA (ex2-11)',
    cnv_flags: 'chr11q13.1 chromothripsis; CDKN2A/B balanced',
    ihc: 'L1CAM+, p65/RelA nuclear+, GFAP+, EMA paranuclear dot+',
    methylation_class: 'EPN, ST ZFTA (calibrated score 0.98)',
    median_os_months: 78,
    os_months: 78,
    os_event: 0,
    purity_pct: 82,
    max_vaf_pct: 64,
    clinical_note: 'ZFTA::RELA chimeric fusion driven by chr11q13.1 chromothripsis with preserved diploid CDKN2A/B (9p21.3); L1CAM and nuclear p65/RelA confirm NF-kappaB activation.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Eosinophilic perivascular nuclear-free fibrillary pseudorosettes with clear-cell perinuclear halos.' },
      { id: 'L1CAM', label: 'L1CAM IHC (Membranous/Cytoplasmic +)', mode: 'cytoplasmic', summary: 'Strong diffuse membranous and cytoplasmic L1CAM positivity characteristic of ZFTA fusion.' },
      { id: 'p65/RelA', label: 'p65 / RelA IHC (Nuclear +)', mode: 'nuclear_pos', summary: 'Aberrant nuclear translocation of p65/RelA demonstrating constitutive NF-kappaB signaling.' },
      { id: 'p16', label: 'p16 / CDKN2A IHC (Retained)', mode: 'nuclear_pos', summary: 'Mosaic nuclear and cytoplasmic p16 expression retained (CDKN2A/B diploid).' }
    ],
    rois: [
      { id: 'roi-1', title: 'Perivascular Pseudorosette', x: 0.34, y: 0.42, zoom: 20, description: 'Anuclear fibrillary zone radiating around central hyalinized capillary.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Clear-Cell Ependymal Lobule', x: 0.68, y: 0.36, zoom: 40, description: 'Oligodendroglioma-like perinuclear clear halos with delicate branching capillaries.', stainHint: 'H&E' },
      { id: 'roi-3', title: 'L1CAM / RelA Hotspot', x: 0.52, y: 0.68, zoom: 20, description: 'Confluent tumor sheet demonstrating nuclear p65/RelA and diffuse L1CAM immunoreactivity.', stainHint: 'p65/RelA' }
    ],
    cnvSegments: [
      { chr: '11q', startChrIdx: 10, arm: 'q', log2: 0.85, label: 'chr11q13.1 chromothripsis (ZFTA/RELA)', status: 'rearranged' },
      { chr: '9p', startChrIdx: 8, arm: 'p', log2: 0.04, label: 'CDKN2A/B (9p21.3) balanced', status: 'neutral' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'ZFTA (C11orf95) :: RELA In-Frame Fusion',
      chr: 'chr11q13.1 (chromothripsis)',
      partner5: { gene: 'ZFTA', exons: 'Ex 1-2', length: 240, domain: 'C2H2 ZnF1', domainStart: 120, domainEnd: 220 },
      partner3: { gene: 'RELA', exons: 'Ex 2-11', length: 551, domains: [{ name: 'Rel Homology (RHD)', start: 19, end: 291 }, { name: 'Transactivation (TAD)', start: 415, end: 551 }] },
      breakpointText: 'chr11:63,765,210 -> chr11:65,658,840 (GRCh38)'
    },
    proteinLength: 551,
    proteinGene: 'ZFTA::RELA Fusion Locus',
    proteinDomains: [
      { name: 'ZFTA ZnF', start: 25, end: 115, color: 'cyan' },
      { name: 'RELA RHD', start: 135, end: 335, color: 'emerald' },
      { name: 'RELA TAD', start: 385, end: 525, color: 'amber' }
    ],
    variants: [
      {
        gene: 'ZFTA::RELA',
        aaPos: 125,
        hgvs_c: 't(11;11)(q13.1;q13.1) ex2::ex2',
        hgvs_p: 'p.ZFTA(ex1-2)::RELA(ex2-11)',
        coord: 'chr11:63765210-65658840',
        rsid: 'Structural Fusion',
        vaf: 64,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / CIViC Tier I-A'
      },
      {
        gene: 'TERT',
        aaPos: 310,
        hgvs_c: 'WT (no promoter SNV)',
        hgvs_p: 'Wild-type reference',
        coord: 'chr5:1295113',
        rsid: 'Reference',
        vaf: 0,
        vclass: 'Neutral',
        tier: 'Baseline Diploid Comparator'
      }
    ]
  },
  {
    specimen_id: 'PBTA-EPN-ZFTA-02',
    source: 'OpenPBTA Reference Profile',
    entity: 'Supratentorial ependymoma, ZFTA fusion-positive',
    entity_family: 'Supratentorial Ependymoma',
    grade: 3,
    age_years: 11,
    sex: 'M',
    location: 'Right frontoparietal lobe',
    morphology: 'Anaplastic Pseudorosettes & Palisading Necrosis',
    morphology_tag: 'Pseudorosettes',
    morphologyArchetype: 'pseudorosettes_anaplastic',
    driver: 'ZFTA::RELA',
    gene_class: 'ZFTA',
    driver_tag: 'ZFTA / YAP1',
    fusion: 'ZFTA (ex1-2)::RELA (ex2-11)',
    cnv_flags: 'CDKN2A/B homdel (9p21.3); chr11q13.1 chromothripsis; +1q',
    ihc: 'L1CAM+, p65/RelA nuclear+, p16 loss, Ki-67 42%',
    methylation_class: 'EPN, ST ZFTA (calibrated score 0.94)',
    median_os_months: 29,
    os_months: 29,
    os_event: 1,
    purity_pct: 85,
    max_vaf_pct: 69,
    clinical_note: 'High-risk ZFTA-fused ependymoma with secondary CDKN2A/B homozygous deletion (9p21.3) and 1q gain, correlating with markedly shorter survival.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Dense anaplastic perivascular pseudorosettes with brisk mitotic figures and geographic palisading necrosis.' },
      { id: 'L1CAM', label: 'L1CAM IHC (Strong +)', mode: 'cytoplasmic', summary: 'Intense membranous L1CAM reactivity throughout anaplastic lobules.' },
      { id: 'p65/RelA', label: 'p65 / RelA IHC (Nuclear +)', mode: 'nuclear_pos', summary: 'Diffuse nuclear p65/RelA accumulation confirming ZFTA::RELA pathway activation.' },
      { id: 'p16', label: 'p16 / CDKN2A IHC (Complete Loss)', mode: 'nuclear_loss', summary: 'Complete loss of p16 nuclear/cytoplasmic staining in tumor cells with retained endothelial internal control.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Palisading Necrosis Border', x: 0.42, y: 0.48, zoom: 20, description: 'Central eosinophilic necrotic core bordered by hypercellular anaplastic tumor nuclei.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Anaplastic Pseudorosette & Mitoses', x: 0.72, y: 0.34, zoom: 40, description: 'High-grade pleomorphic nuclei surrounding thick-walled proliferating vessel.', stainHint: 'H&E' },
      { id: 'roi-3', title: 'p16 Loss (Endothelial Control +)', x: 0.25, y: 0.66, zoom: 40, description: 'Tumor cells negative for p16 while capillary endothelial nuclei remain brown-positive.', stainHint: 'p16' }
    ],
    cnvSegments: [
      { chr: '1q', startChrIdx: 0, arm: 'q', log2: 0.62, label: '+1q gain (high-risk marker)', status: 'gain' },
      { chr: '9p', startChrIdx: 8, arm: 'p', log2: -1.68, label: 'CDKN2A/B homdel (9p21.3)', status: 'homdel' },
      { chr: '11q', startChrIdx: 10, arm: 'q', log2: 0.92, label: 'chr11q13.1 chromothripsis', status: 'rearranged' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'ZFTA::RELA Fusion + 9p21.3 CDKN2A/B Homdel',
      chr: 'chr11q13.1 + chr9p21.3',
      partner5: { gene: 'ZFTA', exons: 'Ex 1-2', length: 240, domain: 'C2H2 ZnF1', domainStart: 120, domainEnd: 220 },
      partner3: { gene: 'RELA', exons: 'Ex 2-11', length: 551, domains: [{ name: 'Rel Homology (RHD)', start: 19, end: 291 }, { name: 'Transactivation (TAD)', start: 415, end: 551 }] },
      breakpointText: 'chr11:63,765,180 -> chr11:65,658,840 + del(9)(p21.3)'
    },
    proteinLength: 551,
    proteinGene: 'ZFTA::RELA + 9p21.3 Loss',
    proteinDomains: [
      { name: 'ZFTA ZnF', start: 25, end: 115, color: 'cyan' },
      { name: 'RELA RHD', start: 135, end: 335, color: 'emerald' },
      { name: 'RELA TAD', start: 385, end: 525, color: 'amber' }
    ],
    variants: [
      {
        gene: 'ZFTA::RELA',
        aaPos: 125,
        hgvs_c: 't(11;11)(q13.1;q13.1) ex2::ex2',
        hgvs_p: 'p.ZFTA(ex1-2)::RELA(ex2-11)',
        coord: 'chr11:63765180-65658840',
        rsid: 'Structural Fusion',
        vaf: 69,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / High Risk'
      },
      {
        gene: 'CDKN2A/B',
        aaPos: 455,
        hgvs_c: '9p21.3 homozygous deletion',
        hgvs_p: 'p16/p14ARF biallelic loss',
        coord: 'chr9:21967751-22009362',
        rsid: 'CNV Homdel',
        vaf: 85,
        vclass: 'Homdel',
        tier: 'Prognostic Adverse / CIViC Tier I-B'
      }
    ]
  },
  {
    specimen_id: 'PBTA-EPN-YAP1-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Supratentorial ependymoma, YAP1 fusion-positive',
    entity_family: 'Supratentorial Ependymoma',
    grade: 2,
    age_years: 1.4,
    sex: 'M',
    location: 'Right parieto-occipital hemisphere',
    morphology: 'Perivascular Pseudorosettes & Microcysts',
    morphology_tag: 'Pseudorosettes',
    morphologyArchetype: 'pseudorosettes_microcystic',
    driver: 'YAP1::MAMLD1',
    gene_class: 'YAP1',
    driver_tag: 'ZFTA / YAP1',
    fusion: 'YAP1 (ex1-5)::MAMLD1 (ex3-7)',
    cnv_flags: 'chr11q22.1 / Xp22.11 balanced rearrangement; quiet genome',
    ihc: 'EMA dot-like+, L1CAM-negative, p65/RelA cytoplasmic, YAP1 nuclear+',
    methylation_class: 'EPN, ST YAP1 (calibrated score 0.97)',
    median_os_months: 112,
    os_months: 112,
    os_event: 0,
    purity_pct: 80,
    max_vaf_pct: 58,
    clinical_note: 'Infant supratentorial YAP1::MAMLD1 ependymoma distinguished from ZFTA subtype by negative L1CAM, retained cytoplasmic p65, quiet CNV genome, and excellent long-term survival.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Well-circumscribed lobular ependymoma with delicate perivascular pseudorosettes and pale microcystic spaces.' },
      { id: 'EMA', label: 'EMA IHC (Paranuclear Dot +)', mode: 'dot_like', summary: 'Crisp punctate paranuclear and microluminal EMA dot-like positivity.' },
      { id: 'L1CAM', label: 'L1CAM IHC (Negative)', mode: 'nuclear_loss', summary: 'Negative L1CAM reactivity distinguishing YAP1 subtype from ZFTA-fused ependymoma.' },
      { id: 'YAP1', label: 'YAP1 IHC (Nuclear +)', mode: 'nuclear_pos', summary: 'Strong nuclear YAP1 accumulation driven by MAMLD1 nuclear localization sequence.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Microcystic Ependymal Zone', x: 0.36, y: 0.38, zoom: 20, description: 'Fibrillary tumor cells surrounding mucinous microcysts and delicate vessels.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'EMA Paranuclear Dot Foci', x: 0.64, y: 0.56, zoom: 40, description: 'True ependymal rosettes and punctate perinuclear EMA dots.', stainHint: 'EMA' }
    ],
    cnvSegments: [
      { chr: '11q', startChrIdx: 10, arm: 'q', log2: 0.14, label: 'YAP1 (11q22.1) translocation breakpoint', status: 'rearranged' },
      { chr: 'Xp', startChrIdx: 22, arm: 'p', log2: 0.08, label: 'MAMLD1 (Xp22.11) partner locus', status: 'rearranged' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'YAP1 :: MAMLD1 In-Frame Translocation',
      chr: 't(X;11)(p22.11;q22.1)',
      partner5: { gene: 'YAP1', exons: 'Ex 1-5', length: 504, domain: 'TEAD-BD + WW1/2', domainStart: 50, domainEnd: 265 },
      partner3: { gene: 'MAMLD1', exons: 'Ex 3-7', length: 774, domains: [{ name: 'MAML-like Coactivator', start: 180, end: 460 }, { name: 'NLS / TAD', start: 510, end: 720 }] },
      breakpointText: 'chr11:102,190,410 (YAP1) :: chrX:149,645,120 (MAMLD1)'
    },
    proteinLength: 620,
    proteinGene: 'YAP1::MAMLD1 Chimeric Protein',
    proteinDomains: [
      { name: 'TEAD-BD', start: 45, end: 135, color: 'cyan' },
      { name: 'WW1/WW2', start: 165, end: 270, color: 'emerald' },
      { name: 'MAMLD1 TAD', start: 330, end: 580, color: 'amber' }
    ],
    variants: [
      {
        gene: 'YAP1::MAMLD1',
        aaPos: 285,
        hgvs_c: 't(X;11)(p22.11;q22.1) ex5::ex3',
        hgvs_p: 'p.YAP1(ex1-5)::MAMLD1(ex3-7)',
        coord: 'chr11:102190410-chrX:149645120',
        rsid: 'Structural Fusion',
        vaf: 58,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / Favorable'
      }
    ]
  },
  {
    specimen_id: 'PBTA-DMG-K27-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Diffuse midline glioma, H3 K27-altered',
    entity_family: 'Diffuse Midline Glioma',
    grade: 4,
    age_years: 7,
    sex: 'F',
    location: 'Pons (diffuse intrinsic pontine glioma)',
    morphology: 'Infiltrative Diffuse Astrocytic',
    morphology_tag: 'Diffuse Midline',
    morphologyArchetype: 'diffuse_infiltrative',
    driver: 'H3K27M',
    gene_class: 'H3-3A',
    driver_tag: 'H3 K27-altered',
    fusion: 'None (H3-3A K27M SNV + PDGFRA 4q12 amp)',
    cnv_flags: 'PDGFRA amp (4q12); +1q gain',
    ihc: 'H3 K27M+, H3K27me3 global nuclear loss, OLIG2+, p53 strong+',
    methylation_class: 'DMG, K27 (calibrated score 0.99)',
    median_os_months: 10.5,
    os_months: 10.5,
    os_event: 1,
    purity_pct: 78,
    max_vaf_pct: 68,
    clinical_note: 'Canonical pontine diffuse midline glioma harboring H3-3A p.Lys28Met (K27M) that inhibits PRC2 methyltransferase, causing global H3K27me3 nuclear loss despite intact H3K27M mutant protein.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Hypercellular infiltrative astrocytoma dissecting pontine white matter tracts with entrapped neurons and satellitosis.' },
      { id: 'H3 K27M', label: 'H3 K27M IHC (Strong Nuclear +)', mode: 'nuclear_pos', summary: 'Strong diffuse mutant-specific nuclear H3 K27M staining in infiltrating glioma cells.' },
      { id: 'H3K27me3', label: 'H3K27me3 IHC (Global Tumor Loss)', mode: 'nuclear_loss', summary: 'Global loss of H3K27me3 in tumor nuclei with preserved brown staining in vascular endothelial internal controls.' },
      { id: 'p53', label: 'p53 IHC (Strong Mutant Overexpression)', mode: 'nuclear_pos', summary: 'Diffuse intense nuclear p53 staining concordant with TP53 p.Arg273Cys missense mutation.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Pontine Tract Infiltration & Satellitosis', x: 0.32, y: 0.44, zoom: 20, description: 'Elongated infiltrating glioma nuclei tracking along myelinated pontine bundles.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'H3 K27M Mutant Nuclear Positivity', x: 0.62, y: 0.36, zoom: 40, description: 'Crisp nuclear DAB staining restricted to neoplastic astrocytic nuclei.', stainHint: 'H3 K27M' },
      { id: 'roi-3', title: 'H3K27me3 Loss vs Endothelial Control', x: 0.56, y: 0.72, zoom: 40, description: 'Tumor nuclei pale blue (H3K27me3 lost); adjacent capillary endothelium brown positive.', stainHint: 'H3K27me3' }
    ],
    cnvSegments: [
      { chr: '1q', startChrIdx: 0, arm: 'q', log2: 0.58, label: '+1q gain', status: 'gain' },
      { chr: '4q', startChrIdx: 3, arm: 'q', log2: 1.82, label: 'PDGFRA focal amp (4q12)', status: 'amp' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'Epigenetic PRC2 Inhibition + Receptor Tyrosine Kinase Amp',
      chr: 'chr1q42.12 (H3-3A) + chr4q12 (PDGFRA) + chr17p13.1 (TP53)',
      mechanism: 'H3-3A c.83A>T (p.Lys28Met / K27M) sequesters EZH2/PRC2 -> global H3K27me3 loss + PDGFRA amplification.',
      badgeLeft: 'RNA Fusion: Negative',
      badgeRight: 'Primary Mechanism: Histone Tail K27M + 4q12 Amp'
    },
    proteinLength: 136,
    proteinGene: 'H3-3A (Histone H3.3)',
    proteinDomains: [
      { name: 'N-Terminal Tail (K27)', start: 1, end: 42, color: 'rose' },
      { name: 'Histone Fold Core', start: 45, end: 132, color: 'cyan' }
    ],
    variants: [
      {
        gene: 'H3-3A',
        aaPos: 28,
        hgvs_c: 'c.83A>T',
        hgvs_p: 'p.Lys28Met (K27M)',
        coord: 'chr1:226064444 A>T',
        rsid: 'rs1057519904',
        vaf: 43,
        vclass: 'Missense',
        tier: 'WHO CNS5 Diagnostic / CIViC Tier I-A'
      },
      {
        gene: 'TP53',
        aaPos: 96,
        hgvs_c: 'c.817C>T',
        hgvs_p: 'p.Arg273Cys (TP53 DBD)',
        coord: 'chr17:7673803 G>A',
        rsid: 'rs121913343',
        vaf: 68,
        vclass: 'Missense',
        tier: 'Co-driver / CIViC Tier II-C'
      },
      {
        gene: 'PDGFRA',
        aaPos: 118,
        hgvs_c: '4q12 focal amplification',
        hgvs_p: 'CN = 14 copies (log2 +1.82)',
        coord: 'chr4:54229267-54298245',
        rsid: 'CNV Amp',
        vaf: 85,
        vclass: 'Amp',
        tier: 'Actionable RTK Alteration'
      }
    ]
  },
  {
    specimen_id: 'PBTA-DMG-EZHIP-02',
    source: 'OpenPBTA Reference Profile',
    entity: 'Diffuse midline glioma, H3 K27-altered',
    entity_family: 'Diffuse Midline Glioma',
    grade: 4,
    age_years: 9,
    sex: 'F',
    location: 'Bilateral thalamus',
    morphology: 'Infiltrative Diffuse Astrocytic',
    morphology_tag: 'Diffuse Midline',
    morphologyArchetype: 'diffuse_infiltrative',
    driver: 'EZHIP',
    gene_class: 'EZHIP',
    driver_tag: 'H3 K27-altered',
    fusion: 'None (H3-WT EZHIP overexpression + ACVR1 R206H)',
    cnv_flags: '+1q gain; CDKN2A/B balanced',
    ihc: 'H3 K27M-negative, H3K27me3 global nuclear loss, EZHIP nuclear+, OLIG2+',
    methylation_class: 'DMG, K27 (H3-WT EZHIP subgroup, score 0.95)',
    median_os_months: 14,
    os_months: 14,
    os_event: 1,
    purity_pct: 74,
    max_vaf_pct: 39,
    clinical_note: 'H3-wildtype diffuse midline glioma mimicking K27M epigenetically via aberrant EZHIP (CXorf67) K27M-like peptide motif inhibiting PRC2, co-occurring with ACVR1 p.Arg206His.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Thalamic diffuse infiltrating high-grade astrocytoma with fibrillary processes and perineuronal satellitosis.' },
      { id: 'H3 K27M', label: 'H3 K27M IHC (Negative)', mode: 'nuclear_loss', summary: 'Negative for H3 K27M mutant protein — highlights necessity of H3K27me3 + EZHIP testing.' },
      { id: 'H3K27me3', label: 'H3K27me3 IHC (Global Tumor Loss)', mode: 'nuclear_loss', summary: 'Global nuclear H3K27me3 loss despite wild-type H3-3A/HIST1H3B, driven by EZHIP overexpression.' },
      { id: 'EZHIP', label: 'EZHIP IHC (Strong Nuclear +)', mode: 'nuclear_pos', summary: 'Aberrant strong nuclear EZHIP expression directly confirming H3-WT DMG, H3 K27-altered.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Thalamic Infiltrative Neuropil', x: 0.35, y: 0.45, zoom: 20, description: 'Pleomorphic astrocytic cells infiltrating thalamic gray-white junctions.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'H3K27me3 Loss with Negative H3 K27M', x: 0.65, y: 0.42, zoom: 40, description: 'Discordant H3K27me3 loss in an H3 K27M-negative glioma resolves via EZHIP.', stainHint: 'H3K27me3' },
      { id: 'roi-3', title: 'EZHIP Nuclear Overexpression', x: 0.48, y: 0.7, zoom: 40, description: 'Diffuse strong nuclear EZHIP positivity blocking EZH2 methyltransferase activity.', stainHint: 'EZHIP' }
    ],
    cnvSegments: [
      { chr: '1q', startChrIdx: 0, arm: 'q', log2: 0.48, label: '+1q gain', status: 'gain' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'EZHIP K27M-Mimic Peptide + ACVR1 BMP Pathway Activation',
      chr: 'chrXp11.22 (EZHIP) + chr2q24.1 (ACVR1) + chr3q26.32 (PIK3CA)',
      mechanism: 'EZHIP C-terminal M406 peptide mimics H3K27M to silence PRC2; activating ACVR1 p.Arg206His drives SMAD1/5/8 signaling.',
      badgeLeft: 'RNA Fusion: Negative',
      badgeRight: 'Primary Mechanism: EZHIP Overexpression + ACVR1 SNV'
    },
    proteinLength: 503,
    proteinGene: 'ACVR1 (ALK2 Receptor)',
    proteinDomains: [
      { name: 'GS Domain', start: 175, end: 215, color: 'amber' },
      { name: 'Protein Kinase Domain', start: 216, end: 494, color: 'cyan' }
    ],
    variants: [
      {
        gene: 'ACVR1',
        aaPos: 206,
        hgvs_c: 'c.617G>A',
        hgvs_p: 'p.Arg206His',
        coord: 'chr2:157778152 C>T',
        rsid: 'rs121912678',
        vaf: 39,
        vclass: 'Missense',
        tier: 'WHO CNS5 Co-driver / CIViC Tier I-B'
      },
      {
        gene: 'PIK3CA',
        aaPos: 445,
        hgvs_c: 'c.3140A>G',
        hgvs_p: 'p.His1047Arg (Kinase domain)',
        coord: 'chr3:179234297 A>G',
        rsid: 'rs121913279',
        vaf: 36,
        vclass: 'Missense',
        tier: 'PI3K Pathway Activation'
      },
      {
        gene: 'EZHIP',
        aaPos: 406,
        hgvs_c: 'Epigenetic derepression',
        hgvs_p: 'K27M-like PRC2 inhibitor',
        coord: 'chrX:51435891',
        rsid: 'Overexpression',
        vaf: 74,
        vclass: 'Epigenetic',
        tier: 'WHO CNS5 Diagnostic Subtype'
      }
    ]
  },
  {
    specimen_id: 'IDC-HGAP-01',
    source: 'NCI IDC / Reinhardt HGAP Profile',
    entity: 'High-grade astrocytoma with piloid features (HGAP)',
    entity_family: 'HGAP',
    grade: 3,
    age_years: 44,
    sex: 'M',
    location: 'Left cerebellar hemisphere (adult)',
    morphology: 'Piloid Cells, Rosenthal Fibers & MVP',
    morphology_tag: 'Piloid & Rosenthal',
    morphologyArchetype: 'piloid_rosenthal_mvp',
    driver: 'NF1 + ATRX',
    gene_class: 'MAPK/ATRX',
    driver_tag: 'MAPK / ATRX',
    fusion: 'None (NF1 LOF + CDKN2A/B homdel + ATRX loss)',
    cnv_flags: 'CDKN2A/B homdel (9p21.3); -17q; 19q chromothripsis',
    ihc: 'ATRX nuclear loss, H3K27me3 retained, p16 loss, OLIG2+',
    methylation_class: 'MC AAP (calibrated score 0.96)',
    median_os_months: 34,
    os_months: 34,
    os_event: 1,
    purity_pct: 80,
    max_vaf_pct: 76,
    clinical_note: 'Classic adult posterior fossa HGAP (methylation class AAP) uniting MAPK pathway alteration (NF1 truncating + 17q loss), ATRX loss (ALT phenotype), and 9p21.3 CDKN2A/B homozygous deletion.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Elongated bipolar piloid astrocytes with bright eosinophilic corkscrew Rosenthal fibers and glomeruloid microvascular proliferation.' },
      { id: 'ATRX', label: 'ATRX IHC (Tumor Nuclear Loss)', mode: 'nuclear_loss', summary: 'Loss of nuclear ATRX staining in piloid tumor nuclei with retained brown positivity in vascular endothelium.' },
      { id: 'H3K27me3', label: 'H3K27me3 IHC (Retained)', mode: 'nuclear_pos', summary: 'Retained nuclear H3K27me3 reactivity excluding H3 K27-altered diffuse midline glioma.' },
      { id: 'p16', label: 'p16 / CDKN2A IHC (Complete Loss)', mode: 'nuclear_loss', summary: 'Absent p16 staining matching homozygous 9p21.3 CDKN2A/B deletion.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Rosenthal Fibers & Piloid Fascicles', x: 0.34, y: 0.38, zoom: 40, description: 'Thick brightly eosinophilic beaded/corkscrew Rosenthal fibers amid piloid processes.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Glomeruloid Microvascular Proliferation', x: 0.68, y: 0.44, zoom: 20, description: 'Multilayered tufted endothelial proliferation mimicking high-grade glioma.', stainHint: 'H&E' },
      { id: 'roi-3', title: 'ATRX Nuclear Loss', x: 0.48, y: 0.7, zoom: 40, description: 'Tumor nuclei pale blue (ATRX lost) contrasted against brown-positive endothelial cells.', stainHint: 'ATRX' }
    ],
    cnvSegments: [
      { chr: '9p', startChrIdx: 8, arm: 'p', log2: -1.62, label: 'CDKN2A/B homdel (9p21.3)', status: 'homdel' },
      { chr: '17q', startChrIdx: 16, arm: 'q', log2: -0.78, label: '-17q loss (NF1 LOH)', status: 'loss' },
      { chr: '19q', startChrIdx: 18, arm: 'q', log2: 0.74, label: '19q chromothripsis', status: 'rearranged' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'HGAP Triad: MAPK (NF1) + ATRX LOF + CDKN2A/B Homdel',
      chr: 'chr17q11.2 (NF1) + chrXq21.1 (ATRX) + chr9p21.3 (CDKN2A/B)',
      mechanism: 'Biallelic NF1 inactivation (nonsense + -17q) drives RAS/MAPK; ATRX loss enables ALT telomere maintenance; 9p21.3 deletion disables p16/RB checkpoint.',
      badgeLeft: 'Methylation: MC AAP (0.96)',
      badgeRight: 'WHO CNS5 Diagnostic Triad Verified'
    },
    proteinLength: 2818,
    proteinGene: 'NF1 (Neurofibromin)',
    proteinDomains: [
      { name: 'CSRD', start: 543, end: 909, color: 'cyan' },
      { name: 'GRD (RasGAP)', start: 1198, end: 1530, color: 'emerald' },
      { name: 'Sec14-PH', start: 1560, end: 1816, color: 'amber' }
    ],
    variants: [
      {
        gene: 'NF1',
        aaPos: 1362,
        hgvs_c: 'c.4084C>T',
        hgvs_p: 'p.Arg1362Ter',
        coord: 'chr17:31249031 C>T',
        rsid: 'COSV53540211',
        vaf: 71,
        vclass: 'Nonsense',
        tier: 'HGAP MAPK Driver (with -17q LOH)'
      },
      {
        gene: 'ATRX',
        aaPos: 2150,
        hgvs_c: 'c.5182G>T',
        hgvs_p: 'p.Glu1728Ter (ATRX Helicase)',
        coord: 'chrX:77684620 C>A',
        rsid: 'Truncating',
        vaf: 76,
        vclass: 'Nonsense',
        tier: 'WHO CNS5 HGAP Diagnostic'
      },
      {
        gene: 'CDKN2A/B',
        aaPos: 2560,
        hgvs_c: '9p21.3 homozygous deletion',
        hgvs_p: 'p16/p14ARF biallelic loss',
        coord: 'chr9:21967751-22009362',
        rsid: 'CNV Homdel',
        vaf: 80,
        vclass: 'Homdel',
        tier: 'WHO CNS5 HGAP Diagnostic'
      }
    ]
  },
  {
    specimen_id: 'IDC-HGAP-02',
    source: 'NCI IDC / Reinhardt HGAP Profile',
    entity: 'High-grade astrocytoma with piloid features (HGAP)',
    entity_family: 'HGAP',
    grade: 3,
    age_years: 38,
    sex: 'F',
    location: 'Posterior fossa / cerebellar vermis',
    morphology: 'Piloid Cells, Rosenthal Fibers & MVP',
    morphology_tag: 'Piloid & Rosenthal',
    morphologyArchetype: 'piloid_rosenthal_mvp',
    driver: 'FGFR1 K656E + ATRX',
    gene_class: 'FGFR1',
    driver_tag: 'MAPK / ATRX',
    fusion: 'None (FGFR1 K656E + CDKN2A/B homdel + ATRX splice)',
    cnv_flags: 'CDKN2A/B homdel (9p21.3); +7p gain',
    ihc: 'ATRX nuclear loss, H3K27me3 retained, GFAP+, Ki-67 24%',
    methylation_class: 'MC AAP (calibrated score 0.93)',
    median_os_months: 41,
    os_months: 41,
    os_event: 0,
    purity_pct: 76,
    max_vaf_pct: 69,
    clinical_note: 'Recurrent cerebellar HGAP driven by activating FGFR1 kinase domain p.Lys656Glu hotspot combined with ATRX splice loss and 9p21.3 CDKN2A/B homozygous deletion.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Moderately cellular piloid glioma with calcifications, thick-walled hyalinized vessels, and scattered Rosenthal fibers.' },
      { id: 'ATRX', label: 'ATRX IHC (Tumor Nuclear Loss)', mode: 'nuclear_loss', summary: 'Absent nuclear ATRX in tumor cells with retained endothelial staining.' },
      { id: 'H3K27me3', label: 'H3K27me3 IHC (Retained)', mode: 'nuclear_pos', summary: 'Preserved H3K27me3 nuclear expression across tumor and stroma.' },
      { id: 'GFAP', label: 'GFAP IHC (Strong Fibrillary +)', mode: 'cytoplasmic', summary: 'Dense fibrillary GFAP immunoreactivity in elongated bipolar piloid processes.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Bipolar Piloid Matrix', x: 0.38, y: 0.4, zoom: 20, description: 'Interlacing piloid astrocytic fascicles with microvascular proliferation.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'ATRX Loss Confirmation', x: 0.65, y: 0.6, zoom: 40, description: 'Clean nuclear ATRX dropout across proliferating tumor lobule.', stainHint: 'ATRX' }
    ],
    cnvSegments: [
      { chr: '7p', startChrIdx: 6, arm: 'p', log2: 0.54, label: '+7p gain', status: 'gain' },
      { chr: '9p', startChrIdx: 8, arm: 'p', log2: -1.58, label: 'CDKN2A/B homdel (9p21.3)', status: 'homdel' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'FGFR1 Kinase Activation + ATRX Splice + CDKN2A/B Loss',
      chr: 'chr8p11.23 (FGFR1) + chrXq21.1 (ATRX) + chr9p21.3 (CDKN2A/B)',
      mechanism: 'FGFR1 p.Lys656Glu constitutively activates MAPK signaling alongside ATRX loss and homozygous 9p21.3 deletion.',
      badgeLeft: 'Methylation: MC AAP (0.93)',
      badgeRight: 'FGFR1-Altered HGAP Subgroup'
    },
    proteinLength: 822,
    proteinGene: 'FGFR1 (Fibroblast Growth Factor Receptor 1)',
    proteinDomains: [
      { name: 'Ig-like I-III', start: 40, end: 360, color: 'cyan' },
      { name: 'TM', start: 375, end: 400, color: 'emerald' },
      { name: 'Tyrosine Kinase Domain', start: 478, end: 767, color: 'amber' }
    ],
    variants: [
      {
        gene: 'FGFR1',
        aaPos: 656,
        hgvs_c: 'c.1966A>G',
        hgvs_p: 'p.Lys656Glu',
        coord: 'chr8:38416083 T>C',
        rsid: 'rs121913490',
        vaf: 41,
        vclass: 'Missense',
        tier: 'Actionable FGFR Inhibitor Target / CIViC Tier I-B'
      },
      {
        gene: 'ATRX',
        aaPos: 260,
        hgvs_c: 'c.6217+1G>A',
        hgvs_p: 'Splice donor loss (ATRX)',
        coord: 'chrX:77649210 C>T',
        rsid: 'Splice LOF',
        vaf: 69,
        vclass: 'Splice',
        tier: 'WHO CNS5 HGAP Diagnostic'
      }
    ]
  },
  {
    specimen_id: 'PBTA-MB-WNT-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Medulloblastoma, WNT-activated',
    entity_family: 'Medulloblastoma',
    grade: 4,
    age_years: 10,
    sex: 'F',
    location: 'Fourth ventricle / dorsal brainstem',
    morphology: 'Classic Embryonal Sheets',
    morphology_tag: 'Embryonal / Rosettes',
    morphologyArchetype: 'embryonal_classic',
    driver: 'CTNNB1',
    gene_class: 'WNT',
    driver_tag: 'WNT / SHH / MYC',
    fusion: 'None (CTNNB1 p.D32Y + Monosomy 6)',
    cnv_flags: 'Monosomy 6 (-6)',
    ihc: 'β-catenin nuclear+, YAP1+, GAB1-negative, Filamin A+',
    methylation_class: 'MB, WNT (calibrated score 0.99)',
    median_os_months: 118,
    os_months: 118,
    os_event: 0,
    purity_pct: 86,
    max_vaf_pct: 44,
    clinical_note: 'WNT-activated medulloblastoma characterized by exon 3 CTNNB1 hotspot mutation stabilizing beta-catenin (nuclear accumulation), monosomy 6, and >95% 5-year survival.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Diffuse sheets of uniform small round blue embryonal cells with scant cytoplasm and syncytial nuclei.' },
      { id: 'β-catenin', label: 'β-catenin IHC (Nuclear + Cytoplasmic +)', mode: 'nuclear_pos', summary: 'Diagnostic focal/diffuse nuclear translocation of β-catenin alongside cytoplasmic reactivity.' },
      { id: 'YAP1', label: 'YAP1 IHC (Diffuse +)', mode: 'nuclear_pos', summary: 'Strong YAP1 immunoreactivity (positive in both WNT and SHH medulloblastoma).' },
      { id: 'GAB1', label: 'GAB1 IHC (Negative)', mode: 'nuclear_loss', summary: 'Completely negative GAB1 staining ruling out SHH pathway activation.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Classic Embryonal Sheet', x: 0.4, y: 0.45, zoom: 20, description: 'Monomorphic small round blue cells with brisk mitotic and apoptotic turnover.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Nuclear β-catenin Clusters', x: 0.66, y: 0.52, zoom: 40, description: 'Strong nuclear β-catenin staining confirming CTNNB1 exon 3 activation.', stainHint: 'β-catenin' }
    ],
    cnvSegments: [
      { chr: '6p', startChrIdx: 5, arm: 'p', log2: -0.92, label: 'Monosomy 6 (-6)', status: 'loss' },
      { chr: '6q', startChrIdx: 5, arm: 'q', log2: -0.92, label: 'Monosomy 6 (-6)', status: 'loss' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'WNT Pathway Activation: CTNNB1 Exon 3 + Monosomy 6',
      chr: 'chr3p22.1 (CTNNB1) + chr6 (Monosomy 6)',
      mechanism: 'CTNNB1 p.Asp32Tyr blocks GSK3beta phosphorylation motif -> nuclear β-catenin stabilization; whole-chromosome 6 loss.',
      badgeLeft: 'RNA Fusion: Negative',
      badgeRight: 'Favorable Risk (-6 + CTNNB1)'
    },
    proteinLength: 781,
    proteinGene: 'CTNNB1 (β-catenin)',
    proteinDomains: [
      { name: 'GSK3β Degron (Ex3)', start: 29, end: 48, color: 'rose' },
      { name: 'Armadillo Repeats (1-12)', start: 141, end: 664, color: 'cyan' },
      { name: 'C-Term TAD', start: 665, end: 781, color: 'emerald' }
    ],
    variants: [
      {
        gene: 'CTNNB1',
        aaPos: 32,
        hgvs_c: 'c.94G>T',
        hgvs_p: 'p.Asp32Tyr',
        coord: 'chr3:41224606 G>T',
        rsid: 'rs121913400',
        vaf: 44,
        vclass: 'Missense',
        tier: 'WHO CNS5 WNT Diagnostic / Favorable'
      },
      {
        gene: 'DDX3X',
        aaPos: 351,
        hgvs_c: 'c.1052G>A',
        hgvs_p: 'p.Arg351Gln',
        coord: 'chrX:41344102 G>A',
        rsid: 'COSV57388102',
        vaf: 42,
        vclass: 'Missense',
        tier: 'Recurrent WNT Co-driver'
      }
    ]
  },
  {
    specimen_id: 'PBTA-MB-SHH-02',
    source: 'OpenPBTA Reference Profile',
    entity: 'Medulloblastoma, SHH-activated and TP53-mutant',
    entity_family: 'Medulloblastoma',
    grade: 4,
    age_years: 11,
    sex: 'M',
    location: 'Right lateral cerebellar hemisphere',
    morphology: 'Large-Cell / Anaplastic Molding',
    morphology_tag: 'Embryonal / Rosettes',
    morphologyArchetype: 'embryonal_anaplastic',
    driver: 'TP53 + PTCH1 + MYCN',
    gene_class: 'SHH',
    driver_tag: 'WNT / SHH / MYC',
    fusion: 'None (TP53 R248Q + PTCH1 + MYCN 2p24 amp)',
    cnv_flags: 'MYCN amp (2p24.3); -17p; -9q; chromothripsis',
    ihc: 'GAB1+, YAP1+, p53 strong diffuse+, β-catenin cytoplasmic',
    methylation_class: 'MB, SHH TP53-mutant (calibrated score 0.96)',
    median_os_months: 18,
    os_months: 18,
    os_event: 1,
    purity_pct: 84,
    max_vaf_pct: 66,
    clinical_note: 'Very high-risk SHH TP53-mutant medulloblastoma with large-cell/anaplastic morphology, chromothripsis-driven MYCN amplification, and Li-Fraumeni germline counseling indication (TP53 VAF 52%).',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Large-cell/anaplastic embryonal sheets with nuclear molding, cell-wrapping, prominent nucleoli, and brisk karyorrhexis.' },
      { id: 'GAB1', label: 'GAB1 IHC (Strong Cytoplasmic +)', mode: 'cytoplasmic', summary: 'Diffuse cytoplasmic and membranous GAB1 positivity specific to SHH-activated medulloblastoma.' },
      { id: 'p53', label: 'p53 IHC (Strong Diffuse Nuclear +)', mode: 'nuclear_pos', summary: 'Uniform intense nuclear p53 immunoreactivity in >90% of nuclei indicating missense TP53 mutation.' },
      { id: 'β-catenin', label: 'β-catenin IHC (Cytoplasmic Only)', mode: 'cytoplasmic', summary: 'Restricted cytoplasmic staining without nuclear translocation (excludes WNT group).' }
    ],
    rois: [
      { id: 'roi-1', title: 'Large-Cell Anaplastic Molding', x: 0.44, y: 0.42, zoom: 40, description: 'Enlarged vesicular nuclei with prominent nucleoli, cell wrapping, and abundant mitoses.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'GAB1 SHH Confirmation', x: 0.68, y: 0.36, zoom: 20, description: 'Strong diffuse GAB1 cytoplasmic positivity across anaplastic lobules.', stainHint: 'GAB1' },
      { id: 'roi-3', title: 'Diffuse p53 Overexpression', x: 0.32, y: 0.72, zoom: 40, description: 'Strong nuclear p53 accumulation matching TP53 p.Arg248Gln.', stainHint: 'p53' }
    ],
    cnvSegments: [
      { chr: '2p', startChrIdx: 1, arm: 'p', log2: 2.15, label: 'MYCN high-level amp (2p24.3)', status: 'amp' },
      { chr: '9q', startChrIdx: 8, arm: 'q', log2: -0.78, label: '-9q loss (PTCH1 LOH)', status: 'loss' },
      { chr: '17p', startChrIdx: 16, arm: 'p', log2: -0.84, label: '-17p loss (TP53 LOH)', status: 'loss' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'SHH + TP53-Mutant Chromothripsis -> MYCN Amplification',
      chr: 'chr17p13.1 (TP53) + chr9q22.32 (PTCH1) + chr2p24.3 (MYCN)',
      mechanism: 'TP53 DNA-binding domain mutation + -17p drives genomic chromothripsis, amplifying MYCN downstream of PTCH1 loss.',
      badgeLeft: 'Germline Alert: TP53 VAF 52%',
      badgeRight: 'SHH TP53-Mutant High Risk'
    },
    proteinLength: 393,
    proteinGene: 'TP53 (Tumor Protein p53)',
    proteinDomains: [
      { name: 'TAD', start: 1, end: 61, color: 'emerald' },
      { name: 'DNA-Binding Domain', start: 102, end: 292, color: 'rose' },
      { name: 'Tetramerization', start: 325, end: 356, color: 'cyan' }
    ],
    variants: [
      {
        gene: 'TP53',
        aaPos: 248,
        hgvs_c: 'c.743G>A',
        hgvs_p: 'p.Arg248Gln (Li-Fraumeni flag)',
        coord: 'chr17:7674220 C>T',
        rsid: 'rs11540652',
        vaf: 52,
        vclass: 'Missense',
        tier: 'WHO CNS5 High-Risk / Germline Referral'
      },
      {
        gene: 'PTCH1',
        aaPos: 150,
        hgvs_c: 'c.1686del',
        hgvs_p: 'p.Glu563Asnfs*23 (PTCH1)',
        coord: 'chr9:95479102 delC',
        rsid: 'Frameshift',
        vaf: 66,
        vclass: 'Frameshift',
        tier: 'SHH Pathway Driver'
      },
      {
        gene: 'MYCN',
        aaPos: 375,
        hgvs_c: '2p24.3 high-level amplification',
        hgvs_p: 'CN = 22 copies (log2 +2.15)',
        coord: 'chr2:15940564-15947007',
        rsid: 'CNV Amp',
        vaf: 84,
        vclass: 'Amp',
        tier: 'Chromothripsis Adverse Driver'
      }
    ]
  },
  {
    specimen_id: 'PBTA-MB-G3-03',
    source: 'OpenPBTA Reference Profile',
    entity: 'Medulloblastoma, non-WNT/non-SHH (Group 3)',
    entity_family: 'Medulloblastoma',
    grade: 4,
    age_years: 5,
    sex: 'M',
    location: 'Cerebellar vermis / fourth ventricle',
    morphology: 'Homer Wright Rosettes & Prominent Nucleoli',
    morphology_tag: 'Embryonal / Rosettes',
    morphologyArchetype: 'embryonal_rosettes_g3',
    driver: 'MYC 8q24 amp',
    gene_class: 'Group3',
    driver_tag: 'WNT / SHH / MYC',
    fusion: 'None (MYC 8q24 high-level amp + i(17q))',
    cnv_flags: 'MYC high-level amp (8q24.21); i(17q) (-17p/+17q); +7',
    ihc: 'GAB1-negative, β-catenin cytoplasmic, MYC+, Synaptophysin+',
    methylation_class: 'MB, Group 3 (calibrated score 0.97)',
    median_os_months: 22,
    os_months: 22,
    os_event: 1,
    purity_pct: 88,
    max_vaf_pct: 88,
    clinical_note: 'Group 3 medulloblastoma harboring high-level 8q24.21 MYC amplification and isochromosome 17q [i(17q)], presenting with large prominent nucleoli and high metastatic propensity.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Densely cellular embryonal sheets with Homer Wright rosettes and large atypical nuclei containing single prominent nucleoli.' },
      { id: 'MYC', label: 'MYC IHC (Strong Nuclear +)', mode: 'nuclear_pos', summary: 'Intense diffuse nuclear MYC protein expression driven by 8q24.21 amplification.' },
      { id: 'GAB1', label: 'GAB1 IHC (Negative)', mode: 'nuclear_loss', summary: 'Negative GAB1 staining excluding SHH subgroup.' },
      { id: 'β-catenin', label: 'β-catenin IHC (Cytoplasmic Only)', mode: 'cytoplasmic', summary: 'Membranous/cytoplasmic β-catenin without nuclear accumulation.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Homer Wright Rosettes & Nucleoli', x: 0.42, y: 0.44, zoom: 40, description: 'Circular fibrillary neuropil cores surrounded by atypical embryonal nuclei with prominent nucleoli.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'MYC 8q24 Nuclear Overexpression', x: 0.66, y: 0.56, zoom: 20, description: 'Confluent nuclear MYC staining across hyperproliferative tumor sheet.', stainHint: 'MYC' }
    ],
    cnvSegments: [
      { chr: '7p', startChrIdx: 6, arm: 'p', log2: 0.48, label: '+7 gain', status: 'gain' },
      { chr: '7q', startChrIdx: 6, arm: 'q', log2: 0.48, label: '+7 gain', status: 'gain' },
      { chr: '8q', startChrIdx: 7, arm: 'q', log2: 2.34, label: 'MYC high-level amp (8q24.21)', status: 'amp' },
      { chr: '17p', startChrIdx: 16, arm: 'p', log2: -0.76, label: 'i(17q) -17p arm loss', status: 'loss' },
      { chr: '17q', startChrIdx: 16, arm: 'q', log2: 0.55, label: 'i(17q) +17q arm gain', status: 'gain' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'Group 3 High-Level MYC 8q24.21 Amplification + i(17q)',
      chr: 'chr8q24.21 (MYC) + i(17q)',
      mechanism: 'Focal high-copy MYC amplification (~26 copies) drives transcriptional hyperactivation; classic isochromosome 17q imbalance.',
      badgeLeft: 'SNV Burden: Low',
      badgeRight: 'High-Copy MYC Amp + i(17q)'
    },
    proteinLength: 439,
    proteinGene: 'MYC (c-Myc Oncoprotein)',
    proteinDomains: [
      { name: 'MYC Box I-IV', start: 45, end: 265, color: 'amber' },
      { name: 'bHLH-LZ Domain', start: 354, end: 439, color: 'rose' }
    ],
    variants: [
      {
        gene: 'MYC',
        aaPos: 220,
        hgvs_c: '8q24.21 high-level focal amplification',
        hgvs_p: 'CN = 26 copies (log2 +2.34)',
        coord: 'chr8:127735434-127742951',
        rsid: 'CNV Amp',
        vaf: 88,
        vclass: 'Amp',
        tier: 'Group 3 High-Risk Prognostic Driver'
      },
      {
        gene: 'i(17q)',
        aaPos: 390,
        hgvs_c: 'Isochromosome 17q (-17p / +17q)',
        hgvs_p: 'Arm-level CNV imbalance',
        coord: 'chr17:p-arm loss / q-arm gain',
        rsid: 'Arm CNV',
        vaf: 88,
        vclass: 'CNV',
        tier: 'Non-WNT/Non-SHH Hallmark'
      }
    ]
  },
  {
    specimen_id: 'PBTA-MB-G4-04',
    source: 'OpenPBTA Reference Profile',
    entity: 'Medulloblastoma, non-WNT/non-SHH (Group 4)',
    entity_family: 'Medulloblastoma',
    grade: 4,
    age_years: 9,
    sex: 'M',
    location: 'Fourth ventricle',
    morphology: 'Uniform Neurocytic Sheets & Homer Wright Rosettes',
    morphology_tag: 'Embryonal / Rosettes',
    morphologyArchetype: 'embryonal_rosettes_g4',
    driver: 'PRDM6 / SNCAIP + KDM6A',
    gene_class: 'Group4',
    driver_tag: 'WNT / SHH / MYC',
    fusion: 'SNCAIP (5q23.2) tandem dup -> PRDM6 enhancer hijacking',
    cnv_flags: 'i(17q) (-17p/+17q); SNCAIP tandem dup (5q23.2); -8',
    ihc: 'GAB1-negative, β-catenin cytoplasmic, KCNA1+, Synaptophysin+',
    methylation_class: 'MB, Group 4 (calibrated score 0.95)',
    median_os_months: 76,
    os_months: 76,
    os_event: 0,
    purity_pct: 85,
    max_vaf_pct: 78,
    clinical_note: 'Group 4 medulloblastoma driven by 5q23.2 SNCAIP tandem duplication placing super-enhancers near PRDM6 (enhancer hijacking), alongside KDM6A truncation and i(17q).',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Uniform small round blue cells with neurocytic differentiation and well-formed Homer Wright rosettes.' },
      { id: 'Synaptophysin', label: 'Synaptophysin IHC (Diffuse +)', mode: 'cytoplasmic', summary: 'Strong cytoplasmic and rosette-core synaptophysin immunoreactivity.' },
      { id: 'GAB1', label: 'GAB1 IHC (Negative)', mode: 'nuclear_loss', summary: 'Negative GAB1 staining excluding SHH subgroup.' },
      { id: 'β-catenin', label: 'β-catenin IHC (Cytoplasmic Only)', mode: 'cytoplasmic', summary: 'Cytoplasmic/membranous pattern without nuclear staining.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Homer Wright Rosette Field', x: 0.45, y: 0.46, zoom: 40, description: 'Monomorphic neurocytic cells radially arranged around pale eosinophilic neuropil.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Synaptophysin Rosette Cores', x: 0.64, y: 0.48, zoom: 20, description: 'Accentuated brown synaptophysin positivity within rosette centers.', stainHint: 'Synaptophysin' }
    ],
    cnvSegments: [
      { chr: '5q', startChrIdx: 4, arm: 'q', log2: 0.68, label: 'SNCAIP (5q23.2) tandem dup -> PRDM6', status: 'rearranged' },
      { chr: '8p', startChrIdx: 7, arm: 'p', log2: -0.74, label: 'Monosomy 8 (-8)', status: 'loss' },
      { chr: '8q', startChrIdx: 7, arm: 'q', log2: -0.74, label: 'Monosomy 8 (-8)', status: 'loss' },
      { chr: '17p', startChrIdx: 16, arm: 'p', log2: -0.76, label: 'i(17q) -17p arm loss', status: 'loss' },
      { chr: '17q', startChrIdx: 16, arm: 'q', log2: 0.56, label: 'i(17q) +17q arm gain', status: 'gain' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'SNCAIP (5q23.2) Tandem Dup -> PRDM6 Enhancer Hijacking',
      chr: 'chr5q23.2 (cis topological reorganization)',
      partner5: { gene: 'SNCAIP Super-Enhancer', exons: '5q23.2 Dup', length: 300, domain: 'H3K27ac SE', domainStart: 60, domainEnd: 260 },
      partner3: { gene: 'PRDM6', exons: 'Ex 1-8 Ectopic', length: 595, domains: [{ name: 'PR/SET Histone Methyltransferase', start: 210, end: 360 }, { name: 'ZnF Array', start: 410, end: 570 }] },
      breakpointText: 'chr5:122,400,000-123,120,000 tandem dup (TAD boundary disruption)'
    },
    proteinLength: 1401,
    proteinGene: 'KDM6A (UTX Histone Demethylase)',
    proteinDomains: [
      { name: 'TPR Repeats', start: 90, end: 390, color: 'cyan' },
      { name: 'JmjC Demethylase', start: 1095, end: 1258, color: 'emerald' }
    ],
    variants: [
      {
        gene: 'KDM6A',
        aaPos: 953,
        hgvs_c: 'c.2857C>T',
        hgvs_p: 'p.Arg953Ter',
        coord: 'chrX:45083412 C>T',
        rsid: 'Truncating',
        vaf: 78,
        vclass: 'Nonsense',
        tier: 'Recurrent Group 4 Chromatin Modifier'
      },
      {
        gene: 'SNCAIP->PRDM6',
        aaPos: 450,
        hgvs_c: '5q23.2 tandem duplication',
        hgvs_p: 'PRDM6 enhancer hijacking',
        coord: 'chr5:122400000-123120000',
        rsid: 'Structural Dup',
        vaf: 85,
        vclass: 'Fusion',
        tier: 'Group 4 Canonical Driver'
      }
    ]
  },
  {
    specimen_id: 'PBTA-PA-BRAF-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Pilocytic astrocytoma',
    entity_family: 'Pilocytic Astrocytoma',
    grade: 1,
    age_years: 6,
    sex: 'F',
    location: 'Right cerebellar hemisphere',
    morphology: 'Biphasic Rosenthal Fibers & Microcysts',
    morphology_tag: 'Piloid & Rosenthal',
    morphologyArchetype: 'biphasic_pilocytic',
    driver: 'KIAA1549::BRAF',
    gene_class: 'BRAF',
    driver_tag: 'BRAF / FGFR1 / MYB',
    fusion: 'KIAA1549 (ex1-15)::BRAF (ex9-18)',
    cnv_flags: '7q34 tandem duplication (+7q34); quiet genome',
    ihc: 'GFAP+, OLIG2+, p16 retained, BRAF VE1-negative',
    methylation_class: 'LGG, PA posterior fossa (calibrated score 0.99)',
    median_os_months: 132,
    os_months: 132,
    os_event: 0,
    purity_pct: 72,
    max_vaf_pct: 54,
    clinical_note: 'Classic pediatric cerebellar pilocytic astrocytoma with 7q34 tandem duplication fusing KIAA1549 to the BRAF kinase domain (exons 9-18), removing the N-terminal autoinhibitory Ras-binding domain.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Biphasic compact piloid zones rich in Rosenthal fibers alternating with loose microcystic spongy areas containing eosinophilic granular bodies.' },
      { id: 'GFAP', label: 'GFAP IHC (Strong +)', mode: 'cytoplasmic', summary: 'Strong diffuse GFAP immunoreactivity within compact piloid fibrillary regions.' },
      { id: 'OLIG2', label: 'OLIG2 IHC (Nuclear +)', mode: 'nuclear_pos', summary: 'Moderate-to-strong nuclear OLIG2 expression across oligodendroglia-like microcystic regions.' },
      { id: 'BRAF VE1', label: 'BRAF VE1 IHC (Negative)', mode: 'nuclear_loss', summary: 'Negative for BRAF V600E mutant epitope (MAPK activation driven by KIAA1549::BRAF fusion instead).' }
    ],
    rois: [
      { id: 'roi-1', title: 'Compact Zone + Rosenthal Fibers', x: 0.28, y: 0.42, zoom: 40, description: 'Dense fibrillary piloid astrocytes with bright eosinophilic Rosenthal fibers.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Microcystic Spongy Zone + EGBs', x: 0.7, y: 0.56, zoom: 40, description: 'Loose myxoid microcysts with multipolar astrocytes and beaded eosinophilic granular bodies.', stainHint: 'H&E' }
    ],
    cnvSegments: [
      { chr: '7q', startChrIdx: 6, arm: 'q', log2: 0.58, label: '+7q34 tandem dup (KIAA1549::BRAF)', status: 'rearranged' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'KIAA1549 (ex1-15) :: BRAF (ex9-18) 7q34 Tandem Dup',
      chr: 'chr7q34 (~2 Mb tandem duplication)',
      partner5: { gene: 'KIAA1549', exons: 'Ex 1-15', length: 1450, domain: 'TM Anchor', domainStart: 980, domainEnd: 1220 },
      partner3: { gene: 'BRAF', exons: 'Ex 9-18', length: 766, domains: [{ name: 'Autoinhibitory RBD LOST', start: 155, end: 227, lost: true }, { name: 'Constitutive BRAF Kinase', start: 457, end: 717 }] },
      breakpointText: 'chr7:138,874,100 (KIAA1549) :: chr7:140,787,584 (BRAF)'
    },
    proteinLength: 766,
    proteinGene: 'BRAF Kinase Domain (Fusion Retained)',
    proteinDomains: [
      { name: 'RBD (Lost in Fusion)', start: 155, end: 227, color: 'rose' },
      { name: 'CRD', start: 234, end: 280, color: 'amber' },
      { name: 'Kinase Domain (Retained)', start: 457, end: 717, color: 'emerald' }
    ],
    variants: [
      {
        gene: 'KIAA1549::BRAF',
        aaPos: 380,
        hgvs_c: 'dup(7)(q34) ex15::ex9',
        hgvs_p: 'p.KIAA1549(ex1-15)::BRAF(ex9-18)',
        coord: 'chr7:138874100-140787584',
        rsid: '7q34 Tandem Dup',
        vaf: 54,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / MEK-Targeted'
      }
    ]
  },
  {
    specimen_id: 'PBTA-PXA-V600E-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Pleomorphic xanthoastrocytoma',
    entity_family: 'Pleomorphic Xanthoastrocytoma',
    grade: 3,
    age_years: 16,
    sex: 'F',
    location: 'Right temporal lobe (superficial cortex)',
    morphology: 'Pleomorphic Xanthomatous Giant Cells & EGBs',
    morphology_tag: 'Xanthomatous / Glioneuronal',
    morphologyArchetype: 'pleomorphic_xantho',
    driver: 'BRAF V600E',
    gene_class: 'BRAF',
    driver_tag: 'BRAF / FGFR1 / MYB',
    fusion: 'None (BRAF V600E + CDKN2A/B homdel)',
    cnv_flags: 'CDKN2A/B homdel (9p21.3); +7 gain',
    ihc: 'BRAF VE1+, CD34+, pericellular reticulin+, p16 loss',
    methylation_class: 'PXA (calibrated score 0.97)',
    median_os_months: 52,
    os_months: 52,
    os_event: 0,
    purity_pct: 79,
    max_vaf_pct: 41,
    clinical_note: 'Grade 3 pleomorphic xanthoastrocytoma combining marked pleomorphism, foamy lipidized xanthomatous giant cells, eosinophilic granular bodies, BRAF p.Val600Glu (V600E), and homozygous CDKN2A/B deletion.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Strikingly pleomorphic giant/multinucleated astrocytes with foamy lipidized cytoplasm, perivascular lymphocytes, and EGBs.' },
      { id: 'BRAF VE1', label: 'BRAF VE1 IHC (Strong Cytoplasmic +)', mode: 'cytoplasmic', summary: 'Intense diffuse cytoplasmic BRAF VE1 immunoreactivity in giant and spindle tumor cells.' },
      { id: 'CD34', label: 'CD34 IHC (Patchy Membranous +)', mode: 'cytoplasmic', summary: 'Characteristic branching pericellular CD34 reactivity.' },
      { id: 'p16', label: 'p16 / CDKN2A IHC (Complete Loss)', mode: 'nuclear_loss', summary: 'Loss of p16 protein matching 9p21.3 homozygous deletion.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Xanthomatous Giant Cells & EGBs', x: 0.45, y: 0.44, zoom: 40, description: 'Bizarre multinucleated cells with lipid vacuoles adjacent to eosinophilic granular bodies.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'BRAF VE1 Mutant Positivity', x: 0.66, y: 0.56, zoom: 20, description: 'Crisp brown BRAF V600E VE1 cytoplasmic staining throughout tumor lobule.', stainHint: 'BRAF VE1' }
    ],
    cnvSegments: [
      { chr: '7p', startChrIdx: 6, arm: 'p', log2: 0.46, label: '+7 chromosome gain', status: 'gain' },
      { chr: '7q', startChrIdx: 6, arm: 'q', log2: 0.46, label: '+7 chromosome gain', status: 'gain' },
      { chr: '9p', startChrIdx: 8, arm: 'p', log2: -1.6, label: 'CDKN2A/B homdel (9p21.3)', status: 'homdel' }
    ],
    fusionModel: {
      type: 'snv_cnv',
      title: 'BRAF V600E Hotspot Mutation + CDKN2A/B Homozygous Deletion',
      chr: 'chr7q34 (BRAF) + chr9p21.3 (CDKN2A/B)',
      mechanism: 'BRAF c.1799T>A (p.Val600Glu) constitutively locks kinase activation loop; 9p21.3 deletion accelerates progression to CNS WHO grade 3.',
      badgeLeft: 'BRAF VE1: Positive',
      badgeRight: 'Targetable: BRAF/MEK Inhibition'
    },
    proteinLength: 766,
    proteinGene: 'BRAF (Serine/Threonine Kinase)',
    proteinDomains: [
      { name: 'RBD', start: 155, end: 227, color: 'cyan' },
      { name: 'CRD', start: 234, end: 280, color: 'emerald' },
      { name: 'Kinase Domain (V600E)', start: 457, end: 717, color: 'amber' }
    ],
    variants: [
      {
        gene: 'BRAF',
        aaPos: 600,
        hgvs_c: 'c.1799T>A',
        hgvs_p: 'p.Val600Glu (V600E)',
        coord: 'chr7:140753336 A>T',
        rsid: 'rs113488022',
        vaf: 41,
        vclass: 'Missense',
        tier: 'FDA/CIViC Tier I-A Targeted (Dabrafenib + Trametinib)'
      },
      {
        gene: 'CDKN2A/B',
        aaPos: 120,
        hgvs_c: '9p21.3 homozygous deletion',
        hgvs_p: 'p16/p14ARF biallelic loss',
        coord: 'chr9:21967751-22009362',
        rsid: 'CNV Homdel',
        vaf: 79,
        vclass: 'Homdel',
        tier: 'Hallmark PXA Co-alteration'
      }
    ]
  },
  {
    specimen_id: 'PBTA-DNET-FGFR1-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Dysembryoplastic neuroepithelial tumor (FGFR1-altered)',
    entity_family: 'DNET',
    grade: 1,
    age_years: 13,
    sex: 'M',
    location: 'Left mesial temporal cortex',
    morphology: 'Specific Glioneuronal Element & Floating Neurons',
    morphology_tag: 'Xanthomatous / Glioneuronal',
    morphologyArchetype: 'dnet_glioneuronal',
    driver: 'FGFR1-ITD',
    gene_class: 'FGFR1',
    driver_tag: 'BRAF / FGFR1 / MYB',
    fusion: 'FGFR1 Tyrosine Kinase Domain ITD (ex10-18 tandem dup, chr8p11.23)',
    cnv_flags: 'Focal 8p11.23 FGFR1 TKD ITD; quiet genome',
    ihc: 'OLIG2+ (oligodendroglia-like cells), NeuN+ (floating neurons), CD34-negative',
    methylation_class: 'LGG, DNT (calibrated score 0.97)',
    median_os_months: 128,
    os_months: 128,
    os_event: 0,
    purity_pct: 70,
    max_vaf_pct: 48,
    clinical_note: 'Epilepsy-associated DNET featuring pathognomonic mucin-rich intracortical columns of OLIG2+ oligodendroglia-like cells with floating mature NeuN+ neurons and FGFR1 tyrosine kinase domain ITD.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Intracortical mucin-rich alveolar pools traversed by oligodendroglia-like axonal columns and mature floating neurons.' },
      { id: 'OLIG2', label: 'OLIG2 IHC (Nuclear + in OLCs)', mode: 'nuclear_pos', summary: 'Strong nuclear OLIG2 positivity in uniform small round oligodendroglia-like cells lining mucin pools.' },
      { id: 'NeuN', label: 'NeuN IHC (Floating Neurons +)', mode: 'dot_like', summary: 'Crisp NeuN positivity exclusively highlighting mature floating neurons suspended in mucin lakes.' },
      { id: 'CD34', label: 'CD34 IHC (Endothelium Only)', mode: 'nuclear_loss', summary: 'Negative in tumor cells (helps exclude ganglioglioma / MVNT).' }
    ],
    rois: [
      { id: 'roi-1', title: 'Specific Glioneuronal Element', x: 0.38, y: 0.44, zoom: 20, description: 'Parallel capillary/axonal bundles lined by uniform oligodendroglia-like cells.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'Floating Neuron in Mucin Pool', x: 0.66, y: 0.52, zoom: 40, description: 'Large mature multipolar neuron floating without perineuronal satellitosis inside basophilic mucin.', stainHint: 'H&E' }
    ],
    cnvSegments: [
      { chr: '8p', startChrIdx: 7, arm: 'p', log2: 0.62, label: 'FGFR1 TKD ITD (8p11.23)', status: 'rearranged' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'FGFR1 Tyrosine Kinase Domain Internal Tandem Duplication (ITD)',
      chr: 'chr8p11.23 (intagenic tandem duplication)',
      partner5: { gene: 'FGFR1 TKD-1', exons: 'Ex 1-18', length: 822, domain: 'Tyrosine Kinase I', domainStart: 478, domainEnd: 767 },
      partner3: { gene: 'FGFR1 TKD-2 (Dup)', exons: 'Ex 10-18', length: 344, domains: [{ name: 'Duplicated Kinase Domain', start: 35, end: 310 }] },
      breakpointText: 'chr8:38,412,500-38,425,400 tandem duplication (TKD-TKD in-frame)'
    },
    proteinLength: 1120,
    proteinGene: 'FGFR1-TKD ITD Duplicated Construct',
    proteinDomains: [
      { name: 'Ig-like I-III', start: 40, end: 360, color: 'cyan' },
      { name: 'TKD Copy 1', start: 478, end: 767, color: 'emerald' },
      { name: 'TKD Copy 2 (ITD)', start: 785, end: 1075, color: 'amber' }
    ],
    variants: [
      {
        gene: 'FGFR1',
        aaPos: 825,
        hgvs_c: 'dup(8)(p11.23) ex10-ex18 ITD',
        hgvs_p: 'p.FGFR1_TKD_ITD',
        coord: 'chr8:38412500-38425400',
        rsid: 'Intragenic ITD',
        vaf: 48,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / DNET Hallmark'
      }
    ]
  },
  {
    specimen_id: 'PBTA-LGG-MYB-01',
    source: 'OpenPBTA Reference Profile',
    entity: 'Angiocentric glioma (MYB::QKI)',
    entity_family: 'Angiocentric Glioma',
    grade: 1,
    age_years: 11,
    sex: 'F',
    location: 'Right frontoparietal cortex',
    morphology: 'Monomorphic Bipolar Perivascular Pseudorosettes',
    morphology_tag: 'Pseudorosettes',
    morphologyArchetype: 'angiocentric_bipolar',
    driver: 'MYB::QKI',
    gene_class: 'MYB',
    driver_tag: 'BRAF / FGFR1 / MYB',
    fusion: 'MYB (ex1-9)::QKI (ex5-8)',
    cnv_flags: 'chr6q23.3 / 6q26 microdeletion fusion',
    ihc: 'GFAP+, EMA perinuclear dot+, IDH1 R132H-negative, Ki-67 2%',
    methylation_class: 'LGG, MYB/MYBL1 (calibrated score 0.98)',
    median_os_months: 120,
    os_months: 120,
    os_event: 0,
    purity_pct: 75,
    max_vaf_pct: 52,
    clinical_note: 'Cortical epilepsy-associated angiocentric glioma defined by MYB::QKI tripartite oncogenic mechanism (MYB truncation + QKI enhancer hijacking + QKI haploinsufficiency) with bipolar perivascular cuffing and EMA dot-like staining.',
    stains: [
      { id: 'H&E', label: 'H&E (Virtual Whole Slide)', mode: 'he', summary: 'Monomorphic bipolar spindle astrocytes arranged longitudinally and radially around cortical blood vessels.' },
      { id: 'GFAP', label: 'GFAP IHC (Strong +)', mode: 'cytoplasmic', summary: 'Diffuse fibrillary GFAP immunoreactivity in angiocentric tumor cuffs.' },
      { id: 'EMA', label: 'EMA IHC (Paranuclear Dot +)', mode: 'dot_like', summary: 'Diagnostic ependymal-like punctate paranuclear EMA dot staining along perivascular sleeves.' },
      { id: 'Ki-67', label: 'Ki-67 IHC (Low ~2%)', mode: 'nuclear_loss', summary: 'Very low proliferative index (Ki-67 2%), consistent with CNS WHO grade 1.' }
    ],
    rois: [
      { id: 'roi-1', title: 'Perivascular Bipolar Cuffing', x: 0.42, y: 0.45, zoom: 20, description: 'Single-to-multilayered sleeves of monomorphic spindle cells tracking cortical vessels.', stainHint: 'H&E' },
      { id: 'roi-2', title: 'EMA Perinuclear Dot Staining', x: 0.68, y: 0.4, zoom: 40, description: 'Tiny discrete brown perinuclear EMA dots confirming ependymoid differentiation.', stainHint: 'EMA' }
    ],
    cnvSegments: [
      { chr: '6q', startChrIdx: 5, arm: 'q', log2: -0.78, label: '6q23.3-6q26 microdeletion (MYB::QKI)', status: 'loss' }
    ],
    fusionModel: {
      type: 'fusion',
      title: 'MYB (ex1-9) :: QKI (ex5-8) 6q Deletion Fusion',
      chr: 'chr6q23.3 :: chr6q26',
      partner5: { gene: 'MYB', exons: 'Ex 1-9', length: 640, domain: 'SANT DNA-BD + TAD', domainStart: 38, domainEnd: 330 },
      partner3: { gene: 'QKI', exons: 'Ex 5-8', length: 341, domains: [{ name: 'Negative Reg Lost', start: 1, end: 120, lost: true }, { name: 'QKI 3-Prime Enhancer', start: 180, end: 341 }] },
      breakpointText: 'chr6:135,198,210 (MYB) :: chr6:163,561,940 (QKI)'
    },
    proteinLength: 520,
    proteinGene: 'MYB::QKI Fusion Protein',
    proteinDomains: [
      { name: 'MYB DNA-BD', start: 40, end: 195, color: 'cyan' },
      { name: 'MYB Transactivation', start: 230, end: 365, color: 'emerald' },
      { name: 'QKI C-Term Tail', start: 390, end: 495, color: 'amber' }
    ],
    variants: [
      {
        gene: 'MYB::QKI',
        aaPos: 375,
        hgvs_c: 'del(6)(q23.3q26) ex9::ex5',
        hgvs_p: 'p.MYB(ex1-9)::QKI(ex5-8)',
        coord: 'chr6:135198210-163561940',
        rsid: '6q Fusion',
        vaf: 52,
        vclass: 'Fusion',
        tier: 'WHO CNS5 Diagnostic / Angiocentric Glioma'
      }
    ]
  }
];
