// Live NOAA Space Weather Prediction Center (SWPC) telemetry service
// Fetches real public JSON feeds with in-memory + localStorage caching,
// peak-preserving downsampling, and realistic scientifically anchored fallbacks.

export type XrayTimeframe = '24H' | '3D' | '7D';

export interface XrayFluxPoint {
  timestamp: string;
  timeMs: number;
  flux: number; // W/m^2 in 0.1–0.8 nm (long) GOES channel
}

export interface SunspotRegion {
  region: string;
  location: string;
  magClass: string;
  spotCount: number;
  areaMsh: number; // millionths of solar hemisphere
  cProb: number;
  mProb: number;
  xProb: number;
}

export interface SolarWindTelemetry {
  speedKms: number;
  densityPcm3: number;
  bzNt: number;
  btNt: number;
  temperatureK: number;
  timestamp: string;
}

export interface KpInterval {
  timeTag: string;
  timeMs: number;
  kp: number;
  status: 'observed' | 'estimated' | 'predicted';
  dayLabel: 'Today' | 'Tomorrow' | 'Day 3';
  hourUtc: number;
}

export interface NoaaScalesSummary {
  rScale: number;
  rText: string;
  sScale: number;
  sText: string;
  gScale: number;
  gText: string;
}

export interface OvationPoint {
  lon: number; // -180..180
  lat: number; // -90..90
  prob: number; // 0..100
}

export interface OvationGridData {
  observationTime: string;
  forecastTime: string;
  points: OvationPoint[]; // filtered to prob >= 4 for fast Canvas rendering
  lookup: Map<string, number>; // key: `${Math.round(lon)}:${Math.round(lat)}`
}

export interface SpaceWeatherPayload {
  fetchedAt: string;
  dataSource: 'live' | 'partial' | 'fallback';
  liveFeedCount: number;
  totalFeedCount: number;
  scales: NoaaScalesSummary;
  latestFlare: {
    flux: number;
    letter: 'A' | 'B' | 'C' | 'M' | 'X';
    label: string;
    rScale: number;
    rText: string;
    timestamp: string;
    peak24hFlux: number;
    peak24hLabel: string;
  };
  xrayByTimeframe: Record<XrayTimeframe, XrayFluxPoint[]>;
  activeRegions: SunspotRegion[];
  currentKp: number;
  kpTimestamp: string;
  kpForecast: KpInterval[];
  solarWind: SolarWindTelemetry;
  ovation: OvationGridData;
}

export interface AuroraCity {
  name: string;
  country: string;
  lat: number;
  lon: number;
  hemisphere: 'N' | 'S';
}

export interface AuroraVisibilityReport {
  lat: number;
  lon: number;
  geomagLat: number;
  probabilityPct: number;
  minKpOverhead: number;
  minKpHorizon: number;
  solarAltitudeDeg: number;
  darknessStatus:
    | 'Astronomical Dark'
    | 'Nautical Twilight'
    | 'Civil Twilight'
    | 'Daylight';
  isDarkEnough: boolean;
  peakWindowLocal: string;
  verdict: string;
  verdictTone: 'emerald' | 'cyan' | 'amber' | 'slate';
}

export interface KpImpactDetail {
  id: 'satellites' | 'gps' | 'hf-radio' | 'power-grids';
  title: string;
  severityLabel: string;
  tone: 'emerald' | 'amber' | 'rose';
  summary: string;
  guidance: string;
}

const SWPC_BASE = 'https://services.swpc.noaa.gov';
const CACHE_KEY = 'spotcosmos_swpc_cache_v1';
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes
const FETCH_TIMEOUT_MS = 6500;

let memoryCache: { expiresAt: number; payload: SpaceWeatherPayload } | null = null;

