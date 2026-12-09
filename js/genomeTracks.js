/**
 * Slide-to-Variant — Pure Browser-Native SVG Genomic & Survival Tracks
 *   Track 1: Genome-wide Chromosome Log2 CNV Profile (chr1-22, X)
 *   Track 2: Exon-Domain Structural Fusion / ITD / Non-Fusion Driver Diagram
 *   Track 3: Somatic Variant Lollipop & VAF vs Tumor Purity Track
 *   Track 4: Product-Limit Kaplan-Meier Survival Curve + Log-Rank Summary
 */

const CHROMOSOMES = [
  { id: '1', relLen: 1.0 },
  { id: '2', relLen: 0.97 },
  { id: '3', relLen: 0.8 },
  { id: '4', relLen: 0.77 },
  { id: '5', relLen: 0.73 },
  { id: '6', relLen: 0.69 },
  { id: '7', relLen: 0.64 },
  { id: '8', relLen: 0.59 },
  { id: '9', relLen: 0.56 },
  { id: '10', relLen: 0.54 },
  { id: '11', relLen: 0.54 },
  { id: '12', relLen: 0.54 },
  { id: '13', relLen: 0.46 },
  { id: '14', relLen: 0.43 },
  { id: '15', relLen: 0.41 },
  { id: '16', relLen: 0.37 },
  { id: '17', relLen: 0.34 },
  { id: '18', relLen: 0.33 },
  { id: '19', relLen: 0.25 },
  { id: '20', relLen: 0.27 },
  { id: '21', relLen: 0.21 },
  { id: '22', relLen: 0.22 },
  { id: 'X', relLen: 0.63 }
];

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function deterministicRand(seedInt) {
  let x = (seedInt || 1) >>> 0;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

function stringSeed(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) {
    h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h) + 1;
}

function domainColorVar(key) {
  switch (key) {
    case 'emerald':
      return 'var(--accent-emerald)';
    case 'amber':
      return 'var(--accent-amber)';
    case 'rose':
      return 'var(--accent-rose)';
    default:
      return 'var(--accent-cyan)';
  }
}

