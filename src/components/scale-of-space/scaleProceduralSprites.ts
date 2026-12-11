import type { ScaleVisualKind } from '../../data/scaleOfSpaceData';
import { paintExtraScaleSprite } from './scaleExtraSprites';

export const SPRITE_CANVAS_SIZE = 512;
export const SPRITE_NOMINAL_RADIUS = 100;

const spriteCache = new Map<ScaleVisualKind, HTMLCanvasElement>();

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clipSphere(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, scaleY = 1) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * scaleY, 0, 0, Math.PI * 2);
  ctx.clip();
}

function drawSphereShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  scaleY = 1,
  intensity = 0.78
) {
  ctx.save();
  clipSphere(ctx, cx, cy, r, scaleY);
  // Directional sunlit terminator from upper-left to lower-right
  const shadow = ctx.createRadialGradient(
    cx - r * 0.42,
    cy - r * 0.38,
    r * 0.12,
    cx + r * 0.14,
    cy + r * 0.12,
    r * 1.18
  );
  shadow.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
  shadow.addColorStop(0.52, 'rgba(0, 0, 0, 0)');
  shadow.addColorStop(0.78, `rgba(2, 6, 18, ${(intensity * 0.65).toFixed(2)})`);
  shadow.addColorStop(1, `rgba(2, 4, 12, ${intensity.toFixed(2)})`);
  ctx.fillStyle = shadow;
  ctx.fillRect(cx - r - 4, cy - r - 4, r * 2 + 8, r * 2 + 8);
  ctx.restore();
}