// Curated global aurora & mid-latitude city catalog for instant location search
export const AURORA_CITY_PRESETS: AuroraCity[] = [
  { name: 'Tromsø', country: 'Norway', lat: 69.65, lon: 18.96, hemisphere: 'N' },
  { name: 'Fairbanks', country: 'USA (AK)', lat: 64.84, lon: -147.72, hemisphere: 'N' },
  { name: 'Reykjavik', country: 'Iceland', lat: 64.15, lon: -21.94, hemisphere: 'N' },
  { name: 'Yellowknife', country: 'Canada', lat: 62.45, lon: -114.37, hemisphere: 'N' },
  { name: 'Rovaniemi', country: 'Finland', lat: 66.5, lon: 25.73, hemisphere: 'N' },
  { name: 'Kiruna', country: 'Sweden', lat: 67.86, lon: 20.23, hemisphere: 'N' },
  { name: 'Abisko', country: 'Sweden', lat: 68.35, lon: 18.83, hemisphere: 'N' },
  { name: 'Alta', country: 'Norway', lat: 69.97, lon: 23.27, hemisphere: 'N' },
  { name: 'Longyearbyen', country: 'Svalbard', lat: 78.22, lon: 15.63, hemisphere: 'N' },
  { name: 'Anchorage', country: 'USA (AK)', lat: 61.22, lon: -149.9, hemisphere: 'N' },
  { name: 'Whitehorse', country: 'Canada', lat: 60.72, lon: -135.06, hemisphere: 'N' },
  { name: 'Churchill', country: 'Canada', lat: 58.77, lon: -94.17, hemisphere: 'N' },
  { name: 'Nuuk', country: 'Greenland', lat: 64.18, lon: -51.72, hemisphere: 'N' },
  { name: 'Murmansk', country: 'Russia', lat: 68.97, lon: 33.07, hemisphere: 'N' },
  { name: 'Oslo', country: 'Norway', lat: 59.91, lon: 10.75, hemisphere: 'N' },
  { name: 'Stockholm', country: 'Sweden', lat: 59.33, lon: 18.07, hemisphere: 'N' },
  { name: 'Helsinki', country: 'Finland', lat: 60.17, lon: 24.94, hemisphere: 'N' },
  { name: 'Edinburgh', country: 'UK', lat: 55.95, lon: -3.19, hemisphere: 'N' },
  { name: 'Inverness', country: 'UK', lat: 57.48, lon: -4.22, hemisphere: 'N' },
  { name: 'Calgary', country: 'Canada', lat: 51.05, lon: -114.07, hemisphere: 'N' },
  { name: 'Edmonton', country: 'Canada', lat: 53.55, lon: -113.49, hemisphere: 'N' },
  { name: 'Toronto', country: 'Canada', lat: 43.65, lon: -79.38, hemisphere: 'N' },
  { name: 'Minneapolis', country: 'USA', lat: 44.98, lon: -93.27, hemisphere: 'N' },
  { name: 'Seattle', country: 'USA', lat: 47.61, lon: -122.33, hemisphere: 'N' },
  { name: 'Chicago', country: 'USA', lat: 41.88, lon: -87.63, hemisphere: 'N' },
  { name: 'New York', country: 'USA', lat: 40.71, lon: -74.01, hemisphere: 'N' },
  { name: 'London', country: 'UK', lat: 51.51, lon: -0.13, hemisphere: 'N' },
  { name: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.41, hemisphere: 'N' },
  { name: 'Paris', country: 'France', lat: 48.86, lon: 2.35, hemisphere: 'N' },
  { name: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.65, hemisphere: 'N' },
  { name: 'Sapporo', country: 'Japan', lat: 43.06, lon: 141.35, hemisphere: 'N' },
  { name: 'New Delhi', country: 'India', lat: 28.61, lon: 77.21, hemisphere: 'N' },
  { name: 'Bengaluru', country: 'India', lat: 12.97, lon: 77.59, hemisphere: 'N' },
  { name: 'Leh (Ladakh)', country: 'India', lat: 34.15, lon: 77.58, hemisphere: 'N' },
  { name: 'Ushuaia', country: 'Argentina', lat: -54.8, lon: -68.3, hemisphere: 'S' },
  { name: 'Punta Arenas', country: 'Chile', lat: -53.16, lon: -70.91, hemisphere: 'S' },
  { name: 'Hobart', country: 'Australia', lat: -42.88, lon: 147.33, hemisphere: 'S' },
  { name: 'Melbourne', country: 'Australia', lat: -37.81, lon: 144.96, hemisphere: 'S' },
  { name: 'Invercargill', country: 'New Zealand', lat: -46.41, lon: 168.35, hemisphere: 'S' },
  { name: 'Queenstown', country: 'New Zealand', lat: -45.03, lon: 168.66, hemisphere: 'S' },
  { name: 'Dunedin', country: 'New Zealand', lat: -45.87, lon: 170.5, hemisphere: 'S' },
  { name: 'Christchurch', country: 'New Zealand', lat: -43.53, lon: 172.64, hemisphere: 'S' },
  { name: 'Stanley', country: 'Falkland Islands', lat: -51.69, lon: -57.85, hemisphere: 'S' },
  { name: 'McMurdo Station', country: 'Antarctica', lat: -77.85, lon: 166.67, hemisphere: 'S' },
];

export function classifyXrayFlux(flux: number): {
  letter: 'A' | 'B' | 'C' | 'M' | 'X';
  label: string;
  rScale: number;
  rText: string;
  colorClass: string;
} {
  const safe = Math.max(1e-9, Number.isFinite(flux) ? flux : 1e-8);
  let letter: 'A' | 'B' | 'C' | 'M' | 'X' = 'A';
  let base = 1e-8;
  if (safe >= 1e-4) {
    letter = 'X';
    base = 1e-4;
  } else if (safe >= 1e-5) {
    letter = 'M';
    base = 1e-5;
  } else if (safe >= 1e-6) {
    letter = 'C';
    base = 1e-6;
  } else if (safe >= 1e-7) {
    letter = 'B';
    base = 1e-7;
  }
  const value = Math.min(99.9, safe / base);
  const label = `${letter}${value.toFixed(1)}`;

  let rScale = 0;
  let rText = 'None';
  if (safe >= 2e-3) {
    rScale = 5;
    rText = 'Extreme';
  } else if (safe >= 1e-3) {
    rScale = 4;
    rText = 'Severe';
  } else if (safe >= 1e-4) {
    rScale = 3;
    rText = 'Strong';
  } else if (safe >= 5e-5) {
    rScale = 2;
    rText = 'Moderate';
  } else if (safe >= 1e-5) {
    rScale = 1;
    rText = 'Minor';
  }

  const colorClass =
    rScale >= 3
      ? 'text-rose-400'
      : rScale >= 1
        ? 'text-amber-400'
        : letter === 'C'
          ? 'text-cyan-400'
          : 'text-emerald-400';

  return { letter, label, rScale, rText, colorClass };
}

