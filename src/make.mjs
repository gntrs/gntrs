// builds every svg in assets/ in gince.tech's look: royal blue and cream, allo, prints in two inks.
// run: node src/readme.mjs (it imports this)
//
// one grid. every picture is drawn on a 1200 wide sheet, so github scales them all by the same amount.
// a row of three cards is three 400 wide sheets placed with no space between them: each card's box sits
// inside its sheet so the three boxes come out equal and 16 apart. every sheet carries its own 16 below,
// so the gap between rows is the same everywhere.
import { readFileSync, writeFileSync } from 'node:fs';

const here = (p) => new URL(`../${p}`, import.meta.url);
const b64 = (p) => readFileSync(here(p)).toString('base64');
const M = JSON.parse(readFileSync(here('src/metrics.json')));

const BLUE = '#2a1fd0';
const CREAM = '#f3efe4';
const THEMES = {
  // night is the site as it opens: blue ground, cream ink. github dark mode gets it
  dark: { g: BLUE, i: CREAM, i2: 'rgba(243,239,228,.8)', line: 'rgba(243,239,228,.28)', pill: CREAM, pillInk: BLUE, edge: CREAM },
  light: { g: CREAM, i: BLUE, i2: 'rgba(42,31,208,.78)', line: 'rgba(42,31,208,.24)', pill: BLUE, pillInk: CREAM, edge: '#fbf9f4' },
};

const SHEET = 1200, R = 20;
const PAD = 56;               // the left and right margin inside a full card
const PAD_PHONE = 44;         // the same on the phone sheets (600 wide)
// github leaves about 7 css px under every row of pictures. so the space under a sheet and the gutter
// between cards are set per size to land on one gap: about 17 px on a desktop column (830 wide, the
// 1200 sheets at 0.69), about 12 px on a 390 phone (600 sheets at 0.6, card sheets at 0.3)
const GAP = { desk: 16, phone: 8 };
const GUTTER = { desk: 26, phone: 40 };

const FACE = `@font-face{font-family:d;src:url(data:font/woff2;base64,${b64('assets/allo-d.woff2')}) format('woff2')}
@font-face{font-family:t;src:url(data:font/woff2;base64,${b64('assets/allo-t.woff2')}) format('woff2')}
.d{font-family:d,ui-rounded,system-ui,sans-serif}.t{font-family:t,system-ui,sans-serif}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// dark becomes blue, light becomes cream, the site's duotone
const DUO = `<filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.165 0.953"/><feFuncG type="table" tableValues="0.122 0.937"/><feFuncB type="table" tableValues="0.816 0.894"/></feComponentTransfer></filter>`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const width = (s, size, f = 'd') => [...s].reduce((w, c) => w + (M[f].adv[c] ?? 1100), 0) * size / M[f].upm;
const art = (file, mime) => `data:${mime};base64,${b64(`src/art/${file}`)}`;

// a sheet: the card box at [bx, bx + bw], 0 to h, and gap of nothing below it
function sheet(w, h, t, body, label, bx = 0, bw = w, gap = w === SHEET ? GAP.desk : GAP.phone) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + gap}" viewBox="0 0 ${w} ${h + gap}" role="img" aria-label="${esc(label)}">
<style>${FACE}</style><defs>${DUO}</defs>
<rect x="${bx}" width="${bw}" height="${h}" rx="${R}" fill="${t.g}"/>
${body}
</svg>`;
}

// a print: a photo in two inks on a paper edge, turned a little
function print(t, href, cx, cy, pw, ph, turn, cls = '', id = '') {
  const e = Math.round(pw * 0.045);
  const pic = id ? `<use href="#${id}" filter="url(#duo)"/>` : `<image href="${href}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice" filter="url(#duo)"/>`;
  return `<g transform="translate(${cx} ${cy})"><g${cls ? ` class="${cls}"` : ''} transform="rotate(${turn})"><rect x="${-pw / 2 - e}" y="${-ph / 2 - e}" width="${pw + e * 2}" height="${ph + e * 2}" rx="4" fill="${t.edge}" stroke="${t.line}"/>${pic}</g></g>`;
}

// ------------------------------------------------------------------ the hero
// his line, a pill that walks from one Love to the next. the prints shuffle like the hero's stack on the site.
const ROWS = [['find what you ', 'Love', ','], ['Love', ' what you do,'], ['and do what you ', 'Love']];
const PRINTS = ['goofy', 'pout', 'finger', 'pull'];

function rows(t, x, y0, size, lead) {
  let out = '', n = 0;
  const pad = size * 0.12;
  ROWS.forEach((row, r) => {
    let cx = x;
    const y = y0 + r * lead;
    for (const seg of row) {
      const w = width(seg, size);
      if (seg === 'Love') {
        const k = n++;
        out += `<text class="d" x="${cx}" y="${y}" font-size="${size}" fill="${t.i}">Love</text>