function paintProton(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Quantum chromodynamics confinement halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.45);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  halo.addColorStop(0.55, 'rgba(99, 102, 241, 0.16)');
  halo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Translucent baryon shell
  const shell = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
  shell.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
  shell.addColorStop(0.75, 'rgba(59, 130, 246, 0.12)');
  shell.addColorStop(1, 'rgba(56, 189, 248, 0.45)');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  const quarks = [
    { x: cx - r * 0.38, y: cy - r * 0.24, c1: '#E0F2FE', c2: '#38BDF8', label: 'u' },
    { x: cx + r * 0.4, y: cy - r * 0.16, c1: '#E0E7FF', c2: '#818CF8', label: 'u' },
    { x: cx - r * 0.02, y: cy + r * 0.42, c1: '#FEF3C7', c2: '#F59E0B', label: 'd' },
  ];

  // Oscillating gluon flux ribbons between quarks
  const pairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 0],
  ];
  ctx.lineWidth = 3.2;
  for (const [i, j] of pairs) {
    const a = quarks[i];
    const b = quarks[j];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;

    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    grad.addColorStop(0, a.c2);
    grad.addColorStop(0.5, '#A5F3FC');
    grad.addColorStop(1, b.c2);
    ctx.strokeStyle = grad;
    ctx.beginPath();
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const wave = Math.sin(t * Math.PI * 7) * 6.5 * Math.sin(t * Math.PI);
      const px = a.x + dx * t + nx * wave;
      const py = a.y + dy * t + ny * wave;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Shaded quark spheres
  for (const q of quarks) {
    const qr = r * 0.26;
    const qGlow = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, qr * 1.8);
    qGlow.addColorStop(0, q.c2);
    qGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = qGlow;
    ctx.beginPath();
    ctx.arc(q.x, q.y, qr * 1.8, 0, Math.PI * 2);
    ctx.fill();

    const qFill = ctx.createRadialGradient(q.x - qr * 0.3, q.y - qr * 0.3, 2, q.x, q.y, qr);
    qFill.addColorStop(0, '#FFFFFF');
    qFill.addColorStop(0.35, q.c1);
    qFill.addColorStop(1, q.c2);
    ctx.fillStyle = qFill;
    ctx.beginPath();
    ctx.arc(q.x, q.y, qr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHydrogenAtom(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('hydrogen-atom'));

  // Volumetric 1s electron probability cloud
  const cloud = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.15);
  cloud.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
  cloud.addColorStop(0.28, 'rgba(56, 189, 248, 0.28)');
  cloud.addColorStop(0.68, 'rgba(99, 102, 241, 0.14)');
  cloud.addColorStop(0.95, 'rgba(56, 189, 248, 0.05)');
  cloud.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = cloud;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Quantum probability stipple particles (exponential 1s radial distribution)
  for (let i = 0; i < 650; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 1.35) * r * 1.05;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * dist;
    const alpha = Math.max(0.05, (1 - dist / (r * 1.08)) * 0.65);
    ctx.fillStyle = rand() > 0.3 ? `rgba(125, 211, 252, ${alpha.toFixed(2)})` : `rgba(165, 180, 252, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bohr radius reference boundary
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central proton nucleus glow
  const nuc = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18);
  nuc.addColorStop(0, '#FFFFFF');
  nuc.addColorStop(0.35, '#38BDF8');
  nuc.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = nuc;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();
}

function paintDnaStrand(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.45);

  // Soft molecular aura
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.35);
  glow.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
  glow.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
  ctx.fill();

  const spanY = r * 1.65;
  const amp = r * 0.56;
  const rungCount = 13;
  const rungColors = [
    ['#22D3EE', '#F472B6'],
    ['#818CF8', '#34D399'],
    ['#F472B6', '#22D3EE'],
    ['#34D399', '#818CF8'],
  ];

  // Base-pair rungs
  for (let i = 0; i < rungCount; i++) {
    const t = i / (rungCount - 1);
    const y = -spanY + t * spanY * 2;
    const phase = t * Math.PI * 2.5;
    const x1 = Math.sin(phase) * amp;
    const x2 = Math.sin(phase + Math.PI) * amp;
    const depth = Math.cos(phase);
    const [cA, cB] = rungColors[i % rungColors.length];

    const grad = ctx.createLinearGradient(x1, y, x2, y);
    grad.addColorStop(0, cA);
    grad.addColorStop(0.5, '#E2E8F0');
    grad.addColorStop(1, cB);

    ctx.globalAlpha = 0.55 + Math.abs(depth) * 0.4;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Dual intertwined shaded sugar-phosphate backbones
  const drawStrand = (offset: number, colorStart: string, colorEnd: string) => {
    const grad = ctx.createLinearGradient(0, -spanY, 0, spanY);
    grad.addColorStop(0, colorStart);
    grad.addColorStop(0.5, '#E0F2FE');
    grad.addColorStop(1, colorEnd);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 90; s++) {
      const t = s / 90;
      const y = -spanY + t * spanY * 2;
      const x = Math.sin(t * Math.PI * 2.5 + offset) * amp;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  drawStrand(0, '#0891B2', '#22D3EE');
  drawStrand(Math.PI, '#4F46E5', '#818CF8');
  ctx.restore();
}

function paintCoronavirus(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const coreR = r * 0.72;
  const rand = mulberry32(hashSeed('coronavirus'));

  // Outer crimson corona halo
  const halo = ctx.createRadialGradient(cx, cy, coreR * 0.6, cx, cy, r * 1.28);
  halo.addColorStop(0, 'rgba(244, 63, 94, 0.25)');
  halo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.28, 0, Math.PI * 2);
  ctx.fill();

  // Radial spike glycoproteins
  const spikeCount = 20;
  for (let i = 0; i < spikeCount; i++) {
    const a = (i / spikeCount) * Math.PI * 2;
    const bx = cx + Math.cos(a) * (coreR - 4);
    const by = cy + Math.sin(a) * (coreR - 4);
    const tx = cx + Math.cos(a) * (r * 0.96);
    const ty = cy + Math.sin(a) * (r * 0.96);

    ctx.strokeStyle = '#9F1239';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    const tipGrad = ctx.createRadialGradient(tx - 3, ty - 3, 1, tx, ty, 11);
    tipGrad.addColorStop(0, '#FECDD3');
    tipGrad.addColorStop(0.55, '#F43F5E');
    tipGrad.addColorStop(1, '#881337');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 9.5, 6.5, a + Math.PI / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lipid membrane core
  const body = ctx.createRadialGradient(cx - coreR * 0.3, cy - coreR * 0.3, 8, cx, cy, coreR);
  body.addColorStop(0, '#FDA4AF');
  body.addColorStop(0.45, '#BE123C');
  body.addColorStop(1, '#3B0718');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fill();

  // Interior surface protein bumps
  ctx.save();
  clipSphere(ctx, cx, cy, coreR);
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * coreR * 0.85;
    const px = cx + Math.cos(a) * d;
    const py = cy + Math.sin(a) * d;
    ctx.fillStyle = 'rgba(255, 228, 230, 0.25)';
    ctx.beginPath();
    ctx.arc(px, py, 3 + rand() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawSphereShadow(ctx, cx, cy, coreR, 1, 0.55);
}

function paintRedBloodCell(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);

  // Outer rim glow
  const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.25);
  glow.addColorStop(0, 'rgba(244, 63, 94, 0.22)');
  glow.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Outer torus body
  const outer = ctx.createRadialGradient(-r * 0.28, -r * 0.24, r * 0.1, 0, 0, r);
  outer.addColorStop(0, '#FB7185');
  outer.addColorStop(0.55, '#E11D48');
  outer.addColorStop(0.88, '#9F1239');
  outer.addColorStop(1, '#4C0519');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();

  // Biconcave center dimple
  const dimple = ctx.createRadialGradient(r * 0.08, r * 0.08, 4, 0, 0, r * 0.56);
  dimple.addColorStop(0, '#4C0519');
  dimple.addColorStop(0.65, '#881337');
  dimple.addColorStop(1, 'rgba(225, 29, 72, 0)');
  ctx.fillStyle = dimple;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.56, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft biological rim specular
  ctx.strokeStyle = 'rgba(255, 228, 230, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-r * 0.05, -r * 0.05, r * 0.78, r * 0.64, 0, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

function paintHumanHair(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35);

  const length = r * 2.15;
  const shaftGrad = ctx.createLinearGradient(-r, 0, r, 0);
  shaftGrad.addColorStop(0, '#29150A');
  shaftGrad.addColorStop(0.28, '#92400E');
  shaftGrad.addColorStop(0.45, '#FDE68A');
  shaftGrad.addColorStop(0.62, '#B45309');
  shaftGrad.addColorStop(1, '#1C0E06');

  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.roundRect(-r, -length, r * 2, length * 2, 16);
  ctx.fill();

  // Overlapping keratin cuticle scale arcs
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-r, -length, r * 2, length * 2, 16);
  ctx.clip();
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.22)';
  ctx.lineWidth = 2;
  for (let y = -length; y < length; y += 22) {
    ctx.beginPath();
    ctx.moveTo(-r, y);
    ctx.quadraticCurveTo(0, y + 14, r, y - 3);
    ctx.stroke();
  }
  ctx.restore();

  // Top & bottom subtle fade into dark space
  const fadeTop = ctx.createLinearGradient(0, -length, 0, -length + 70);
  fadeTop.addColorStop(0, 'rgba(11, 14, 23, 1)');
  fadeTop.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = fadeTop;
  ctx.fillRect(-r - 2, -length - 2, r * 2 + 4, 72);

  const fadeBot = ctx.createLinearGradient(0, length - 70, 0, length);
  fadeBot.addColorStop(0, 'rgba(11, 14, 23, 0)');
  fadeBot.addColorStop(1, 'rgba(11, 14, 23, 1)');
  ctx.fillStyle = fadeBot;
  ctx.fillRect(-r - 2, length - 70, r * 2 + 4, 74);

  ctx.restore();
}

function paintHuman(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Subtle scientific halo & vertical calibration rule
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, r * 1.25);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  halo.addColorStop(0.65, 'rgba(99, 102, 241, 0.08)');
  halo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Calibrated Vitruvian-style height markers
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Clean luminous astronaut/explorer silhouette spanning -r to +r vertically
  const figGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  figGrad.addColorStop(0, '#E0F2FE');
  figGrad.addColorStop(0.45, '#38BDF8');
  figGrad.addColorStop(1, '#6366F1');
  ctx.fillStyle = figGrad;

  // Helmet / head
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.8, r * 0.17, 0, Math.PI * 2);
  ctx.fill();

  // Visor reflection
  ctx.fillStyle = '#0B0E17';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.03, cy - r * 0.81, r * 0.11, r * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.01, cy - r * 0.83, r * 0.055, r * 0.025, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = figGrad;
  // Torso
  ctx.beginPath();
  ctx.roundRect(cx - r * 0.2, cy - r * 0.58, r * 0.4, r * 0.62, 12);
  ctx.fill();

  // Arms
  ctx.strokeStyle = figGrad;
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.22, cy - r * 0.48);
  ctx.lineTo(cx - r * 0.46, cy - r * 0.02);
  ctx.moveTo(cx + r * 0.22, cy - r * 0.48);
  ctx.lineTo(cx + r * 0.46, cy - r * 0.02);
  ctx.stroke();

  // Legs
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.1, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.18, cy + r * 0.91);
  ctx.moveTo(cx + r * 0.1, cy + r * 0.02);
  ctx.lineTo(cx + r * 0.18, cy + r * 0.91);
  ctx.stroke();
}

function paintISS(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);

  // Subtle orbital glow
  const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, r * 1.3);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.18)');
  glow.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Main integrated truss spanning -r to +r
  const trussGrad = ctx.createLinearGradient(0, -8, 0, 8);
  trussGrad.addColorStop(0, '#F1F5F9');
  trussGrad.addColorStop(0.5, '#94A3B8');
  trussGrad.addColorStop(1, '#334155');
  ctx.fillStyle = trussGrad;
  ctx.fillRect(-r * 0.96, -5, r * 1.92, 10);

  // 8 Golden Solar Array Wings (4 left, 4 right)
  const arrayXs = [-r * 0.84, -r * 0.62, r * 0.62, r * 0.84];
  for (const ax of arrayXs) {
    for (const dir of [-1, 1]) {
      const yStart = dir * 10;
      const wingH = r * 0.56;
      const yTop = dir < 0 ? yStart - wingH : yStart;
      const wingGrad = ctx.createLinearGradient(ax - 8, yTop, ax + 8, yTop + wingH);
      wingGrad.addColorStop(0, '#FDE68A');
      wingGrad.addColorStop(0.45, '#D97706');
      wingGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = wingGrad;
      ctx.fillRect(ax - 8, yTop, 16, wingH);

      // Photovoltaic cell grid lines
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.28)';
      ctx.lineWidth = 0.8;
      for (let g = 1; g < 6; g++) {
        const gy = yTop + (wingH * g) / 6;
        ctx.beginPath();
        ctx.moveTo(ax - 8, gy);
        ctx.lineTo(ax + 8, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath();
      ctx.moveTo(ax, yTop);
      ctx.lineTo(ax, yTop + wingH);
      ctx.stroke();
    }
  }

  // White thermal radiators
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-r * 0.34, 8, 9, 28);
  ctx.fillRect(r * 0.25, 8, 9, 28);

  // Central pressurized lab modules (Destiny, Harmony, Columbus, Kibo, Zvezda)
  const modGrad = ctx.createLinearGradient(-16, -42, 16, 46);
  modGrad.addColorStop(0, '#FFFFFF');
  modGrad.addColorStop(0.55, '#CBD5E1');
  modGrad.addColorStop(1, '#475569');
  ctx.fillStyle = modGrad;
  ctx.beginPath();
  ctx.roundRect(-9, -46, 18, 92, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-34, -14, 68, 16, 6);
  ctx.fill();

  ctx.restore();
}

function paintMountEverest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // High-altitude blue atmospheric veil
  const sky = ctx.createRadialGradient(cx, cy - r * 0.25, 10, cx, cy, r * 1.25);
  sky.addColorStop(0, 'rgba(147, 197, 253, 0.22)');
  sky.addColorStop(0.7, 'rgba(30, 58, 138, 0.10)');
  sky.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  const baseY = cy + r * 0.62;
  const peakY = cy - r * 0.88;

  // Back ridge silhouette
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.15, baseY);
  ctx.lineTo(cx - r * 0.56, cy - r * 0.25);
  ctx.lineTo(cx - r * 0.16, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.42, cy - r * 0.34);
  ctx.lineTo(cx + r * 1.15, baseY);
  ctx.closePath();
  ctx.fill();

  // Main sunlit left snow face
  const sunlit = ctx.createLinearGradient(cx - r * 0.8, peakY, cx + r * 0.1, baseY);
  sunlit.addColorStop(0, '#F8FAFC');
  sunlit.addColorStop(0.45, '#BAE6FD');
  sunlit.addColorStop(1, '#334155');
  ctx.fillStyle = sunlit;
  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.lineTo(cx - r * 0.32, cy - r * 0.22);
  ctx.lineTo(cx - r * 0.96, baseY);
  ctx.lineTo(cx + r * 0.08, baseY);
  ctx.lineTo(cx - r * 0.06, cy - r * 0.12);
  ctx.closePath();
  ctx.fill();

  // Deep shadowed right granite face
  const shadowFace = ctx.createLinearGradient(cx, peakY, cx + r * 0.95, baseY);
  shadowFace.addColorStop(0, '#64748B');
  shadowFace.addColorStop(0.4, '#1E293B');
  shadowFace.addColorStop(1, '#0F172A');
  ctx.fillStyle = shadowFace;
  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.lineTo(cx - r * 0.06, cy - r * 0.12);
  ctx.lineTo(cx + r * 0.08, baseY);
  ctx.lineTo(cx + r * 0.98, baseY);
  ctx.lineTo(cx + r * 0.44, cy - r * 0.16);
  ctx.closePath();
  ctx.fill();

  // Jet-stream summit snow plume
  const plume = ctx.createLinearGradient(cx, peakY, cx + r * 0.72, peakY - r * 0.12);
  plume.addColorStop(0, 'rgba(241, 245, 249, 0.78)');
  plume.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.strokeStyle = plume;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 2, peakY + 4);
  ctx.quadraticCurveTo(cx + r * 0.3, peakY - 12, cx + r * 0.68, peakY - 4);
  ctx.stroke();

  // Sea-level reference baseline
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.1, baseY);
  ctx.lineTo(cx + r * 1.1, baseY);
  ctx.stroke();
}

function paintNeutronStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.48);

  // Twin relativistic polar pulsar beams
  const beamGrad = ctx.createLinearGradient(0, -r * 2.2, 0, r * 2.2);
  beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
  beamGrad.addColorStop(0.32, 'rgba(103, 232, 249, 0.65)');
  beamGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
  beamGrad.addColorStop(0.68, 'rgba(103, 232, 249, 0.65)');
  beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-26, -r * 2.25);
  ctx.lineTo(26, -r * 2.25);
  ctx.lineTo(4, 0);
  ctx.lineTo(26, r * 2.25);
  ctx.lineTo(-26, r * 2.25);
  ctx.closePath();
  ctx.fill();

  // Dipolar magnetic field loops
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.42)';
  ctx.lineWidth = 1.8;
  for (const spread of [1.45, 1.9, 2.3]) {
    ctx.beginPath();
    ctx.ellipse(r * (spread * 0.52), 0, r * (spread * 0.52), r * (spread * 0.72), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-r * (spread * 0.52), 0, r * (spread * 0.52), r * (spread * 0.72), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Intense blue-white corona
  const corona = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7);
  corona.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
  corona.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
  corona.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Ultra-dense incandescent surface
  const core = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
  core.addColorStop(0, '#FFFFFF');
  core.addColorStop(0.55, '#BAE6FD');
  core.addColorStop(0.9, '#38BDF8');
  core.addColorStop(1, '#1D4ED8');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintPhobos(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('phobos'));

  // Irregular rocky asteroid silhouette
  const pts: [number, number][] = [];
  const count = 24;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const rad =
      r *
      (0.92 +
        Math.cos(a * 2 - 0.5) * 0.14 +
        Math.sin(a * 3 + 0.9) * 0.06 +
        (rand() - 0.5) * 0.05);
    pts.push([cx + Math.cos(a) * rad * 1.06, cy + Math.sin(a) * rad * 0.86]);
  }

  const drawShape = () => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      const mx = (x0 + x1) / 2;
      const my = (y0 + y1) / 2;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.quadraticCurveTo(x0, y0, mx, my);
    }
    ctx.closePath();
  };

  drawShape();
  const base = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, 8, cx, cy, r * 1.15);
  base.addColorStop(0, '#A8A29E');
  base.addColorStop(0.55, '#57534E');
  base.addColorStop(1, '#1C1917');
  ctx.fillStyle = base;
  ctx.fill();

  ctx.save();
  drawShape();
  ctx.clip();

  // Iconic giant Stickney Crater
  const sx = cx - r * 0.24;
  const sy = cy - r * 0.08;
  const sr = r * 0.34;
  const stickney = ctx.createRadialGradient(sx + sr * 0.2, sy + sr * 0.2, 4, sx, sy, sr);
  stickney.addColorStop(0, '#292524');
  stickney.addColorStop(0.78, '#44403C');
  stickney.addColorStop(1, '#D6D3D1');
  ctx.fillStyle = stickney;
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fill();

  // Smaller craters & regolith grooves
  for (let i = 0; i < 24; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.85;
    const cr = 3 + rand() * 10;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    ctx.fillStyle = 'rgba(28, 25, 23, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(231, 229, 228, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function paintCeres(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('ceres'));

  const base = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.3, 10, cx, cy, r);
  base.addColorStop(0, '#94A3B8');
  base.addColorStop(0.65, '#475569');
  base.addColorStop(1, '#1E293B');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.92;
    const cr = 3 + rand() * 14;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Bright Occator Crater sodium-carbonate salt faculae
  const ox = cx - r * 0.14;
  const oy = cy - r * 0.18;
  const occGlow = ctx.createRadialGradient(ox, oy, 1, ox, oy, 14);
  occGlow.addColorStop(0, '#FFFFFF');
  occGlow.addColorStop(0.45, 'rgba(224, 242, 254, 0.65)');
  occGlow.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = occGlow;
  ctx.beginPath();
  ctx.arc(ox, oy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSphereShadow(ctx, cx, cy, r, 1, 0.72);
}

function paintMoon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('earth-moon'));

  const base = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.3, 12, cx, cy, r);
  base.addColorStop(0, '#F1F5F9');
  base.addColorStop(0.65, '#CBD5E1');
  base.addColorStop(1, '#64748B');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);

  // Dark basaltic maria basins
  const maria = [
    { x: -0.24, y: -0.24, rx: 0.32, ry: 0.26, rot: 0.3 },
    { x: 0.18, y: -0.18, rx: 0.22, ry: 0.18, rot: -0.2 },
    { x: 0.22, y: 0.08, rx: 0.26, ry: 0.2, rot: 0.5 },
    { x: -0.45, y: 0.08, rx: 0.28, ry: 0.36, rot: -0.15 },
    { x: -0.04, y: 0.22, rx: 0.2, ry: 0.15, rot: 0.1 },
  ];
  for (const m of maria) {
    const mx = cx + m.x * r;
    const my = cy + m.y * r;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, m.rx * r * 1.1);
    g.addColorStop(0, 'rgba(51, 65, 85, 0.55)');
    g.addColorStop(0.75, 'rgba(71, 85, 105, 0.35)');
    g.addColorStop(1, 'rgba(71, 85, 105, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(mx, my, m.rx * r, m.ry * r, m.rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Craters across highlands & maria
  for (let i = 0; i < 48; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.92;
    const cr = 2 + rand() * 9;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  // Tycho bright ejecta rays near south pole
  const tx = cx - r * 0.08;
  const ty = cy + r * 0.58;
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.32)';
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + Math.cos(a) * r * 0.42, ty + Math.sin(a) * r * 0.42);
    ctx.stroke();
  }
  ctx.restore();

  drawSphereShadow(ctx, cx, cy, r, 1, 0.78);
}

function paintMars(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('mars'));

  // Thin dusty salmon atmospheric rim
  const rim = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.15);
  rim.addColorStop(0, 'rgba(251, 146, 60, 0.35)');
  rim.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  const base = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, 10, cx, cy, r);
  base.addColorStop(0, '#FDBA74');
  base.addColorStop(0.45, '#EA580C');
  base.addColorStop(0.85, '#9A3412');
  base.addColorStop(1, '#431407');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);

  // Dark basaltic plains (Syrtis Major / Acidalia)
  for (let i = 0; i < 14; i++) {
    const px = cx + (rand() - 0.5) * r * 1.5;
    const py = cy + (rand() - 0.5) * r * 1.4;
    const rx = r * (0.14 + rand() * 0.24);
    const ry = r * (0.1 + rand() * 0.16);
    const g = ctx.createRadialGradient(px, py, 2, px, py, rx);
    g.addColorStop(0, 'rgba(67, 20, 7, 0.45)');
    g.addColorStop(1, 'rgba(67, 20, 7, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Valles Marineris canyon scar
  ctx.strokeStyle = 'rgba(67, 20, 7, 0.65)';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.08);
  ctx.quadraticCurveTo(cx - r * 0.08, cy + r * 0.16, cx + r * 0.32, cy + r * 0.05);
  ctx.stroke();

  // North polar CO2/water ice cap
  const ice = ctx.createRadialGradient(cx, cy - r * 0.94, 4, cx, cy - r * 0.88, r * 0.34);
  ice.addColorStop(0, '#FFF7ED');
  ice.addColorStop(0.6, 'rgba(255, 247, 237, 0.82)');
  ice.addColorStop(1, 'rgba(255, 247, 237, 0)');
  ctx.fillStyle = ice;
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.9, r * 0.36, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawSphereShadow(ctx, cx, cy, r, 1, 0.72);
}

function paintEarth(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('earth'));

  // Luminous Rayleigh-scattered atmospheric glow
  const atmo = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.24);
  atmo.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
  atmo.addColorStop(0.45, 'rgba(56, 189, 248, 0.24)');
  atmo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // Deep sapphire ocean base
  const ocean = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.32, 10, cx, cy, r);
  ocean.addColorStop(0, '#38BDF8');
  ocean.addColorStop(0.45, '#0369A1');
  ocean.addColorStop(0.85, '#1E3A8A');
  ocean.addColorStop(1, '#0F172A');
  ctx.fillStyle = ocean;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);

  // Stylized sculpted continents (Americas / Africa-Eurasia inspired)
  const continents = [
    // Western hemisphere landmass
    [
      [-0.58, -0.52],
      [-0.26, -0.62],
      [-0.14, -0.35],
      [-0.28, -0.14],
      [-0.48, -0.18],
    ],
    [
      [-0.36, -0.06],
      [-0.12, 0.04],
      [-0.06, 0.38],
      [-0.24, 0.66],
      [-0.38, 0.34],
    ],
    // Eastern hemisphere landmass
    [
      [0.14, -0.48],
      [0.64, -0.52],
      [0.72, -0.18],
      [0.36, -0.08],
      [0.12, -0.22],
    ],
    [
      [0.16, -0.06],
      [0.48, -0.02],
      [0.54, 0.32],
      [0.32, 0.56],
      [0.18, 0.24],
    ],
  ];

  for (const poly of continents) {
    const landGrad = ctx.createLinearGradient(cx - r, cy - r * 0.6, cx + r, cy + r * 0.6);
    landGrad.addColorStop(0, '#22C55E');
    landGrad.addColorStop(0.5, '#15803D');
    landGrad.addColorStop(0.8, '#B45309');
    landGrad.addColorStop(1, '#166534');
    ctx.fillStyle = landGrad;
    ctx.beginPath();
    poly.forEach(([px, py], idx) => {
      const x = cx + px * r;
      const y = cy + py * r;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }

  // Polar ice caps
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.94, r * 0.42, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.95, r * 0.48, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swirling atmospheric cloud bands
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.58)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y = cy + (rand() - 0.5) * r * 1.55;
    const xStart = cx + (rand() - 0.85) * r * 1.3;
    const len = r * (0.35 + rand() * 0.65);
    ctx.lineWidth = 3.5 + rand() * 6;
    ctx.beginPath();
    ctx.moveTo(xStart, y);
    ctx.bezierCurveTo(
      xStart + len * 0.35,
      y - 10 + rand() * 20,
      xStart + len * 0.7,
      y + 10 - rand() * 20,
      xStart + len,
      y
    );
    ctx.stroke();
  }

  // Crisp backlit atmospheric inner limb rim
  const innerRim = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r);
  innerRim.addColorStop(0, 'rgba(56, 189, 248, 0)');
  innerRim.addColorStop(0.84, 'rgba(56, 189, 248, 0.14)');
  innerRim.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
  ctx.fillStyle = innerRim;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawSphereShadow(ctx, cx, cy, r, 1, 0.74);
}

function paintNeptune(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const glow = ctx.createRadialGradient(cx, cy, r * 0.84, cx, cy, r * 1.18);
  glow.addColorStop(0, 'rgba(59, 130, 246, 0.45)');
  glow.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  const base = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 10, cx, cy, r);
  base.addColorStop(0, '#60A5FA');
  base.addColorStop(0.45, '#2563EB');
  base.addColorStop(0.85, '#1D4ED8');
  base.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);
  // Subtle methane bands
  const bands = [-0.55, -0.22, 0.14, 0.44];
  for (const b of bands) {
    ctx.fillStyle = 'rgba(147, 197, 253, 0.14)';
    ctx.fillRect(cx - r, cy + b * r, r * 2, r * 0.16);
  }
  // Great Dark Spot oval
  ctx.fillStyle = 'rgba(15, 23, 82, 0.58)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.16, cy + r * 0.14, r * 0.22, r * 0.11, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Bright white methane cirrus streaks
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy - r * 0.24);
  ctx.lineTo(cx + r * 0.12, cy - r * 0.28);
  ctx.moveTo(cx - r * 0.18, cy + r * 0.28);
  ctx.lineTo(cx + r * 0.24, cy + r * 0.26);
  ctx.stroke();
  ctx.restore();

  drawSphereShadow(ctx, cx, cy, r, 1, 0.72);
}

function paintSaturn(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.34);

  const ringTilt = 0.34;
  const ringBands = [
    { inner: 1.24, outer: 1.44, color: 'rgba(180, 155, 118, 0.36)' }, // C ring
    { inner: 1.45, outer: 1.88, color: 'rgba(245, 222, 179, 0.82)' }, // B ring
    // Cassini Division gap (1.88 - 1.97)
    { inner: 1.98, outer: 2.32, color: 'rgba(218, 196, 156, 0.65)' }, // A ring
  ];

  const drawRingHalf = (isFront: boolean) => {
    const startAngle = isFront ? 0 : Math.PI;
    const endAngle = isFront ? Math.PI : Math.PI * 2;
    for (const band of ringBands) {
      const mid = ((band.inner + band.outer) / 2) * r;
      const thick = (band.outer - band.inner) * r;
      ctx.strokeStyle = band.color;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.ellipse(0, 0, mid, mid * ringTilt, 0, startAngle, endAngle);
      ctx.stroke();
    }
    // Delicate ringlets texture
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.24)';
    ctx.lineWidth = 1.2;
    for (const mult of [1.54, 1.68, 1.8, 2.08, 2.22]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * mult, r * mult * ringTilt, 0, startAngle, endAngle);
      ctx.stroke();
    }
  };

  // 1. Rear ring arc behind Saturn
  drawRingHalf(false);

  // Planet shadow cast onto rear-right ring
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  ctx.beginPath();
  ctx.moveTo(r * 0.25, -r * 0.18);
  ctx.lineTo(r * 1.95, -r * 0.75);
  ctx.lineTo(r * 2.25, -r * 0.22);
  ctx.lineTo(r * 0.75, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Oblate golden-cream Saturn sphere
  const oblateY = 0.91;
  const globe = ctx.createLinearGradient(0, -r * oblateY, 0, r * oblateY);
  globe.addColorStop(0, '#B89F74');
  globe.addColorStop(0.2, '#E6D0A3');
  globe.addColorStop(0.42, '#F7E7C4');
  globe.addColorStop(0.62, '#D9B87D');
  globe.addColorStop(0.84, '#B99762');
  globe.addColorStop(1, '#7C6543');
  ctx.fillStyle = globe;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * oblateY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle soft ring shadow on Saturn's northern hemisphere
  ctx.save();
  clipSphere(ctx, 0, 0, r, oblateY);
  ctx.strokeStyle = 'rgba(15, 18, 32, 0.28)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.08, r * 1.48, r * 0.34, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.restore();

  drawSphereShadow(ctx, 0, 0, r, oblateY, 0.72);

  // 3. Front ring arc passing in front of Saturn
  drawRingHalf(true);

  ctx.restore();
}

function paintJupiter(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const oblateY = 0.94;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);

  const base = ctx.createLinearGradient(0, -r * oblateY, 0, r * oblateY);
  base.addColorStop(0, '#8C7A6B');
  base.addColorStop(0.14, '#D9C2A3');
  base.addColorStop(0.26, '#B86B43');
  base.addColorStop(0.4, '#F4E5CE');
  base.addColorStop(0.52, '#C87444');
  base.addColorStop(0.66, '#EAD6BC');
  base.addColorStop(0.8, '#A76A47');
  base.addColorStop(1, '#6E5E53');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * oblateY, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, 0, 0, r, oblateY);

  // Turbulent atmospheric festoons & zonal ripples
  const bandOffsets = [-0.58, -0.34, -0.1, 0.16, 0.42, 0.64];
  const bandColors = [
    'rgba(120, 62, 34, 0.32)',
    'rgba(255, 245, 230, 0.35)',
    'rgba(176, 84, 42, 0.38)',
    'rgba(254, 243, 224, 0.32)',
    'rgba(148, 78, 44, 0.36)',
    'rgba(92, 68, 52, 0.32)',
  ];
  bandOffsets.forEach((bo, idx) => {
    ctx.strokeStyle = bandColors[idx];
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let x = -r; x <= r; x += 8) {
      const y = bo * r + Math.sin(x * 0.08 + idx * 1.9) * 3.5;
      if (x === -r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  // Iconic Great Red Spot
  const grsX = r * 0.24;
  const grsY = r * 0.26;
  const grs = ctx.createRadialGradient(grsX - 4, grsY - 3, 2, grsX, grsY, r * 0.22);
  grs.addColorStop(0, '#FDBA74');
  grs.addColorStop(0.4, '#DC2626');
  grs.addColorStop(0.8, '#9A3412');
  grs.addColorStop(1, 'rgba(244, 229, 206, 0.7)');
  ctx.fillStyle = grs;
  ctx.beginPath();
  ctx.ellipse(grsX, grsY, r * 0.21, r * 0.125, -0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawSphereShadow(ctx, 0, 0, r, oblateY, 0.68);
  ctx.restore();
}

function paintSun(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('sun'));

  // Radiant solar corona
  const corona = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r * 1.52);
  corona.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
  corona.addColorStop(0.35, 'rgba(249, 115, 22, 0.34)');
  corona.addColorStop(0.7, 'rgba(234, 88, 12, 0.10)');
  corona.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.52, 0, Math.PI * 2);
  ctx.fill();

  // Looping solar prominences around limb
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
  ctx.lineWidth = 3.2;
  for (const angle of [0.45, 2.35, 4.1]) {
    const x1 = cx + Math.cos(angle - 0.14) * r * 0.97;
    const y1 = cy + Math.sin(angle - 0.14) * r * 0.97;
    const x2 = cx + Math.cos(angle + 0.14) * r * 0.97;
    const y2 = cy + Math.sin(angle + 0.14) * r * 0.97;
    const cpx = cx + Math.cos(angle) * r * 1.24;
    const cpy = cy + Math.sin(angle) * r * 1.24;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cpx, cpy, x2, y2);
    ctx.stroke();
  }

  // Photosphere with limb darkening
  const photo = ctx.createRadialGradient(cx - r * 0.12, cy - r * 0.12, 8, cx, cy, r);
  photo.addColorStop(0, '#FFFBEB');
  photo.addColorStop(0.45, '#FDE047');
  photo.addColorStop(0.78, '#F97316');
  photo.addColorStop(1, '#B91C1C');
  ctx.fillStyle = photo;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Solar plasma granulation cells
  ctx.save();
  clipSphere(ctx, cx, cy, r);
  for (let i = 0; i < 160; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.96;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const gr = 3 + rand() * 9;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 251, 235, 0.24)' : 'rgba(180, 40, 12, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, gr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintSiriusA(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Electric blue-white ionized halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.85);
  halo.addColorStop(0, 'rgba(224, 242, 254, 0.9)');
  halo.addColorStop(0.42, 'rgba(56, 189, 248, 0.42)');
  halo.addColorStop(0.75, 'rgba(59, 130, 246, 0.12)');
  halo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Sharp 4-point optical diffraction spikes
  const drawSpike = (angle: number, len: number, width: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0, 'rgba(125, 211, 252, 0)');
    g.addColorStop(0.5, 'rgba(240, 249, 255, 0.92)');
    g.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(0, -width);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, width);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawSpike(0, r * 2.3, 6);
  drawSpike(Math.PI / 2, r * 2.3, 6);
  drawSpike(Math.PI / 4, r * 1.45, 3);
  drawSpike(-Math.PI / 4, r * 1.45, 3);

  // Hot blue-white stellar sphere
  const sphere = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
  sphere.addColorStop(0, '#FFFFFF');
  sphere.addColorStop(0.62, '#E0F2FE');
  sphere.addColorStop(0.9, '#38BDF8');
  sphere.addColorStop(1, '#1D4ED8');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintBlackHole(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  variant: 'sgrA' | 'ton618'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(variant === 'sgrA' ? -0.2 : -0.28);

  const primaryGlow = variant === 'sgrA' ? 'rgba(245, 158, 11,' : 'rgba(167, 139, 250,';
  const secondaryGlow = variant === 'sgrA' ? 'rgba(234, 88, 12,' : 'rgba(245, 158, 11,';

  // Relativistic polar plasma jets for TON 618 quasar
  if (variant === 'ton618') {
    const jetGrad = ctx.createLinearGradient(0, -r * 2.4, 0, r * 2.4);
    jetGrad.addColorStop(0, 'rgba(129, 140, 248, 0)');
    jetGrad.addColorStop(0.34, 'rgba(167, 139, 250, 0.55)');
    jetGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    jetGrad.addColorStop(0.66, 'rgba(167, 139, 250, 0.55)');
    jetGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');
    ctx.fillStyle = jetGrad;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-24, -r * 2.45);
    ctx.lineTo(24, -r * 2.45);
    ctx.lineTo(6, 0);
    ctx.lineTo(24, r * 2.45);
    ctx.lineTo(-24, r * 2.45);
    ctx.closePath();
    ctx.fill();
  }

  // Broad relativistic bloom
  const bloom = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.2);
  bloom.addColorStop(0, `${primaryGlow} 0.45)`);
  bloom.addColorStop(0.5, `${secondaryGlow} 0.22)`);
  bloom.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Gravitationally lensed upper & lower Einstein accretion arches
  const lensGrad = ctx.createRadialGradient(0, 0, r * 0.94, 0, 0, r * 1.48);
  lensGrad.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
  lensGrad.addColorStop(0.28, `${primaryGlow} 0.72)`);
  lensGrad.addColorStop(0.68, `${secondaryGlow} 0.28)`);
  lensGrad.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = lensGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.42, r * 1.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear half of glowing accretion disk
  const drawDiskArc = (isFront: boolean) => {
    const start = isFront ? 0 : Math.PI;
    const end = isFront ? Math.PI : Math.PI * 2;
    const diskLayers = [
      { mult: 2.05, width: 22, color: `${secondaryGlow} 0.28)` },
      { mult: 1.72, width: 20, color: `${primaryGlow} 0.56)` },
      { mult: 1.42, width: 13, color: 'rgba(254, 243, 199, 0.85)' },
    ];
    for (const layer of diskLayers) {
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * layer.mult, r * layer.mult * 0.26, 0, start, end);
      ctx.stroke();
    }
  };

  drawDiskArc(false);

  // Pitch-black Schwarzschild event horizon shadow
  ctx.fillStyle = '#020307';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Razor-thin blazing photon ring
  ctx.strokeStyle = variant === 'sgrA' ? 'rgba(254, 240, 138, 0.95)' : 'rgba(224, 231, 255, 0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.01, 0, Math.PI * 2);
  ctx.stroke();

  // Front half of Doppler-brightened accretion disk crossing before the shadow
  drawDiskArc(true);

  // Asymmetric relativistic Doppler beaming highlight on left approaching side
  const doppler = ctx.createRadialGradient(-r * 1.25, 4, 4, -r * 1.25, 4, r * 0.65);
  doppler.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
  doppler.addColorStop(0.5, `${primaryGlow} 0.35)`);
  doppler.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = doppler;
  ctx.beginPath();
  ctx.arc(-r * 1.25, 4, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function paintEarthOrbit(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Subtle ecliptic disc wash
  const disc = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.15);
  disc.addColorStop(0, 'rgba(251, 191, 36, 0.16)');
  disc.addColorStop(0.6, 'rgba(34, 211, 238, 0.08)');
  disc.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Glowing 1 AU orbital track
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // 1 AU radius vector line
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central Sun beacon
  const sunGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 20);
  sunGlow.addColorStop(0, '#FFFFFF');
  sunGlow.addColorStop(0.35, '#FBBF24');
  sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  // Earth marker on orbit with trail arc
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -0.55, 0);
  ctx.stroke();

  const earthGlow = ctx.createRadialGradient(cx + r, cy, 1, cx + r, cy, 14);
  earthGlow.addColorStop(0, '#E0F2FE');
  earthGlow.addColorStop(0.45, '#38BDF8');
  earthGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = earthGlow;
  ctx.beginPath();
  ctx.arc(cx + r, cy, 14, 0, Math.PI * 2);
  ctx.fill();
}

function paintBetelgeuse(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('betelgeuse'));

  // Tenuous dusty infrared envelope
  const env = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.56);
  env.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
  env.addColorStop(0.42, 'rgba(185, 28, 28, 0.28)');
  env.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = env;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.56, 0, Math.PI * 2);
  ctx.fill();

  // Deep crimson boiling red supergiant body
  const body = ctx.createRadialGradient(cx - r * 0.15, cy - r * 0.15, 8, cx, cy, r);
  body.addColorStop(0, '#FDBA74');
  body.addColorStop(0.35, '#F97316');
  body.addColorStop(0.72, '#DC2626');
  body.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Giant convective super-granules
  ctx.save();
  clipSphere(ctx, cx, cy, r);
  for (let i = 0; i < 44; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.92;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const cr = 10 + rand() * 20;
    const g = ctx.createRadialGradient(x, y, 2, x, y, cr);
    if (rand() > 0.42) {
      g.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
    } else {
      g.addColorStop(0, 'rgba(69, 10, 10, 0.5)');
      g.addColorStop(1, 'rgba(127, 29, 29, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintSolarSystemNeptune(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('solar-system-neptune'));

  // Subtle Kuiper Belt outer icy dust ring
  for (let i = 0; i < 260; i++) {
    const a = rand() * Math.PI * 2;
    const d = r * (1.02 + rand() * 0.24);
    ctx.fillStyle = `rgba(148, 163, 184, ${(0.12 + rand() * 0.22).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + rand() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Concentric planetary orbits (log-spaced visually with true outer Neptune ring at r)
  const orbits = [
    { mult: 0.14, color: 'rgba(148, 163, 184, 0.42)', dot: '#94A3B8', a: 0.9 },
    { mult: 0.24, color: 'rgba(56, 189, 248, 0.5)', dot: '#38BDF8', a: 2.4 },
    { mult: 0.36, color: 'rgba(249, 115, 22, 0.46)', dot: '#FB923C', a: 4.8 },
    { mult: 0.54, color: 'rgba(251, 191, 36, 0.55)', dot: '#FDBA74', a: 1.2 },
    { mult: 0.72, color: 'rgba(253, 224, 71, 0.52)', dot: '#FDE68A', a: 3.7 },
    { mult: 0.87, color: 'rgba(103, 232, 249, 0.52)', dot: '#67E8F9', a: 5.3 },
    { mult: 1.0, color: 'rgba(99, 102, 241, 0.85)', dot: '#60A5FA', a: 0.3 },
  ];

  for (const o of orbits) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = o.mult === 1 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * o.mult, 0, Math.PI * 2);
    ctx.stroke();

    const px = cx + Math.cos(o.a) * r * o.mult;
    const py = cy + Math.sin(o.a) * r * o.mult;
    ctx.fillStyle = o.dot;
    ctx.beginPath();
    ctx.arc(px, py, o.mult === 1 ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Sun
  const sun = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
  sun.addColorStop(0, '#FFFFFF');
  sun.addColorStop(0.4, '#FDE047');
  sun.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
}

function paintOortCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('oort-cloud'));

  // Translucent icy spherical shell
  const shell = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 1.12);
  shell.addColorStop(0, 'rgba(14, 165, 233, 0.04)');
  shell.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
  shell.addColorStop(0.92, 'rgba(103, 232, 249, 0.28)');
  shell.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.12, 0, Math.PI * 2);
  ctx.fill();

  // Thousands of icy cometary nuclei concentrated in spherical shell
  for (let i = 0; i < 850; i++) {
    const a = rand() * Math.PI * 2;
    const u = rand();
    const d = r * (0.28 + Math.pow(u, 0.55) * 0.76);
    const px = cx + Math.cos(a) * d;
    const py = cy + Math.sin(a) * d;
    const alpha = 0.16 + rand() * 0.55;
    ctx.fillStyle = rand() > 0.25 ? `rgba(186, 230, 253, ${alpha.toFixed(2)})` : `rgba(224, 231, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 0.7 + rand() * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny warm Solar System pinpoint inside
  const core = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 10);
  core.addColorStop(0, '#FFFBEB');
  core.addColorStop(0.45, 'rgba(251, 191, 36, 0.65)');
  core.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
}

function paintPillarsOfCreation(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('pillars-of-creation'));

  // Ionized teal & amber Eagle Nebula backdrop wash
  const neb = ctx.createRadialGradient(cx, cy - r * 0.1, 12, cx, cy, r * 1.38);
  neb.addColorStop(0, 'rgba(45, 212, 191, 0.38)');
  neb.addColorStop(0.48, 'rgba(14, 116, 144, 0.24)');
  neb.addColorStop(0.8, 'rgba(217, 119, 6, 0.12)');
  neb.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = neb;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.38, 0, Math.PI * 2);
  ctx.fill();

  const drawPillar = (
    baseX: number,
    topX: number,
    topY: number,
    baseW: number,
    topW: number
  ) => {
    const baseY = cy + r * 0.85;
    // Rim-lit ionized halo behind column
    ctx.save();
    ctx.shadowColor = 'rgba(45, 212, 191, 0.85)';
    ctx.shadowBlur = 18;
    const grad = ctx.createLinearGradient(topX, topY, baseX, baseY);
    grad.addColorStop(0, '#F59E0B');
    grad.addColorStop(0.22, '#78350F');
    grad.addColorStop(0.6, '#271710');
    grad.addColorStop(1, '#0F0A0A');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(baseX - baseW / 2, baseY);
    ctx.bezierCurveTo(
      baseX - baseW * 0.45,
      (baseY + topY) * 0.55,
      topX - topW * 0.72,
      topY + 26,
      topX - topW / 2,
      topY
    );
    ctx.quadraticCurveTo(topX, topY - topW * 0.55, topX + topW / 2, topY + 6);
    ctx.bezierCurveTo(
      topX + topW * 0.65,
      topY + 34,
      baseX + baseW * 0.45,
      (baseY + topY) * 0.55,
      baseX + baseW / 2,
      baseY
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Bright ultraviolet-eroded top rim
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topX - topW * 0.48, topY + 2);
    ctx.quadraticCurveTo(topX, topY - topW * 0.5, topX + topW * 0.48, topY + 6);
    ctx.stroke();
  };

  // Three iconic sculpted dust columns (left tall, center medium, right short)
  drawPillar(cx - r * 0.34, cx - r * 0.48, cy - r * 0.86, 48, 28);
  drawPillar(cx + r * 0.08, cx + r * 0.04, cy - r * 0.5, 44, 24);
  drawPillar(cx + r * 0.48, cx + r * 0.5, cy - r * 0.14, 38, 20);

  // Embedded sparkling newborn protostars
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 1.15;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    ctx.fillStyle = rand() > 0.35 ? '#FFFFFF' : '#FDE68A';
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + rand() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintOmegaCentauri(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('omega-centauri'));

  // Blazing golden-white core luminosity
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.15);
  core.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
  core.addColorStop(0.24, 'rgba(253, 224, 71, 0.52)');
  core.addColorStop(0.58, 'rgba(147, 197, 253, 0.18)');
  core.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // ~900 dense King-profile cluster stars
  for (let i = 0; i < 900; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 1.95) * r * 1.12;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const size = 0.55 + Math.pow(rand(), 3) * 2.4;
    const tint = rand();
    if (tint < 0.5) ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
    else if (tint < 0.8) ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
    else ctx.fillStyle = 'rgba(147, 197, 253, 0.82)';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintMilkyWay(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('milky-way'));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  ctx.scale(1, 0.72); // Subtle 3D inclination perspective

  // Galactic dark-halo outer starlight glow
  const halo = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r * 1.32);
  halo.addColorStop(0, 'rgba(255, 247, 220, 0.85)');
  halo.addColorStop(0.28, 'rgba(125, 211, 252, 0.28)');
  halo.addColorStop(0.68, 'rgba(99, 102, 241, 0.12)');
  halo.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
  ctx.fill();

  // 4 sweeping logarithmic spiral arms with star clouds, pink H-II knots & dark dust lanes
  const arms = 4;
  for (let arm = 0; arm < arms; arm++) {
    const baseAngle = (arm / arms) * Math.PI * 2;
    const isMajor = arm % 2 === 0;

    // Soft glowing nebula ribbon along arm
    for (let s = 0; s < 58; s++) {
      const t = s / 57;
      const dist = r * (0.14 + t * 0.96);
      const theta = baseAngle + t * 3.55;
      const px = Math.cos(theta) * dist;
      const py = Math.sin(theta) * dist;
      const puffR = (1 - t * 0.55) * (isMajor ? 22 : 15);
      const g = ctx.createRadialGradient(px, py, 1, px, py, puffR);
      g.addColorStop(0, isMajor ? 'rgba(147, 197, 253, 0.22)' : 'rgba(165, 180, 252, 0.14)');
      g.addColorStop(1, 'rgba(11, 14, 23, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, puffR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp stars & pink H-II star-forming knots scattered along each arm
    const starsPerArm = isMajor ? 260 : 160;
    for (let i = 0; i < starsPerArm; i++) {
      const t = Math.pow(rand(), 0.9);
      const dist = r * (0.1 + t * 1.02);
      const spread = (rand() - 0.5) * (0.34 + t * 0.28);
      const theta = baseAngle + t * 3.55 + spread;
      const px = Math.cos(theta) * dist;
      const py = Math.sin(theta) * dist;
      const pick = rand();
      if (pick < 0.08 && t > 0.2) {
        // Pink H-II emission nebula knot
        ctx.fillStyle = 'rgba(244, 114, 182, 0.58)';
        ctx.beginPath();
        ctx.arc(px, py, 1.8 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (pick < 0.55) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
        ctx.beginPath();
        ctx.arc(px, py, 0.6 + rand() * 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
        ctx.beginPath();
        ctx.arc(px, py, 0.5 + rand() * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Luminous golden central galactic bar & bulge
  ctx.save();
  ctx.rotate(0.45);
  const bar = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.34);
  bar.addColorStop(0, '#FFFFFF');
  bar.addColorStop(0.35, '#FEF08A');
  bar.addColorStop(0.7, 'rgba(251, 191, 36, 0.45)');
  bar.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = bar;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.36, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function paintMiniGalaxy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  tilt: number,
  tint: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, tilt);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, size);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.3, tint);
  g.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, size, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = tint;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.65;
  for (let a = 0; a < 2; a++) {
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const th = a * Math.PI + t * 2.8;
      const px = Math.cos(th) * size * t;
      const py = Math.sin(th) * size * t;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintLocalGroup(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('local-group'));

  // Gravitational boundary contour
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.25)';
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Gravitational bridge curve between Milky Way & Andromeda
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.32, cy + r * 0.22);
  ctx.quadraticCurveTo(cx, cy - r * 0.08, cx + r * 0.36, cy - r * 0.24);
  ctx.stroke();

  // Andromeda (M31)
  paintMiniGalaxy(ctx, cx + r * 0.36, cy - r * 0.24, r * 0.38, -0.55, 0.42, 'rgba(165, 180, 252, 0.85)');
  // Milky Way
  paintMiniGalaxy(ctx, cx - r * 0.32, cy + r * 0.22, r * 0.3, 0.35, 0.55, 'rgba(125, 211, 252, 0.85)');
  // Triangulum (M33)
  paintMiniGalaxy(ctx, cx + r * 0.54, cy + r * 0.14, r * 0.17, 0.2, 0.72, 'rgba(103, 232, 249, 0.75)');

  // 45+ Satellite dwarf galaxies
  for (let i = 0; i < 48; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.94;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, 5.5);
    g.addColorStop(0, 'rgba(224, 231, 255, 0.85)');
    g.addColorStop(1, 'rgba(129, 140, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLaniakea(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('laniakea'));

  // Basin glow
  const glow = ctx.createRadialGradient(cx + r * 0.14, cy + r * 0.06, 6, cx, cy, r * 1.18);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.18)');
  glow.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  const attractorX = cx + r * 0.16;
  const attractorY = cy + r * 0.05;

  // Flowing cosmic velocity streamlines converging toward the Great Attractor
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const startR = r * (0.72 + rand() * 0.36);
    const sx = cx + Math.cos(a) * startR;
    const sy = cy + Math.sin(a) * startR;
    const midAngle = a + (rand() - 0.5) * 0.7;
    const cpX = cx + Math.cos(midAngle) * startR * 0.52;
    const cpY = cy + Math.sin(midAngle) * startR * 0.52;

    const grad = ctx.createLinearGradient(sx, sy, attractorX, attractorY);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
    grad.addColorStop(0.55, 'rgba(125, 211, 252, 0.42)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0.72)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.1 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cpX, cpY, attractorX, attractorY);
    ctx.stroke();
  }

  // Luminous supercluster galaxy-cluster nodes
  for (let i = 0; i < 110; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 0.85) * r * 0.96;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    ctx.fillStyle = rand() > 0.35 ? 'rgba(254, 243, 199, 0.85)' : 'rgba(125, 211, 252, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + rand() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Great Attractor luminous core
  const ga = ctx.createRadialGradient(attractorX, attractorY, 1, attractorX, attractorY, 22);
  ga.addColorStop(0, '#FFFFFF');
  ga.addColorStop(0.45, 'rgba(251, 191, 36, 0.85)');
  ga.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = ga;
  ctx.beginPath();
  ctx.arc(attractorX, attractorY, 22, 0, Math.PI * 2);
  ctx.fill();
}

function paintObservableUniverse(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const rand = mulberry32(hashSeed('observable-universe'));

  // Outer CMB horizon glow
  const cmb = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, r * 1.18);
  cmb.addColorStop(0, 'rgba(34, 211, 238, 0.25)');
  cmb.addColorStop(0.65, 'rgba(99, 102, 241, 0.28)');
  cmb.addColorStop(0.88, 'rgba(245, 158, 11, 0.16)');
  cmb.addColorStop(1, 'rgba(11, 14, 23, 0)');
  ctx.fillStyle = cmb;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // Deep cosmic void interior
  const interior = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  interior.addColorStop(0, '#0F172A');
  interior.addColorStop(0.75, '#090D1C');
  interior.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = interior;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  clipSphere(ctx, cx, cy, r);

  // Generate Cosmic Web supercluster nodes
  const nodes: { x: number; y: number }[] = [];
  for (let i = 0; i < 88; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.94;
    nodes.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d });
  }

  // Glowing web filaments connecting nearby nodes
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (dist < r * 0.36) {
        const strength = 1 - dist / (r * 0.36);
        const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
        grad.addColorStop(0, `rgba(129, 140, 248, ${(strength * 0.65).toFixed(2)})`);
        grad.addColorStop(0.5, `rgba(34, 211, 238, ${(strength * 0.45).toFixed(2)})`);
        grad.addColorStop(1, `rgba(192, 132, 252, ${(strength * 0.65).toFixed(2)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.7 + strength * 2.0;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Bright galaxy cluster intersections
  for (const n of nodes) {
    const g = ctx.createRadialGradient(n.x, n.y, 0.5, n.x, n.y, 6);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, 'rgba(125, 211, 252, 0.75)');
    g.addColorStop(1, 'rgba(99, 102, 241, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Crisp Cosmic Microwave Background horizon ring
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function getScaleProceduralSprite(kind: ScaleVisualKind): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = spriteCache.get(kind);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_CANVAS_SIZE;
  canvas.height = SPRITE_CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = SPRITE_CANVAS_SIZE / 2;
  const cy = SPRITE_CANVAS_SIZE / 2;
  const r = SPRITE_NOMINAL_RADIUS;

  switch (kind) {
    case 'proton':
      paintProton(ctx, cx, cy, r);
      break;
    case 'hydrogen-atom':
      paintHydrogenAtom(ctx, cx, cy, r);
      break;
    case 'dna-strand':
      paintDnaStrand(ctx, cx, cy, r);
      break;
    case 'coronavirus':
      paintCoronavirus(ctx, cx, cy, r);
      break;
    case 'red-blood-cell':
      paintRedBloodCell(ctx, cx, cy, r);
      break;
    case 'human-hair':
      paintHumanHair(ctx, cx, cy, r);
      break;
    case 'human':
      paintHuman(ctx, cx, cy, r);
      break;
    case 'iss':
      paintISS(ctx, cx, cy, r);
      break;
    case 'mount-everest':
      paintMountEverest(ctx, cx, cy, r);
      break;
    case 'neutron-star':
      paintNeutronStar(ctx, cx, cy, r);
      break;
    case 'phobos':
      paintPhobos(ctx, cx, cy, r);
      break;
    case 'ceres':
      paintCeres(ctx, cx, cy, r);
      break;
    case 'moon':
      paintMoon(ctx, cx, cy, r);
      break;
    case 'mars':
      paintMars(ctx, cx, cy, r);
      break;
    case 'earth':
      paintEarth(ctx, cx, cy, r);
      break;
    case 'neptune':
      paintNeptune(ctx, cx, cy, r);
      break;
    case 'saturn':
      paintSaturn(ctx, cx, cy, r);
      break;
    case 'jupiter':
      paintJupiter(ctx, cx, cy, r);
      break;
    case 'sun':
      paintSun(ctx, cx, cy, r);
      break;
    case 'sirius-a':
      paintSiriusA(ctx, cx, cy, r);
      break;
    case 'sagittarius-a':
      paintBlackHole(ctx, cx, cy, r, 'sgrA');
      break;
    case 'earth-orbit':
      paintEarthOrbit(ctx, cx, cy, r);
      break;
    case 'betelgeuse':
      paintBetelgeuse(ctx, cx, cy, r);
      break;
    case 'solar-system-neptune':
      paintSolarSystemNeptune(ctx, cx, cy, r);
      break;
    case 'ton-618':
      paintBlackHole(ctx, cx, cy, r, 'ton618');
      break;
    case 'oort-cloud':
      paintOortCloud(ctx, cx, cy, r);
      break;
    case 'pillars-of-creation':
      paintPillarsOfCreation(ctx, cx, cy, r);
      break;
    case 'omega-centauri':
      paintOmegaCentauri(ctx, cx, cy, r);
      break;
    case 'milky-way':
      paintMilkyWay(ctx, cx, cy, r);
      break;
    case 'local-group':
      paintLocalGroup(ctx, cx, cy, r);
      break;
    case 'laniakea':
      paintLaniakea(ctx, cx, cy, r);
      break;
    case 'observable-universe':
      paintObservableUniverse(ctx, cx, cy, r);
      break;
    default:
      paintExtraScaleSprite(kind, ctx, cx, cy, r);
      break;
  }

  spriteCache.set(kind, canvas);
  return canvas;
}