export function classifyKpScale(kp: number): {
  gScale: number;
  gCode: string;
  label: string;
  tone: 'emerald' | 'amber' | 'rose' | 'fuchsia';
  barColor: string;
  impacts: KpImpactDetail[];
} {
  const v = Math.max(0, Math.min(9, Number.isFinite(kp) ? kp : 2));
  let gScale = 0;
  let label = 'Quiet';
  let tone: 'emerald' | 'amber' | 'rose' | 'fuchsia' = 'emerald';
  let barColor = '#10B981';

  if (v >= 8.67) {
    gScale = 5;
    label = 'Extreme Storm';
    tone = 'fuchsia';
    barColor = '#E879F9';
  } else if (v >= 7.67) {
    gScale = 4;
    label = 'Severe Storm';
    tone = 'fuchsia';
    barColor = '#D946EF';
  } else if (v >= 6.67) {
    gScale = 3;
    label = 'Strong Storm';
    tone = 'rose';
    barColor = '#F43F5E';
  } else if (v >= 5.67) {
    gScale = 2;
    label = 'Moderate Storm';
    tone = 'rose';
    barColor = '#FB7185';
  } else if (v >= 4.67) {
    gScale = 1;
    label = 'Minor Storm';
    tone = 'rose';
    barColor = '#EF4444';
  } else if (v >= 3.67) {
    gScale = 0;
    label = 'Unsettled';
    tone = 'amber';
    barColor = '#F59E0B';
  }

  const gCode = gScale > 0 ? `G${gScale}` : 'G0';

  const impacts: KpImpactDetail[] = [
    {
      id: 'satellites',
      title: 'Satellites & LEO Drag',
      severityLabel: gScale >= 3 ? 'Elevated Risk' : gScale >= 1 ? 'Minor Impact' : 'Nominal',
      tone: gScale >= 3 ? 'rose' : gScale >= 1 ? 'amber' : 'emerald',
      summary:
        gScale >= 3
          ? 'Thermospheric heating expands the upper atmosphere, increasing drag on Low Earth Orbit satellites and spacecraft surface charging.'
          : gScale >= 1
            ? 'Slight surface charging possible on geostationary spacecraft; routine orbit-keeping adjustments may be needed in LEO.'
            : 'Spacecraft orientation, star trackers, and orbital drag remain within standard nominal operating envelopes.',
      guidance:
        gScale >= 2
          ? 'Operators monitor attitude control and star-tracker noise across polar passes.'
          : 'No anomaly mitigation expected for routine orbital operations.',
    },
    {
      id: 'gps',
      title: 'GPS & GNSS Navigation',
      severityLabel: gScale >= 3 ? 'Degraded Lock' : gScale >= 1 ? 'Scintillation' : 'Accurate',
      tone: gScale >= 3 ? 'rose' : gScale >= 1 ? 'amber' : 'emerald',
      summary:
        gScale >= 3
          ? 'Strong ionospheric irregularities cause intermittent GPS/GNSS phase scintillation and multi-meter positioning drift at high latitudes.'
          : gScale >= 1
            ? 'Mild ionospheric scintillation near the auroral oval may affect precision RTK surveying and drone positioning.'
            : 'Dual-frequency and consumer GNSS timing and positioning accuracy remain stable globally.',
      guidance:
        gScale >= 2
          ? 'Verify precision agriculture, drone RTK, and aviation GNSS advisories above 55° latitude.'
          : 'Standard consumer and precision navigation perform normally.',
    },
    {
      id: 'hf-radio',
      title: 'HF Radio & Polar Comms',
      severityLabel: gScale >= 3 ? 'Intermittent' : gScale >= 1 ? 'High-Lat Fade' : 'Clear',
      tone: gScale >= 3 ? 'rose' : gScale >= 1 ? 'amber' : 'emerald',
      summary:
        gScale >= 3
          ? 'Ionospheric absorption degrades HF (3–30 MHz) long-range propagation and cross-polar aviation communications.'
          : gScale >= 1
            ? 'Short-wave amateur and maritime HF signals passing through polar latitudes may experience sporadic fading.'
            : 'F-layer ionospheric propagation supports normal HF radio paths across high and mid-latitudes.',
      guidance:
        gScale >= 2
          ? 'Lower operating frequencies or route via satellite relays on trans-polar circuits.'
          : 'Normal HF band propagation conditions apply.',
    },
    {
      id: 'power-grids',
      title: 'Power Grids & GIC',
      severityLabel: gScale >= 3 ? 'Voltage Control' : gScale >= 1 ? 'Weak Fluctuations' : 'Stable',
      tone: gScale >= 3 ? 'rose' : gScale >= 1 ? 'amber' : 'emerald',
      summary:
        gScale >= 3
          ? 'Geomagnetically induced currents (GIC) in high-latitude transmission lines can trigger transformer voltage corrections and false alarms.'
          : gScale >= 1
            ? 'Weak power grid fluctuations can occur near high-latitude substations, well within automated protection margins.'
            : 'Geomagnetic field variations are low with negligible induced currents across terrestrial transmission grids.',
      guidance:
        gScale >= 3
          ? 'Regional grid operators monitor transformer reactive power reserves above 50° geomagnetic latitude.'
          : 'No consumer electrical infrastructure disruption expected.',
    },
  ];

  return { gScale, gCode, label, tone, barColor, impacts };
}

export function formatScientificFlux(flux: number): string {
  if (!Number.isFinite(flux) || flux <= 0) return '1.0 × 10⁻⁸ W/m²';
  const exp = Math.floor(Math.log10(flux));
  const mantissa = flux / Math.pow(10, exp);
  return `${mantissa.toFixed(2)} × 10^${exp} W/m²`;
}

// Accurate astronomical subsolar point (lat/lon where Sun is at zenith)
export function computeSubsolarPoint(date: Date): { lat: number; lon: number } {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  const decl = Math.asin(Math.sin(eps) * Math.sin(lambda)) * deg;

  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) * deg;
  const gmst = (280.46061837 + 360.98564736629 * n) % 360;
  let lon = ((ra - gmst + 540) % 360) - 180;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;

  return { lat: decl, lon };
}

export function computeSolarAltitudeDeg(lat: number, lon: number, date: Date): number {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const sub = computeSubsolarPoint(date);
  const phi1 = lat * rad;
  const phi2 = sub.lat * rad;
  const dLon = (lon - sub.lon) * rad;
  const sinAlt =
    Math.sin(phi1) * Math.sin(phi2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.cos(dLon);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) * deg;
}