<g class="love l${k}"><rect x="${cx - pad}" y="${y - size * 0.8}" width="${w + pad * 2}" height="${size * 1.02}" rx="${size * 0.51}" fill="${t.pill}"/>
<text class="d" x="${cx}" y="${y}" font-size="${size}" fill="${t.pillInk}">Love</text></g>`;
      } else if (seg === ',') {
        // the comma steps aside only while the pill sits on the Love before it
        out += `<text class="d cm" x="${cx}" y="${y}" font-size="${size}" fill="${t.i}">,</text>`;
      } else {
        out += `<text class="d" x="${cx}" y="${y}" font-size="${size}" fill="${t.i}" xml:space="preserve">${esc(seg)}</text>`;
      }
      cx += w;
    }
  });
  const css = `.love{opacity:0;animation:love 7.2s cubic-bezier(.22,1,.36,1) infinite}.l0{opacity:1}
.l1{animation-delay:2.4s}.l2{animation-delay:4.8s}
@keyframes love{0%{opacity:0}4%{opacity:1}30%{opacity:1}34%{opacity:0}100%{opacity:0}}
.cm{transform:translateX(${pad * 1.2}px);animation:cm 7.2s cubic-bezier(.22,1,.36,1) infinite}
@keyframes cm{0%{transform:none}4%{transform:translateX(${pad * 1.2}px)}30%{transform:translateX(${pad * 1.2}px)}34%{transform:none}100%{transform:none}}`;
  return { out, css };
}

function stack(t, cx, cy, pw) {
  const ph = pw * 1.25;
  const defs = `<defs>${PRINTS.map((p, k) => `<image id="i${k}" href="${art(`stack-${p}-480.webp`, 'image/webp')}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}"/>`).join('')}</defs>`;
  // two still prints underneath, the top one cycles through all four
  const backs = print(t, '', cx, cy, pw, ph, 4, '', 'i2') + print(t, '', cx, cy, pw, ph, -3, '', 'i3');
  const tops = PRINTS.map((p, k) => print(t, '', cx, cy, pw, ph, 0, `pr p${k}`, `i${k}`)).join('\n');
  const css = `.pr{opacity:0;animation:flick 12s cubic-bezier(.76,0,.24,1) infinite}.p0{opacity:1}
.p1{animation-delay:3s}.p2{animation-delay:6s}.p3{animation-delay:9s}
@keyframes flick{0%{opacity:0;transform:scale(.97)}3%{opacity:1;transform:none}23%{opacity:1;transform:none}27%{opacity:0;transform:translate(${pw * 0.9}px,${-ph * 0.08}px) rotate(14deg)}100%{opacity:0}}`;
  return { out: defs + backs + tops, css };
}

// the print column, shared by the hero and workflow so the two pictures stand on one axis
const COL_X = SHEET - PAD - 150;

function hero(t, phone) {
  const label = 'Gintaras Žilinskas, gince. 17, vilnius. find what you Love, Love what you do, and do what you Love.';
  if (!phone) {
    const H = 455;
    const r = rows(t, PAD, 230, 66, 80), s = stack(t, COL_X, H / 2, 224);
    return sheet(SHEET, H, t, `<style>${r.css}${s.css}</style>