export function renderCnvTrack(svgEl, specimen, onSegmentSelect) {
  const W = 820;
  const H = 205;
  const padL = 44;
  const padR = 14;
  const plotTop = 26;
  const plotH = 132;
  const plotBot = plotTop + plotH;
  const plotW = W - padL - padR;

  const totalRel = CHROMOSOMES.reduce((acc, c) => acc + c.relLen, 0);
  const chrLayouts = [];
  let curX = padL;
  CHROMOSOMES.forEach((c, idx) => {
    const cw = (c.relLen / totalRel) * plotW;
    chrLayouts.push({ ...c, idx, x: curX, w: cw, mid: curX + cw / 2 });
    curX += cw;
  });

  // Map log2 in [-2.2, +2.6] -> Y
  const logMin = -2.2;
  const logMax = 2.6;
  const yForLog2 = (v) => {
    const clamped = Math.max(logMin, Math.min(logMax, v));
    return plotBot - ((clamped - logMin) / (logMax - logMin)) * plotH;
  };

  const y0 = yForLog2(0);
  const yAmp = yForLog2(1.0);
  const yHom = yForLog2(-1.2);
  const rng = deterministicRand(stringSeed(specimen.specimen_id));

  let bandsSvg = '';
  let dotsSvg = '';
  let labelsSvg = '';

  const segMap = new Map();
  (specimen.cnvSegments || []).forEach((seg, sIdx) => {
    const key = `${seg.startChrIdx}:${seg.arm}`;
    segMap.set(key, { ...seg, sIdx });
  });

  chrLayouts.forEach((chr) => {
    const altBg = chr.idx % 2 === 0 ? 'rgba(148, 163, 184, 0.06)' : 'rgba(148, 163, 184, 0.015)';
    bandsSvg += `<rect x="${chr.x.toFixed(1)}" y="${plotTop}" width="${chr.w.toFixed(1)}" height="${plotH}" fill="${altBg}" />`;
    bandsSvg += `<line x1="${chr.x.toFixed(1)}" y1="${plotTop}" x2="${chr.x.toFixed(1)}" y2="${plotBot}" stroke="var(--border-subtle)" stroke-width="0.8" />`;

    // Ideogram footer block
    const pW = chr.w * 0.42;
    const qW = chr.w * 0.58;
    bandsSvg += `<rect x="${(chr.x + 1).toFixed(1)}" y="${plotBot + 6}" width="${Math.max(2, pW - 1.5).toFixed(1)}" height="7" rx="2" fill="var(--border-strong)" />`;
    bandsSvg += `<rect x="${(chr.x + pW + 0.5).toFixed(1)}" y="${plotBot + 6}" width="${Math.max(2, qW - 1.5).toFixed(1)}" height="7" rx="2" fill="var(--text-muted)" opacity="0.55" />`;

    if (chr.idx % 2 === 0 || chr.id === 'X') {
      labelsSvg += `<text x="${chr.mid.toFixed(1)}" y="${plotBot + 26}" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--text-muted)">${chr.id}</text>`;
    }

    // Generate p-arm and q-arm probes + segment bars
    ['p', 'q'].forEach((arm) => {
      const armStart = arm === 'p' ? chr.x + 1 : chr.x + chr.w * 0.43;
      const armEnd = arm === 'p' ? chr.x + chr.w * 0.41 : chr.x + chr.w - 1;
      const seg = segMap.get(`${chr.idx}:${arm}`);
      const baseLog2 = seg ? seg.log2 : 0;

      // Scatter probes
      const probeCount = arm === 'p' ? 4 : 6;
      for (let p = 0; p < probeCount; p += 1) {
        const px = armStart + ((p + 0.5) / probeCount) * (armEnd - armStart);
        const jitter = seg && seg.status === 'rearranged' ? (rng() - 0.5) * 1.45 : (rng() - 0.5) * 0.24;
        const py = yForLog2(baseLog2 + jitter);
        let dotCol = 'var(--text-muted)';
        if (seg) {
          if (seg.status === 'homdel' || seg.status === 'loss') dotCol = 'var(--accent-rose)';
          else if (seg.status === 'amp') dotCol = 'var(--accent-amber)';
          else if (seg.status === 'gain' || seg.status === 'rearranged') dotCol = 'var(--accent-cyan)';
        }
        dotsSvg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${seg ? 2.1 : 1.5}" fill="${dotCol}" opacity="${seg ? '0.88' : '0.45'}" />`;
      }

      if (seg) {
        const segY = yForLog2(seg.log2);
        let segCol = 'var(--accent-cyan)';
        if (seg.status === 'homdel' || seg.status === 'loss') segCol = 'var(--accent-rose)';
        else if (seg.status === 'amp') segCol = 'var(--accent-amber)';

        const segW = Math.max(5, armEnd - armStart);
        dotsSvg += `<line x1="${armStart.toFixed(1)}" y1="${segY.toFixed(1)}" x2="${(armStart + segW).toFixed(1)}" y2="${segY.toFixed(1)}" stroke="${segCol}" stroke-width="3.2" stroke-linecap="round" />`;
        dotsSvg += `<g class="cnv-hit-group" data-cnv-idx="${seg.sIdx}" tabindex="0" role="button" aria-label="${escapeXml(seg.label)}" style="cursor:pointer;">`;
        dotsSvg += `<circle cx="${((armStart + armEnd) / 2).toFixed(1)}" cy="${segY.toFixed(1)}" r="6" fill="${segCol}" opacity="0.22" />`;
        dotsSvg += `<circle cx="${((armStart + armEnd) / 2).toFixed(1)}" cy="${segY.toFixed(1)}" r="3.4" fill="${segCol}" stroke="var(--bg-elevated)" stroke-width="1" />`;
        dotsSvg += `</g>`;
      }
    });
  });

  // Top callout badges for up to 3 major altered CNV events
  let calloutsSvg = '';
  (specimen.cnvSegments || []).slice(0, 3).forEach((seg, i) => {
    const chr = chrLayouts[seg.startChrIdx];
    if (!chr) return;
    const xPos = Math.max(padL + 65, Math.min(W - 95, chr.mid));
    const yPos = seg.log2 >= 0 ? Math.max(15, yForLog2(seg.log2) - 8) : Math.min(plotBot - 6, yForLog2(seg.log2) + 14);
    const col = seg.status === 'homdel' || seg.status === 'loss' ? 'var(--accent-rose)' : seg.status === 'amp' ? 'var(--accent-amber)' : 'var(--accent-cyan)';
    const shortTxt = seg.label.length > 26 ? `${seg.label.slice(0, 24)}..` : seg.label;
    calloutsSvg += `<text x="${xPos.toFixed(1)}" y="${(yPos - (i % 2) * 2).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="${col}">${escapeXml(shortTxt)}</text>`;
  });

  svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svgEl.innerHTML = `
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" />
    ${bandsSvg}
    <line x1="${padL}" y1="${yAmp.toFixed(1)}" x2="${W - padR}" y2="${yAmp.toFixed(1)}" stroke="var(--accent-amber)" stroke-width="1" stroke-dasharray="4 4" opacity="0.65" />
    <line x1="${padL}" y1="${y0.toFixed(1)}" x2="${W - padR}" y2="${y0.toFixed(1)}" stroke="var(--text-muted)" stroke-width="1" opacity="0.55" />
    <line x1="${padL}" y1="${yHom.toFixed(1)}" x2="${W - padR}" y2="${yHom.toFixed(1)}" stroke="var(--accent-rose)" stroke-width="1" stroke-dasharray="4 4" opacity="0.7" />
    <text x="${padL - 6}" y="${(yAmp + 3).toFixed(1)}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--accent-amber)">+1.0</text>
    <text x="${padL - 6}" y="${(y0 + 3).toFixed(1)}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">0.0</text>
    <text x="${padL - 6}" y="${(yHom + 3).toFixed(1)}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--accent-rose)">-1.2</text>
    ${dotsSvg}
    ${calloutsSvg}
    ${labelsSvg}
  `;

  if (typeof onSegmentSelect === 'function') {
    svgEl.querySelectorAll('[data-cnv-idx]').forEach((node) => {
      const idx = Number(node.getAttribute('data-cnv-idx'));
      const seg = specimen.cnvSegments[idx];
      if (!seg) return;
      node.addEventListener('click', () => onSegmentSelect(seg));
      node.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onSegmentSelect(seg);
        }
      });
    });
  }
}

