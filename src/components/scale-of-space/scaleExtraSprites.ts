import type { ScaleVisualKind } from '../../data/scaleOfSpaceData';

function drawGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  stops: [number, string][]
) {
  const g = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();
}

function paintGoldNucleus(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.65, [
    [0, 'rgba(251, 191, 36, 0.48)'],
    [0.5, 'rgba(245, 158, 11, 0.18)'],
    [1, 'rgba(245, 158, 11, 0)'],
  ]);

  // Subtle nuclear binding shells
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.stroke();

  // Deterministic 3D-packed cluster of 44 visible nucleons (79 protons gold, 118 neutrons cyan-indigo)
  let seed = 79197;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  interface Nucleon {
    x: number;
    y: number;
    z: number;
    isProton: boolean;
  }
  const nucleons: Nucleon[] = [];
  for (let i = 0; i < 52; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const rad = Math.pow(rand(), 0.42) * r * 0.82;
    nucleons.push({
      x: Math.sin(phi) * Math.cos(theta) * rad,
      y: Math.sin(phi) * Math.sin(theta) * rad,
      z: Math.cos(phi) * rad,
      isProton: i % 5 < 2,
    });
  }
  nucleons.sort((a, b) => a.z - b.z);

  const nr = r * 0.21;
  for (const n of nucleons) {
    const px = cx + n.x;
    const py = cy + n.y;
    const depth = (n.z / (r * 0.82) + 1) * 0.5;
    const g = ctx.createRadialGradient(
      px - nr * 0.35,
      py - nr * 0.35,
      nr * 0.08,
      px,
      py,
      nr
    );
    if (n.isProton) {
      g.addColorStop(0, '#FEF08A');
      g.addColorStop(0.45, '#F59E0B');
      g.addColorStop(1, depth > 0.5 ? '#B45309' : '#78350F');
    } else {
      g.addColorStop(0, '#BAE6FD');
      g.addColorStop(0.45, '#38BDF8');
      g.addColorStop(1, depth > 0.5 ? '#1D4ED8' : '#1E1B4B');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, nr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintTardigrade(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.55, [
    [0, 'rgba(45, 212, 191, 0.34)'],
    [0.55, 'rgba(139, 92, 246, 0.15)'],
    [1, 'rgba(45, 212, 191, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);

  // 4 pairs of stubby clawed legs
  const legXs = [-r * 0.54, -r * 0.18, r * 0.18, r * 0.54];
  for (const lx of legXs) {
    ctx.fillStyle = '#0F766E';
    ctx.beginPath();
    ctx.ellipse(lx, r * 0.42, r * 0.14, r * 0.24, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#99F6E4';
    ctx.lineWidth = 1.6;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(lx + c * r * 0.04, r * 0.6);
      ctx.lineTo(lx + c * r * 0.06, r * 0.72);
      ctx.stroke();
    }
  }

  // Plump translucent iridescent body
  const bodyG = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.1, 0, 0, r * 1.05);
  bodyG.addColorStop(0, '#99F6E4');
  bodyG.addColorStop(0.45, '#14B8A6');
  bodyG.addColorStop(0.85, '#0F766E');
  bodyG.addColorStop(1, '#134E4A');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.94, r * 0.54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Segment folds
  ctx.strokeStyle = 'rgba(204, 251, 241, 0.42)';
  ctx.lineWidth = 2.2;
  for (const sx of [-r * 0.36, 0, r * 0.36]) {
    ctx.beginPath();
    ctx.arc(sx, 0, r * 0.48, -1.12, 1.12);
    ctx.stroke();
  }

  // Telescopic mouth tube
  ctx.fillStyle = '#0D9488';
  ctx.beginPath();
  ctx.ellipse(-r * 0.92, 0, r * 0.17, r * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#042F2E';
  ctx.beginPath();
  ctx.arc(-r * 0.97, 0, r * 0.085, 0, Math.PI * 2);
  ctx.fill();

  // Glossy translucent dorsal highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.1, -r * 0.28, r * 0.56, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintHoneybee(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.5, [
    [0, 'rgba(251, 191, 36, 0.38)'],
    [0.55, 'rgba(245, 158, 11, 0.14)'],
    [1, 'rgba(251, 191, 36, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.2);

  // Translucent iridescent wings
  const drawWing = (wx: number, wy: number, rx: number, ry: number, rot: number) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(rot);
    const wg = ctx.createLinearGradient(-rx, -ry, rx, ry);
    wg.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
    wg.addColorStop(0.5, 'rgba(125, 211, 252, 0.32)');
    wg.addColorStop(1, 'rgba(196, 181, 253, 0.42)');
    ctx.fillStyle = wg;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawWing(r * 0.08, -r * 0.56, r * 0.58, r * 0.25, -0.5);
  drawWing(r * 0.24, -r * 0.38, r * 0.44, r * 0.19, -0.2);

  // Golden striped abdomen
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(r * 0.25, r * 0.08, r * 0.62, r * 0.38, 0.08, 0, Math.PI * 2);
  ctx.clip();

  const abdG = ctx.createRadialGradient(r * 0.1, -r * 0.12, r * 0.08, r * 0.25, r * 0.08, r * 0.72);
  abdG.addColorStop(0, '#FEF08A');
  abdG.addColorStop(0.45, '#F59E0B');
  abdG.addColorStop(1, '#92400E');
  ctx.fillStyle = abdG;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  ctx.fillStyle = '#1C1917';
  for (const sx of [-r * 0.12, r * 0.14, r * 0.4, r * 0.65]) {
    ctx.fillRect(sx, -r * 0.45, r * 0.13, r * 0.96);
  }
  ctx.restore();

  // Fuzzy thorax
  const thorG = ctx.createRadialGradient(-r * 0.32, -r * 0.08, r * 0.04, -r * 0.26, 0, r * 0.34);
  thorG.addColorStop(0, '#FDE047');
  thorG.addColorStop(0.55, '#B45309');
  thorG.addColorStop(1, '#292524');
  ctx.fillStyle = thorG;
  ctx.beginPath();
  ctx.arc(-r * 0.26, 0, r * 0.31, 0, Math.PI * 2);
  ctx.fill();

  // Head & glossy eye
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-r * 0.6, 0.04 * r, r * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.65, -r * 0.02, r * 0.06, r * 0.1, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Antennae
  ctx.strokeStyle = '#44403C';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, -r * 0.08);
  ctx.quadraticCurveTo(-r * 0.9, -r * 0.34, -r * 0.98, -r * 0.26);
  ctx.moveTo(-r * 0.74, -r * 0.02);
  ctx.quadraticCurveTo(-r * 0.96, -r * 0.18, -r * 1.02, -r * 0.08);
  ctx.stroke();

  ctx.restore();
}

function paintHummingbird(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.55, [
    [0, 'rgba(16, 185, 129, 0.42)'],
    [0.5, 'rgba(244, 63, 94, 0.16)'],
    [1, 'rgba(16, 185, 129, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  // Motion-blurred iridescent wings
  const wingG = ctx.createLinearGradient(0, -r * 0.85, r * 0.4, r * 0.1);
  wingG.addColorStop(0, 'rgba(52, 211, 153, 0.88)');
  wingG.addColorStop(0.55, 'rgba(6, 182, 212, 0.55)');
  wingG.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
  ctx.fillStyle = wingG;
  ctx.beginPath();
  ctx.moveTo(-r * 0.04, -r * 0.04);
  ctx.quadraticCurveTo(r * 0.36, -r * 0.98, r * 0.84, -r * 0.62);
  ctx.quadraticCurveTo(r * 0.56, -r * 0.16, r * 0.1, r * 0.06);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, -r * 0.08);
  ctx.quadraticCurveTo(r * 0.02, -r * 0.86, r * 0.42, -r * 0.72);
  ctx.quadraticCurveTo(r * 0.28, -r * 0.25, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Tail feathers
  ctx.fillStyle = '#065F46';
  ctx.beginPath();
  ctx.moveTo(r * 0.28, r * 0.16);
  ctx.lineTo(r * 0.86, r * 0.52);
  ctx.lineTo(r * 0.64, r * 0.62);
  ctx.lineTo(r * 0.12, r * 0.28);
  ctx.closePath();
  ctx.fill();

  // Emerald iridescent torso
  const bodyG = ctx.createRadialGradient(-r * 0.18, -r * 0.1, r * 0.06, 0, r * 0.08, r * 0.64);
  bodyG.addColorStop(0, '#6EE7B7');
  bodyG.addColorStop(0.45, '#10B981');
  bodyG.addColorStop(0.85, '#047857');
  bodyG.addColorStop(1, '#022C22');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.12, r * 0.44, r * 0.24, 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(-r * 0.34, -r * 0.18, r * 0.21, 0, Math.PI * 2);
  ctx.fill();

  // Vibrant ruby-throated gorget
  const rubyG = ctx.createRadialGradient(-r * 0.38, -r * 0.06, r * 0.02, -r * 0.36, -r * 0.05, r * 0.18);
  rubyG.addColorStop(0, '#FDA4AF');
  rubyG.addColorStop(0.45, '#F43F5E');
  rubyG.addColorStop(1, '#9F1239');
  ctx.fillStyle = rubyG;
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.04, r * 0.14, r * 0.11, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Needle beak
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, -r * 0.2);
  ctx.lineTo(-r * 1.04, -r * 0.28);
  ctx.stroke();

  // Crisp eye with catchlight
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-r * 0.39, -r * 0.22, r * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-r * 0.405, -r * 0.235, r * 0.016, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintMonarchButterfly(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.55, [
    [0, 'rgba(249, 115, 22, 0.42)'],
    [0.5, 'rgba(251, 146, 60, 0.16)'],
    [1, 'rgba(249, 115, 22, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  const drawSide = (dir: 1 | -1) => {
    ctx.save();
    ctx.scale(dir, 1);

    // Upper forewing (black border + glowing orange membrane)
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.12);
    ctx.bezierCurveTo(r * 0.42, -r * 0.92, r * 1.08, -r * 0.72, r * 0.98, -r * 0.14);
    ctx.bezierCurveTo(r * 0.88, r * 0.14, r * 0.38, r * 0.1, 0, r * 0.06);
    ctx.closePath();
    ctx.fill();

    const fg = ctx.createLinearGradient(0, -r * 0.6, r * 0.9, 0);
    fg.addColorStop(0, '#FB923C');
    fg.addColorStop(0.55, '#F97316');
    fg.addColorStop(1, '#EA580C');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(r * 0.08, -r * 0.1);
    ctx.bezierCurveTo(r * 0.42, -r * 0.72, r * 0.86, -r * 0.56, r * 0.82, -r * 0.14);
    ctx.bezierCurveTo(r * 0.72, r * 0.06, r * 0.35, r * 0.05, r * 0.08, r * 0.02);
    ctx.closePath();
    ctx.fill();

    // Lower hindwing
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.04);
    ctx.bezierCurveTo(r * 0.55, r * 0.04, r * 0.82, r * 0.48, r * 0.54, r * 0.76);
    ctx.bezierCurveTo(r * 0.28, r * 0.92, r * 0.06, r * 0.62, 0, r * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.moveTo(r * 0.06, r * 0.09);
    ctx.bezierCurveTo(r * 0.45, r * 0.1, r * 0.64, r * 0.44, r * 0.44, r * 0.64);
    ctx.bezierCurveTo(r * 0.26, r * 0.74, r * 0.1, r * 0.52, r * 0.06, r * 0.24);
    ctx.closePath();
    ctx.fill();

    // Black wing veins
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.06, -r * 0.08);
    ctx.lineTo(r * 0.78, -r * 0.42);
    ctx.moveTo(r * 0.06, -r * 0.02);
    ctx.lineTo(r * 0.82, -r * 0.18);
    ctx.moveTo(r * 0.06, r * 0.14);
    ctx.lineTo(r * 0.54, r * 0.42);
    ctx.moveTo(r * 0.06, r * 0.2);
    ctx.lineTo(r * 0.36, r * 0.66);
    ctx.stroke();

    // Crisp white edge spots along black borders
    ctx.fillStyle = '#F8FAFC';
    const dots: [number, number][] = [
      [0.84, -0.52],
      [0.92, -0.34],
      [0.91, -0.15],
      [0.64, 0.44],
      [0.54, 0.64],
      [0.34, 0.76],
    ];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(r * dx, r * dy, r * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  drawSide(-1);
  drawSide(1);

  // Sleek body + antennae
  ctx.fillStyle = '#18181B';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.08, r * 0.07, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.02, -r * 0.32);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.56, -r * 0.24, -r * 0.62);
  ctx.moveTo(r * 0.02, -r * 0.32);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.56, r * 0.24, -r * 0.62);
  ctx.stroke();

  ctx.restore();
}

function paintEmperorPenguin(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.5, [
    [0, 'rgba(56, 189, 248, 0.34)'],
    [0.55, 'rgba(251, 191, 36, 0.14)'],
    [1, 'rgba(56, 189, 248, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  // Subtle ice-blue snow footing glow
  ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.88, r * 0.52, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Feet
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(-r * 0.14, r * 0.85, r * 0.14, r * 0.06, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.14, r * 0.85, r * 0.14, r * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sleek dark slate-navy torso & back
  const backG = ctx.createLinearGradient(-r * 0.45, -r * 0.8, r * 0.45, r * 0.8);
  backG.addColorStop(0, '#1E293B');
  backG.addColorStop(0.5, '#0F172A');
  backG.addColorStop(1, '#334155');
  ctx.fillStyle = backG;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.14, r * 0.42, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flippers
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, r * 0.18, r * 0.1, r * 0.38, 0.25, 0, Math.PI * 2);
  ctx.ellipse(r * 0.42, r * 0.18, r * 0.1, r * 0.38, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Luminous snow-white belly with warm golden upper chest gradient
  const bellyG = ctx.createLinearGradient(0, -r * 0.45, 0, r * 0.8);
  bellyG.addColorStop(0, '#FBBF24');
  bellyG.addColorStop(0.22, '#FEF3C7');
  bellyG.addColorStop(0.42, '#F8FAFC');
  bellyG.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bellyG;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.2, r * 0.29, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, -r * 0.6, r * 0.24, 0, Math.PI * 2);
  ctx.fill();

  // Signature golden-orange ear patches
  const earG = ctx.createLinearGradient(0, -r * 0.65, 0, -r * 0.4);
  earG.addColorStop(0, '#F97316');
  earG.addColorStop(1, '#FDE047');
  ctx.fillStyle = earG;
  ctx.beginPath();
  ctx.ellipse(-r * 0.14, -r * 0.54, r * 0.08, r * 0.12, -0.25, 0, Math.PI * 2);
  ctx.ellipse(r * 0.14, -r * 0.54, r * 0.08, r * 0.12, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Sharp beak
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.lineTo(r * 0.34, -r * 0.53);
  ctx.lineTo(0, -r * 0.48);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(r * 0.08, -r * 0.64, r * 0.025, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintElephant(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.5, [
    [0, 'rgba(245, 158, 11, 0.28)'],
    [0.55, 'rgba(148, 163, 184, 0.14)'],
    [1, 'rgba(148, 163, 184, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy + r * 0.05);

  const g = ctx.createLinearGradient(-r * 0.8, -r * 0.7, r * 0.8, r * 0.8);
  g.addColorStop(0, '#CBD5E1');
  g.addColorStop(0.5, '#64748B');
  g.addColorStop(1, '#334155');
  ctx.fillStyle = g;

  // Back legs
  ctx.fillRect(-r * 0.58, r * 0.12, r * 0.22, r * 0.62);
  ctx.fillRect(r * 0.02, r * 0.12, r * 0.22, r * 0.62);

  // Broad torso
  ctx.beginPath();
  ctx.ellipse(-r * 0.12, -r * 0.05, r * 0.58, r * 0.44, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Front legs
  ctx.fillRect(-r * 0.42, r * 0.15, r * 0.22, r * 0.62);
  ctx.fillRect(r * 0.16, r * 0.15, r * 0.22, r * 0.62);

  // Head
  ctx.beginPath();
  ctx.arc(r * 0.46, -r * 0.18, r * 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Large African ear with sunlit golden rim
  const earG = ctx.createRadialGradient(r * 0.28, -r * 0.22, r * 0.05, r * 0.24, -r * 0.16, r * 0.38);
  earG.addColorStop(0, '#94A3B8');
  earG.addColorStop(0.75, '#475569');
  earG.addColorStop(1, '#334155');
  ctx.fillStyle = earG;
  ctx.beginPath();
  ctx.ellipse(r * 0.24, -r * 0.16, r * 0.28, r * 0.36, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Curved graceful trunk
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = r * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.68, -r * 0.12);
  ctx.quadraticCurveTo(r * 0.88, r * 0.34, r * 0.68, r * 0.62);
  ctx.quadraticCurveTo(r * 0.58, r * 0.72, r * 0.5, r * 0.58);
  ctx.stroke();

  // Bright ivory tusk
  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = r * 0.072;
  ctx.beginPath();
  ctx.moveTo(r * 0.56, r * 0.02);
  ctx.quadraticCurveTo(r * 0.86, r * 0.18, r * 0.97, -r * 0.06);
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(r * 0.55, -r * 0.24, r * 0.032, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintGiraffe(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.55, [
    [0, 'rgba(251, 191, 36, 0.36)'],
    [0.55, 'rgba(217, 119, 6, 0.14)'],
    [1, 'rgba(251, 191, 36, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  const coatG = ctx.createLinearGradient(-r * 0.5, -r * 0.9, r * 0.5, r * 0.9);
  coatG.addColorStop(0, '#FDE047');
  coatG.addColorStop(0.5, '#F59E0B');
  coatG.addColorStop(1, '#B45309');

  // Four slender legs
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = r * 0.08;
  ctx.lineCap = 'round';
  const legs: [number, number, number, number][] = [
    [-r * 0.42, r * 0.18, -r * 0.48, r * 0.86],
    [-r * 0.28, r * 0.18, -r * 0.24, r * 0.86],
    [r * 0.06, r * 0.1, r * 0.02, r * 0.86],
    [r * 0.18, r * 0.1, r * 0.26, r * 0.86],
  ];
  for (const [x1, y1, x2, y2] of legs) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Body + towering neck clipped for chestnut patches
  ctx.save();
  ctx.beginPath();
  // Sloping torso
  ctx.moveTo(-r * 0.48, r * 0.22);
  ctx.quadraticCurveTo(-r * 0.15, -r * 0.12, r * 0.14, -r * 0.1);
  // Front of neck up to head
  ctx.lineTo(r * 0.34, -r * 0.82);
  ctx.lineTo(r * 0.18, -r * 0.82);
  // Back of neck
  ctx.lineTo(-r * 0.02, -r * 0.06);
  ctx.quadraticCurveTo(-r * 0.32, r * 0.02, -r * 0.52, r * 0.18);
  ctx.closePath();

  // Fill body ellipse + neck cleanly
  ctx.fillStyle = coatG;
  ctx.beginPath();
  ctx.ellipse(-r * 0.14, r * 0.14, r * 0.36, r * 0.22, -0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-r * 0.02, r * 0.02);
  ctx.lineTo(r * 0.18, r * 0.12);
  ctx.lineTo(r * 0.36, -r * 0.78);
  ctx.lineTo(r * 0.22, -r * 0.8);
  ctx.closePath();
  ctx.fill();

  // Chestnut spots on torso & neck
  ctx.fillStyle = '#78350F';
  const spots: [number, number, number][] = [
    [-0.28, 0.16, 0.075],
    [-0.12, 0.08, 0.08],
    [-0.04, 0.2, 0.065],
    [0.06, 0.06, 0.07],
    [0.12, -0.14, 0.06],
    [0.18, -0.32, 0.055],
    [0.24, -0.5, 0.05],
    [0.28, -0.66, 0.042],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.beginPath();
    ctx.arc(r * sx, r * sy, r * sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Head + muzzle + ossicones
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.ellipse(r * 0.38, -r * 0.8, r * 0.17, r * 0.085, 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r * 0.28, -r * 0.84);
  ctx.lineTo(r * 0.24, -r * 0.96);
  ctx.moveTo(r * 0.34, -r * 0.85);
  ctx.lineTo(r * 0.34, -r * 0.97);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(r * 0.36, -r * 0.82, r * 0.024, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintTRex(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.52, [
    [0, 'rgba(34, 197, 94, 0.32)'],
    [0.55, 'rgba(132, 204, 22, 0.12)'],
    [1, 'rgba(34, 197, 94, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy + r * 0.05);

  const skinG = ctx.createLinearGradient(-r * 0.9, -r * 0.6, r * 0.9, r * 0.8);
  skinG.addColorStop(0, '#84CC16');
  skinG.addColorStop(0.45, '#15803D');
  skinG.addColorStop(1, '#14532D');
  ctx.fillStyle = skinG;

  // Sweeping counter-balance tail + muscular torso
  ctx.beginPath();
  ctx.moveTo(-r * 0.98, -r * 0.02);
  ctx.quadraticCurveTo(-r * 0.48, -r * 0.24, r * 0.12, -r * 0.28);
  ctx.quadraticCurveTo(r * 0.42, -r * 0.46, r * 0.56, -r * 0.54);
  ctx.lineTo(r * 0.94, -r * 0.44);
  ctx.lineTo(r * 0.88, -r * 0.26);
  ctx.lineTo(r * 0.62, -r * 0.24);
  ctx.lineTo(r * 0.84, -r * 0.14);
  ctx.lineTo(r * 0.46, -r * 0.05);
  ctx.quadraticCurveTo(r * 0.24, r * 0.24, -r * 0.16, r * 0.22);
  ctx.quadraticCurveTo(-r * 0.56, r * 0.12, -r * 0.98, -r * 0.02);
  ctx.closePath();
  ctx.fill();

  // Powerful hind leg
  ctx.beginPath();
  ctx.moveTo(-r * 0.16, r * 0.06);
  ctx.lineTo(r * 0.14, r * 0.12);
  ctx.lineTo(r * 0.02, r * 0.72);
  ctx.lineTo(r * 0.24, r * 0.76);
  ctx.lineTo(-r * 0.16, r * 0.76);
  ctx.closePath();
  ctx.fill();

  // Tiny forelimb
  ctx.strokeStyle = '#4ADE80';
  ctx.lineWidth = r * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.34, r * 0.04);
  ctx.lineTo(r * 0.48, r * 0.18);
  ctx.stroke();

  // Bright amber eye
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(r * 0.64, -r * 0.43, r * 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Sharp ivory teeth
  ctx.fillStyle = '#F8FAFC';
  for (let i = 0; i < 4; i++) {
    const tx = r * (0.64 + i * 0.07);
    ctx.beginPath();
    ctx.moveTo(tx, -r * 0.27);
    ctx.lineTo(tx + r * 0.025, -r * 0.19);
    ctx.lineTo(tx + r * 0.05, -r * 0.27);
    ctx.fill();
  }

  ctx.restore();
}

function paintBlueWhale(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.14, r * 1.58, [
    [0, 'rgba(14, 165, 233, 0.44)'],
    [0.5, 'rgba(56, 189, 248, 0.18)'],
    [1, 'rgba(14, 165, 233, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);

  // Broad tail fluke
  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, 0);
  ctx.quadraticCurveTo(-r * 0.96, -r * 0.36, -r * 1.05, -r * 0.38);
  ctx.quadraticCurveTo(-r * 0.92, -r * 0.04, -r * 0.85, 0);
  ctx.quadraticCurveTo(-r * 0.92, r * 0.06, -r * 1.04, r * 0.34);
  ctx.quadraticCurveTo(-r * 0.92, r * 0.3, -r * 0.72, r * 0.08);
  ctx.closePath();
  ctx.fill();

  // Sleek giant cerulean body
  const whaleG = ctx.createLinearGradient(0, -r * 0.36, 0, r * 0.42);
  whaleG.addColorStop(0, '#38BDF8');
  whaleG.addColorStop(0.45, '#0284C7');
  whaleG.addColorStop(0.76, '#1E3A8A');
  whaleG.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = whaleG;
  ctx.beginPath();
  ctx.moveTo(-r * 0.78, r * 0.02);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.38, r * 0.56, -r * 0.24);
  ctx.quadraticCurveTo(r * 0.96, -r * 0.14, r * 1.02, r * 0.04);
  ctx.quadraticCurveTo(r * 0.92, r * 0.34, r * 0.32, r * 0.34);
  ctx.quadraticCurveTo(-r * 0.3, r * 0.24, -r * 0.78, r * 0.08);
  ctx.closePath();
  ctx.fill();

  // Luminous pale cyan throat pleats
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r * 0.9, r * (0.1 + i * 0.05));
    ctx.quadraticCurveTo(r * 0.55, r * (0.2 + i * 0.04), r * 0.22, r * (0.18 + i * 0.03));
    ctx.stroke();
  }

  // Graceful pectoral fin
  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.moveTo(r * 0.24, r * 0.16);
  ctx.quadraticCurveTo(r * 0.08, r * 0.56, -r * 0.16, r * 0.48);
  ctx.quadraticCurveTo(r * 0.02, r * 0.32, r * 0.1, r * 0.14);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(r * 0.62, r * 0.02, r * 0.025, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintBoeing747(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.55, [
    [0, 'rgba(56, 189, 248, 0.34)'],
    [0.55, 'rgba(99, 102, 241, 0.16)'],
    [1, 'rgba(56, 189, 248, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.62);

  // Swept silver-white main wings
  const wingG = ctx.createLinearGradient(-r, 0, r, 0);
  wingG.addColorStop(0, '#94A3B8');
  wingG.addColorStop(0.5, '#F8FAFC');
  wingG.addColorStop(1, '#94A3B8');
  ctx.fillStyle = wingG;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.22);
  ctx.lineTo(r * 0.96, r * 0.28);
  ctx.lineTo(r * 0.92, r * 0.38);
  ctx.lineTo(r * 0.12, r * 0.16);
  ctx.lineTo(-r * 0.12, r * 0.16);
  ctx.lineTo(-r * 0.92, r * 0.38);
  ctx.lineTo(-r * 0.96, r * 0.28);
  ctx.closePath();
  ctx.fill();

  // 4 underwing turbofan engines with electric blue intake glow
  for (const ex of [-r * 0.62, -r * 0.34, r * 0.34, r * 0.62]) {
    const ey = Math.abs(ex) * 0.45 - r * 0.02;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(ex - r * 0.055, ey - r * 0.11, r * 0.11, r * 0.22, r * 0.04);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(ex, ey - r * 0.1, r * 0.038, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizontal tailplane
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.56);
  ctx.lineTo(r * 0.38, r * 0.84);
  ctx.lineTo(r * 0.34, r * 0.92);
  ctx.lineTo(0, r * 0.78);
  ctx.lineTo(-r * 0.34, r * 0.92);
  ctx.lineTo(-r * 0.38, r * 0.84);
  ctx.closePath();
  ctx.fill();

  // Fuselage
  const bodyG = ctx.createLinearGradient(-r * 0.14, 0, r * 0.14, 0);
  bodyG.addColorStop(0, '#94A3B8');
  bodyG.addColorStop(0.45, '#FFFFFF');
  bodyG.addColorStop(1, '#64748B');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.125, r * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic upper-deck hump highlight & cobalt livery stripe
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.roundRect(-r * 0.03, r * 0.56, r * 0.06, r * 0.36, r * 0.02);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, -r * 0.76, r * 0.07, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintStatueOfLiberty(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.55, [
    [0, 'rgba(45, 212, 191, 0.38)'],
    [0.5, 'rgba(251, 191, 36, 0.16)'],
    [1, 'rgba(45, 212, 191, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  // Pedestal base
  const pedG = ctx.createLinearGradient(-r * 0.36, r * 0.45, r * 0.36, r * 0.92);
  pedG.addColorStop(0, '#94A3B8');
  pedG.addColorStop(1, '#334155');
  ctx.fillStyle = pedG;
  ctx.fillRect(-r * 0.34, r * 0.52, r * 0.68, r * 0.38);
  ctx.fillRect(-r * 0.42, r * 0.82, r * 0.84, r * 0.12);

  // Verdigris copper robe silhouette
  const patG = ctx.createLinearGradient(-r * 0.3, -r * 0.6, r * 0.3, r * 0.55);
  patG.addColorStop(0, '#5EEAD4');
  patG.addColorStop(0.5, '#14B8A6');
  patG.addColorStop(1, '#0F766E');
  ctx.fillStyle = patG;
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, r * 0.52);
  ctx.lineTo(-r * 0.18, -r * 0.26);
  ctx.lineTo(r * 0.18, -r * 0.26);
  ctx.lineTo(r * 0.26, r * 0.52);
  ctx.closePath();
  ctx.fill();

  // Drapery fold lines
  ctx.strokeStyle = 'rgba(204, 251, 241, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, -r * 0.18);
  ctx.lineTo(-r * 0.16, r * 0.48);
  ctx.moveTo(r * 0.04, -r * 0.16);
  ctx.lineTo(r * 0.08, r * 0.48);
  ctx.stroke();

  // Raised torch arm
  ctx.strokeStyle = '#2DD4BF';
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.14, -r * 0.2);
  ctx.lineTo(r * 0.24, -r * 0.72);
  ctx.stroke();

  // Head + radiant 7-ray crown
  ctx.fillStyle = '#2DD4BF';
  ctx.beginPath();
  ctx.arc(0, -r * 0.38, r * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    const a = -Math.PI / 2 + i * 0.32;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.11, -r * 0.4 + Math.sin(a) * r * 0.11);
    ctx.lineTo(Math.cos(a) * r * 0.26, -r * 0.4 + Math.sin(a) * r * 0.26);
    ctx.stroke();
  }

  // Radiant golden-amber torch flame
  drawGlow(ctx, r * 0.24, -r * 0.84, r * 0.02, r * 0.32, [
    [0, 'rgba(254, 240, 138, 0.95)'],
    [0.4, 'rgba(245, 158, 11, 0.55)'],
    [1, 'rgba(245, 158, 11, 0)'],
  ]);
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.ellipse(r * 0.24, -r * 0.84, r * 0.055, r * 0.095, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintEiffelTower(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.58, [
    [0, 'rgba(251, 191, 36, 0.36)'],
    [0.5, 'rgba(245, 158, 11, 0.14)'],
    [1, 'rgba(245, 158, 11, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  const ironG = ctx.createLinearGradient(0, -r * 0.96, 0, r * 0.92);
  ironG.addColorStop(0, '#FEF08A');
  ironG.addColorStop(0.35, '#F59E0B');
  ironG.addColorStop(0.75, '#B45309');
  ironG.addColorStop(1, '#78350F');
  ctx.fillStyle = ironG;

  // Curved iconic tower silhouette
  ctx.beginPath();
  ctx.moveTo(-r * 0.04, -r * 0.94);
  ctx.lineTo(r * 0.04, -r * 0.94);
  ctx.quadraticCurveTo(r * 0.09, -r * 0.1, r * 0.54, r * 0.9);
  ctx.lineTo(r * 0.3, r * 0.9);
  ctx.quadraticCurveTo(r * 0.18, r * 0.52, 0, r * 0.52);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.52, -r * 0.3, r * 0.9);
  ctx.lineTo(-r * 0.54, r * 0.9);
  ctx.quadraticCurveTo(-r * 0.09, -r * 0.1, -r * 0.04, -r * 0.94);
  ctx.closePath();
  ctx.fill();

  // Observation deck platforms
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(-r * 0.34, r * 0.36, r * 0.68, r * 0.06);
  ctx.fillRect(-r * 0.2, -r * 0.04, r * 0.4, r * 0.055);
  ctx.fillRect(-r * 0.08, -r * 0.72, r * 0.16, r * 0.05);

  // Subtle cross-bracing lattice lines
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.42)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const y = -r * 0.62 + i * r * 0.18;
    const hw = r * (0.07 + i * 0.052);
    ctx.beginPath();
    ctx.moveTo(-hw, y);
    ctx.lineTo(hw, y + r * 0.12);
    ctx.moveTo(hw, y);
    ctx.lineTo(-hw, y + r * 0.12);
    ctx.stroke();
  }

  // Radiant summit spire beacon
  drawGlow(ctx, 0, -r * 0.94, 0, r * 0.22, [
    [0, 'rgba(255, 255, 255, 0.95)'],
    [0.45, 'rgba(253, 224, 71, 0.55)'],
    [1, 'rgba(253, 224, 71, 0)'],
  ]);

  ctx.restore();
}

function paintBurjKhalifa(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.1, r * 1.55, [
    [0, 'rgba(56, 189, 248, 0.4)'],
    [0.55, 'rgba(99, 102, 241, 0.16)'],
    [1, 'rgba(56, 189, 248, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  const spireG = ctx.createLinearGradient(-r * 0.22, 0, r * 0.24, 0);
  spireG.addColorStop(0, '#38BDF8');
  spireG.addColorStop(0.45, '#F8FAFC');
  spireG.addColorStop(1, '#334155');
  ctx.fillStyle = spireG;

  const tiers: [number, number, number][] = [
    [0.36, 0.56, 0.36],
    [0.26, 0.26, 0.34],
    [0.18, -0.04, 0.34],
    [0.12, -0.34, 0.34],
    [0.07, -0.62, 0.32],
    [0.032, -0.84, 0.24],
  ];
  for (const [w, y, h] of tiers) {
    ctx.fillRect(-r * w * 0.5, r * y, r * w, r * h);
  }

  // Needle antenna
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.84);
  ctx.lineTo(0, -r * 1.0);
  ctx.stroke();

  // Illuminated glass curtain wall bands
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.lineWidth = 1.1;
  for (let y = -r * 0.54; y <= r * 0.84; y += r * 0.11) {
    const halfW = r * (0.04 + ((y + r * 0.6) / (r * 1.5)) * 0.14);
    ctx.beginPath();
    ctx.moveTo(-halfW, y);
    ctx.lineTo(halfW, y);
    ctx.stroke();
  }

  // Luminous summit beacon
  drawGlow(ctx, 0, -r * 1.0, 0, r * 0.18, [
    [0, 'rgba(255, 255, 255, 1)'],
    [0.4, 'rgba(56, 189, 248, 0.7)'],
    [1, 'rgba(56, 189, 248, 0)'],
  ]);

  ctx.restore();
}

function paintGoldenGateBridge(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.12, r * 1.58, [
    [0, 'rgba(239, 68, 68, 0.34)'],
    [0.5, 'rgba(249, 115, 22, 0.16)'],
    [1, 'rgba(239, 68, 68, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy + r * 0.08);

  // Bay water reflection band
  const waterG = ctx.createLinearGradient(0, r * 0.42, 0, r * 0.72);
  waterG.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  waterG.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = waterG;
  ctx.fillRect(-r * 1.02, r * 0.42, r * 2.04, r * 0.28);

  // Vertical suspender cables
  ctx.strokeStyle = 'rgba(253, 186, 116, 0.48)';
  ctx.lineWidth = 1.2;
  for (let i = -9; i <= 9; i++) {
    const x = (i / 10) * r * 0.92;
    const tCenter = Math.abs(x) / (r * 0.44);
    let topY = r * 0.18;
    if (Math.abs(x) <= r * 0.44) {
      topY = -r * 0.56 + (1 - tCenter * tCenter) * r * 0.74;
    } else {
      const s = (Math.abs(x) - r * 0.44) / (r * 0.56);
      topY = -r * 0.56 + s * s * r * 0.74;
    }
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x, r * 0.24);
    ctx.stroke();
  }

  // Sweeping International Orange main suspension cables
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-r * 1.0, r * 0.22);
  ctx.quadraticCurveTo(-r * 0.68, r * 0.14, -r * 0.44, -r * 0.58);
  ctx.quadraticCurveTo(0, r * 0.26, r * 0.44, -r * 0.58);
  ctx.quadraticCurveTo(r * 0.68, r * 0.14, r * 1.0, r * 0.22);
  ctx.stroke();

  // Twin Art Deco stepped towers
  const drawTower = (tx: number) => {
    const tG = ctx.createLinearGradient(tx - r * 0.08, -r * 0.64, tx + r * 0.08, r * 0.5);
    tG.addColorStop(0, '#FB923C');
    tG.addColorStop(0.5, '#EA580C');
    tG.addColorStop(1, '#9A3412');
    ctx.fillStyle = tG;
    ctx.fillRect(tx - r * 0.075, -r * 0.62, r * 0.045, r * 1.1);
    ctx.fillRect(tx + r * 0.03, -r * 0.62, r * 0.045, r * 1.1);
    // Cross struts
    for (const sy of [-r * 0.54, -r * 0.34, -r * 0.12, r * 0.08]) {
      ctx.fillRect(tx - r * 0.075, sy, r * 0.15, r * 0.045);
    }
  };
  drawTower(-r * 0.44);
  drawTower(r * 0.44);

  // Roadway deck
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-r * 1.02, r * 0.22, r * 2.04, r * 0.065);
  ctx.fillStyle = '#FED7AA';
  ctx.fillRect(-r * 1.02, r * 0.22, r * 2.04, r * 0.018);

  ctx.restore();
}

function paintOlympusMons(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  drawGlow(ctx, cx, cy, r * 0.2, r * 1.52, [
    [0, 'rgba(249, 115, 22, 0.42)'],
    [0.55, 'rgba(234, 88, 12, 0.18)'],
    [1, 'rgba(234, 88, 12, 0)'],
  ]);

  ctx.save();
  ctx.translate(cx, cy);

  // Massive orbital shield volcano apron with basal scarp shadow
  const shieldG = ctx.createRadialGradient(-r * 0.22, -r * 0.22, r * 0.06, 0, 0, r * 0.96);
  shieldG.addColorStop(0, '#FDBA74');
  shieldG.addColorStop(0.32, '#EA580C');
  shieldG.addColorStop(0.72, '#9A3412');
  shieldG.addColorStop(0.92, '#431407');
  shieldG.addColorStop(1, '#270B03');
  ctx.fillStyle = shieldG;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.95, r * 0.86, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Concentric lava flow flanks & scarp cliff edge
  ctx.strokeStyle = 'rgba(254, 215, 170, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.92, r * 0.83, 0.18, -2.5, 0.4);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(251, 146, 60, 0.22)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24);
    ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.74);
    ctx.stroke();
  }

  // Nested summit caldera craters
  const calderas: [number, number, number][] = [
    [0, 0, 0.2],
    [-0.08, 0.06, 0.11],
    [0.09, -0.05, 0.09],
  ];
  for (const [kx, ky, kr] of calderas) {
    const cg = ctx.createRadialGradient(
      r * (kx + kr * 0.3),
      r * (ky + kr * 0.3),
      r * 0.01,
      r * kx,
      r * ky,
      r * kr
    );
    cg.addColorStop(0, '#7C2D12');
    cg.addColorStop(0.65, '#431407');
    cg.addColorStop(1, '#1C0903');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(r * kx, r * ky, r * kr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.restore();
}

function paintPluto(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Tenuous electric-blue nitrogen/methane haze halo
  drawGlow(ctx, cx, cy, r * 0.92, r * 1.44, [
    [0, 'rgba(125, 211, 252, 0.5)'],
    [0.45, 'rgba(56, 189, 248, 0.18)'],
    [1, 'rgba(56, 189, 248, 0)'],
  ]);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Warm buff-ochre icy globe base
  const baseG = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.3, r * 0.08, cx, cy, r * 1.12);
  baseG.addColorStop(0, '#FEF3C7');
  baseG.addColorStop(0.5, '#D6B89A');
  baseG.addColorStop(0.85, '#9A7459');
  baseG.addColorStop(1, '#452A1E');
  ctx.fillStyle = baseG;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Dark mahogany Cthulhu Macula band
  ctx.fillStyle = 'rgba(109, 40, 27, 0.74)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.38, cy + r * 0.24, r * 0.62, r * 0.28, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Famous bright creamy-white Tombaugh Regio ("Heart" / Sputnik Planitia)
  const heartG = ctx.createRadialGradient(
    cx + r * 0.16,
    cy + r * 0.04,
    r * 0.04,
    cx + r * 0.18,
    cy + r * 0.08,
    r * 0.44
  );
  heartG.addColorStop(0, '#FFFBEB');
  heartG.addColorStop(0.65, '#FDE68A');
  heartG.addColorStop(1, 'rgba(253, 230, 138, 0.15)');
  ctx.fillStyle = heartG;
  ctx.beginPath();
  ctx.arc(cx + r * 0.08, cy + r * 0.02, r * 0.24, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.28, cy + r * 0.04, r * 0.2, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.18, cy + r * 0.22, r * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Terminator shading
  const shadeG = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.35, r * 0.25, cx, cy, r * 1.08);
  shadeG.addColorStop(0, 'rgba(255,255,255,0)');
  shadeG.addColorStop(0.68, 'rgba(15,23,42,0.16)');
  shadeG.addColorStop(1, 'rgba(2,6,23,0.78)');
  ctx.fillStyle = shadeG;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.restore();
}

function paintUYScuti(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Immense glowing crimson-gold hypergiant corona
  drawGlow(ctx, cx, cy, r * 0.6, r * 1.8, [
    [0, 'rgba(251, 146, 60, 0.72)'],
    [0.38, 'rgba(239, 68, 68, 0.42)'],
    [0.72, 'rgba(153, 27, 27, 0.16)'],
    [1, 'rgba(127, 29, 29, 0)'],
  ]);

  // Fiery plasma prominence arcs
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI * 0.5 + 0.3);
    ctx.beginPath();
    ctx.arc(r * 0.96, 0, r * 0.28, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();

  // Boiling hypergiant photosphere with massive convective super-cells
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const starG = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.05, cx, cy, r * 1.05);
  starG.addColorStop(0, '#FEF08A');
  starG.addColorStop(0.28, '#F97316');
  starG.addColorStop(0.68, '#DC2626');
  starG.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = starG;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  let s = 1708;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 26; i++) {
    const angle = rnd() * Math.PI * 2;
    const dist = Math.sqrt(rnd()) * r * 0.78;
    const bx = cx + Math.cos(angle) * dist;
    const by = cy + Math.sin(angle) * dist;
    const br = r * (0.12 + rnd() * 0.2);
    const cg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    if (i % 3 === 0) {
      cg.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      cg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    } else {
      cg.addColorStop(0, 'rgba(127, 29, 29, 0.52)');
      cg.addColorStop(1, 'rgba(127, 29, 29, 0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function paintExtraScaleSprite(
  kind: ScaleVisualKind,
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): boolean {
  switch (kind) {
    case 'gold-nucleus':
      paintGoldNucleus(ctx, cx, cy, r);
      return true;
    case 'tardigrade':
      paintTardigrade(ctx, cx, cy, r);
      return true;
    case 'honeybee':
      paintHoneybee(ctx, cx, cy, r);
      return true;
    case 'hummingbird':
      paintHummingbird(ctx, cx, cy, r);
      return true;
    case 'monarch-butterfly':
      paintMonarchButterfly(ctx, cx, cy, r);
      return true;
    case 'emperor-penguin':
      paintEmperorPenguin(ctx, cx, cy, r);
      return true;
    case 'elephant':
      paintElephant(ctx, cx, cy, r);
      return true;
    case 'giraffe':
      paintGiraffe(ctx, cx, cy, r);
      return true;
    case 't-rex':
      paintTRex(ctx, cx, cy, r);
      return true;
    case 'blue-whale':
      paintBlueWhale(ctx, cx, cy, r);
      return true;
    case 'boeing-747':
      paintBoeing747(ctx, cx, cy, r);
      return true;
    case 'statue-of-liberty':
      paintStatueOfLiberty(ctx, cx, cy, r);
      return true;
    case 'eiffel-tower':
      paintEiffelTower(ctx, cx, cy, r);
      return true;
    case 'burj-khalifa':
      paintBurjKhalifa(ctx, cx, cy, r);
      return true;
    case 'golden-gate-bridge':
      paintGoldenGateBridge(ctx, cx, cy, r);
      return true;
    case 'olympus-mons':
      paintOlympusMons(ctx, cx, cy, r);
      return true;
    case 'pluto':
      paintPluto(ctx, cx, cy, r);
      return true;
    case 'uy-scuti':
      paintUYScuti(ctx, cx, cy, r);
      return true;
    default:
      return false;
  }
}