// Centered dipole geomagnetic latitude (IGRF-13 north pole ~ 80.7°N, 72.7°W)
export function geographicToGeomagneticLat(lat: number, lon: number): number {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const poleLat = 80.7 * rad;
  const poleLon = -72.7 * rad;
  const phi = lat * rad;
  const lam = lon * rad;
  const sinGm =
    Math.sin(phi) * Math.sin(poleLat) +
    Math.cos(phi) * Math.cos(poleLat) * Math.cos(lam - poleLon);
  return Math.asin(Math.max(-1, Math.min(1, sinGm))) * deg;
}

export function evaluateAuroraVisibility(
  lat: number,
  lon: number,
  currentKp: number,
  ovation: OvationGridData,
  baseDate: Date,
  offsetMinutes: number
): AuroraVisibilityReport {
  const targetDate = new Date(baseDate.getTime() + offsetMinutes * 60 * 1000);
  const geomagLat = geographicToGeomagneticLat(lat, lon);
  const absGm = Math.abs(geomagLat);

  // Sample OVATION grid with earth-rotation + subtle expansion shift for forecast offset
  const rotShiftDeg = (offsetMinutes / 60) * 15;
  let shiftedLon = Math.round(lon + rotShiftDeg);
  while (shiftedLon > 180) shiftedLon -= 360;
  while (shiftedLon < -180) shiftedLon += 360;
  const latExpansion = (offsetMinutes / 90) * (currentKp >= 4 ? 1.8 : 0.7);
  const queryLat = Math.max(
    -89,
    Math.min(89, Math.round(lat >= 0 ? lat + latExpansion : lat - latExpansion))
  );

  // Average 3x3 neighborhood in OVATION lookup for smooth sampling
  let ovationSample = 0;
  let sampleHits = 0;
  for (let dLat = -1; dLat <= 1; dLat++) {
    for (let dLon = -2; dLon <= 2; dLon += 2) {
      let qLon = shiftedLon + dLon;
      if (qLon > 180) qLon -= 360;
      if (qLon < -180) qLon += 360;
      const val = ovation.lookup.get(`${qLon}:${queryLat + dLat}`);
      if (val !== undefined) {
        ovationSample += val;
        sampleHits++;
      }
    }
  }
  const ovationProb = sampleHits > 0 ? ovationSample / sampleHits : 0;

  // Empirical NOAA geomagnetic latitude model as physical baseline & blend
  // Auroral oval center sits near ~67° geomagnetic at Kp 1 and shifts equatorward ~2.2° per Kp
  const ovalCenter = 69.2 - currentKp * 2.35 - (offsetMinutes / 90) * 0.6;
  const ovalHalfWidth = 5.2 + currentKp * 0.65;
  const distFromCenter = Math.abs(absGm - ovalCenter);
  const modelPeak = Math.min(96, 32 + currentKp * 10.5);
  const modelProb =
    absGm < 32
      ? 0
      : modelPeak * Math.exp(-0.5 * Math.pow(distFromCenter / ovalHalfWidth, 2));

  const blendedProb = Math.round(
    Math.max(0, Math.min(99, ovationProb > 1 ? ovationProb * 0.65 + modelProb * 0.35 : modelProb))
  );

  // Minimum Kp required for overhead vs poleward horizon (~4° equatorward visibility reach)
  const minKpOverhead = Math.max(
    0,
    Math.min(9, Math.round((67.5 - absGm) / 2.25))
  );
  const minKpHorizon = Math.max(
    0,
    Math.min(9, Math.round((62.8 - absGm) / 2.25))
  );

  const solarAltitudeDeg = computeSolarAltitudeDeg(lat, lon, targetDate);
  let darknessStatus: AuroraVisibilityReport['darknessStatus'] = 'Daylight';
  if (solarAltitudeDeg <= -18) darknessStatus = 'Astronomical Dark';
  else if (solarAltitudeDeg <= -12) darknessStatus = 'Nautical Twilight';
  else if (solarAltitudeDeg <= -6) darknessStatus = 'Civil Twilight';

  const isDarkEnough = solarAltitudeDeg <= -10;

  // Peak viewing window around local solar midnight (approx 22:30 - 02:30 local solar time)
  const localSolarOffsetHrs = Math.round(lon / 15);
  const tzSign = localSolarOffsetHrs >= 0 ? '+' : '';
  const peakWindowLocal = `22:30 – 02:30 Local (UTC${tzSign}${localSolarOffsetHrs})`;

  let verdict = 'Low Latitude — Severe Storm Required';
  let verdictTone: AuroraVisibilityReport['verdictTone'] = 'slate';
  if (blendedProb >= 55) {
    verdict = isDarkEnough
      ? 'Strong Overhead Aurora Likely Now'
      : 'Strong Oval Active — Await Dark Skies';
    verdictTone = 'emerald';
  } else if (blendedProb >= 25) {
    verdict = isDarkEnough
      ? 'Visible on Poleward Horizon'
      : 'Moderate Oval — Best After Dusk';
    verdictTone = 'cyan';
  } else if (currentKp >= minKpHorizon && minKpHorizon <= 7) {
    verdict = 'Faint Horizon Glow Possible with Clear Skies';
    verdictTone = 'amber';
  }

  return {
    lat,
    lon,
    geomagLat,
    probabilityPct: blendedProb,
    minKpOverhead,
    minKpHorizon,
    solarAltitudeDeg,
    darknessStatus,
    isDarkEnough,
    peakWindowLocal,
    verdict,
    verdictTone,
  };
}

// Fetch JSON with timeout so slow feeds never hang the dashboard
async function fetchJsonWithTimeout<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