export function renderFusionTrack(svgEl, specimen) {
  const W = 820;
  const H = 185;
  svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const fm = specimen.fusionModel;
  if (!fm || fm.type !== 'fusion') {
    const title = escapeXml(fm?.title || `${specimen.driver} Structural & Driver Status`);
    const chr = escapeXml(fm?.chr || 'Diploid Structural Locus');
    const mech = escapeXml(fm?.mechanism || specimen.clinical_note || 'Driven by somatic SNV/CNV events without chimeric RNA fusion.');
    const badgeL = escapeXml(fm?.badgeLeft || 'RNA Fusion: Negative');
    const badgeR = escapeXml(fm?.badgeRight || specimen.driver);

    svgEl.innerHTML = `
      <rect x="8" y="10" width="${W - 16}" height="${H - 20}" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2" />
      <text x="24" y="36" font-size="13" font-weight="700" font-family="var(--font-sans)" fill="var(--text-primary)">${title}</text>
      <text x="24" y="56" font-size="11" font-family="var(--font-mono)" fill="var(--accent-cyan)">${chr}</text>
      <rect x="24" y="72" width="235" height="26" rx="13" fill="var(--accent-emerald-soft)" stroke="var(--accent-emerald-border)" />
      <text x="141" y="89" text-anchor="middle" font-size="10.5" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-emerald-text)">${badgeL}</text>
      <rect x="272" y="72" width="320" height="26" rx="13" fill="var(--accent-amber-soft)" stroke="var(--accent-amber-border)" />
      <text x="432" y="89" text-anchor="middle" font-size="10.5" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-amber)">${badgeR}</text>
      <foreignObject x="24" y="110" width="${W - 48}" height="56">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:var(--font-sans);font-size:12px;line-height:1.45;color:var(--text-secondary);">
          ${mech}
        </div>
      </foreignObject>
    `;
    return;
  }

  // Exon-Domain Structural Fusion / ITD Diagram
  const p5 = fm.partner5;
  const p3 = fm.partner3;
  const leftX = 32;
  const leftW = 310;
  const rightX = 478;
  const rightW = 310;
  const barY = 74;

  // 5' partner domain
  const d5Start = leftX + ((p5.domainStart || 20) / (p5.length || 500)) * leftW;
  const d5W = Math.max(46, (((p5.domainEnd || 200) - (p5.domainStart || 20)) / (p5.length || 500)) * leftW);

  let rightDomainsSvg = '';
  (p3.domains || []).forEach((dom, idx) => {
    const rx = rightX + (dom.start / (p3.length || 600)) * rightW;
    const rw = Math.max(48, ((dom.end - dom.start) / (p3.length || 600)) * rightW);
    const fill = dom.lost ? 'var(--accent-rose-soft)' : idx % 2 === 0 ? 'var(--accent-emerald)' : 'var(--accent-amber)';
    const stroke = dom.lost ? 'var(--accent-rose)' : 'none';
    const dash = dom.lost ? 'stroke-dasharray="4 3"' : '';
    const txtFill = dom.lost ? 'var(--accent-rose)' : '#04101d';
    rightDomainsSvg += `
      <rect x="${rx.toFixed(1)}" y="${barY - 4}" width="${Math.min(rw, rightX + rightW - rx).toFixed(1)}" height="28" rx="4" fill="${fill}" stroke="${stroke}" ${dash} />
      <text x="${(rx + Math.min(rw, rightX + rightW - rx) / 2).toFixed(1)}" y="${barY + 14}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="${txtFill}">${escapeXml(dom.name)}</text>
    `;
  });

  svgEl.innerHTML = `
    <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
    <text x="24" y="30" font-size="12.5" font-weight="700" font-family="var(--font-sans)" fill="var(--text-primary)">${escapeXml(fm.title)}</text>
    <text x="${W - 24}" y="30" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" fill="var(--accent-cyan)">${escapeXml(fm.chr)}</text>

    <!-- 5' Partner -->
    <text x="${leftX}" y="54" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-cyan)">5' ${escapeXml(p5.gene)} (${escapeXml(p5.exons)})</text>
    <rect x="${leftX}" y="${barY}" width="${leftW}" height="20" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-cyan)" stroke-width="1.5" />
    <rect x="${d5Start.toFixed(1)}" y="${barY - 4}" width="${Math.min(d5W, leftX + leftW - d5Start).toFixed(1)}" height="28" rx="4" fill="var(--accent-cyan)" />
    <text x="${(d5Start + Math.min(d5W, leftX + leftW - d5Start) / 2).toFixed(1)}" y="${barY + 14}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="#04101d">${escapeXml(p5.domain)}</text>

    <!-- Breakpoint Bridge Arc -->
    <path d="M ${leftX + leftW} ${barY + 10} C ${leftX + leftW + 40} ${barY - 26}, ${rightX - 40} ${barY - 26}, ${rightX} ${barY + 10}" fill="none" stroke="var(--accent-amber)" stroke-width="2.5" stroke-dasharray="5 3" />
    <polygon points="${rightX - 6},${barY + 4} ${rightX + 2},${barY + 10} ${rightX - 6},${barY + 16}" fill="var(--accent-amber)" />
    <text x="${W / 2}" y="${barY - 18}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-amber)">BREAKPOINT</text>

    <!-- 3' Partner -->
    <text x="${rightX}" y="54" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-emerald-text)">3' ${escapeXml(p3.gene)} (${escapeXml(p3.exons)})</text>
    <rect x="${rightX}" y="${barY}" width="${rightW}" height="20" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-emerald)" stroke-width="1.5" />
    ${rightDomainsSvg}

    <!-- Resulting Chimeric Architecture Footer -->
    <rect x="24" y="126" width="${W - 48}" height="38" rx="6" fill="var(--bg-secondary)" stroke="var(--border-subtle)" />
    <text x="36" y="149" font-size="10.5" font-family="var(--font-mono)" fill="var(--text-secondary)">Breakpoint (GRCh38): ${escapeXml(fm.breakpointText)}</text>
  `;
}

