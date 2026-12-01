/* Idea 1795996134547-9kqgaj: "Diamonds Diamonds Diamonds".
   Page-only demo. This file owns all of its state and never touches the
   shared registry, navigation, component library or global styles. */
import { useEffect, useMemo, useState } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Card, PageHead, SectionTitle, StatTile, PillButton,
  Switch, Button, CodeBlock, useIcons
} from './shared.js';

const ROUTE = '/ideas/id1795996134547-9kqgaj';

const PATTERNS = [
  { value: 'lattice', label: 'Lattice', icon: 'layout-grid' },
  { value: 'checker', label: 'Checker', icon: 'grid-2x2' },
  { value: 'burst', label: 'Burst', icon: 'sparkles' },
  { value: 'cascade', label: 'Cascade', icon: 'waves' }
];

const DENSITIES = [
  { value: 'airy', label: 'Airy', count: 36, gap: 18, minHeight: 300 },
  { value: 'balanced', label: 'Balanced', count: 64, gap: 12, minHeight: 380 },
  { value: 'dense', label: 'Dense', count: 100, gap: 8, minHeight: 460 }
];

const PALETTES = [
  { value: 'aurora', label: 'Aurora', swatches: ['#efbcd5', '#c22887', '#bcd5ef', '#bcefd5'] },
  { value: 'ice', label: 'Ice', swatches: ['#dceeff', '#bcd5ef', '#bcefd5', '#ffffff'] },
  { value: 'ember', label: 'Ember', swatches: ['#efdfbc', '#efbcd5', '#c22887', '#ffe8cc'] },
  { value: 'mono', label: 'Mono', swatches: ['#ffffff', '#b8b8c2', '#6f6f7d', '#383844'] }
];

const DEFAULTS = {
  pattern: 'lattice',
  tileSize: 48,
  density: 'balanced',
  rotation: 0,
  palette: 'aurora',
  sparkle: true,
  seed: 1,
  highlights: []
};