// Peak-preserving downsampling so M/X solar flare spikes stay intact
function decimateXrayPoints(points: XrayFluxPoint[], maxPoints: number): XrayFluxPoint[] {
  if (points.length <= maxPoints) return points;
  const bucketSize = points.length / maxPoints;
  const result: XrayFluxPoint[] = [];
  for (let i = 0; i < maxPoints; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.min(points.length, Math.floor((i + 1) * bucketSize));
    if (start >= end) continue;
    let peak = points[start];
    for (let j = start + 1; j < end; j++) {
      if (points[j].flux > peak.flux) peak = points[j];
    }
    result.push(peak);
  }
  return result;
}

function parseGoesXrays(raw: unknown, maxPoints: number): XrayFluxPoint[] {
  if (!Array.isArray(raw)) return [];
  const filtered: XrayFluxPoint[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const rec = row as Record<string, unknown>;
    const energy = String(rec.energy ?? '');
    if (energy !== '0.1-0.8nm') continue;
    const flux = Number(rec.flux);
    const ts = String(rec.time_tag ?? '');
    const timeMs = Date.parse(ts);
    if (!Number.isFinite(flux) || flux <= 0 || !Number.isFinite(timeMs)) continue;
    filtered.push({ timestamp: ts, timeMs, flux });
  }
  return decimateXrayPoints(filtered, maxPoints);
}

// Scientifically anchored fallback generators synchronized to current UTC time
function buildFallbackXrays(hours: number, stepMinutes: number, nowMs: number): XrayFluxPoint[] {
  const count = Math.floor((hours * 60) / stepMinutes);
  const points: XrayFluxPoint[] = [];
  for (let i = count; i >= 0; i--) {
    const t = nowMs - i * stepMinutes * 60 * 1000;
    const progress = (count - i) / Math.max(1, count);
    // Baseline near C1.4 with realistic C-class waves and an M1.8 impulse flare
    let logFlux = -5.85 + Math.sin(progress * Math.PI * 5.2) * 0.22 + Math.cos(progress * Math.PI * 13) * 0.08;
    const flare1 = Math.exp(-Math.pow((progress - 0.72) / 0.032, 2)) * 1.12;
    const flare2 = Math.exp(-Math.pow((progress - 0.34) / 0.045, 2)) * 0.68;
    const flare3 = Math.exp(-Math.pow((progress - 0.91) / 0.025, 2)) * 0.52;
    logFlux += flare1 + flare2 + flare3;
    const flux = Math.max(1e-8, Math.min(3e-4, Math.pow(10, logFlux)));
    points.push({
      timestamp: new Date(t).toISOString(),
      timeMs: t,
      flux,
    });
  }
  return points;
}

function buildFallbackRegions(): SunspotRegion[] {
  return [
    {
      region: 'AR3842',
      location: 'S14W28',
      magClass: 'Beta-Gamma-Delta',
      spotCount: 34,
      areaMsh: 780,
      cProb: 95,
      mProb: 65,
      xProb: 20,
    },
    {
      region: 'AR3844',
      location: 'N18E14',
      magClass: 'Beta-Gamma',
      spotCount: 22,
      areaMsh: 460,
      cProb: 80,
      mProb: 35,
      xProb: 5,
    },
    {
      region: 'AR3848',
      location: 'S09E46',
      magClass: 'Beta-Delta',
      spotCount: 16,
      areaMsh: 310,
      cProb: 65,
      mProb: 25,
      xProb: 5,
    },
    {
      region: 'AR3841',
      location: 'N11W61',
      magClass: 'Beta',
      spotCount: 11,
      areaMsh: 190,
      cProb: 45,
      mProb: 10,
      xProb: 1,
    },
    {
      region: 'AR3849',
      location: 'S21E64',
      magClass: 'Alpha',
      spotCount: 4,
      areaMsh: 80,
      cProb: 15,
      mProb: 1,
      xProb: 1,
    },
  ];
}

function buildFallbackKpForecast(nowMs: number): KpInterval[] {
  const startOfTodayUtc = Date.UTC(
    new Date(nowMs).getUTCFullYear(),
    new Date(nowMs).getUTCMonth(),
    new Date(nowMs).getUTCDate(),
    0,
    0,
    0
  );
  const pattern = [
    3.0, 3.33, 3.67, 4.33, 5.0, 5.33, 4.67, 4.0, // Today (peaks G1 storm)
    4.33, 5.0, 5.67, 6.0, 5.33, 4.67, 4.0, 3.67, // Tomorrow (G2 moderate storm)
    3.33, 3.0, 3.67, 4.0, 3.67, 3.0, 2.67, 2.33, // Day 3 (subsiding)
  ];
  const dayLabels: ('Today' | 'Tomorrow' | 'Day 3')[] = ['Today', 'Tomorrow', 'Day 3'];
  return pattern.map((kp, idx) => {
    const timeMs = startOfTodayUtc + idx * 3 * 3600 * 1000;
    const dayIdx = Math.min(2, Math.floor(idx / 8));
    const status: KpInterval['status'] =
      timeMs <= nowMs - 3 * 3600 * 1000
        ? 'observed'
        : timeMs <= nowMs + 3600 * 1000
          ? 'estimated'
          : 'predicted';
    return {
      timeTag: new Date(timeMs).toISOString(),
      timeMs,
      kp,
      status,
      dayLabel: dayLabels[dayIdx],
      hourUtc: (idx % 8) * 3,
    };
  });
}