export function renderLollipopTrack(svgEl, specimen, selectedIdx = 0, onVariantSelect) {
  const W = 820;
  const H = 200;
  const padL = 50;
  const padR = 26;
  const plotW = W - padL - padR;
  const topY = 26;
  const baseLineY = 148;
  const stemHeight = baseLineY - topY;
  const pLen = Math.max(100, Number(specimen.proteinLength) || 500);
  const purity = Number(specimen.purity_pct) || 80;
  const yPurity = baseLineY - (purity / 100) * stemHeight;

  const xForAa = (aa) => padL + (Math.max(0, Math.min(pLen, aa)) / pLen) * plotW;

  let domainsSvg = '';
  (specimen.proteinDomains || []).forEach((dom) => {
    const dx = xForAa(dom.start);
    const dw = Math.max(24, xForAa(dom.end) - dx);
    const col = domainColorVar(dom.color);
    domainsSvg += `
      <rect x="${dx.toFixed(1)}" y="${baseLineY - 8}" width="${dw.toFixed(1)}" height="16" rx="4" fill="${col}" opacity="0.88" />
      <text x="${(dx + dw / 2).toFixed(1)}" y="${baseLineY + 23}" text-anchor="middle" font-size="9.5" font-weight="600" font-family="var(--font-mono)" fill="var(--text-secondary)">${escapeXml(dom.name)}</text>
    `;
  });

  let lollipopsSvg = '';
  (specimen.variants || []).forEach((v, idx) => {
    const cx = xForAa(v.aaPos || pLen * 0.5);
    const vaf = Math.max(0, Math.min(100, Number(v.vaf) || 0));
    const cy = baseLineY - (vaf / 100) * stemHeight;
    const isSel = idx === selectedIdx;

    let headCol = 'var(--accent-cyan)';
    if (v.vclass === 'Missense' || v.vclass === 'Epigenetic') headCol = 'var(--accent-emerald)';
    else if (v.vclass === 'Nonsense' || v.vclass === 'Frameshift' || v.vclass === 'Splice' || v.vclass === 'Homdel') headCol = 'var(--accent-rose)';
    else if (v.vclass === 'Amp' || v.vclass === 'Fusion') headCol = 'var(--accent-amber)';
    else if (v.vclass === 'Neutral') headCol = 'var(--text-muted)';

    lollipopsSvg += `
      <g class="lollipop-node" data-var-idx="${idx}" tabindex="0" role="button" aria-label="${escapeXml(v.gene)} ${escapeXml(v.hgvs_p)} VAF ${vaf}%" style="cursor:pointer;">
        <line x1="${cx.toFixed(1)}" y1="${baseLineY - 8}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${headCol}" stroke-width="${isSel ? 2.6 : 1.8}" />
        ${isSel ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11" fill="none" stroke="var(--text-primary)" stroke-width="1.8" stroke-dasharray="3 2" />` : ''}
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isSel ? 7.2 : 6}" fill="${headCol}" stroke="var(--bg-elevated)" stroke-width="1.5" />
        <text x="${cx.toFixed(1)}" y="${Math.max(13, cy - 12).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">${escapeXml(v.gene)} (${vaf}%)</text>
      </g>
    `;
  });

  svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svgEl.innerHTML = `
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" />
    <!-- VAF % Y-axis guides -->
    <line x1="${padL}" y1="${topY}" x2="${W - padR}" y2="${topY}" stroke="var(--border-subtle)" stroke-width="0.8" />
    <line x1="${padL}" y1="${(topY + stemHeight / 2).toFixed(1)}" x2="${W - padR}" y2="${(topY + stemHeight / 2).toFixed(1)}" stroke="var(--border-subtle)" stroke-width="0.8" stroke-dasharray="3 3" />
    <line x1="${padL}" y1="${yPurity.toFixed(1)}" x2="${W - padR}" y2="${yPurity.toFixed(1)}" stroke="var(--accent-cyan)" stroke-width="1.1" stroke-dasharray="5 3" opacity="0.8" />
    <text x="${padL - 7}" y="${topY + 3}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">100%</text>
    <text x="${padL - 7}" y="${(topY + stemHeight / 2 + 3).toFixed(1)}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">50%</text>
    <text x="${padL - 7}" y="${baseLineY + 3}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">0%</text>
    <text x="${W - padR}" y="${(yPurity - 4).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-cyan)">Tumor Purity ${purity}%</text>

    <!-- Protein Backbone -->
    <rect x="${padL}" y="${baseLineY - 5}" width="${plotW}" height="10" rx="5" fill="var(--border-strong)" />
    ${domainsSvg}
    ${lollipopsSvg}
    <text x="${padL}" y="${H - 8}" font-size="9.5" font-family="var(--font-mono)" fill="var(--text-muted)">0 aa · ${escapeXml(specimen.proteinGene || specimen.driver)}</text>
    <text x="${W - padR}" y="${H - 8}" text-anchor="end" font-size="9.5" font-family="var(--font-mono)" fill="var(--text-muted)">${pLen} aa</text>
  `;

  if (typeof onVariantSelect === 'function') {
    svgEl.querySelectorAll('[data-var-idx]').forEach((node) => {
      const idx = Number(node.getAttribute('data-var-idx'));
      node.addEventListener('click', () => onVariantSelect(idx));
      node.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onVariantSelect(idx);
        }
      });
    });
  }
}

function computeKmCurve(rows) {
  if (!rows || rows.length === 0) {
    return { points: [{ t: 0, s: 1 }], censors: [], medianOs: null };
  }
  const sorted = rows
    .map((r) => ({
      t: Number(r.median_os_months ?? r.os_months ?? 0),
      e: Number(r.os_event ?? 0) === 1 ? 1 : 0
    }))
    .sort((a, b) => a.t - b.t);

  const uniqueTimes = Array.from(new Set(sorted.map((item) => item.t))).sort((a, b) => a - b);
  let atRisk = sorted.length;
  let surv = 1.0;
  const points = [{ t: 0, s: 1.0 }];
  const censors = [];
  let medianOs = null;

  uniqueTimes.forEach((time) => {
    const atTime = sorted.filter((item) => item.t === time);
    const events = atTime.filter((item) => item.e === 1).length;
    const censored = atTime.length - events;

    if (events > 0 && atRisk > 0) {
      surv *= 1 - events / atRisk;
      points.push({ t: time, s: surv });
      if (medianOs === null && surv <= 0.5) {
        medianOs = time;
      }
    }
    if (censored > 0) {
      censors.push({ t: time, s: surv });
      if (points[points.length - 1].t < time) {
        points.push({ t: time, s: surv });
      }
    }
    atRisk -= atTime.length;
  });

  const maxT = sorted[sorted.length - 1].t;
  if (points[points.length - 1].t < maxT) {
    points.push({ t: maxT, s: surv });
  }

  return { points, censors, medianOs, maxT };
}

function erfcApprox(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? ans : 2 - ans;
}

function computeLogRankBetween(groupA, groupB) {
  if (!groupA.length || !groupB.length) return null;
  const combined = [
    ...groupA.map((r) => ({ t: Number(r.median_os_months ?? r.os_months ?? 0), e: Number(r.os_event ?? 0) === 1 ? 1 : 0, g: 0 })),
    ...groupB.map((r) => ({ t: Number(r.median_os_months ?? r.os_months ?? 0), e: Number(r.os_event ?? 0) === 1 ? 1 : 0, g: 1 }))
  ].sort((a, b) => a.t - b.t);

  const eventTimes = Array.from(new Set(combined.filter((x) => x.e === 1).map((x) => x.t))).sort((a, b) => a - b);
  let n0 = groupA.length;
  let n1 = groupB.length;
  let obs0 = 0;
  let exp0 = 0;
  let variance = 0;

  let idx = 0;
  eventTimes.forEach((time) => {
    while (idx < combined.length && combined[idx].t < time) {
      if (combined[idx].g === 0) n0 -= 1;
      else n1 -= 1;
      idx += 1;
    }
    let d0 = 0;
    let d1 = 0;
    let c0 = 0;
    let c1 = 0;
    while (idx < combined.length && combined[idx].t === time) {
      if (combined[idx].e === 1) {
        if (combined[idx].g === 0) d0 += 1;
        else d1 += 1;
      } else {
        if (combined[idx].g === 0) c0 += 1;
        else c1 += 1;
      }
      idx += 1;
    }
    const nTot = n0 + n1;
    const dTot = d0 + d1;
    if (nTot > 1 && dTot > 0) {
      obs0 += d0;
      exp0 += (n0 * dTot) / nTot;
      variance += (n0 * n1 * dTot * (nTot - dTot)) / (nTot * nTot * (nTot - 1));
    }
    n0 -= d0 + c0;
    n1 -= d1 + c1;
  });

  if (variance <= 0) return null;
  const chi2 = Math.pow(obs0 - exp0, 2) / variance;
  const pValue = erfcApprox(Math.sqrt(chi2 / 2));
  return { chi2, pValue };
}

export function computeKmSummary(allCohort, activeCohort) {
  const baselineCurve = computeKmCurve(allCohort);
  const activeCurve = computeKmCurve(activeCohort);

  let logRank = null;
  if (activeCohort.length > 0 && activeCohort.length < allCohort.length) {
    const activeIds = new Set(activeCohort.map((r) => r.specimen_id));
    const remainder = allCohort.filter((r) => !activeIds.has(r.specimen_id));
    if (remainder.length > 0) {
      logRank = computeLogRankBetween(activeCohort, remainder);
    }
  }

  return {
    baselineMedianOs: baselineCurve.medianOs,
    activeMedianOs: activeCurve.medianOs,
    activeN: activeCohort.length,
    baselineN: allCohort.length,
    logRank
  };
}

function buildStepPath(points, xScale, yScale) {
  if (!points.length) return '';
  let d = `M ${xScale(points[0].t).toFixed(1)} ${yScale(points[0].s).toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const cur = points[i];
    d += ` L ${xScale(cur.t).toFixed(1)} ${yScale(prev.s).toFixed(1)}`;
    d += ` L ${xScale(cur.t).toFixed(1)} ${yScale(cur.s).toFixed(1)}`;
  }
  return d;
}

