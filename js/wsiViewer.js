/**
 * Slide-to-Variant — Virtual H&E / IHC Whole-Slide Image (WSI) Microscope
 * Pure browser-native HTML5 2D Canvas with:
 *   - Deterministic specimen-specific procedural histopathology & DAB IHC modes
 *   - Cursor-centric wheel zoom (1x-40x), pointer drag pan, keyboard zoom/pan
 *   - Interactive minimap navigation & smooth ROI fly-to (honors prefers-reduced-motion)
 *   - Browser-local PNG/JPG/WebP slide import & IIIF info.json loader with CORS fallback
 */

const WORLD_W = 2400;
const WORLD_H = 1600;
const MIN_ZOOM = 1;
const MAX_ZOOM = 40;

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedValue) {
  let t = seedValue >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function buildSlideModel(specimen) {
  const rng = createRng(hashString(specimen.specimen_id));
  const arch = specimen.morphologyArchetype || 'diffuse_infiltrative';

  const vessels = [];
  const zones = [];
  const fibers = [];
  const cells = [];
  const granules = [];

  // Map specimen ROIs to concrete histological anchors in world coords
  const roiAnchors = (specimen.rois || []).map((r) => ({
    x: clamp(r.x, 0.08, 0.92) * WORLD_W,
    y: clamp(r.y, 0.08, 0.92) * WORLD_H,
    title: r.title
  }));

  // 1. Background tissue lobules / microcysts / necrosis / mucin zones
  if (arch === 'pseudorosettes_anaplastic') {
    const anchor = roiAnchors[0] || { x: 1000, y: 760 };
    zones.push({ kind: 'necrosis', x: anchor.x, y: anchor.y, rx: 240, ry: 150, angle: 0.28 });
    zones.push({ kind: 'necrosis', x: 1850, y: 1180, rx: 190, ry: 120, angle: -0.4 });
  } else if (arch === 'pseudorosettes_microcystic' || arch === 'biphasic_pilocytic') {
    for (let i = 0; i < 24; i += 1) {
      const inSpongy = arch === 'biphasic_pilocytic' ? rng() > 0.35 : true;
      const baseX = arch === 'biphasic_pilocytic' ? 1150 + rng() * 1100 : 160 + rng() * (WORLD_W - 320);
      if (inSpongy) {
        zones.push({
          kind: 'microcyst',
          x: baseX,
          y: 140 + rng() * (WORLD_H - 280),
          rx: 38 + rng() * 68,
          ry: 28 + rng() * 52,
          angle: rng() * Math.PI
        });
      }
    }
  } else if (arch === 'dnet_glioneuronal') {
    for (let i = 0; i < 32; i += 1) {
      zones.push({
        kind: 'mucin',
        x: 160 + rng() * (WORLD_W - 320),
        y: 140 + rng() * (WORLD_H - 280),
        rx: 55 + rng() * 80,
        ry: 40 + rng() * 65,
        angle: rng() * Math.PI
      });
    }
  }

  // 2. Blood vessels (central capillaries for pseudorosettes / glomeruloid MVP / endothelial internal control)
  const vesselCount =
    arch.startsWith('pseudorosettes') || arch === 'angiocentric_bipolar'
      ? 22
      : arch === 'piloid_rosenthal_mvp'
        ? 18
        : 14;

  // Guarantee a rich vessel near ROI-0 for pseudorosettes / angiocentric / MVP
  roiAnchors.slice(0, 2).forEach((anc, idx) => {
    vessels.push({
      x: anc.x,
      y: anc.y,
      r: arch === 'piloid_rosenthal_mvp' && idx === 1 ? 42 : 22 + rng() * 14,
      angle: rng() * Math.PI,
      hyalinized: arch.startsWith('pseudorosettes'),
      glomeruloid: arch === 'piloid_rosenthal_mvp' && idx === 1
    });
  });

  for (let i = 0; i < vesselCount; i += 1) {
    vessels.push({
      x: 140 + rng() * (WORLD_W - 280),
      y: 130 + rng() * (WORLD_H - 260),
      r: arch === 'piloid_rosenthal_mvp' && i % 3 === 0 ? 34 + rng() * 18 : 16 + rng() * 18,
      angle: rng() * Math.PI,
      hyalinized: arch.startsWith('pseudorosettes'),
      glomeruloid: arch === 'piloid_rosenthal_mvp' && i % 3 === 0
    });
  }

  // 3. Rosenthal fibers & Eosinophilic Granular Bodies (EGBs)
  if (arch === 'piloid_rosenthal_mvp' || arch === 'biphasic_pilocytic') {
    const fiberCount = arch === 'piloid_rosenthal_mvp' ? 85 : 55;
    for (let i = 0; i < fiberCount; i += 1) {
      const maxX = arch === 'biphasic_pilocytic' ? WORLD_W * 0.54 : WORLD_W - 100;
      fibers.push({
        kind: 'rosenthal',
        x: 80 + rng() * (maxX - 80),
        y: 80 + rng() * (WORLD_H - 160),
        len: 34 + rng() * 48,
        thick: 6 + rng() * 6,
        angle: (rng() - 0.5) * 1.1
      });
    }
  }

  if (arch === 'biphasic_pilocytic' || arch === 'pleomorphic_xantho') {
    for (let i = 0; i < 42; i += 1) {
      granules.push({
        x: 100 + rng() * (WORLD_W - 200),
        y: 100 + rng() * (WORLD_H - 200),
        r: 7 + rng() * 8
      });
    }
  }

  // 4. Cellular nuclei population tailored to histologic architecture
  const targetCells =
    arch.startsWith('embryonal')
      ? 2300
      : arch === 'diffuse_infiltrative'
        ? 1450
        : arch === 'pseudorosettes_anaplastic'
          ? 1650
          : 1200;

  if (arch.startsWith('pseudorosettes') || arch === 'angiocentric_bipolar') {
    // Place organized collars of tumor nuclei around vessel fibrillary zones
    vessels.forEach((v) => {
      const collarRadius = v.r + (arch === 'angiocentric_bipolar' ? 22 : 48);
      const rings = arch === 'angiocentric_bipolar' ? 2 : 3;
      for (let ring = 0; ring < rings; ring += 1) {
        const rr = collarRadius + ring * 22;
        const count = Math.floor((2 * Math.PI * rr) / 24);
        for (let k = 0; k < count; k += 1) {
          const theta = (k / count) * Math.PI * 2 + (rng() - 0.5) * 0.2;
          cells.push({
            x: clamp(v.x + Math.cos(theta) * rr, 25, WORLD_W - 25),
            y: clamp(v.y + Math.sin(theta) * rr, 25, WORLD_H - 25),
            rx: arch === 'angiocentric_bipolar' ? 11 + rng() * 4 : 7.5 + rng() * 3,
            ry: arch === 'angiocentric_bipolar' ? 4.5 + rng() * 1.5 : 6.5 + rng() * 2.5,
            angle: theta + (arch === 'angiocentric_bipolar' ? 0 : Math.PI / 2),
            clearHalo: arch === 'pseudorosettes_clear',
            nucleolus: arch === 'pseudorosettes_anaplastic' && rng() > 0.65,
            mitotic: arch === 'pseudorosettes_anaplastic' && rng() > 0.94,
            kind: 'tumor'
          });
        }
      }
    });
  } else if (arch === 'embryonal_rosettes_g3' || arch === 'embryonal_rosettes_g4') {
    // Homer Wright rosettes
    const rosetteCount = 26;
    for (let r = 0; r < rosetteCount; r += 1) {
      const cx = 120 + rng() * (WORLD_W - 240);
      const cy = 120 + rng() * (WORLD_H - 240);
      const rad = 34 + rng() * 14;
      zones.push({ kind: 'neuropil_core', x: cx, y: cy, rx: rad - 10, ry: rad - 10, angle: 0 });
      for (let k = 0; k < 14; k += 1) {
        const theta = (k / 14) * Math.PI * 2 + (rng() - 0.5) * 0.15;
        cells.push({
          x: cx + Math.cos(theta) * rad,
          y: cy + Math.sin(theta) * rad,
          rx: arch === 'embryonal_rosettes_g3' ? 8.5 + rng() * 2.5 : 6.8 + rng() * 2,
          ry: arch === 'embryonal_rosettes_g3' ? 7.5 + rng() * 2 : 6.0 + rng() * 1.8,
          angle: theta,
          nucleolus: arch === 'embryonal_rosettes_g3',
          mitotic: rng() > 0.95,
          kind: 'tumor'
        });
      }
    }
  } else if (arch === 'dnet_glioneuronal') {
    // Floating mature neurons inside mucin lakes + axonal columns of oligodendroglia-like cells
    zones.forEach((z) => {
      if (z.kind === 'mucin') {
        cells.push({
          x: z.x + (rng() - 0.5) * 24,
          y: z.y + (rng() - 0.5) * 18,
          rx: 15,
          ry: 13,
          angle: rng() * Math.PI,
          nucleolus: true,
          kind: 'floating_neuron'
        });
      }
    });
    // Parallel columns of OLCs
    for (let col = 0; col < 18; col += 1) {
      const bx = 90 + (col / 18) * (WORLD_W - 180);
      for (let row = 0; row < 28; row += 1) {
        const py = 70 + row * 52 + (rng() - 0.5) * 14;
        const px = bx + Math.sin(row * 0.35 + col) * 26 + (rng() - 0.5) * 18;
        cells.push({
          x: clamp(px, 25, WORLD_W - 25),
          y: clamp(py, 25, WORLD_H - 25),
          rx: 6.5,
          ry: 6.5,
          angle: 0,
          clearHalo: true,
          kind: 'tumor'
        });
      }
    }
  }

  // Fill background cellularity to targetCells
  while (cells.length < targetCells) {
    const cx = 30 + rng() * (WORLD_W - 60);
    const cy = 30 + rng() * (WORLD_H - 60);

    // Avoid crowding inside necrosis centers or pseudorosette anuclear cuffs
    if (arch === 'pseudorosettes_anaplastic') {
      const inNec = zones.some((z) => z.kind === 'necrosis' && Math.hypot((cx - z.x) / z.rx, (cy - z.y) / z.ry) < 0.72);
      if (inNec) {
        if (rng() < 0.85) continue;
      }
    }

    if (arch === 'pleomorphic_xantho' && rng() > 0.86) {
      cells.push({
        x: cx,
        y: cy,
        rx: 20 + rng() * 16,
        ry: 16 + rng() * 14,
        angle: rng() * Math.PI,
        xanthomatous: true,
        multinucleated: rng() > 0.45,
        nucleolus: true,
        kind: 'tumor'
      });
      continue;
    }

    const isSpindle = arch === 'piloid_rosenthal_mvp' || arch === 'biphasic_pilocytic' || arch === 'angiocentric_bipolar';
    cells.push({
      x: cx,
      y: cy,
      rx: isSpindle ? 11 + rng() * 5 : arch === 'embryonal_anaplastic' ? 10 + rng() * 5 : 6.5 + rng() * 3.5,
      ry: isSpindle ? 4.5 + rng() * 2 : arch === 'embryonal_anaplastic' ? 8.5 + rng() * 4 : 5.8 + rng() * 2.8,
      angle: isSpindle ? (rng() - 0.5) * 0.9 : rng() * Math.PI,
      clearHalo: arch === 'pseudorosettes_clear' && rng() > 0.35,
      nucleolus: arch === 'embryonal_anaplastic' || arch === 'embryonal_rosettes_g3' ? rng() > 0.45 : rng() > 0.92,
      mitotic: (arch === 'embryonal_anaplastic' || arch === 'pseudorosettes_anaplastic') && rng() > 0.96,
      kind: 'tumor'
    });
  }

  return { arch, vessels, zones, fibers, cells, granules };
}

export function createWsiViewer({
  canvas,
  minimapCanvas,
  onViewChange,
  onExternalStatus
}) {
  const ctx = canvas.getContext('2d');
  const miniCtx = minimapCanvas.getContext('2d');

  let currentSpecimen = null;
  let currentStain = null;
  let slideModel = null;
  let minimapBuffer = null;

  let externalImage = null;
  let externalLabel = '';

  let viewState = {
    centerX: WORLD_W / 2,
    centerY: WORLD_H / 2,
    zoom: 2
  };

  let animFrame = null;
  let dragging = false;
  let dragStart = { x: 0, y: 0, cx: 0, cy: 0 };

  function getFitScale(width, height) {
    const srcW = externalImage ? externalImage.width : WORLD_W;
    const srcH = externalImage ? externalImage.height : WORLD_H;
    return Math.min(width / srcW, height / srcH);
  }

  function getWorldBounds() {
    return {
      w: externalImage ? externalImage.width : WORLD_W,
      h: externalImage ? externalImage.height : WORLD_H
    };
  }

  function computeUmScaleBar() {
    // Reference calibration: 1x full slide spans ~10,000 um (10 mm biopsy); 40x spans ~250 um
    const fieldWidthUm = 10000 / viewState.zoom;
    const candidates = [2000, 1000, 500, 250, 100, 50, 25, 10];
    const targetUm = candidates.find((c) => c <= fieldWidthUm * 0.28) || 10;
    const pxWidth = Math.round((targetUm / fieldWidthUm) * (canvas.width || 800));
    return { um: targetUm, px: clamp(pxWidth, 36, 160) };
  }

  function notifyViewChange() {
    if (typeof onViewChange === 'function') {
      const scaleBar = computeUmScaleBar();
      onViewChange({
        zoom: viewState.zoom,
        centerX: viewState.centerX,
        centerY: viewState.centerY,
        scaleBar,
        stainId: currentStain ? currentStain.id : 'H&E',
        externalLabel
      });
    }
  }

  function getBackgroundColor(mode, arch) {
    if (mode !== 'he') return '#dce6f2'; // Hematoxylin counterstained pale slate-blue background
    if (arch === 'dnet_glioneuronal') return '#d7e2ef';
    if (arch.startsWith('embryonal')) return '#e2c5db';
    if (arch === 'pseudorosettes_clear') return '#edd3e3';
    return '#f0cde0';
  }

  function drawTissuePrimitives(targetCtx, minX, minY, maxX, maxY, detailZoom) {
    if (!slideModel || !currentStain) return;
    const mode = currentStain.mode || 'he';
    const arch = slideModel.arch;

    // 1. Zones (necrosis, microcysts, mucin pools, neuropil cores)
    for (let i = 0; i < slideModel.zones.length; i += 1) {
      const z = slideModel.zones[i];
      if (z.x + z.rx < minX || z.x - z.rx > maxX || z.y + z.ry < minY || z.y - z.ry > maxY) continue;
      targetCtx.save();
      targetCtx.translate(z.x, z.y);
      targetCtx.rotate(z.angle || 0);
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, z.rx, z.ry, 0, 0, Math.PI * 2);
      if (z.kind === 'necrosis') {
        targetCtx.fillStyle = mode === 'he' ? 'rgba(232, 130, 152, 0.72)' : 'rgba(210, 218, 230, 0.85)';
        targetCtx.fill();
        targetCtx.strokeStyle = mode === 'he' ? 'rgba(130, 50, 90, 0.35)' : 'rgba(90, 110, 140, 0.35)';
        targetCtx.lineWidth = 3;
        targetCtx.stroke();
      } else if (z.kind === 'microcyst') {
        targetCtx.fillStyle = mode === 'he' ? 'rgba(247, 241, 248, 0.82)' : 'rgba(234, 241, 250, 0.85)';
        targetCtx.fill();
      } else if (z.kind === 'mucin') {
        targetCtx.fillStyle = mode === 'he' ? 'rgba(182, 212, 238, 0.65)' : 'rgba(205, 224, 245, 0.72)';
        targetCtx.fill();
      } else if (z.kind === 'neuropil_core') {
        targetCtx.fillStyle =
          mode === 'cytoplasmic' && currentStain.id === 'Synaptophysin'
            ? 'rgba(148, 82, 26, 0.62)'
            : mode === 'he'
              ? 'rgba(242, 186, 214, 0.85)'
              : 'rgba(200, 214, 232, 0.8)';
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    // 2. Cytoplasmic / fibrillary IHC wash
    if (mode === 'cytoplasmic') {
      targetCtx.fillStyle = 'rgba(148, 84, 24, 0.24)';
      targetCtx.fillRect(minX, minY, maxX - minX, maxY - minY);
    }

    // 3. Vessels (central hyalinized capillaries & endothelial internal control)
    for (let i = 0; i < slideModel.vessels.length; i += 1) {
      const v = slideModel.vessels[i];
      const pad = v.r + 60;
      if (v.x + pad < minX || v.x - pad > maxX || v.y + pad < minY || v.y - pad > maxY) continue;

      targetCtx.save();
      targetCtx.translate(v.x, v.y);
      targetCtx.rotate(v.angle);

      // Anuclear fibrillary collar around pseudorosettes
      if (v.hyalinized) {
        targetCtx.beginPath();
        targetCtx.arc(0, 0, v.r + 38, 0, Math.PI * 2);
        targetCtx.fillStyle =
          mode === 'cytoplasmic'
            ? 'rgba(155, 86, 26, 0.45)'
            : mode === 'he'
              ? 'rgba(244, 178, 212, 0.78)'
              : 'rgba(216, 226, 240, 0.75)';
        targetCtx.fill();
      }

      // Vessel wall
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, v.r, v.r * 0.72, 0, 0, Math.PI * 2);
      targetCtx.fillStyle = mode === 'he' ? '#f8e1eb' : '#edf2f8';
      targetCtx.fill();
      targetCtx.lineWidth = v.glomeruloid ? 8 : 5;
      targetCtx.strokeStyle =
        mode === 'cytoplasmic' && currentStain.id === 'CD34'
          ? '#824312'
          : mode === 'he'
            ? '#cf6a9c'
            : '#8da2be';
      targetCtx.stroke();

      // Glomeruloid vascular tufts for HGAP MVP
      if (v.glomeruloid) {
        for (let g = 0; g < 5; g += 1) {
          const ga = (g / 5) * Math.PI * 2;
          targetCtx.beginPath();
          targetCtx.arc(Math.cos(ga) * v.r * 0.42, Math.sin(ga) * v.r * 0.35, 8, 0, Math.PI * 2);
          targetCtx.fillStyle = mode === 'he' ? '#d4586a' : '#7b4111';
          targetCtx.fill();
        }
      } else {
        // Erythrocytes inside lumen
        targetCtx.beginPath();
        targetCtx.arc(-v.r * 0.25, 0, Math.max(3, v.r * 0.22), 0, Math.PI * 2);
        targetCtx.arc(v.r * 0.25, 2, Math.max(3, v.r * 0.2), 0, Math.PI * 2);
        targetCtx.fillStyle = mode === 'he' ? '#d84152' : '#c07a82';
        targetCtx.fill();
      }

      // Endothelial nuclei (DAB brown internal positive control in nuclear_loss stains like H3K27me3 / ATRX / p16!)
      for (let e = 0; e < 4; e += 1) {
        const ea = (e / 4) * Math.PI * 2;
        targetCtx.beginPath();
        targetCtx.ellipse(Math.cos(ea) * v.r, Math.sin(ea) * v.r * 0.72, 5.5, 2.5, ea + Math.PI / 2, 0, Math.PI * 2);
        const endoIsBrown = mode === 'nuclear_loss' && currentStain.id !== 'H3 K27M' && currentStain.id !== 'L1CAM' && currentStain.id !== 'GAB1' && currentStain.id !== 'BRAF VE1' && currentStain.id !== 'CD34' && currentStain.id !== 'Ki-67';
        targetCtx.fillStyle = endoIsBrown ? '#7c3c0c' : '#3a2a6b';
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    // 4. Rosenthal fibers & Eosinophilic Granular Bodies
    for (let i = 0; i < slideModel.fibers.length; i += 1) {
      const f = slideModel.fibers[i];
      if (f.x + f.len < minX || f.x - f.len > maxX || f.y + f.len < minY || f.y - f.len > maxY) continue;
      targetCtx.save();
      targetCtx.translate(f.x, f.y);
      targetCtx.rotate(f.angle);
      targetCtx.beginPath();
      targetCtx.moveTo(-f.len * 0.5, 0);
      targetCtx.bezierCurveTo(-f.len * 0.2, -f.thick, f.len * 0.2, f.thick, f.len * 0.5, 0);
      targetCtx.lineCap = 'round';
      targetCtx.lineWidth = f.thick;
      targetCtx.strokeStyle = mode === 'he' ? '#df3b78' : 'rgba(130, 146, 170, 0.55)';
      targetCtx.stroke();
      targetCtx.restore();
    }

    if (detailZoom >= 4) {
      for (let i = 0; i < slideModel.granules.length; i += 1) {
        const g = slideModel.granules[i];
        if (g.x + g.r < minX || g.x - g.r > maxX || g.y + g.r < minY || g.y - g.r > maxY) continue;
        targetCtx.beginPath();
        targetCtx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        targetCtx.fillStyle = mode === 'he' ? '#e84880' : '#9eb0c8';
        targetCtx.fill();
      }
    }

    // 5. Tumor & Neuronal Nuclei
    for (let i = 0; i < slideModel.cells.length; i += 1) {
      const c = slideModel.cells[i];
      const bound = c.rx + 8;
      if (c.x + bound < minX || c.x - bound > maxX || c.y + bound < minY || c.y - bound > maxY) continue;

      // Clear-cell perinuclear halo or foamy xanthomatous cytoplasm
      if (detailZoom >= 3 && (c.clearHalo || c.xanthomatous)) {
        targetCtx.beginPath();
        targetCtx.ellipse(c.x, c.y, c.rx * 1.9, c.ry * 1.8, c.angle, 0, Math.PI * 2);
        targetCtx.fillStyle =
          mode === 'cytoplasmic'
            ? 'rgba(154, 86, 26, 0.58)'
            : mode === 'he'
              ? 'rgba(255, 250, 253, 0.72)'
              : 'rgba(232, 240, 248, 0.7)';
        targetCtx.fill();
        if (c.xanthomatous) {
          targetCtx.strokeStyle = mode === 'he' ? 'rgba(155, 80, 130, 0.4)' : 'rgba(120, 140, 165, 0.45)';
          targetCtx.lineWidth = 1.4;
          targetCtx.stroke();
        }
      }

      // Cytoplasmic / Membranous DAB rim around cells in cytoplasmic IHC mode
      if (mode === 'cytoplasmic' && detailZoom >= 4 && !c.clearHalo) {
        targetCtx.beginPath();
        targetCtx.ellipse(c.x, c.y, c.rx * 1.45, c.ry * 1.45, c.angle, 0, Math.PI * 2);
        targetCtx.fillStyle = 'rgba(146, 76, 18, 0.52)';
        targetCtx.fill();
      }

      // Nucleus color based on stain mode
      let nucColor = '#3f266e';
      if (c.kind === 'floating_neuron') {
        nucColor =
          mode === 'dot_like' && currentStain.id === 'NeuN'
            ? '#7c3a0b'
            : mode === 'he'
              ? '#5a3b8e'
              : '#6580a6';
      } else if (mode === 'nuclear_pos') {
        nucColor = '#7d3e0e';
      } else if (mode === 'nuclear_loss') {
        // Pale hematoxylin blue when marker is lost or negative; Ki-67 shows ~2% rare brown nuclei
        nucColor = currentStain.id === 'Ki-67' && i % 45 === 0 ? '#7d3e0e' : '#6f87ad';
      } else if (mode === 'cytoplasmic' || mode === 'dot_like') {
        nucColor = '#4c6794';
      } else if (c.mitotic) {
        nucColor = '#1e1042';
      }

      targetCtx.save();
      targetCtx.translate(c.x, c.y);
      targetCtx.rotate(c.angle);

      if (c.multinucleated && detailZoom >= 5) {
        for (let m = -1; m <= 1; m += 1) {
          targetCtx.beginPath();
          targetCtx.ellipse(m * 6, (m % 2) * 3, c.rx * 0.42, c.ry * 0.42, 0, 0, Math.PI * 2);
          targetCtx.fillStyle = nucColor;
          targetCtx.fill();
        }
      } else {
        targetCtx.beginPath();
        targetCtx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
        targetCtx.fillStyle = nucColor;
        targetCtx.fill();
      }

      // High-power chromatin & nucleolus details
      if (detailZoom >= 12 && c.nucleolus) {
        targetCtx.beginPath();
        targetCtx.arc(1.5, -0.5, Math.max(1.8, c.rx * 0.28), 0, Math.PI * 2);
        targetCtx.fillStyle = mode === 'he' ? '#b8295e' : '#3a1a05';
        targetCtx.fill();
      }

      // Paranuclear EMA dot-like positivity
      if (mode === 'dot_like' && currentStain.id === 'EMA' && detailZoom >= 6 && i % 2 === 0) {
        targetCtx.beginPath();
        targetCtx.arc(c.rx + 2.2, 0, 2.6, 0, Math.PI * 2);
        targetCtx.fillStyle = '#78360a';
        targetCtx.fill();
      }

      targetCtx.restore();
    }
  }

  function rebuildMinimapBuffer() {
    const mW = minimapCanvas.width || 304;
    const mH = minimapCanvas.height || 204;
    const off = document.createElement('canvas');
    off.width = mW;
    off.height = mH;
    const octx = off.getContext('2d');

    if (externalImage) {
      octx.fillStyle = '#0b1220';
      octx.fillRect(0, 0, mW, mH);
      const fit = Math.min(mW / externalImage.width, mH / externalImage.height);
      const dw = externalImage.width * fit;
      const dh = externalImage.height * fit;
      octx.drawImage(externalImage, (mW - dw) / 2, (mH - dh) / 2, dw, dh);
    } else if (slideModel && currentStain) {
      octx.fillStyle = getBackgroundColor(currentStain.mode, slideModel.arch);
      octx.fillRect(0, 0, mW, mH);
      octx.save();
      octx.scale(mW / WORLD_W, mH / WORLD_H);
      drawTissuePrimitives(octx, 0, 0, WORLD_W, WORLD_H, 2);
      octx.restore();
    }
    minimapBuffer = off;
  }

  function drawMinimap() {
    const mW = minimapCanvas.width || 304;
    const mH = minimapCanvas.height || 204;
    miniCtx.clearRect(0, 0, mW, mH);
    if (minimapBuffer) {
      miniCtx.drawImage(minimapBuffer, 0, 0, mW, mH);
    }

    const bounds = getWorldBounds();

    // Draw ROI dots on minimap (built-in slides only)
    if (!externalImage && currentSpecimen && Array.isArray(currentSpecimen.rois)) {
      currentSpecimen.rois.forEach((roi, idx) => {
        const rx = roi.x * mW;
        const ry = roi.y * mH;
        miniCtx.beginPath();
        miniCtx.arc(rx, ry, 4.2, 0, Math.PI * 2);
        miniCtx.fillStyle = idx === 0 ? '#38bdf8' : '#f59e0b';
        miniCtx.fill();
        miniCtx.strokeStyle = '#04101d';
        miniCtx.lineWidth = 1.2;
        miniCtx.stroke();
      });
    }

    // Draw current viewport bounding box
    const cw = canvas.width || 800;
    const ch = canvas.height || 600;
    const scale = getFitScale(cw, ch) * viewState.zoom;
    const visW = cw / scale;
    const visH = ch / scale;
    const vx = ((viewState.centerX - visW / 2) / bounds.w) * mW;
    const vy = ((viewState.centerY - visH / 2) / bounds.h) * mH;
    const vw = (visW / bounds.w) * mW;
    const vh = (visH / bounds.h) * mH;

    miniCtx.strokeStyle = '#38bdf8';
    miniCtx.lineWidth = 2;
    miniCtx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    miniCtx.fillRect(vx, vy, vw, vh);
    miniCtx.strokeRect(vx, vy, vw, vh);
  }

  function render() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(300, Math.round((rect.width || 720) * dpr));
    const targetH = Math.max(225, Math.round((rect.height || 540) * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const cw = canvas.width;
    const ch = canvas.height;
    const bounds = getWorldBounds();
    const scale = getFitScale(cw, ch) * viewState.zoom;

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = externalImage
      ? '#0b1220'
      : getBackgroundColor(currentStain ? currentStain.mode : 'he', slideModel ? slideModel.arch : 'diffuse_infiltrative');
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(scale, scale);
    ctx.translate(-viewState.centerX, -viewState.centerY);

    if (externalImage) {
      ctx.drawImage(externalImage, 0, 0, bounds.w, bounds.h);
    } else if (slideModel) {
      const halfWorldW = cw / (2 * scale);
      const halfWorldH = ch / (2 * scale);
      const minX = viewState.centerX - halfWorldW - 90;
      const maxX = viewState.centerX + halfWorldW + 90;
      const minY = viewState.centerY - halfWorldH - 90;
      const maxY = viewState.centerY + halfWorldH + 90;
      drawTissuePrimitives(ctx, minX, minY, maxX, maxY, viewState.zoom);

      // Draw subtle ROI target pins in world space
      if (currentSpecimen && Array.isArray(currentSpecimen.rois)) {
        currentSpecimen.rois.forEach((roi, idx) => {
          const rx = roi.x * WORLD_W;
          const ry = roi.y * WORLD_H;
          if (rx < minX || rx > maxX || ry < minY || ry > maxY) return;
          const rWorld = 18 / Math.sqrt(viewState.zoom);
          ctx.beginPath();
          ctx.arc(rx, ry, rWorld, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
          ctx.lineWidth = 2.5 / Math.sqrt(viewState.zoom);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(rx, ry, rWorld * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();

          if (viewState.zoom >= 3) {
            ctx.font = `700 ${Math.round(13 / Math.sqrt(viewState.zoom) * 1.4)}px ui-monospace, monospace`;
            ctx.fillStyle = 'rgba(7, 13, 24, 0.85)';
            const labelText = `ROI ${idx + 1}`;
            const metrics = ctx.measureText(labelText);
            const padX = 5 / Math.sqrt(viewState.zoom);
            const boxH = 18 / Math.sqrt(viewState.zoom);
            ctx.fillRect(rx + rWorld + 4 / Math.sqrt(viewState.zoom), ry - boxH / 2, metrics.width + padX * 2, boxH);
            ctx.fillStyle = '#38bdf8';
            ctx.fillText(labelText, rx + rWorld + 4 / Math.sqrt(viewState.zoom) + padX, ry + boxH * 0.25);
          }
        });
      }
    }

    ctx.restore();
    drawMinimap();
    notifyViewChange();
  }

  function clampCenter() {
    const bounds = getWorldBounds();
    viewState.centerX = clamp(viewState.centerX, 0, bounds.w);
    viewState.centerY = clamp(viewState.centerY, 0, bounds.h);
  }

  function animateTo(targetX, targetY, targetZoom) {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const endZoom = clamp(targetZoom, MIN_ZOOM, MAX_ZOOM);
    if (reducedMotion) {
      viewState.centerX = targetX;
      viewState.centerY = targetY;
      viewState.zoom = endZoom;
      clampCenter();
      render();
      return;
    }

    const startX = viewState.centerX;
    const startY = viewState.centerY;
    const startZoom = viewState.zoom;
    const startTime = performance.now();
    const duration = 360;

    function step(now) {
      const t = clamp((now - startTime) / duration, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      viewState.centerX = startX + (targetX - startX) * ease;
      viewState.centerY = startY + (targetY - startY) * ease;
      viewState.zoom = startZoom + (endZoom - startZoom) * ease;
      clampCenter();
      render();
      if (t < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        animFrame = null;
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  // Event listeners: pointer drag pan & wheel cursor-centric zoom
  canvas.addEventListener('pointerdown', (ev) => {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    dragStart = { x: ev.clientX, y: ev.clientY, cx: viewState.centerX, cy: viewState.centerY };
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = getFitScale(canvas.width || 800, canvas.height || 600) * viewState.zoom;
    const dxWorld = ((ev.clientX - dragStart.x) * dpr) / scale;
    const dyWorld = ((ev.clientY - dragStart.y) * dpr) / scale;
    viewState.centerX = dragStart.cx - dxWorld;
    viewState.centerY = dragStart.cy - dyWorld;
    clampCenter();
    render();
    if (!rect) return;
  });

  function stopDrag(ev) {
    if (!dragging) return;
    dragging = false;
    try {
      canvas.releasePointerCapture(ev.pointerId);
    } catch (_) {
      // Ignore if pointer already released
    }
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.width || 800;
      const ch = canvas.height || 600;
      const oldScale = getFitScale(cw, ch) * viewState.zoom;

      const canvasX = (ev.clientX - rect.left) * dpr;
      const canvasY = (ev.clientY - rect.top) * dpr;
      const worldX = viewState.centerX + (canvasX - cw / 2) / oldScale;
      const worldY = viewState.centerY + (canvasY - ch / 2) / oldScale;

      const factor = ev.deltaY < 0 ? 1.22 : 1 / 1.22;
      const nextZoom = clamp(viewState.zoom * factor, MIN_ZOOM, MAX_ZOOM);
      const newScale = getFitScale(cw, ch) * nextZoom;

      viewState.zoom = nextZoom;
      viewState.centerX = worldX - (canvasX - cw / 2) / newScale;
      viewState.centerY = worldY - (canvasY - ch / 2) / newScale;
      clampCenter();
      render();
    },
    { passive: false }
  );

  // Minimap click-to-center navigation
  minimapCanvas.addEventListener('pointerdown', (ev) => {
    const rect = minimapCanvas.getBoundingClientRect();
    const bounds = getWorldBounds();
    const nx = clamp((ev.clientX - rect.left) / (rect.width || 1), 0, 1);
    const ny = clamp((ev.clientY - rect.top) / (rect.height || 1), 0, 1);
    animateTo(nx * bounds.w, ny * bounds.h, viewState.zoom);
  });

  // Keyboard pan/zoom on canvas
  canvas.addEventListener('keydown', (ev) => {
    const step = 120 / viewState.zoom;
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      viewState.centerX -= step;
      clampCenter();
      render();
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      viewState.centerX += step;
      clampCenter();
      render();
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      viewState.centerY -= step;
      clampCenter();
      render();
    } else if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      viewState.centerY += step;
      clampCenter();
      render();
    } else if (ev.key === '+' || ev.key === '=') {
      ev.preventDefault();
      animateTo(viewState.centerX, viewState.centerY, viewState.zoom * 1.4);
    } else if (ev.key === '-' || ev.key === '_') {
      ev.preventDefault();
      animateTo(viewState.centerX, viewState.centerY, viewState.zoom / 1.4);
    }
  });

  window.addEventListener('resize', () => {
    render();
  });

  return {
    setSpecimen(specimen) {
      currentSpecimen = specimen;
      externalImage = null;
      externalLabel = '';
      slideModel = buildSlideModel(specimen);
      currentStain = (specimen.stains && specimen.stains[0]) || { id: 'H&E', label: 'H&E', mode: 'he', summary: '' };
      viewState = { centerX: WORLD_W / 2, centerY: WORLD_H / 2, zoom: 2 };
      rebuildMinimapBuffer();
      render();
    },

    setStain(stainId) {
      if (!currentSpecimen || !Array.isArray(currentSpecimen.stains)) return;
      const match = currentSpecimen.stains.find((s) => s.id === stainId);
      if (match) {
        currentStain = match;
        externalImage = null;
        externalLabel = '';
        rebuildMinimapBuffer();
        render();
      }
    },

    setZoomPreset(zoomLevel) {
      const bounds = getWorldBounds();
      if (zoomLevel <= 1.5) {
        animateTo(bounds.w / 2, bounds.h / 2, zoomLevel);
      } else {
        animateTo(viewState.centerX, viewState.centerY, zoomLevel);
      }
    },

    resetView() {
      const bounds = getWorldBounds();
      animateTo(bounds.w / 2, bounds.h / 2, 2);
    },

    flyToRoi(roi) {
      if (!roi) return;
      if (roi.stainHint && currentSpecimen && Array.isArray(currentSpecimen.stains)) {
        const stain = currentSpecimen.stains.find((s) => s.id === roi.stainHint);
        if (stain && stain.id !== currentStain?.id) {
          currentStain = stain;
          externalImage = null;
          externalLabel = '';
          rebuildMinimapBuffer();
        }
      }
      animateTo(roi.x * WORLD_W, roi.y * WORLD_H, roi.zoom || 20);
    },

    loadLocalImageFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          externalImage = img;
          externalLabel = `Local Slide: ${file.name} (${img.width}x${img.height}px)`;
          viewState = { centerX: img.width / 2, centerY: img.height / 2, zoom: 1.2 };
          rebuildMinimapBuffer();
          render();
          if (typeof onExternalStatus === 'function') {
            onExternalStatus({ ok: true, message: `Loaded local image '${file.name}' (${img.width}x${img.height}px) locally with zero upload.` });
          }
        };
        img.onerror = () => {
          if (typeof onExternalStatus === 'function') {
            onExternalStatus({ ok: false, message: `Could not decode local image '${file.name}'. Please select a PNG, JPEG, or WebP slide image.` });
          }
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    },

    async loadIiifUrl(rawUrl) {
      const url = String(rawUrl || '').trim();
      if (!url || !/^https?:\/\//i.test(url)) {
        if (typeof onExternalStatus === 'function') {
          onExternalStatus({ ok: false, message: 'Enter a valid http(s):// IIIF info.json URL (e.g. NCI IDC / CDSA slide endpoint).' });
        }
        return;
      }

      const infoUrl = url.endsWith('.json') ? url : `${url.replace(/\/+$/, '')}/info.json`;
      if (typeof onExternalStatus === 'function') {
        onExternalStatus({ ok: true, message: `Requesting IIIF manifest: ${infoUrl} ...` });
      }

      try {
        const resp = await fetch(infoUrl, { mode: 'cors' });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
        }
        const manifest = await resp.json();
        const baseId = String(manifest['@id'] || manifest.id || infoUrl.replace(/\/info\.json$/i, '')).replace(/\/+$/, '');
        if (!manifest.width || !manifest.height) {
          throw new Error('Manifest is missing IIIF width/height metadata.');
        }

        const imageUrl = `${baseId}/full/!1600,1200/0/default.jpg`;
        await new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            externalImage = img;
            externalLabel = `IIIF Stream (${manifest.width}x${manifest.height}px)`;
            viewState = { centerX: img.width / 2, centerY: img.height / 2, zoom: 1.5 };
            rebuildMinimapBuffer();
            render();
            if (typeof onExternalStatus === 'function') {
              onExternalStatus({
                ok: true,
                message: `IIIF slide streamed (${manifest.width}x${manifest.height} native; rendered 1600px region).`
              });
            }
            resolve();
          };
          img.onerror = () => {
            reject(new Error('Image tile request blocked by remote CORS policy or unavailable offline.'));
          };
          img.src = imageUrl;
        });
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        if (typeof onExternalStatus === 'function') {
          onExternalStatus({
            ok: false,
            message: `IIIF CORS/Network Fallback: ${reason} Built-in virtual slide remains active; you can also drop a local PNG/JPG slide.`
          });
        }
      }
    },

    clearExternalSlide() {
      externalImage = null;
      externalLabel = '';
      if (currentSpecimen) {
        viewState = { centerX: WORLD_W / 2, centerY: WORLD_H / 2, zoom: 2 };
        rebuildMinimapBuffer();
        render();
      }
      if (typeof onExternalStatus === 'function') {
        onExternalStatus({ ok: true, message: 'Restored built-in synchronized virtual H&E/IHC specimen slide.' });
      }
    },

    getState() {
      return {
        ...viewState,
        stainId: currentStain ? currentStain.id : 'H&E',
        externalLabel
      };
    },

    renderSnapshotDataUrl() {
      try {
        return canvas.toDataURL('image/png');
      } catch (_) {
        // Fallback when external CORS-tainted image prevents canvas export
        return '';
      }
    }
  };
}