<text class="t" x="${PAD}" y="${PAD + 26}" font-size="24" fill="${t.i}">Gintaras Žilinskas</text>
<text class="t" x="${PAD}" y="${PAD + 58}" font-size="20" fill="${t.i2}">gince · vilnius · 17</text>
${r.out}
${s.out}`, label);
  }
  const W = 600, H = 740;
  const r = rows(t, PAD_PHONE, 556, 46, 58), s = stack(t, W / 2, 300, 200);
  return sheet(W, H, t, `<style>${r.css}${s.css}</style>
<text class="t" x="${PAD_PHONE}" y="${PAD_PHONE + 24}" font-size="24" fill="${t.i}">Gintaras Žilinskas</text>
<text class="t" x="${PAD_PHONE}" y="${PAD_PHONE + 56}" font-size="20" fill="${t.i2}">gince · vilnius · 17</text>
${s.out}
${r.out}`, label);
}

// ------------------------------------------------------------------ workflow, the main thing
// the marmot from the repo's readme as a print, and a pill that walks the chain like the Love pill
const CHAIN = ['/cook', 'build', '/review', '/ship'];

function chain(t, x0, y, fs) {
  const gap = fs * 0.5, arrow = width('→', fs, 't');
  let cx = x0, out = '', css = '';
  const step = 1.6, total = step * CHAIN.length;
  CHAIN.forEach((c, k) => {
    const w = width(c, fs, 't') + fs * 1.3, h = fs * 1.7;
    const box = (fill, ink, stroke) => `<rect x="${cx}" y="${y - h * 0.68}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>
<text class="t" x="${cx + fs * 0.65}" y="${y}" font-size="${fs}" fill="${ink}">${esc(c)}</text>`;
    out += box('none', t.i, t.line) + `<g class="ch c${k}">${box(t.pill, t.pillInk)}</g>`;
    cx += w;
    if (k < CHAIN.length - 1) { out += `<text class="t" x="${cx + gap + arrow / 2}" y="${y}" font-size="${fs}" text-anchor="middle" fill="${t.i2}">→</text>`; cx += gap * 2 + arrow; }
    css += `.c${k}{animation-delay:${(k * step).toFixed(1)}s}`;
  });
  const on = 100 / CHAIN.length;
  css = `.ch{opacity:0;animation:ch ${total}s cubic-bezier(.22,1,.36,1) infinite}.c0{opacity:1}${css}
@keyframes ch{0%{opacity:0}3%{opacity:1}${(on - 2).toFixed(1)}%{opacity:1}${on.toFixed(1)}%{opacity:0}100%{opacity:0}}`;
  return { out, css, end: cx };
}

function workflow(t, phone) {
  const label = 'workflow: let him (agent) /cook. /cook, build, /review, /ship. skills for claude code that plan, build, review themselves and stop for your yes';
  const cook = art('let-him-cook.jpg', 'image/jpeg');
  if (!phone) {
    const H = 455;
    const b = 197;  // the title's baseline: the block (title, line, chain) sits centred in the card
    const c = chain(t, PAD, b + 134, 26);
    return sheet(SHEET, H, t, `<style>${c.css}</style>
<text class="d" x="${PAD - 6}" y="${b}" font-size="120" fill="${t.i}">workflow</text>
<text class="t" x="${PAD}" y="${b + 54}" font-size="32" fill="${t.i2}">let him (agent) /cook</text>
${c.out}
${print(t, cook, COL_X, H / 2, 280 * 437 / 640, 280, 3)}`, label);
  }
  const W = 600, H = 640;
  const c = chain(t, PAD_PHONE, 566, 23);
  return sheet(W, H, t, `<style>${c.css}</style>