export function renderKaplanMeierTrack(svgEl, allCohort, activeCohort, selectedSpecimen) {
  const W = 820;
  const H = 215;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxTime = 144;

  const xScale = (t) => padL + (Math.max(0, Math.min(maxTime, t)) / maxTime) * plotW;
  const yScale = (s) => padT + (1 - Math.max(0, Math.min(1, s))) * plotH;

  const baseCurve = computeKmCurve(allCohort);
  const actCurve = computeKmCurve(activeCohort);

  const basePath = buildStepPath(baseCurve.points, xScale, yScale);
  const actPath = buildStepPath(actCurve.points, xScale, yScale);

  let gridSvg = '';
  [0, 0.25, 0.5, 0.75, 1.0].forEach((s) => {
    const y = yScale(s);
    gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border-subtle)" stroke-width="${s === 0.5 ? '1.1' : '0.8'}" ${s === 0.5 ? 'stroke-dasharray="4 4"' : ''} />`;
    gridSvg += `<text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="var(--font-mono)" fill="var(--text-muted)">${Math.round(s * 100)}%</text>`;
  });

  [0, 24, 48, 72, 96, 120, 144].forEach((mo) => {
    const x = xScale(mo);
    gridSvg += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="var(--border-subtle)" stroke-width="0.7" />`;
    gridSvg += `<text x="${x.toFixed(1)}" y="${padT + plotH + 16}" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--text-muted)">${mo}m</text>`;
  });

  let censorsSvg = '';
  baseCurve.censors.forEach((c) => {
    const cx = xScale(c.t);
    const cy = yScale(c.s);
    censorsSvg += `<line x1="${cx.toFixed(1)}" y1="${(cy - 3).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + 3).toFixed(1)}" stroke="var(--text-muted)" stroke-width="1.3" />`;
  });
  actCurve.censors.forEach((c) => {
    const cx = xScale(c.t);
    const cy = yScale(c.s);
    censorsSvg += `<line x1="${cx.toFixed(1)}" y1="${(cy - 4.5).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + 4.5).toFixed(1)}" stroke="var(--accent-emerald)" stroke-width="2" />`;
  });

  let markerSvg = '';
  if (selectedSpecimen) {
    const st = Number(selectedSpecimen.median_os_months ?? selectedSpecimen.os_months ?? 0);
    const sx = xScale(st);
    const evTxt = selectedSpecimen.os_event === 1 ? 'Event' : 'Censored';
    markerSvg = `
      <line x1="${sx.toFixed(1)}" y1="${padT}" x2="${sx.toFixed(1)}" y2="${padT + plotH}" stroke="var(--accent-amber)" stroke-width="1.6" stroke-dasharray="3 3" />
      <text x="${Math.min(W - padR - 6, sx + 5).toFixed(1)}" y="${padT + 13}" text-anchor="${sx > W - 180 ? 'end' : 'start'}" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-amber)">${escapeXml(selectedSpecimen.specimen_id)}: ${st}m (${evTxt})</text>
    `;
  }

  svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svgEl.innerHTML = `
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" />
    ${gridSvg}
    <path d="${basePath}" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="5 3" opacity="0.8" />
    ${activeCohort.length ? `<path d="${actPath}" fill="none" stroke="var(--accent-emerald)" stroke-width="2.8" />` : ''}
    ${censorsSvg}
    ${markerSvg}
    <text x="${W / 2}" y="${H - 5}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">Overall Survival Time (Months)</text>
  `;
}