function buildSyntheticOvation(kp: number, now: Date): OvationGridData {
  const points: OvationPoint[] = [];
  const lookup = new Map<string, number>();
  const sub = computeSubsolarPoint(now);
  const midnightLon = sub.lon > 0 ? sub.lon - 180 : sub.lon + 180;
  const ovalCenter = 68.5 - kp * 2.2;
  const ovalWidth = 4.8 + kp * 0.55;
  const peakProb = Math.min(95, 38 + kp * 10.5);

  for (let lat = -88; lat <= 88; lat += 2) {
    if (Math.abs(lat) < 40) continue;
    for (let lon = -180; lon < 180; lon += 3) {
      const gmLat = Math.abs(geographicToGeomagneticLat(lat, lon));
      // Magnetic midnight sector is slightly brighter & slightly further equatorward
      const dLon = ((lon - midnightLon + 540) % 360) - 180;
      const nightFactor = 0.72 + 0.28 * Math.cos((dLon * Math.PI) / 180);
      const localCenter = ovalCenter - 1.6 * Math.cos((dLon * Math.PI) / 180);
      const prob = Math.round(
        peakProb * nightFactor * Math.exp(-0.5 * Math.pow((gmLat - localCenter) / ovalWidth, 2))
      );
      if (prob >= 5) {
        points.push({ lon, lat, prob });
        lookup.set(`${lon}:${lat}`, prob);
      }
    }
  }

  return {
    observationTime: now.toISOString(),
    forecastTime: new Date(now.getTime() + 35 * 60 * 1000).toISOString(),
    points,
    lookup,
  };
}

function serializeCache(payload: SpaceWeatherPayload): string {
  // Store lightweight version without Map (rehydrated on load)
  const { ovation, ...rest } = payload;
  return JSON.stringify({
    ...rest,
    ovation: {
      observationTime: ovation.observationTime,
      forecastTime: ovation.forecastTime,
      points: ovation.points,
    },
  });
}

function deserializeCache(raw: string): SpaceWeatherPayload | null {
  try {
    const parsed = JSON.parse(raw) as Omit<SpaceWeatherPayload, 'ovation'> & {
      ovation: { observationTime: string; forecastTime: string; points: OvationPoint[] };
    };
    const lookup = new Map<string, number>();
    for (const p of parsed.ovation.points) {
      lookup.set(`${Math.round(p.lon)}:${Math.round(p.lat)}`, p.prob);
    }
    return {
      ...parsed,
      ovation: {
        ...parsed.ovation,
        lookup,
      },
    };
  } catch {
    return null;
  }
}

