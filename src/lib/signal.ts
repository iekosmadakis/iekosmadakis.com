/**
 * Build-time generative SVG for the Signal design.
 * Everything here runs during `astro build`; the browser only receives finished path data.
 */

/** FNV-1a 32-bit string hash: a stable seed per name. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: tiny deterministic PRNG, plenty for visuals. */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const r1 = (n: number) => Math.round(n * 10) / 10;

export interface WaveformOptions {
  seed?: string;
  width?: number;
  height?: number;
  samples?: number;
  cycles?: number;
}

/**
 * The hero figure: a noisy input that settles into a clean periodic signal,
 * i.e. "turning research concepts into practical, reliable systems".
 * Returns path data in a `0 0 width height` viewBox.
 */
export function waveform({
  seed = 'ioannis-e-kosmadakis',
  width = 1200,
  height = 200,
  samples = 320,
  cycles = 7,
}: WaveformOptions = {}): string {
  const rand = prng(hashString(seed));
  const knots = Array.from({ length: 96 }, () => rand() * 2 - 1);
  const valueNoise = (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = knots[i % knots.length];
    const b = knots[(i + 1) % knots.length];
    const u = (1 - Math.cos(f * Math.PI)) / 2;
    return a * (1 - u) + b * u;
  };

  const mid = height / 2;
  const amp = height * 0.4;
  const points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const noise = 0.55 * valueNoise(t * 46) + 0.45 * (rand() * 2 - 1);
    const clean = Math.sin(t * cycles * Math.PI * 2 - Math.PI / 2) * 0.92;
    const m = smoothstep(0.26, 0.74, t);
    // The noisy part loses energy as it "settles" so the hand-off reads as filtering.
    const y = mid - amp * ((1 - m) * noise * (1 - 0.35 * t) + m * clean);
    // One viewBox unit is about one CSS pixel here, so whole numbers are precise enough.
    points.push(`${Math.round(t * width)} ${Math.round(y)}`);
  }
  // Implicit lineto: "M x0 y0 x1 y1 ..." is valid SVG and saves a byte per point.
  return `M${points.join(' ')}`;
}

/** Standard normal CDF, via the Abramowitz–Stegun approximation of erf (error below 2e-7). */
const normalCdf = (x: number) => {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf =
    1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return x >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
};

export interface GlowStroke {
  width: number;
  opacity: number;
}

export interface GlowOptions {
  /** Width of the line that glows, in viewBox units. */
  lineWidth: number;
  /** Spread of the glow: the standard deviation of the Gaussian blur it imitates. */
  sigma: number;
  steps?: number;
  /** Multiplies every opacity, for a glow brighter than one blurred line. */
  gain?: number;
}

/**
 * A glow without an SVG filter: wider, fainter copies of a line, drawn under it, that step
 * down the way a Gaussian blur of the line fades. Filters render off screen, and some GPU
 * renderers leave garbage there (Firefox on Android did, under the hero trace); plain strokes
 * draw the same everywhere. Returns the copies widest first.
 */
export function glowStrokes({ lineWidth, sigma, steps = 6, gain = 1 }: GlowOptions): GlowStroke[] {
  const half = lineWidth / 2;
  // Opacity of the blurred line at distance d from its centre.
  const alpha = (d: number) => normalCdf((d + half) / sigma) - normalCdf((d - half) / sigma);
  const edge = alpha(half);
  // How far out the blur stays above an opacity (it only falls beyond the line's edge).
  const reach = (target: number) => {
    let lo = half;
    let hi = half + 8 * sigma;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (alpha(mid) > target) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  // Equal steps of opacity; the outermost band ends where the blur is down to a quarter step.
  const level = (band: number) => (edge * (steps - band + 0.5)) / steps;
  const strokes: GlowStroke[] = [];
  for (let band = steps; band >= 1; band--) {
    const radius = reach((edge * Math.max(steps - band, 0.25)) / steps);
    // Copies stack, so each adds just enough over the ones wider than it to reach its band's level.
    const below = band === steps ? 0 : level(band + 1);
    const opacity = (1 - (1 - level(band)) / (1 - below)) * gain;
    strokes.push({ width: Math.round(radius * 20) / 10, opacity: Math.round(opacity * 1e4) / 1e4 });
  }
  return strokes;
}

/**
 * A service's channel glyph in a `0 0 120 24` viewBox: a square wave (workflows that switch
 * cleanly), a pulse train (events worth an alert) or a sine (a steady build).
 */
export function glyph(kind: 'square' | 'pulse' | 'sine'): string {
  const hi = 5;
  const lo = 19;
  if (kind === 'square') {
    let d = `M0 ${lo}`;
    for (let x = 10; x < 120; x += 20) d += `H${x}V${hi}H${Math.min(x + 10, 120)}V${lo}`;
    return `${d}H120`;
  }
  if (kind === 'pulse') {
    let d = `M0 ${lo}`;
    for (const x of [14, 22, 52, 86, 94, 102]) d += `H${x}V${hi}H${x + 2.5}V${lo}`;
    return `${d}H120`;
  }
  const points: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i * 2;
    points.push(`${x} ${r1(12 - 7 * Math.sin((x / 120) * Math.PI * 2 * 2.5))}`);
  }
  return `M${points.join(' ')}`;
}