function noise(index, seed) {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function colorIndexFor(pattern, index, count, seed, swatchCount) {
  const columns = 8;
  const row = Math.floor(index / columns);
  const col = index % columns;
  const jitter = Math.floor(noise(index, seed) * swatchCount);
  if (pattern === 'checker') return (row + col) % 2 === 0 ? 0 : Math.min(2, swatchCount - 1);
  if (pattern === 'burst') {
    const center = (count - 1) / 2;
    const distance = Math.abs(index - center) / Math.max(1, count / 2);
    return Math.min(swatchCount - 1, Math.floor(distance * swatchCount) + (seed % 2));
  }
  if (pattern === 'cascade') return (row + Math.floor(col / 2) + jitter + seed) % swatchCount;
  return (row + col + seed) % swatchCount;
}

export function Idea1795996134547Page() {
  const [pattern, setPattern] = useState(DEFAULTS.pattern);
  const [tileSize, setTileSize] = useState(DEFAULTS.tileSize);
  const [density, setDensity] = useState(DEFAULTS.density);
  const [rotation, setRotation] = useState(DEFAULTS.rotation);
  const [palette, setPalette] = useState(DEFAULTS.palette);
  const [sparkle, setSparkle] = useState(DEFAULTS.sparkle);
  const [seed, setSeed] = useState(DEFAULTS.seed);
  const [highlights, setHighlights] = useState(DEFAULTS.highlights);

  /* Every state change re-runs this hook so Lucide icons inside freshly
     rendered pills, buttons and chevrons keep their SVGs after clicks. */
  useIcons([pattern, tileSize, density, rotation, palette, sparkle, seed, highlights]);

  useEffect(() => {
    document.title = 'Diamonds Diamonds Diamonds - sandUI idea demo';
  }, []);

  const densityConfig = DENSITIES.find(item => item.value === density) || DENSITIES[1];
  const activePalette = PALETTES.find(item => item.value === palette) || PALETTES[0];
  const safeSize = Number.isFinite(tileSize) ? Math.max(28, Math.min(88, tileSize)) : DEFAULTS.tileSize;
  const safeRotation = Number.isFinite(rotation) ? Math.max(-45, Math.min(45, rotation)) : 0;

  const tiles = useMemo(() => Array.from({ length: densityConfig.count }, (_, index) => ({
    index,
    color: activePalette.swatches[colorIndexFor(pattern, index, densityConfig.count, seed, activePalette.swatches.length)],
    tilt: Math.round(noise(index, seed + 7) * 8 - 4),
    glow: 0.4 + noise(index, seed + 13) * 0.55
  })), [densityConfig.count, activePalette, pattern, seed]);

  const toggleTile = index => {
    setHighlights(previous => previous.includes(index)
      ? previous.filter(item => item !== index)
      : previous.concat(index));
  };
  const stepRotation = delta => {
    setRotation(previous => {
      const current = Number.isFinite(previous) ? previous : 0;
      return Math.max(-45, Math.min(45, current + delta));
    });
  };
  const shuffle = () => {
    setSeed(previous => (Number.isFinite(previous) ? previous : 0) + 1);
  };
  const reset = () => {
    setPattern(DEFAULTS.pattern);
    setTileSize(DEFAULTS.tileSize);
    setDensity(DEFAULTS.density);
    setRotation(DEFAULTS.rotation);
    setPalette(DEFAULTS.palette);
    setSparkle(DEFAULTS.sparkle);
    setSeed(DEFAULTS.seed);
    setHighlights([]);
  };

  const stageStyle = {
    minHeight: densityConfig.minHeight + 'px',
    background: 'radial-gradient(circle at 50% 50%, rgba(239,188,213,0.12), rgba(0,0,0,0) 68%)'
  };
  const latticeStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(' + safeSize + 'px, 1fr))',
    justifyItems: 'center',
    gap: densityConfig.gap + 'px',
    transform: 'rotate(' + safeRotation + 'deg) scale(0.9)',
    transformOrigin: 'center center'
  };

  const codePreview = [
    '<div class="diamond-lattice" style="transform: rotate(' + safeRotation + 'deg)">',
    '  <!-- ' + pattern + ' / ' + densityConfig.label.toLowerCase() + ' / seed ' + seed + ' -->',
    '  <button style="width: ' + safeSize + 'px; height: ' + safeSize + 'px;',
    '                 clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);',
    '                 background: ' + activePalette.swatches[0] + '">',
    '    ' + (sparkle ? '✦' : '<!-- sparkle off -->'),
    '  </button>',
    '</div>'
  ].join('\n');

  return html`
    <div class="spa-page space-y-6">
      <${PageHead}
        eyebrow="Idea 1795996134547 / Demo only"
        title="Diamonds Diamonds Diamonds"
        description="A local, interactive diamond lattice you can reshape, rotate, recolor and shuffle without changing anything outside this page."
        icon="gem"
        breadcrumb=${[{ label: 'Ideas' }, { label: 'Diamonds Diamonds Diamonds' }]}
      />

      <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">
        <div class="space-y-5 min-w-0">
          <${Card} class="p-5 space-y-4">
            <${SectionTitle}
              title="Diamond stage"
              hint="Click any diamond to mark it. Use the controls to rebuild the mosaic."
              icon="gem"
              action=${html`
                <div class="flex flex-wrap gap-2">
                  <${Button} icon="shuffle" size="sm" onClick=${shuffle}>Shuffle</${Button}>
                  <${Button} icon="rotate-ccw" variant="outline" size="sm" onClick=${reset}>Reset</${Button}>
                </div>
              `}
            />
            <div class="rounded-2xl border border-sand-border bg-black overflow-hidden">
              <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-sand-border bg-sand-surface">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-[#efbcd5]"></span>
                  <span class="w-2 h-2 rounded-full bg-[#efdfbc]"></span>
                  <span class="w-2 h-2 rounded-full bg-[#bcefd5]"></span>
                  <span class="text-[13px] font-mono text-sand-muted ml-2">diamonds.lattice</span>
                </div>
                <span class="text-[13px] font-mono text-sand-muted">${pattern} · seed ${seed}</span>
              </div>
              <div class="p-4 sm:p-6 overflow-hidden" style=${stageStyle}>
                <div class="w-full" style=${latticeStyle}>
                  ${tiles.map(tile => {
                    const isHighlighted = highlights.includes(tile.index);
                    return html`
                      <button
                        key=${tile.index}
                        type="button"
                        title=${isHighlighted ? 'Clear highlight' : 'Highlight diamond'}
                        aria-label=${'Toggle highlight on diamond ' + (tile.index + 1)}
                        aria-pressed=${isHighlighted ? 'true' : 'false'}
                        onClick=${() => toggleTile(tile.index)}
                        class=${'relative p-0 border-0 rounded-none transition duration-200 hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus:ring-2 focus:ring-white/70 cursor-pointer ' + (isHighlighted ? 'brightness-125' : '')}
                        style=${{
                          width: safeSize + 'px',
                          height: safeSize + 'px',
                          clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                          backgroundColor: tile.color,
                          opacity: isHighlighted ? 1 : 0.72 + tile.glow * 0.28,
                          transform: 'rotate(' + tile.tilt + 'deg)'
                        }}
                      >
                        ${sparkle
                          ? html`<span
                              class="absolute inset-0 flex items-center justify-center text-white text-[13px] leading-none pointer-events-none"
                              style=${{ opacity: tile.glow, textShadow: '0 0 8px rgba(255,255,255,0.9)' }}
                            >✦</span>`
                          : null}
                      </button>
                    `;
                  })}
                </div>
              </div>
            </div>
          </${Card}>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Pattern controls" hint="These settings are local component state, not app settings." icon="sliders-horizontal" />
            <div class="space-y-4">
              <div class="space-y-2">
                <div class="text-[13px] text-sand-muted">Pattern</div>
                <div class="flex flex-wrap gap-2">
                  ${PATTERNS.map(item => html`
                    <${PillButton}
                      key=${item.value}
                      active=${pattern === item.value}
                      ariaLabel=${item.label + ' pattern'}
                      onClick=${() => setPattern(item.value)}
                    >
                      <span class="inline-flex items-center gap-1.5"><${Icon} name=${item.icon} class="w-3.5 h-3.5" />${item.label}</span>
                    </${PillButton}>
                  `)}
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-[13px] text-sand-muted">Density</div>
                <div class="flex flex-wrap gap-2">
                  ${DENSITIES.map(item => html`
                    <${PillButton}
                      key=${item.value}
                      active=${density === item.value}
                      ariaLabel=${item.label + ' density'}
                      onClick=${() => setDensity(item.value)}
                    >${item.label} · ${item.count}</${PillButton}>
                  `)}
                </div>
              </div>

              <label class="block space-y-2">
                <span class="flex items-center justify-between text-[13px] text-sand-muted">
                  <span>Tile size</span>
                  <span class="font-mono text-white">${safeSize}px</span>
                </span>
                <input
                  type="range"
                  min="28"
                  max="88"
                  step="4"
                  value=${safeSize}
                  onInput=${event => setTileSize(Number(event.currentTarget.value) || DEFAULTS.tileSize)}
                  class="sand-range w-full"
                  aria-label="Diamond tile size"
                />
              </label>

              <div class="space-y-2">
                <div class="flex items-center justify-between text-[13px] text-sand-muted">
                  <span>Lattice rotation</span>
                  <span class="font-mono text-white">${safeRotation}°</span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    title="Rotate left"
                    aria-label="Rotate diamond lattice left"
                    onClick=${() => stepRotation(-5)}
                    class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer"
                  ><${Icon} name="chevron-left" class="w-3.5 h-3.5" /></button>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="5"
                    value=${safeRotation}
                    onInput=${event => setRotation(Number(event.currentTarget.value) || 0)}
                    class="sand-range flex-1"
                    aria-label="Diamond lattice rotation"
                  />
                  <button
                    type="button"
                    title="Rotate right"
                    aria-label="Rotate diamond lattice right"
                    onClick=${() => stepRotation(5)}
                    class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer"
                  ><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          </${Card}>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Generated snippet" hint="A small CSS/SVG-style sketch of the current tile." icon="code-2" />
            <${CodeBlock} code=${codePreview} filename="diamonds.css" language="css" />
          </${Card}>
        </div>

        <div class="space-y-5 min-w-0">
          <div class="grid grid-cols-2 gap-3">
            <${StatTile} label="Diamonds" value=${tiles.length} icon="gem" accent="petal" />
            <${StatTile} label="Marked" value=${highlights.length} icon="sparkles" accent="lavender" />
            <${StatTile} label="Rotation" value=${safeRotation + '°'} icon="rotate-ccw" accent="sky" />
            <${StatTile} label="Palette" value=${activePalette.label} icon="palette" accent="mint" />
          </div>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Palette" hint="Four local swatches per palette." icon="palette" />
            <div class="grid grid-cols-2 gap-2">
              ${PALETTES.map(item => html`
                <button
                  key=${item.value}
                  type="button"
                  title=${item.label + ' palette'}
                  aria-label=${item.label + ' palette'}
                  aria-pressed=${palette === item.value ? 'true' : 'false'}
                  onClick=${() => setPalette(item.value)}
                  class=${'flex items-center gap-2 p-2.5 rounded-xl border text-left transition ' + (palette === item.value ? 'theme-card-gradient border-sand-borderHover' : 'bg-black border-sand-border hover:border-sand-borderHover')}
                >
                  <span class="flex -space-x-1">
                    ${item.swatches.map((color, index) => html`
                      <span
                        key=${index}
                        class="w-3 h-3 rounded-full border border-sand-border"
                        style=${{ backgroundColor: color }}
                      ></span>
                    `)}
                  </span>
                  <span class="text-[13px] font-semibold text-white truncate">${item.label}</span>
                </button>
              `)}
            </div>
          </${Card}>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Sparkle" hint="Toggle glints across the lattice." icon="sparkles" />
            <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-black border border-sand-border">
              <div>
                <div class="text-[13px] font-semibold text-white">Sparkle glints</div>
                <div class="text-[13px] text-sand-muted">${sparkle ? 'Visible on every diamond' : 'Hidden for a flatter facet'}</div>
              </div>
              <${Switch} id="diamond-sparkle" checked=${sparkle} label="Sparkle glints" onChange=${setSparkle} />
            </div>
          </${Card}>

          <${Card} class="p-5 space-y-3">
            <${SectionTitle} title="Demo scope" hint="Isolated by design." icon="info" />
            <p class="text-[13px] text-sand-secondary leading-relaxed">
              This is a page-only demo at <code class="font-mono text-white">${ROUTE}</code>.
              All data, state and controls live in this file; shared UI, navigation and global styles are unchanged.
            </p>
            <div class="flex flex-wrap gap-2 text-[13px] font-mono text-sand-muted">
              <span>idea: <span class="text-white">1795996134547-9kqgaj</span></span>
              <span>registry: <span class="text-white">untouched</span></span>
            </div>
          </${Card}>
        </div>
      </div>
    </div>
  `;
}
