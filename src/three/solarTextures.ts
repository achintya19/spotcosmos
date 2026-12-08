import * as THREE from 'three';
import type { CelestialBodyId } from '../data/solarSystem3DData';

function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Fast tileable 2D periodic value noise for seamless equirectangular sphere wrapping
function createPeriodicNoise(seed: number, gridW: number, gridH: number) {
  const rng = createRng(seed);
  const grid = new Float32Array(gridW * gridH);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rng();
  }
  const sample = (u: number, v: number): number => {
    const gx = (((u % 1) + 1) % 1) * gridW;
    const gy = Math.max(0, Math.min(0.9999, v)) * (gridH - 1);
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = (x0 + 1) % gridW;
    const y1 = Math.min(gridH - 1, y0 + 1);
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = grid[y0 * gridW + x0];
    const n10 = grid[y0 * gridW + x1];
    const n01 = grid[y1 * gridW + x0];
    const n11 = grid[y1 * gridW + x1];
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };

  return (u: number, v: number, octaves = 4): number => {
    let total = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      total += sample(u * freq, v * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return total / norm;
  };
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mixColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/**
 * Converts a scalar heightfield (0..1) into a crisp tangent-space Normal Map
 * using a seamless horizontal-wrapping Sobel operator.
 */
function buildNormalMapFromHeight(
  heightField: Float32Array,
  w: number,
  h: number,
  strength: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const out = img.data;

  for (let y = 0; y < h; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < h - 1 ? y + 1 : h - 1;
    const rowU = ym1 * w;
    const rowM = y * w;
    const rowD = yp1 * w;

    for (let x = 0; x < w; x++) {
      const xm1 = x === 0 ? w - 1 : x - 1;
      const xp1 = x === w - 1 ? 0 : x + 1;

      const tl = heightField[rowU + xm1];
      const t = heightField[rowU + x];
      const tr = heightField[rowU + xp1];
      const l = heightField[rowM + xm1];
      const r = heightField[rowM + xp1];
      const bl = heightField[rowD + xm1];
      const b = heightField[rowD + x];
      const br = heightField[rowD + xp1];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (rowM + x) * 4;
      out[idx] = clampByte((nx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = clampByte((ny * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = clampByte((nz * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return configureTexture(new THREE.CanvasTexture(canvas), false, maxAnisotropy);
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  normalMap?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  cloudsMap?: THREE.CanvasTexture;
  nightLightsMap?: THREE.CanvasTexture;
}

export interface MoonTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-detail (1024x512) procedural PBR textures for the Sun and all 8 planets:
 * albedo (sRGB), Sobel tangent-space normal map, per-pixel roughness map,
 * Earth's rotating cloud deck, and Earth's night-side city lights map.
 */
export function createPlanetTextures(
  id: CelestialBodyId,
  maxAnisotropy: number
): PlanetTextureSet {
  const w = 1024;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext('2d')!;
  const img = colorCtx.createImageData(w, h);
  const data = img.data;

  const heightField = new Float32Array(w * h);

  const needsRoughnessMap =
    id === 'earth' || id === 'mars' || id === 'mercury' || id === 'venus';
  let roughCanvas: HTMLCanvasElement | null = null;
  let roughImg: ImageData | null = null;
  let roughCtx: CanvasRenderingContext2D | null = null;
  if (needsRoughnessMap) {
    roughCanvas = document.createElement('canvas');
    roughCanvas.width = w;
    roughCanvas.height = h;
    roughCtx = roughCanvas.getContext('2d')!;
    roughImg = roughCtx.createImageData(w, h);
  }

  let nightCanvas: HTMLCanvasElement | null = null;
  let nightImg: ImageData | null = null;
  let nightCtx: CanvasRenderingContext2D | null = null;
  if (id === 'earth') {
    nightCanvas = document.createElement('canvas');
    nightCanvas.width = w;
    nightCanvas.height = h;
    nightCtx = nightCanvas.getContext('2d')!;
    nightImg = nightCtx.createImageData(w, h);
  }

  const fbmA = createPeriodicNoise(101 + id.length * 37 + id.charCodeAt(0) * 19, 12, 6);
  const fbmB = createPeriodicNoise(419 + id.charCodeAt(id.length - 1) * 29, 28, 14);
  const fbmC = createPeriodicNoise(863 + id.charCodeAt(0) * 53, 48, 24);
  const rng = createRng(777 + id.charCodeAt(0) * 131);

  // Pre-generate multi-scale craters & ejecta rays for Mercury and Mars
  const craters: { u: number; v: number; r: number; depth: number; ray: boolean }[] = [];
  if (id === 'mercury' || id === 'mars') {
    const count = id === 'mercury' ? 120 : 48;
    for (let i = 0; i < count; i++) {
      const r = 0.006 + Math.pow(rng(), 2.3) * (id === 'mercury' ? 0.058 : 0.038);
      craters.push({
        u: rng(),
        v: 0.1 + rng() * 0.8,
        r,
        depth: 0.42 + rng() * 0.65,
        ray: id === 'mercury' && r > 0.028 && rng() > 0.45,
      });
    }
  }

  // Pre-generate Earth metropolitan seed hubs for night-side city light clusters
  const cityHubs: { u: number; v: number; r: number; weight: number }[] = [];
  if (id === 'earth') {
    const cityRng = createRng(424242);
    for (let i = 0; i < 65; i++) {
      cityHubs.push({
        u: cityRng(),
        v: 0.2 + cityRng() * 0.58,
        r: 0.014 + cityRng() * 0.032,
        weight: 0.55 + cityRng() * 0.45,
      });
    }
  }

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const lat = Math.abs(v - 0.5) * 2; // 0 at equator, 1 at poles

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const px = y * w + x;
      const idx = px * 4;

      let rgb: [number, number, number] = [180, 180, 180];
      let hVal = 0.5;
      let roughVal = 210;
      let nightR = 0;
      let nightG = 0;
      let nightB = 0;

      if (id === 'sun') {
        const n1 = fbmA(u * 2.5, v * 2.5, 4);
        const n2 = fbmB(u * 5.2 + n1 * 0.09, v * 5.2 + n1 * 0.09, 4);
        const fine = fbmC(u * 9.0, v * 9.0, 3);
        const gran = n1 * 0.46 + n2 * 0.36 + fine * 0.18;
        const spot = gran < 0.275 ? (0.275 - gran) * 3.2 : 0;
        const base = mixColor([255, 110, 16], [255, 248, 198], Math.pow(gran, 0.85));
        rgb = mixColor(base, [96, 24, 6], Math.min(1, spot));
        hVal = gran;
      } else if (id === 'mercury') {
        const baseN =
          fbmA(u * 2.2, v * 2.2, 4) * 0.55 +
          fbmB(u * 5.4, v * 5.4, 3) * 0.3 +
          fbmC(u * 10.5, v * 10.5, 2) * 0.15;
        let elev = baseN;
        let ejectaBright = 0;

        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          let du = u - cr.u;
          if (du > 0.5) du -= 1;
          if (du < -0.5) du += 1;
          const dv = (v - cr.v) * 0.56;
          const dist = Math.sqrt(du * du + dv * dv) / cr.r;
          if (dist < 1.38) {
            if (dist < 0.84) {
              const bowl = 1 - (dist / 0.84) * (dist / 0.84);
              elev -= bowl * 0.28 * cr.depth;
              // Central peak inside large impact basins
              if (cr.r > 0.032 && dist < 0.22) {
                elev += (1 - dist / 0.22) * 0.14 * cr.depth;
              }
            } else {
              const rim = 1 - Math.abs(dist - 1.01) / 0.32;
              elev += Math.max(0, rim) * 0.19 * cr.depth;
            }
          } else if (cr.ray && dist < 3.4) {
            const ang = Math.atan2(dv, du);
            const spoke = Math.pow(Math.max(0, Math.sin(ang * 7 + cr.u * 24)), 4);
            ejectaBright += spoke * (1 - (dist - 1.38) / 2.02) * 0.34;
          }
        }
        elev = Math.max(0, Math.min(1, elev));
        const rock = mixColor([78, 74, 70], [194, 187, 176], elev);
        rgb = mixColor(rock, [224, 218, 208], Math.min(0.65, ejectaBright));
        hVal = elev;
        roughVal = clampByte(242 - ejectaBright * 26 - elev * 16);
      } else if (id === 'venus') {
        // Thick super-rotating Y-shaped chevron sulfuric-acid cloud bands
        const chevron = Math.cos((v - 0.5) * Math.PI) * 0.26;
        const swirlA = (fbmA(u * 1.6 + chevron, v * 2.4, 4) - 0.5) * 0.18;
        const swirlB = (fbmB(u * 3.8 - swirlA * 1.4, v * 4.2, 4) - 0.5) * 0.11;
        const band = Math.sin(
          (v * 10.5 + swirlA * 5.2 + Math.cos((u + chevron) * Math.PI * 2) * 0.25) * Math.PI
        );
        const fineWisp = fbmC(u * 6.5 + swirlB * 2.0, v * 5.5, 3);
        const t = Math.max(0, Math.min(1, 0.52 + band * 0.25 + (fineWisp - 0.5) * 0.38));
        // Darker UV-absorbing sulfuric streaks amid creamy amber decks
        const deepOchre: [number, number, number] = [174, 120, 56];
        const paleGold: [number, number, number] = [246, 228, 184];
        const polarMist: [number, number, number] = [234, 214, 176];
        let col = mixColor(deepOchre, paleGold, t);
        if (lat > 0.68) {
          col = mixColor(col, polarMist, ((lat - 0.68) / 0.32) * 0.5);
        }
        rgb = col;
        hVal = 0.4 + t * 0.25;
        roughVal = clampByte(192 + (1 - t) * 32);
      } else if (id === 'earth') {
        const warp = (fbmB(u * 2.4, v * 2.4, 3) - 0.5) * 0.11;
        const cont = fbmA(u * 1.65 + warp, v * 1.65 - warp * 0.65, 5);
        const detail = fbmB(u * 5.5, v * 5.5, 4);
        const micro = fbmC(u * 11.0, v * 11.0, 2);
        const elev = cont * 0.74 + detail * 0.19 + micro * 0.07;
        const polarIce = lat > 0.825 + (detail - 0.5) * 0.085;

        if (polarIce) {
          rgb = mixColor([228, 238, 248], [248, 251, 255], micro);
          hVal = 0.66 + micro * 0.08;
          roughVal = 88; // Specular ice glint
        } else if (elev < 0.512) {
          // Deep abyssal navy to coastal continental shelf turquoise
          const depthT = Math.max(0, Math.min(1, (elev - 0.38) / 0.132));
          const shelfT = Math.max(0, Math.min(1, (elev - 0.468) / 0.044));
          let ocean = mixColor([7, 26, 74], [16, 62, 128], depthT);
          ocean = mixColor(ocean, [32, 126, 174], shelfT * 0.85);
          rgb = ocean;
          hVal = 0.35; // Flat liquid ocean surface for crisp specular sun glint
          roughVal = clampByte(44 + shelfT * 14); // Low roughness -> vivid ocean specular reflection
        } else {
          // Landmass biomes: rainforest emerald, temperate olive, subtropical Sahara ochre, alpine rock & snow
          const landH = (elev - 0.512) / 0.488;
          const aridity = Math.max(0, 1 - Math.abs(lat - 0.26) * 3.4) * (0.45 + detail * 0.75);
          const boreal = Math.max(0, (lat - 0.54) / 0.3);
          let landCol = mixColor([28, 86, 44], [74, 118, 56], Math.min(1, landH * 2.1));
          landCol = mixColor(landCol, [56, 86, 64], boreal * 0.55);
          landCol = mixColor(landCol, [196, 164, 112], Math.min(0.88, aridity * 1.45));
          if (landH > 0.38) {
            landCol = mixColor(landCol, [122, 112, 100], Math.min(1, (landH - 0.38) * 2.4));
          }
          if (landH > 0.66) {
            landCol = mixColor(landCol, [242, 246, 252], Math.min(1, (landH - 0.66) * 3.5));
          }
          rgb = landCol;
          hVal = 0.48 + landH * 0.52;
          roughVal = landH > 0.68 ? 112 : clampByte(226 + (1 - landH) * 18);

          // Procedural Night-Side City Lights on habitable coastal & lowland continents
          if (landH < 0.42 && lat < 0.74) {
            const coastalBoost = landH < 0.085 ? 1.55 : 0.78;
            const aridPenalty = Math.max(0.18, 1 - aridity * 0.95);
            let hubGlow = 0;
            for (let c = 0; c < cityHubs.length; c++) {
              const hub = cityHubs[c];
              let du = u - hub.u;
              if (du > 0.5) du -= 1;
              if (du < -0.5) du += 1;
              const dv = (v - hub.v) * 0.65;
              const d = Math.sqrt(du * du + dv * dv) / hub.r;
              if (d < 1.2) {
                hubGlow += Math.pow(1 - d / 1.2, 2.2) * hub.weight;
              }
            }
            const speckle = Math.pow(Math.max(0, micro - 0.46) / 0.54, 2.4);
            const highway = Math.pow(Math.max(0, detail - 0.58) / 0.42, 2.2) * 0.45;
            const cityVal = Math.min(
              1,
              (hubGlow * 0.9 + highway) * coastalBoost * aridPenalty * (0.35 + speckle * 1.9)
            );
            if (cityVal > 0.04) {
              nightR = clampByte(cityVal * 255);
              nightG = clampByte(cityVal * 198);
              nightB = clampByte(cityVal * 116);
            }
          }
        }
      } else if (id === 'mars') {
        const n =
          fbmA(u * 2.1, v * 2.1, 4) * 0.58 +
          fbmB(u * 4.8, v * 4.8, 3) * 0.28 +
          fbmC(u * 10.0, v * 10.0, 2) * 0.14;
        let elev = n;

        // Valles Marineris equatorial rift canyon system
        const canyonPath = 0.525 + Math.sin(u * Math.PI * 10) * 0.011;
        if (Math.abs(v - canyonPath) < 0.036 && u > 0.23 && u < 0.56) {
          const endFade = Math.min(1, (u - 0.23) * 14, (0.56 - u) * 14);
          const canyonWall = 1 - Math.abs(v - canyonPath) / 0.036;
          elev -= Math.pow(canyonWall, 1.35) * 0.34 * endFade;
        }

        // Olympus Mons & Tharsis shield volcano peaks
        let duOl = u - 0.16;
        if (duOl > 0.5) duOl -= 1;
        const dvOl = v - 0.39;
        const dOl = Math.sqrt((duOl / 0.042) ** 2 + (dvOl / 0.032) ** 2);
        if (dOl < 1.15) {
          elev += Math.pow(1 - dOl / 1.15, 1.6) * 0.32;
          if (dOl < 0.18) elev -= (1 - dOl / 0.18) * 0.14; // summit caldera
        }

        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          let du = Math.abs(u - cr.u);
          if (du > 0.5) du = 1 - du;
          const dv = (v - cr.v) * 0.55;
          const d = Math.sqrt(du * du + dv * dv) / cr.r;
          if (d < 1.25) {
            if (d < 0.85) {
              elev -= (1 - (d / 0.85) * (d / 0.85)) * 0.22 * cr.depth;
            } else {
              const rim = 1 - Math.abs(d - 1.0) / 0.25;
              elev += Math.max(0, rim) * 0.12 * cr.depth;
            }
          }
        }

        if (lat > 0.875 + (n - 0.5) * 0.055) {
          // Layered water/CO2 polar ice caps
          rgb = mixColor([228, 224, 218], [248, 246, 242], n);
          hVal = 0.78 + n * 0.12;
          roughVal = 96; // Subtle icy glint
        } else {
          const t = Math.max(0, Math.min(1, elev));
          const darkBasalt = fbmA(u * 1.4 + 0.3, v * 1.4, 3);
          let rust = mixColor([114, 46, 26], [228, 128, 76], t);
          if (darkBasalt < 0.42 && lat < 0.65) {
            rust = mixColor(rust, [86, 44, 34], (0.42 - darkBasalt) * 1.6);
          }
          rgb = rust;
          hVal = t;
          roughVal = 236;
        }
      } else if (id === 'jupiter') {
        const turbA = (fbmA(u * 3.4, v * 4.6, 4) - 0.5) * 0.052;
        const festoon = (fbmB(u * 9.0, v * 10.5, 3) - 0.5) * 0.026;
        const fine = (fbmC(u * 16.0, v * 14.0, 2) - 0.5) * 0.012;
        const vy = v + turbA + festoon + fine;

        const zone = Math.sin(vy * Math.PI * 13);
        const subZone = Math.cos(vy * Math.PI * 28);
        const bandT = 0.5 + zone * 0.33 + subZone * 0.15;

        let col = mixColor([136, 86, 56], [242, 228, 204], bandT);
        // Distinct cinnamon North & South Equatorial Belts
        const eqBelt =
          Math.exp(-Math.pow((vy - 0.415) / 0.044, 2)) +
          Math.exp(-Math.pow((vy - 0.585) / 0.048, 2));
        col = mixColor(col, [176, 94, 52], Math.min(0.82, eqBelt * 0.78));

        // Pale equatorial creamy ammonia zone
        const eqZone = Math.exp(-Math.pow((vy - 0.5) / 0.045, 2));
        col = mixColor(col, [248, 238, 218], eqZone * 0.42);

        // Blue-grey Juno-inspired polar cyclone hoods
        if (lat > 0.7) {
          col = mixColor(col, [96, 104, 120], ((lat - 0.7) / 0.3) * 0.72);
        }

        // Iconic swirling Great Red Spot with pale outer collar & turbulent wake
        let duSpot = u - 0.62;
        if (duSpot > 0.5) duSpot -= 1;
        if (duSpot < -0.5) duSpot += 1;
        const dvSpot = v - 0.625;
        const spotDist = Math.sqrt((duSpot / 0.062) ** 2 + (dvSpot / 0.038) ** 2);
        if (spotDist < 1.38) {
          if (spotDist >= 0.96) {
            // Pale turbulent collar ring around GRS
            const collar = 1 - Math.abs(spotDist - 1.12) / 0.26;
            col = mixColor(col, [242, 224, 198], Math.max(0, collar) * 0.58);
          }
          if (spotDist < 1.08) {
            const ang = Math.atan2(dvSpot, duSpot);
            const spiral = Math.sin(spotDist * 13.0 + ang * 2.0 + festoon * 18.0) * 0.22;
            const spotMask = Math.max(0, 1 - Math.pow(spotDist / 1.08, 2.4));
            const spotCol = mixColor([188, 62, 34], [238, 134, 82], 0.45 + spiral);
            col = mixColor(col, spotCol, spotMask * 0.96);
          }
        }

        // Secondary White Oval BA storm
        let duOval = u - 0.28;
        if (duOval > 0.5) duOval -= 1;
        const dvOval = v - 0.695;
        const ovalDist = Math.sqrt((duOval / 0.024) ** 2 + (dvOval / 0.017) ** 2);
        if (ovalDist < 1) {
          col = mixColor(col, [244, 236, 224], (1 - ovalDist * ovalDist) * 0.78);
        }

        rgb = col;
        hVal = 0.42 + bandT * 0.22 + (spotDist < 1.0 ? (1 - spotDist) * 0.25 : 0);
      } else if (id === 'saturn') {
        const turb = (fbmA(u * 2.4, v * 3.8, 3) - 0.5) * 0.018;
        const fine = (fbmB(u * 6.0, v * 9.0, 2) - 0.5) * 0.008;
        const vy = v + turb + fine;
        const band =
          Math.sin(vy * Math.PI * 17) * 0.34 +
          Math.cos(vy * Math.PI * 8) * 0.24 +
          Math.sin(vy * Math.PI * 34) * 0.1;
        let col = mixColor([188, 158, 108], [246, 232, 190], 0.52 + band * 0.46);
        // Subtle warm equatorial belt
        const eqGold = Math.exp(-Math.pow((vy - 0.5) / 0.085, 2));
        col = mixColor(col, [248, 235, 196], eqGold * 0.34);
        // Subtle slate-teal polar hexagon region
        if (lat > 0.74) {
          col = mixColor(col, [132, 148, 144], ((lat - 0.74) / 0.26) * 0.62);
        }
        rgb = col;
        hVal = 0.46 + band * 0.1;
      } else if (id === 'uranus') {
        const subtle = (fbmA(u * 2.0, v * 3.0, 3) - 0.5) * 0.032;
        const band = Math.sin((v + subtle) * Math.PI * 7) * 0.16;
        const polarHood = lat > 0.58 ? (lat - 0.58) / 0.42 : 0;
        let col = mixColor([102, 204, 218], [174, 240, 246], 0.54 + band);
        col = mixColor(col, [206, 246, 250], polarHood * 0.4);
        rgb = col;
        hVal = 0.5 + band * 0.05;
      } else if (id === 'neptune') {
        const turb = (fbmA(u * 3.2, v * 4.5, 4) - 0.5) * 0.042;
        const band = Math.sin((v + turb) * Math.PI * 11) * 0.28 + Math.cos(v * Math.PI * 22) * 0.1;
        const cirrus = fbmB(u * 6.5, v * 11.0, 3);
        const fineCirrus = fbmC(u * 13.0, v * 18.0, 2);
        let col = mixColor([24, 58, 174], [84, 142, 248], 0.48 + band);

        // Bright high-altitude methane-ice cirrus streaks
        if (cirrus > 0.65 && Math.abs(v - 0.48) < 0.36) {
          const streak = (cirrus - 0.65) * 2.3 * (0.5 + fineCirrus * 0.8);
          col = mixColor(col, [224, 242, 255], Math.min(0.92, streak));
        }

        // Great Dark Spot anticyclone + bright companion "Scooter" methane cloud
        let duS = u - 0.36;
        if (duS > 0.5) duS -= 1;
        if (duS < -0.5) duS += 1;
        const dvS = v - 0.58;
        const dS = Math.sqrt((duS / 0.052) ** 2 + (dvS / 0.03) ** 2);
        if (dS < 1.1) {
          col = mixColor(col, [16, 34, 118], Math.max(0, 1 - dS * dS) * 0.72);
        }
        const dScooter = Math.sqrt(((duS - 0.036) / 0.025) ** 2 + ((dvS - 0.024) / 0.012) ** 2);
        if (dScooter < 1.0) {
          col = mixColor(col, [232, 246, 255], (1 - dScooter * dScooter) * 0.88);
        }

        rgb = col;
        hVal = 0.46 + band * 0.16 + (cirrus > 0.65 ? 0.14 : 0);
      }

      data[idx] = clampByte(rgb[0]);
      data[idx + 1] = clampByte(rgb[1]);
      data[idx + 2] = clampByte(rgb[2]);
      data[idx + 3] = 255;

      heightField[px] = hVal;

      if (roughImg) {
        roughImg.data[idx] = roughVal;
        roughImg.data[idx + 1] = roughVal;
        roughImg.data[idx + 2] = roughVal;
        roughImg.data[idx + 3] = 255;
      }

      if (nightImg) {
        nightImg.data[idx] = nightR;
        nightImg.data[idx + 1] = nightG;
        nightImg.data[idx + 2] = nightB;
        nightImg.data[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(img, 0, 0);

  const normalStrength =
    id === 'mercury' || id === 'mars'
      ? 3.2
      : id === 'earth'
        ? 2.2
        : id === 'jupiter' || id === 'neptune'
          ? 0.9
          : 0.45;

  const result: PlanetTextureSet = {
    map: configureTexture(new THREE.CanvasTexture(colorCanvas), true, maxAnisotropy),
    normalMap:
      id === 'sun'
        ? undefined
        : buildNormalMapFromHeight(heightField, w, h, normalStrength, maxAnisotropy),
  };

  if (roughCanvas && roughCtx && roughImg) {
    roughCtx.putImageData(roughImg, 0, 0);
    result.roughnessMap = configureTexture(
      new THREE.CanvasTexture(roughCanvas),
      false,
      maxAnisotropy
    );
  }

  if (nightCanvas && nightCtx && nightImg) {
    nightCtx.putImageData(nightImg, 0, 0);
    result.nightLightsMap = configureTexture(
      new THREE.CanvasTexture(nightCanvas),
      true,
      maxAnisotropy
    );
  }

  // Dedicated high-resolution swirling cyclone & trade-wind cloud layer for Earth
  if (id === 'earth') {
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = w;
    cloudCanvas.height = h;
    const cloudCtx = cloudCanvas.getContext('2d')!;
    const cImg = cloudCtx.createImageData(w, h);
    const cloudNoise = createPeriodicNoise(90210, 16, 8);
    const cloudFine = createPeriodicNoise(31415, 36, 18);
    const cloudMicro = createPeriodicNoise(27182, 64, 32);

    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      const tradeWind = Math.sin(v * Math.PI * 5) * 0.08;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const swirl = (cloudNoise(u * 2.2, v * 2.2, 3) - 0.5) * 0.16;
        const cVal =
          cloudNoise(u * 2.4 + swirl + tradeWind, v * 2.4, 4) * 0.56 +
          cloudFine(u * 5.8 - swirl, v * 5.8, 3) * 0.3 +
          cloudMicro(u * 12.0, v * 12.0, 2) * 0.14;
        const alpha = Math.max(0, Math.min(1, (cVal - 0.505) * 3.45));
        cImg.data[idx] = 250;
        cImg.data[idx + 1] = 252;
        cImg.data[idx + 2] = 255;
        cImg.data[idx + 3] = clampByte(alpha * 235);
      }
    }
    cloudCtx.putImageData(cImg, 0, 0);
    result.cloudsMap = configureTexture(
      new THREE.CanvasTexture(cloudCanvas),
      true,
      maxAnisotropy
    );
  }

  return result;
}

/**
 * Generates compact (256x128) high-character PBR textures + normal & roughness maps
 * for every major Solar System moon (Moon, Io, Europa, Ganymede, Callisto, Enceladus, Titan, Triton, etc.).
 */
export function createMoonTextures(
  moonId: string,
  fallbackHex: string,
  maxAnisotropy: number
): MoonTextureSet {
  const w = 256;
  const h = 128;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext('2d')!;
  const img = colorCtx.createImageData(w, h);
  const data = img.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d')!;
  const rImg = roughCtx.createImageData(w, h);
  const rData = rImg.data;

  const heightField = new Float32Array(w * h);

  const seed = moonId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17);
  const fbmA = createPeriodicNoise(seed + 11, 10, 5);
  const fbmB = createPeriodicNoise(seed + 73, 24, 12);
  const rng = createRng(seed + 211);

  const baseColor = new THREE.Color(fallbackHex);
  const baseRgb: [number, number, number] = [
    baseColor.r * 255,
    baseColor.g * 255,
    baseColor.b * 255,
  ];

  const isIcy = moonId === 'europa' || moonId === 'enceladus' || moonId === 'triton';
  const craters: { u: number; v: number; r: number; d: number }[] = [];
  if (moonId !== 'titan' && moonId !== 'europa') {
    const count = moonId === 'moon' || moonId === 'callisto' ? 38 : 20;
    for (let i = 0; i < count; i++) {
      craters.push({
        u: rng(),
        v: 0.12 + rng() * 0.76,
        r: 0.02 + Math.pow(rng(), 2) * 0.09,
        d: 0.4 + rng() * 0.6,
      });
    }
  }

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const px = y * w + x;
      const idx = px * 4;

      const n1 = fbmA(u * 2.2, v * 2.2, 4);
      const n2 = fbmB(u * 5.0, v * 5.0, 3);
      let elev = n1 * 0.65 + n2 * 0.35;
      let rgb: [number, number, number] = baseRgb;
      let roughVal = isIcy ? 76 : 228;

      if (moonId === 'moon') {
        // Dark basaltic maria + bright cratered highlands
        const mare = n1 < 0.45 ? (0.45 - n1) / 0.45 : 0;
        rgb = mixColor([194, 190, 184], [94, 96, 102], Math.min(1, mare * 1.45));
        roughVal = 236;
      } else if (moonId === 'io') {
        // Sulfur plains & dark volcanic calderas
        rgb = mixColor([228, 194, 72], [244, 224, 128], n2);
        if (n1 < 0.34) {
          rgb = mixColor(rgb, [168, 72, 34], (0.34 - n1) * 2.6);
        }
        if (n2 < 0.24) {
          rgb = mixColor(rgb, [46, 36, 32], (0.24 - n2) * 3.8);
        }
        roughVal = 210;
      } else if (moonId === 'europa') {
        // Smooth reflective water-ice shell with reddish tectonic lineae cracks
        const crackA = Math.abs(Math.sin((u * 9 + v * 5 + n1 * 1.4) * Math.PI));
        const crackB = Math.abs(Math.sin((u * 6 - v * 8 + n2 * 1.1) * Math.PI));
        const lineae = crackA < 0.09 || crackB < 0.08 ? 1 : 0;
        rgb = mixColor([226, 222, 212], [242, 240, 236], n1);
        if (lineae) {
          rgb = mixColor(rgb, [154, 102, 74], 0.62);
          elev -= 0.14;
          roughVal = 175;
        } else {
          roughVal = 64; // Glossy water-ice specular highlight
        }
      } else if (moonId === 'enceladus') {
        rgb = mixColor([228, 238, 248], [250, 253, 255], n2);
        // Blue south-polar tiger stripes
        if (v > 0.72 && Math.abs(Math.sin(u * Math.PI * 8 + n1 * 2)) < 0.14) {
          rgb = mixColor(rgb, [120, 188, 236], 0.7);
          elev -= 0.18;
        }
        roughVal = 58;
      } else if (moonId === 'titan') {
        // Thick golden-orange atmospheric haze bands
        const band = Math.sin((v * 8 + n1 * 0.6) * Math.PI) * 0.22;
        rgb = mixColor([196, 138, 56], [238, 192, 112], 0.52 + band);
        if (lat > 0.72) rgb = mixColor(rgb, [164, 118, 62], (lat - 0.72) * 1.8);
        elev = 0.5;
        roughVal = 186;
      } else if (moonId === 'triton') {
        // Cantaloupe ice terrain & pinkish nitrogen frost
        rgb = mixColor([186, 168, 162], [228, 214, 206], n2);
        if (v > 0.6) rgb = mixColor(rgb, [238, 224, 218], (v - 0.6) * 1.6);
        roughVal = 84;
      } else {
        rgb = mixColor(
          [baseRgb[0] * 0.66, baseRgb[1] * 0.66, baseRgb[2] * 0.66],
          [Math.min(255, baseRgb[0] * 1.15), Math.min(255, baseRgb[1] * 1.15), Math.min(255, baseRgb[2] * 1.15)],
          elev
        );
      }

      for (let c = 0; c < craters.length; c++) {
        const cr = craters[c];
        let du = Math.abs(u - cr.u);
        if (du > 0.5) du = 1 - du;
        const dv = (v - cr.v) * 0.55;
        const d = Math.sqrt(du * du + dv * dv) / cr.r;
        if (d < 1.2) {
          if (d < 0.85) {
            elev -= (1 - (d / 0.85) * (d / 0.85)) * 0.28 * cr.d;
          } else {
            elev += Math.max(0, 1 - Math.abs(d - 1.0) / 0.22) * 0.15 * cr.d;
          }
        }
      }

      data[idx] = clampByte(rgb[0]);
      data[idx + 1] = clampByte(rgb[1]);
      data[idx + 2] = clampByte(rgb[2]);
      data[idx + 3] = 255;

      rData[idx] = roughVal;
      rData[idx + 1] = roughVal;
      rData[idx + 2] = roughVal;
      rData[idx + 3] = 255;

      heightField[px] = Math.max(0, Math.min(1, elev));
    }
  }

  colorCtx.putImageData(img, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  return {
    map: configureTexture(new THREE.CanvasTexture(colorCanvas), true, maxAnisotropy),
    normalMap: buildNormalMapFromHeight(heightField, w, h, moonId === 'titan' ? 0.3 : 2.6, maxAnisotropy),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy),
  };
}

/**
 * Generates high-resolution radial ring texture (2048x16) with authentic optical depth
 * gaps (C Ring, B Ring ringlets, Cassini Division, A Ring, Encke Gap, F Ring for Saturn;
 * narrow dusty bands for Uranus).
 */
export function createPlanetaryRingTexture(
  style: 'saturn' | 'uranus',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 2048;
  const h = 16;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const rng = createRng(style === 'saturn' ? 4049 : 8087);

  const ringlets = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const r = x / (w - 1);
    ringlets[x] =
      Math.sin(r * 210) * 0.12 +
      Math.sin(r * 540) * 0.08 +
      Math.sin(r * 1120) * 0.05 +
      (rng() - 0.5) * 0.07;
  }

  for (let x = 0; x < w; x++) {
    const r = x / (w - 1);
    let col: [number, number, number] = [228, 212, 178];
    let alpha = 0;

    if (style === 'saturn') {
      if (r < 0.055) {
        alpha = 0;
      } else if (r < 0.22) {
        // C Ring (dusky translucent crepe ring)
        col = mixColor([144, 130, 112], [178, 160, 136], (r - 0.055) / 0.165);
        alpha = 0.2 + (r - 0.055) * 1.0 + ringlets[x] * 0.16;
      } else if (r < 0.625) {
        // B Ring (bright, dense multi-band water-ice ringlets)
        const bT = (r - 0.22) / 0.405;
        col = mixColor([222, 202, 166], [250, 238, 208], 0.35 + Math.sin(bT * Math.PI) * 0.65);
        alpha = 0.82 + ringlets[x] * 0.36;
      } else if (r < 0.695) {
        // Cassini Division (prominent resonant dark gap)
        col = [92, 82, 70];
        alpha = 0.04;
      } else if (r < 0.925) {
        // A Ring with Encke Gap (~0.855) & Keeler Gap (~0.912)
        if (Math.abs(r - 0.855) < 0.011 || Math.abs(r - 0.912) < 0.004) {
          col = [104, 92, 78];
          alpha = 0.04;
        } else {
          col = mixColor([206, 192, 166], [234, 220, 190], (r - 0.695) / 0.23);
          alpha = 0.62 + ringlets[x] * 0.26;
        }
      } else if (r > 0.958 && r < 0.976) {
        // Narrow braided F Ring
        col = [238, 228, 204];
        alpha = 0.48;
      } else {
        alpha = 0;
      }
    } else {
      const bands = [0.16, 0.29, 0.44, 0.58, 0.74, 0.91];
      let strength = 0;
      for (const b of bands) {
        const d = Math.abs(r - b);
        if (d < 0.02) {
          strength = Math.max(strength, (1 - d / 0.02) * (b === 0.91 ? 0.58 : 0.32));
        }
      }
      col = [172, 228, 238];
      alpha = strength;
    }

    const aByte = clampByte(Math.max(0, Math.min(1, alpha)) * 255);
    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      img.data[idx] = clampByte(col[0]);
      img.data[idx + 1] = clampByte(col[1]);
      img.data[idx + 2] = clampByte(col[2]);
      img.data[idx + 3] = aByte;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial glow texture for the Sun's corona and star sprites.
 */
export function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string,
  size = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.24, midColor);
  grad.addColorStop(0.6, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom animated HDR GLSL ShaderMaterial for the Sun's boiling photosphere plasma.
 * Emits HDR luminance (> 1.0) so UnrealBloomPass generates a natural optical solar halo.
 */
export function createSolarPhotosphereMaterial(
  baseTexture: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMap: { value: baseTexture },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        vec2 flowA = vUv + vec2(uTime * 0.011, sin(vUv.y * 12.0 + uTime * 0.35) * 0.007);
        vec2 flowB = vUv * 1.45 - vec2(uTime * 0.016, uTime * 0.006);
        vec3 texA = texture2D(uMap, fract(flowA)).rgb;
        vec3 texB = texture2D(uMap, fract(flowB)).rgb;
        vec3 plasma = mix(texA, texB, 0.36);

        vec3 viewDir = normalize(vViewPos);
        float ndotv = clamp(dot(normalize(vNormal), viewDir), 0.0, 1.0);
        // Authentic solar limb darkening + HDR fiery chromosphere prominence rim
        float limb = pow(ndotv, 0.44);
        float rim = pow(1.0 - ndotv, 2.5);

        vec3 coreColor = plasma * (1.05 + 0.72 * limb);
        vec3 flareColor = vec3(1.45, 0.56, 0.14) * rim * 1.25;
        gl_FragColor = vec4(coreColor + flareColor, 1.0);
      }
    `,
    toneMapped: false,
  });
}

/**
 * Physically inspired Rayleigh / Fresnel atmospheric scattering limb shader
 * with warm amber sunset scatter near the day-night terminator for Earth & Mars.
 */
export function createAtmosphereMaterial(
  hexColor: string,
  opacity: number,
  sunsetHex?: string
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uSunsetColor: { value: new THREE.Color(sunsetHex ?? hexColor) },
      uOpacity: { value: opacity },
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uSunsetColor;
      uniform float uOpacity;
      uniform vec3 uSunPosition;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 normal = normalize(vWorldNormal);
        vec3 sunDir = normalize(uSunPosition - vWorldPos);

        float ndotv = clamp(dot(viewDir, normal), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);
        float ndotl = dot(normal, sunDir);
        float daySide = smoothstep(-0.32, 0.48, ndotl);
        // Subtle sunset twilight scatter right along the terminator band
        float twilight = exp(-pow((ndotl + 0.04) / 0.22, 2.0));
        vec3 scatterCol = mix(uColor, uSunsetColor, twilight * 0.45);
        float alpha = fresnel * uOpacity * (0.14 + 0.86 * daySide);
        gl_FragColor = vec4(scatterCol * (0.9 + 0.55 * daySide), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

/**
 * Extends Earth's MeshStandardMaterial via onBeforeCompile to illuminate warm golden
 * metropolitan city lights exclusively on the dark hemisphere, fading across the terminator.
 */
export function enhanceEarthNightLightsMaterial(
  material: THREE.MeshStandardMaterial,
  nightLightsMap: THREE.Texture
): void {
  material.customProgramCacheKey = () => 'earth-pbr-night-lights-v1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMap = { value: nightLightsMap };
    shader.uniforms.uSunPos = { value: new THREE.Vector3(0, 0, 0) };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlanetWorldPos;
        varying vec3 vPlanetWorldNormal;
        varying vec2 vNightUv;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vPlanetWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vPlanetWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vNightUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uNightMap;
        uniform vec3 uSunPos;
        varying vec3 vPlanetWorldPos;
        varying vec3 vPlanetWorldNormal;
        varying vec2 vNightUv;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 sunDirNight = normalize(uSunPos - vPlanetWorldPos);
        float ndotlNight = dot(normalize(vPlanetWorldNormal), sunDirNight);
        float nightMask = smoothstep(0.14, -0.22, ndotlNight);
        vec3 cityGlow = texture2D(uNightMap, vNightUv).rgb;
        totalEmissiveRadiance += cityGlow * nightMask * 1.45;`
      );
  };
}

export interface SaturnShadowUniforms {
  uSaturnCenter: { value: THREE.Vector3 };
  uRingNormal: { value: THREE.Vector3 };
}

/**
 * Extends Saturn's MeshStandardMaterial via onBeforeCompile with analytical ray-plane
 * ring shadow casting — accurately projecting translucent multi-band rings and the
 * Cassini Division onto Saturn's oblate cloud bands at 60fps.
 */
export function enhanceSaturnRingShadowReceiver(
  material: THREE.MeshStandardMaterial,
  ringTexture: THREE.Texture,
  innerRadius: number,
  outerRadius: number,
  sharedUniforms: SaturnShadowUniforms
): void {
  material.customProgramCacheKey = () => 'saturn-planet-ring-shadow-v1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRingTex = { value: ringTexture };
    shader.uniforms.uSaturnCenter = sharedUniforms.uSaturnCenter;
    shader.uniforms.uRingNormal = sharedUniforms.uRingNormal;
    shader.uniforms.uRingInner = { value: innerRadius };
    shader.uniforms.uRingOuter = { value: outerRadius };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vSaturnWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vSaturnWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uRingTex;
        uniform vec3 uSaturnCenter;
        uniform vec3 uRingNormal;
        uniform float uRingInner;
        uniform float uRingOuter;
        varying vec3 vSaturnWorldPos;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 satSunDir = normalize(-vSaturnWorldPos);
        float satDenom = dot(satSunDir, uRingNormal);
        if (abs(satDenom) > 0.0005) {
          float satT = dot(uSaturnCenter - vSaturnWorldPos, uRingNormal) / satDenom;
          if (satT > 0.0) {
            vec3 hitPt = vSaturnWorldPos + satSunDir * satT;
            float hitR = length(hitPt - uSaturnCenter);
            if (hitR >= uRingInner && hitR <= uRingOuter) {
              float ringU = (hitR - uRingInner) / (uRingOuter - uRingInner);
              float ringOpacity = texture2D(uRingTex, vec2(ringU, 0.5)).a;
              float ringAtten = 1.0 - ringOpacity * 0.84;
              reflectedLight.directDiffuse *= ringAtten;
              reflectedLight.directSpecular *= ringAtten;
            }
          }
        }`
      );
  };
}

/**
 * Extends Saturn's Ring MeshStandardMaterial via onBeforeCompile so Saturn's oblate
 * globe casts a sharp, physically accurate eclipse shadow onto its own rings.
 */
export function enhanceRingPlanetShadowReceiver(
  material: THREE.MeshStandardMaterial,
  planetRadius: number,
  sharedUniforms: SaturnShadowUniforms
): void {
  material.customProgramCacheKey = () => 'saturn-ring-planet-shadow-v1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSaturnCenter = sharedUniforms.uSaturnCenter;
    shader.uniforms.uPlanetRadius = { value: planetRadius };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRingWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vRingWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSaturnCenter;
        uniform float uPlanetRadius;
        varying vec3 vRingWorldPos;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 rayDir = normalize(-vRingWorldPos);
        vec3 toCenter = uSaturnCenter - vRingWorldPos;
        float proj = dot(toCenter, rayDir);
        if (proj > 0.0) {
          vec3 closest = vRingWorldPos + rayDir * proj;
          float perpDist = length(closest - uSaturnCenter);
          float umbra = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.04, perpDist);
          float ringShadow = mix(0.14, 1.0, umbra);
          reflectedLight.directDiffuse *= ringShadow;
          reflectedLight.directSpecular *= ringShadow;
        }`
      );
  };
}