/** Frequency ratios that give pleasant, clearly distinct Lissajous figures. */
const RATIOS: ReadonlyArray<readonly [number, number]> = [
  [3, 2],
  [5, 4],
  [3, 4],
  [1, 2],
  [5, 6],
  [2, 3],
  [4, 5],
  [1, 3],
  [3, 5],
];

/** Phase offsets as eighths of π. 0, π/2 and π are skipped: they collapse some ratios into lines. */
const PHASE_EIGHTHS = [1, 2, 3, 5, 6, 7];

const PHASE_LABEL: Record<number, string> = {
  1: 'π/8',
  2: 'π/4',
  3: '3π/8',
  5: '5π/8',
  6: '3π/4',
  7: '7π/8',
};

export interface Lissajous {
  d: string;
  a: number;
  b: number;
  phase: string;
}

/**
 * A Lissajous figure is "degenerate" (an open curve traced back and forth) when some instant t0
 * is a turning point of both axes, i.e. cos(b·t0) = 0 and cos(a·t0 + δ) = 0. For δ = kπ/8 and
 * coprime a, b that reduces to k·b/8 − b/2 + a/2 being an integer.
 */
const isDegenerate = (a: number, b: number, eighths: number) => {
  const v = (eighths * b) / 8 - b / 2 + a / 2;
  return Math.abs(v - Math.round(v)) < 1e-9;
};

/**
 * An oscilloscope "signature" for each project: x = sin(a·t + δ), y = sin(b·t).
 * The ratio and phase come from a hash of the project's slug; `taken` keeps the
 * figures on one page distinct.
 */
export function lissajous(seed: string, taken: Set<string> = new Set(), size = 100, samples = 260): Lissajous {
  const h = hashString(seed);
  let ratioIndex = h % RATIOS.length;
  while (taken.has(RATIOS[ratioIndex].join(':')) && taken.size < RATIOS.length) {
    ratioIndex = (ratioIndex + 1) % RATIOS.length;
  }
  const [a, b] = RATIOS[ratioIndex];
  taken.add(`${a}:${b}`);
  // Start from the hashed phase and step to the next one until the figure is a closed curve.
  let phaseIndex = (h >>> 8) % PHASE_EIGHTHS.length;
  for (let tries = 0; tries < PHASE_EIGHTHS.length && isDegenerate(a, b, PHASE_EIGHTHS[phaseIndex]); tries++) {
    phaseIndex = (phaseIndex + 1) % PHASE_EIGHTHS.length;
  }
  const eighths = PHASE_EIGHTHS[phaseIndex];
  const delta = (eighths / 8) * Math.PI;

  const c = size / 2;
  const radius = size * 0.42;
  const points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = c + radius * Math.sin(a * t + delta);
    const y = c - radius * Math.sin(b * t);
    points.push(`${r1(x)} ${r1(y)}`);
  }
  return { d: `M${points.join(' ')}Z`, a, b, phase: PHASE_LABEL[eighths] };
}

/** Lissajous signatures for a list of slugs, all distinct from each other. */
export function signatures(slugs: string[]): Map<string, Lissajous> {
  const taken = new Set<string>();
  return new Map(slugs.map((slug) => [slug, lissajous(slug, taken)]));
}

/** A flat trace with one small blip: the 404 page's "signal lost". */
export function flatline({ width = 1200, height = 120 } = {}): string {
  const mid = height / 2;
  const blipAt = width * 0.38;
  const pts: Array<[number, number]> = [
    [0, mid],
    [blipAt - 24, mid],
    [blipAt - 12, mid - height * 0.18],
    [blipAt, mid + height * 0.32],
    [blipAt + 10, mid - height * 0.42],
    [blipAt + 20, mid + height * 0.12],
    [blipAt + 30, mid],
    [width, mid],
  ];
  return `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' ')}`;
}