${print(t, cook, W / 2, 196, 250 * 437 / 640, 250, -3)}
<text class="d" x="${PAD_PHONE - 4}" y="440" font-size="100" fill="${t.i}">workflow</text>
<text class="t" x="${PAD_PHONE}" y="490" font-size="30" fill="${t.i2}">let him (agent) /cook</text>
${c.out}`, label);
}

// ------------------------------------------------------------------ based collective, beGraphic, Timo: three equal cards
export const JOBS = [
  { id: 'based', href: 'https://basedcollective.ai', title: ['based collective'], phone: ['based collective'], lines: ['did some work. everywhere'], pic: ['based-ht-800.webp', 'image/webp', 'figure'] },
  { id: 'begraphic', href: 'https://begraphic.dev', title: ['beGraphic'], phone: ['beGraphic'], lines: ['deving... cooking... creating...'], pic: ['begraphic.svg', 'image/svg+xml'] },
  { id: 'timo', href: 'https://timohelps.com', title: ['Timo'], phone: ['Timo'], lines: ['ai speech companion for kids', 'my own app. paying users'], pic: ['timo-2d.png', 'image/png'] },
];

function job(t, j, k, phone) {
  const H = phone ? 452 : 366;
  // where this card's box sits inside its 400 wide sheet, so the three boxes are equal and GAP apart
  const g = phone ? GUTTER.phone : GUTTER.desk, bw = (SHEET - 2 * g) / 3;
  const bx = k * (bw + g) - k * (SHEET / 3);
  const P = phone ? 44 : PAD, x = bx + P;
  const [file, mime, kind] = j.pic;
  const S = phone ? bw - P * 2 : 120;
  const pic = `<clipPath id="c"><rect x="${x}" y="${P}" width="${S}" height="${S}" rx="${phone ? 22 : 18}"/></clipPath>
<rect x="${x}" y="${P}" width="${S}" height="${S}" rx="${phone ? 22 : 18}" fill="${t.edge}"/>
<image href="${art(file, mime)}" x="${x}" y="${kind === 'figure' ? P - S * 0.06 : P}" width="${S}" height="${kind === 'figure' ? S * 1.25 : S}" preserveAspectRatio="xMidYMin slice" clip-path="url(#c)" filter="url(#duo)"/>
<rect x="${x + 0.5}" y="${P + 0.5}" width="${S - 1}" height="${S - 1}" rx="${phone ? 22 : 18}" fill="none" stroke="${t.i}" stroke-opacity=".35"/>`;
  const body = phone
    ? `${pic}
<text class="d" x="${x - 2}" y="${P + S + 64}" font-size="${Math.floor(Math.min(...JOBS.map((o) => (bw - 2 * P) / width(o.phone[0], 1))))}" fill="${t.i}">${esc(j.phone[0])}</text>`
    : `${pic}
<text class="d" x="${x - 2}" y="${P + S + 70}" font-size="38" fill="${t.i}">${esc(j.title[0])}</text>
${j.lines.map((l, n) => `<text class="t" x="${x}" y="${P + S + 110 + n * 28}" font-size="19" fill="${t.i2}">${esc(l)}</text>`).join('')}`;
  return sheet(SHEET / 3, H, t, body, `${j.title[0]}: ${j.lines.join(' ')}`, bx, bw);
}

// ------------------------------------------------------------------ write
const out = (name, s) => writeFileSync(here(`assets/${name}.svg`), s);
for (const [mode, t] of Object.entries(THEMES)) {
  out(`hero-${mode}`, hero(t, false));
  out(`hero-phone-${mode}`, hero(t, true));
  out(`workflow-${mode}`, workflow(t, false));
  out(`workflow-phone-${mode}`, workflow(t, true));
  JOBS.forEach((j, k) => { out(`job-${j.id}-${mode}`, job(t, j, k, false)); out(`job-${j.id}-phone-${mode}`, job(t, j, k, true)); });
}