export async function fetchSpaceWeatherData(
  forceRefresh = false
): Promise<SpaceWeatherPayload> {
  const nowMs = Date.now();
  const nowDate = new Date(nowMs);

  if (!forceRefresh && memoryCache && memoryCache.expiresAt > nowMs) {
    return memoryCache.payload;
  }

  if (!forceRefresh && typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as { expiresAt: number; data: string };
        if (parsed.expiresAt > nowMs) {
          const payload = deserializeCache(parsed.data);
          if (payload) {
            memoryCache = { expiresAt: parsed.expiresAt, payload };
            return payload;
          }
        }
      }
    } catch {
      // Ignore localStorage read issues
    }
  }

  // Parallel fetch across NOAA SWPC public JSON feeds
  const [
    scalesRes,
    xray1dRes,
    xray3dRes,
    xray7dRes,
    regionsRes,
    kpObsRes,
    kpForecastRes,
    plasmaRes,
    magRes,
    ovationRes,
  ] = await Promise.allSettled([
    fetchJsonWithTimeout<Record<string, Record<string, { Scale?: string; Text?: string }>>>(
      `${SWPC_BASE}/products/noaa-scales.json`
    ),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/json/goes/primary/xrays-1-day.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/json/goes/primary/xrays-3-day.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/json/goes/primary/xrays-7-day.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/json/solar_regions.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/products/noaa-planetary-k-index.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/products/noaa-planetary-k-index-forecast.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/products/solar-wind/plasma-1-day.json`),
    fetchJsonWithTimeout<unknown[]>(`${SWPC_BASE}/products/solar-wind/mag-1-day.json`),
    fetchJsonWithTimeout<{
      'Observation Time'?: string;
      'Forecast Time'?: string;
      coordinates?: [number, number, number][];
    }>(`${SWPC_BASE}/json/ovation_aurora_latest.json`),
  ]);

  let liveFeedCount = 0;
  const totalFeedCount = 10;

  // 1. X-Ray Flux Series (24H, 3D, 7D)
  const parsed1d =
    xray1dRes.status === 'fulfilled' ? parseGoesXrays(xray1dRes.value, 180) : [];
  if (parsed1d.length > 5) liveFeedCount++;
  const xray24h = parsed1d.length > 5 ? parsed1d : buildFallbackXrays(24, 10, nowMs);

  const parsed3d =
    xray3dRes.status === 'fulfilled' ? parseGoesXrays(xray3dRes.value, 200) : [];
  if (parsed3d.length > 5) liveFeedCount++;
  const xray3d = parsed3d.length > 5 ? parsed3d : buildFallbackXrays(72, 24, nowMs);

  const parsed7d =
    xray7dRes.status === 'fulfilled' ? parseGoesXrays(xray7dRes.value, 220) : [];
  if (parsed7d.length > 5) liveFeedCount++;
  const xray7d = parsed7d.length > 5 ? parsed7d : buildFallbackXrays(168, 48, nowMs);

  const latestPoint = xray24h[xray24h.length - 1];
  const peak24hPoint = xray24h.reduce(
    (best, pt) => (pt.flux > best.flux ? pt : best),
    xray24h[0]
  );
  const latestClass = classifyXrayFlux(latestPoint.flux);
  const peak24hClass = classifyXrayFlux(peak24hPoint.flux);

  // 2. Active Sunspot Regions
  let activeRegions: SunspotRegion[] = [];
  if (regionsRes.status === 'fulfilled' && Array.isArray(regionsRes.value)) {
    const rawRegions = regionsRes.value as Record<string, unknown>[];
    // Find latest observed_date in dataset
    let latestDate = '';
    for (const r of rawRegions) {
      const d = String(r.observed_date ?? '');
      if (d > latestDate) latestDate = d;
    }
    const latestSlice = rawRegions.filter(
      (r) => !latestDate || String(r.observed_date ?? '') === latestDate
    );
    const seen = new Set<string>();
    for (const r of latestSlice) {
      const num = r.region ? `AR${String(r.region).replace(/^AR/i, '')}` : '';
      if (!num || seen.has(num)) continue;
      seen.add(num);
      const mag = String(r.mag_class ?? 'Beta').trim() || 'Beta';
      activeRegions.push({
        region: num,
        location: String(r.location ?? 'N/A'),
        magClass: mag,
        spotCount: Math.max(0, Number(r.number_spots ?? 0) || 0),
        areaMsh: Math.max(0, Number(r.area ?? 0) || 0),
        cProb: Math.max(0, Math.min(99, Number(r.c_flare_probability ?? 10) || 10)),
        mProb: Math.max(0, Math.min(99, Number(r.m_flare_probability ?? 1) || 1)),
        xProb: Math.max(0, Math.min(99, Number(r.x_flare_probability ?? 1) || 1)),
      });
    }
    activeRegions.sort((a, b) => b.mProb + b.xProb * 3 - (a.mProb + a.xProb * 3));
    activeRegions = activeRegions.slice(0, 7);
    if (activeRegions.length > 0) liveFeedCount++;
  }
  if (activeRegions.length === 0) {
    activeRegions = buildFallbackRegions();
  }

  // 3. Planetary Kp-Index (Observed + 3-Day Forecast)
  let currentKp = 4.67;
  let kpTimestamp = nowDate.toISOString();
  if (kpObsRes.status === 'fulfilled' && Array.isArray(kpObsRes.value) && kpObsRes.value.length > 1) {
    // NOAA format can be array of arrays (header row + data rows) or array of objects
    const rows = kpObsRes.value;
    for (let i = rows.length - 1; i >= 1; i--) {
      const row = rows[i];
      if (Array.isArray(row) && row.length >= 2) {
        const kpVal = Number(row[1]);
        if (Number.isFinite(kpVal)) {
          currentKp = kpVal;
          kpTimestamp = String(row[0]).includes('T')
            ? String(row[0])
            : `${String(row[0]).replace(' ', 'T')}Z`;
          liveFeedCount++;
          break;
        }
      } else if (row && typeof row === 'object') {
        const rec = row as Record<string, unknown>;
        const kpVal = Number(rec.Kp ?? rec.kp);
        if (Number.isFinite(kpVal)) {
          currentKp = kpVal;
          kpTimestamp = String(rec.time_tag ?? nowDate.toISOString());
          liveFeedCount++;
          break;
        }
      }
    }
  }

  let kpForecast: KpInterval[] = [];
  if (
    kpForecastRes.status === 'fulfilled' &&
    Array.isArray(kpForecastRes.value) &&
    kpForecastRes.value.length > 1
  ) {
    const startOfTodayUtc = Date.UTC(
      nowDate.getUTCFullYear(),
      nowDate.getUTCMonth(),
      nowDate.getUTCDate(),
      0,
      0,
      0
    );
    const dayLabels: ('Today' | 'Tomorrow' | 'Day 3')[] = ['Today', 'Tomorrow', 'Day 3'];
    const rows = kpForecastRes.value;
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      let rawTime = '';
      let kpVal = NaN;
      let rawStatus = 'predicted';

      if (Array.isArray(row) && row.length >= 3) {
        rawTime = String(row[0]);
        kpVal = Number(row[1]);
        rawStatus = String(row[2] ?? 'predicted').toLowerCase();
      } else if (row && typeof row === 'object') {
        const rec = row as Record<string, unknown>;
        rawTime = String(rec.time_tag ?? '');
        kpVal = Number(rec.kp ?? rec.Kp);
        rawStatus = String(rec.observed ?? 'predicted').toLowerCase();
      }

      if (!rawTime || !Number.isFinite(kpVal)) continue;
      const iso = rawTime.includes('T') ? rawTime : `${rawTime.replace(' ', 'T')}Z`;
      const timeMs = Date.parse(iso);
      if (!Number.isFinite(timeMs)) continue;
      const dayDiff = Math.floor((timeMs - startOfTodayUtc) / 86400000);
      if (dayDiff < 0 || dayDiff > 2) continue;

      const status: KpInterval['status'] =
        rawStatus === 'observed'
          ? 'observed'
          : rawStatus === 'estimated'
            ? 'estimated'
            : 'predicted';

      kpForecast.push({
        timeTag: iso,
        timeMs,
        kp: kpVal,
        status,
        dayLabel: dayLabels[dayDiff],
        hourUtc: new Date(timeMs).getUTCHours(),
      });
    }
    if (kpForecast.length >= 16) {
      kpForecast = kpForecast.slice(0, 24);
      liveFeedCount++;
      // Sync currentKp to latest observed/estimated in forecast if obs feed missed
      const latestObs = [...kpForecast]
        .reverse()
        .find((k) => k.status === 'observed' || k.status === 'estimated');
      if (latestObs && kpObsRes.status !== 'fulfilled') {
        currentKp = latestObs.kp;
        kpTimestamp = latestObs.timeTag;
      }
    } else {
      kpForecast = [];
    }
  }
  if (kpForecast.length === 0) {
    kpForecast = buildFallbackKpForecast(nowMs);
  }

  // 4. Solar Wind Plasma + IMF Bz Telemetry
  let speedKms = 518;
  let densityPcm3 = 7.4;
  let temperatureK = 148000;
  let bzNt = -4.8;
  let btNt = 8.9;
  let windTimestamp = nowDate.toISOString();

  if (plasmaRes.status === 'fulfilled' && Array.isArray(plasmaRes.value) && plasmaRes.value.length > 1) {
    for (let i = plasmaRes.value.length - 1; i >= 1; i--) {
      const row = plasmaRes.value[i];
      if (Array.isArray(row) && row.length >= 4) {
        const d = Number(row[1]);
        const s = Number(row[2]);
        const temp = Number(row[3]);
        if (Number.isFinite(s) && s > 100 && Number.isFinite(d)) {
          densityPcm3 = d;
          speedKms = s;
          temperatureK = Number.isFinite(temp) ? temp : temperatureK;
          windTimestamp = `${String(row[0]).replace(' ', 'T')}Z`;
          liveFeedCount++;
          break;
        }
      }
    }
  }

  if (magRes.status === 'fulfilled' && Array.isArray(magRes.value) && magRes.value.length > 1) {
    for (let i = magRes.value.length - 1; i >= 1; i--) {
      const row = magRes.value[i];
      if (Array.isArray(row) && row.length >= 7) {
        const bz = Number(row[3]);
        const bt = Number(row[6]);
        if (Number.isFinite(bz) && Number.isFinite(bt)) {
          bzNt = bz;
          btNt = bt;
          liveFeedCount++;
          break;
        }
      }
    }
  }

  // 5. NOAA R/S/G Scales Summary
  const kpMeta = classifyKpScale(currentKp);
  let scales: NoaaScalesSummary = {
    rScale: Math.max(latestClass.rScale, peak24hClass.rScale >= 1 ? latestClass.rScale : 0),
    rText: latestClass.rText,
    sScale: 0,
    sText: 'None',
    gScale: kpMeta.gScale,
    gText: kpMeta.gScale > 0 ? kpMeta.label : 'None',
  };

  if (scalesRes.status === 'fulfilled' && scalesRes.value && typeof scalesRes.value === 'object') {
    const curr = scalesRes.value['0'];
    if (curr) {
      const rVal = Number(curr.R?.Scale ?? scales.rScale);
      const sVal = Number(curr.S?.Scale ?? 0);
      const gVal = Number(curr.G?.Scale ?? scales.gScale);
      scales = {
        rScale: Number.isFinite(rVal) ? rVal : scales.rScale,
        rText: curr.R?.Text ?? scales.rText,
        sScale: Number.isFinite(sVal) ? sVal : 0,
        sText: curr.S?.Text ?? 'None',
        gScale: Number.isFinite(gVal) ? gVal : scales.gScale,
        gText: curr.G?.Text ?? scales.gText,
      };
      liveFeedCount++;
    }
  }

  // 6. NOAA OVATION Aurora Probability Grid
  let ovation: OvationGridData | null = null;
  if (
    ovationRes.status === 'fulfilled' &&
    ovationRes.value &&
    Array.isArray(ovationRes.value.coordinates)
  ) {
    const coords = ovationRes.value.coordinates;
    const points: OvationPoint[] = [];
    const lookup = new Map<string, number>();
    for (let i = 0; i < coords.length; i++) {
      const entry = coords[i];
      if (!Array.isArray(entry) || entry.length < 3) continue;
      const rawLon = Number(entry[0]);
      const lat = Number(entry[1]);
      const prob = Number(entry[2]);
      if (!Number.isFinite(rawLon) || !Number.isFinite(lat) || !Number.isFinite(prob)) continue;
      if (prob < 5) continue;
      const lon = rawLon > 180 ? rawLon - 360 : rawLon;
      // Keep every 2nd degree for silky Canvas drawing while preserving full lookup resolution
      if (Math.abs(Math.round(lon)) % 2 === 0 && Math.abs(Math.round(lat)) % 2 === 0) {
        points.push({ lon, lat, prob });
      }
      lookup.set(`${Math.round(lon)}:${Math.round(lat)}`, prob);
    }
    if (points.length > 40) {
      ovation = {
        observationTime: ovationRes.value['Observation Time'] ?? nowDate.toISOString(),
        forecastTime:
          ovationRes.value['Forecast Time'] ??
          new Date(nowMs + 35 * 60 * 1000).toISOString(),
        points,
        lookup,
      };
      liveFeedCount++;
    }
  }
  if (!ovation) {
    ovation = buildSyntheticOvation(currentKp, nowDate);
  }

  const dataSource: SpaceWeatherPayload['dataSource'] =
    liveFeedCount >= 6 ? 'live' : liveFeedCount > 0 ? 'partial' : 'fallback';

  const payload: SpaceWeatherPayload = {
    fetchedAt: nowDate.toISOString(),
    dataSource,
    liveFeedCount,
    totalFeedCount,
    scales,
    latestFlare: {
      flux: latestPoint.flux,
      letter: latestClass.letter,
      label: latestClass.label,
      rScale: scales.rScale,
      rText: scales.rText,
      timestamp: latestPoint.timestamp,
      peak24hFlux: peak24hPoint.flux,
      peak24hLabel: peak24hClass.label,
    },
    xrayByTimeframe: {
      '24H': xray24h,
      '3D': xray3d,
      '7D': xray7d,
    },
    activeRegions,
    currentKp,
    kpTimestamp,
    kpForecast,
    solarWind: {
      speedKms: Math.round(speedKms),
      densityPcm3: Number(densityPcm3.toFixed(1)),
      bzNt: Number(bzNt.toFixed(1)),
      btNt: Number(btNt.toFixed(1)),
      temperatureK: Math.round(temperatureK),
      timestamp: windTimestamp,
    },
    ovation,
  };

  const expiresAt = nowMs + CACHE_TTL_MS;
  memoryCache = { expiresAt, payload };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ expiresAt, data: serializeCache(payload) })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  return payload;
}
