// builds every svg in assets/ from gince.tech's home page: royal blue and cream, allo, prints in two inks.
// run: node src/make.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const here = (p) => new URL(`../${p}`, import.meta.url);
const SITE = new URL('file:///Users/gince/repos/ginceweb/public/');
const b64 = (u) => readFileSync(u).toString('base64');
const M = JSON.parse(readFileSync(here('src/metrics.json')));

const BLUE = '#2a1fd0';
const CREAM = '#f3efe4';
const THEMES = {
  // night is the site as it opens: blue ground, cream ink. github dark mode gets it
  dark: { g: BLUE, i: CREAM, i2: 'rgba(243,239,228,.84)', line: 'rgba(243,239,228,.26)', pill: CREAM, pillInk: BLUE, edge: CREAM, tile: CREAM },
  light: { g: CREAM, i: BLUE, i2: 'rgba(42,31,208,.8)', line: 'rgba(42,31,208,.22)', pill: BLUE, pillInk: CREAM, edge: '#fbf9f4', tile: '#fbf9f4' },
};

const FACE = `@font-face{font-family:d;src:url(data:font/woff2;base64,${b64(here('assets/allo-d.woff2'))}) format('woff2')}
@font-face{font-family:t;src:url(data:font/woff2;base64,${b64(here('assets/allo-t.woff2'))}) format('woff2')}
.d{font-family:d,ui-rounded,system-ui,sans-serif}.t{font-family:t,system-ui,sans-serif}
.m{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;letter-spacing:.04em}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// dark becomes blue, light becomes cream, the site's duotone
const DUO = `<filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.165 0.953"/><feFuncG type="table" tableValues="0.122 0.937"/><feFuncB type="table" tableValues="0.816 0.894"/></feComponentTransfer></filter>`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const width = (s, size, f = 'd') => [...s].reduce((w, c) => w + (M[f].adv[c] ?? 1100), 0) * size / M[f].upm;
const img = (file, mime) => `data:${mime};base64,${b64(new URL(file, SITE))}`;
const svg = (w, h, t, body, label) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>${FACE}</style><defs>${DUO}</defs>
<rect width="${w}" height="${h}" rx="18" fill="${t.g}"/>
${body}
</svg>`;

// ------------------------------------------------------------------ the hero
// his line, the three Loves, a pill that walks from one Love to the next. the prints shuffle like the hero's stack.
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
  // one pill at a time, 2.4 s each, an ease that lands soft
  const css = `.love{opacity:0;animation:love 7.2s cubic-bezier(.25,1,.5,1) infinite}.l0{opacity:1}
.l1{animation-delay:2.4s}.l2{animation-delay:4.8s}
@keyframes love{0%{opacity:0;transform:translateY(6px)}4%{opacity:1;transform:none}30%{opacity:1;transform:none}34%{opacity:0;transform:translateY(-6px)}100%{opacity:0}}
.love{transform-box:fill-box;transform-origin:center}
.cm{transform:translateX(${pad * 1.2}px);animation:cm 7.2s cubic-bezier(.25,1,.5,1) infinite}
@keyframes cm{0%{transform:none}4%{transform:translateX(${pad * 1.2}px)}30%{transform:translateX(${pad * 1.2}px)}34%{transform:none}100%{transform:none}}`;
  return { out, css };
}

function stack(t, cx, cy, pw) {
  const ph = pw * 1.25, e = pw * 0.045;
  const tilt = [-4, 3, -1.5, 5];
  // the backs: the two prints under the top one, still. the top print cycles through all four
  let out = `<defs>${PRINTS.map((p, k) => `<image id="i${k}" href="${img(`media/stack-${p}-480.webp`, 'image/webp')}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}"/>`).join('')}</defs>`;
  [[2, 7], [3, -6]].forEach(([p, r], k) => {
    out += `<g transform="translate(${cx} ${cy}) rotate(${r})"><rect x="${-pw / 2 - e}" y="${-ph / 2 - e}" width="${pw + e * 2}" height="${ph + e * 2}" rx="4" fill="${t.edge}" stroke="${t.line}"/>
<use href="#i${p}" filter="url(#duo)" opacity="${k ? 1 : 0.9}"/></g>`;
  });
  PRINTS.forEach((p, k) => {
    out += `<g transform="translate(${cx} ${cy})"><g class="pr p${k}" style="--r:${tilt[k]}deg"><rect x="${-pw / 2 - e}" y="${-ph / 2 - e}" width="${pw + e * 2}" height="${ph + e * 2}" rx="4" fill="${t.edge}" stroke="${t.line}"/>
<use href="#i${k}" filter="url(#duo)"/></g></g>`;
  });
  const css = `.pr{opacity:0;transform:rotate(var(--r));animation:flick 12s cubic-bezier(.76,0,.24,1) infinite}.p0{opacity:1}
.p1{animation-delay:3s}.p2{animation-delay:6s}.p3{animation-delay:9s}
@keyframes flick{0%{opacity:0;transform:rotate(var(--r)) scale(.96)}3%{opacity:1;transform:rotate(var(--r))}23%{opacity:1;transform:rotate(var(--r))}27%{opacity:0;transform:translate(${pw * 0.9}px,${-ph * 0.08}px) rotate(calc(var(--r) + 14deg))}100%{opacity:0}}`;
  return { out, css };
}

function hero(t, phone) {
  if (!phone) {
    const W = 1200, H = 500;
    const r = rows(t, 64, 248, 70, 86), s = stack(t, 960, 250, 230);
    const body = `<style>${r.css}${s.css}</style>
<text class="t" x="64" y="84" font-size="24" fill="${t.i2}">Gintaras Žilinskas</text>
<text class="t" x="64" y="116" font-size="20" fill="${t.i2}">gince · vilnius · 17</text>
${r.out}
${s.out}`;
    return svg(W, H, t, body, 'Gintaras Žilinskas, gince. 17, vilnius. find what you Love, Love what you do, and do what you Love.');
  }
  const W = 600, H = 760;
  const r = rows(t, 40, 580, 46, 58), s = stack(t, 300, 330, 230);
  const body = `<style>${r.css}${s.css}</style>
<text class="t" x="40" y="66" font-size="24" fill="${t.i2}">Gintaras Žilinskas</text>
<text class="t" x="40" y="96" font-size="20" fill="${t.i2}">gince · vilnius · 17</text>
${s.out}
${r.out}
`;
  return svg(W, H, t, body, 'Gintaras Žilinskas, gince. 17, vilnius. find what you Love, Love what you do, and do what you Love.');
}


// ------------------------------------------------------------------ workflow, the main thing
// the marmot from the repo's readme as a print, and a pill that walks the chain like the Love pill
const CHAIN = ['/cook', 'build', '/review', '/ship'];

function feature(t, phone) {
  const W = phone ? 600 : 1200, H = phone ? 830 : 470;
  const fs = phone ? 24 : 26, gap = phone ? 10 : 16, arrow = phone ? 22 : 30;
  const x0 = phone ? 40 : 56, y = phone ? 690 : 330;
  let cx = x0, chain = '', css = '';
  const step = 1.6, total = step * CHAIN.length;
  CHAIN.forEach((c, k) => {
    const w = width(c, fs, 't') + fs * 1.3, h = fs * 1.7;
    chain += `<rect x="${cx}" y="${y - h * 0.68}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="${t.i2}"/>
<text class="t" x="${cx + fs * 0.65}" y="${y}" font-size="${fs}" fill="${t.i}">${esc(c)}</text>
<g class="ch c${k}"><rect x="${cx}" y="${y - h * 0.68}" width="${w}" height="${h}" rx="${h / 2}" fill="${t.pill}"/>
<text class="t" x="${cx + fs * 0.65}" y="${y}" font-size="${fs}" fill="${t.pillInk}">${esc(c)}</text></g>`;
    cx += w;
    if (k < CHAIN.length - 1) { chain += `<text class="t" x="${cx + gap * 0.5}" y="${y}" font-size="${fs}" fill="${t.i2}">→</text>`; cx += gap + arrow; }
    css += `.c${k}{animation-delay:${(k * step).toFixed(1)}s}`;
  });
  const on = (100 / CHAIN.length).toFixed(1);
  css = `.ch{opacity:0;animation:ch ${total}s cubic-bezier(.25,1,.5,1) infinite}.c0{opacity:1}${css}
@keyframes ch{0%{opacity:0}3%{opacity:1}${(on - 2).toFixed(1)}%{opacity:1}${on}%{opacity:0}100%{opacity:0}}`;
  const pw = phone ? 230 : 250, ph = pw * 640 / 437, e = pw * 0.045;
  const px = phone ? 300 : 960, py = phone ? 260 : 235;
  const print = `<g transform="translate(${px} ${py}) rotate(${phone ? -3 : 4})"><rect x="${-pw / 2 - e}" y="${-ph / 2 - e}" width="${pw + e * 2}" height="${ph + e * 2}" rx="4" fill="${t.edge}" stroke="${t.line}"/>
<image href="data:image/jpeg;base64,${b64(here('src/art/let-him-cook.jpg'))}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" filter="url(#duo)"/></g>`;
  const ty = phone ? 545 : 170;
  const body = `<style>${css}</style>
<text class="d" x="${x0 - 4}" y="${ty}" font-size="${phone ? 96 : 110}" fill="${t.i}">workflow</text>
<text class="t" x="${x0}" y="${ty + (phone ? 56 : 62)}" font-size="${phone ? 32 : 34}" fill="${t.i2}">let him (agent) /cook</text>
${chain}
<text class="m" x="${x0}" y="${phone ? 780 : 420}" font-size="${phone ? 20 : 15}" fill="${t.i}">github.com/gntrs/workflow ↗</text>
${print}`;
  return svg(W, H, t, body, 'workflow: let him (agent) /cook. /cook, build, /review, /ship. github.com/gntrs/workflow');
}

// ------------------------------------------------------------------ the jobs, one row each, a link around each
const JOBS = [
  { id: 'based', tag: 'now', title: 'based collective', line: 'did some work. everywhere', phone: ['did some work. everywhere'], link: 'basedcollective.ai', pic: ['media/based-ht-800.webp', 'image/webp', 'cover'] },
  { id: 'begraphic', tag: 'now', title: 'beGraphic', line: 'deving... cooking... creating...', phone: ['deving... cooking... creating...'], link: 'begraphic.dev', pic: ['logos/begraphic.svg', 'image/svg+xml', 'logo'] },
  { id: 'timo', tag: 'my own app', title: 'Timo', line: 'an ai speech companion for kids. still has paying users', phone: ['an ai speech companion for kids', 'still has paying users'], link: 'timohelps.com', pic: ['logos/timo-2d.png', 'image/png', 'logo'] },
];

function job(t, j, phone) {
  const [file, mime, kind] = j.pic;
  const href = img(file, mime);
  const W = phone ? 600 : 1200, H = phone ? 300 : 200;
  const S = phone ? 128 : 152, px = W - 48 - S, py = phone ? 36 : 24;
  const inner = kind === 'cover'
    ? `<image href="${href}" x="${px - S * 0.06}" y="${py - S * 0.1}" width="${S * 1.12}" height="${S * 1.4}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)" filter="url(#duo)"/>`
    : `<image href="${href}" x="${px}" y="${py}" width="${S}" height="${S}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)" filter="url(#duo)"/>`;
  const pic = `<clipPath id="c"><rect x="${px}" y="${py}" width="${S}" height="${S}" rx="16"/></clipPath>
<rect x="${px}" y="${py}" width="${S}" height="${S}" rx="16" fill="${t.tile}" stroke="${t.line}"/>${inner}`;
  const link = `<text class="m" x="${phone ? 48 : px - 36}" y="${phone ? 268 : 106}" font-size="${phone ? 20 : 14}"${phone ? '' : ' text-anchor="end"'} fill="${t.i}">${esc(j.link)} ↗</text>`;
  const lines = j.phone;
  const tagPill = (x, y, fs) => { const w = width(j.tag, fs, 't') + fs * 1.1; return `<rect x="${x}" y="${y - fs * 1.05}" width="${w}" height="${fs * 1.5}" rx="${fs * 0.75}" fill="none" stroke="${t.i2}"/><text class="t" x="${x + fs * 0.55}" y="${y}" font-size="${fs}" fill="${t.i2}">${j.tag}</text>`; };
  const body = phone
    ? `${tagPill(48, 70, 20)}
<text class="d" x="46" y="140" font-size="${j.title.length > 12 ? 46 : 58}" fill="${t.i}">${esc(j.title)}</text>
${lines.map((l, k) => `<text class="t" x="48" y="${200 + k * 32}" font-size="25" fill="${t.i2}">${esc(l)}</text>`).join('')}
${link}${pic}`
    : `<text class="d" x="46" y="112" font-size="58" fill="${t.i}">${esc(j.title)}</text>
${tagPill(46 + width(j.title, 58) + 22, 103, 18)}
<text class="t" x="48" y="156" font-size="22" fill="${t.i2}">${esc(j.line)}</text>
${link}${pic}`;
  return svg(W, H, t, body, `${j.tag.toLowerCase()}: ${j.title}, ${j.line}. ${j.link}`);
}

// ------------------------------------------------------------------ open source, the site's shelf in its order
const SHELF = [
  { id: 'swipefile', name: 'swipefile', line: 'my own ads next to my competitors’', url: 'https://github.com/gntrs/swipefile' },
  { id: 'keeper', name: 'keeper', line: '1,768 frames, sixteen holes on the site', url: 'https://github.com/gntrs/keeper' },
  { id: 'dial', name: 'Dial', line: 'scammers took 21k from my great grandmother', url: 'https://github.com/gntrs/Dial' },
  { id: 'ratchet', name: 'ratchet-ts', line: 'post-quantum end-to-end encryption', url: 'https://github.com/gntrs/ratchet-ts' },
];

function card(t, c, phone) {
  const W = 590, H = 190;
  const soon = (fs, x, y) => c.soon ? `<rect x="${x}" y="${y - fs * 1.05}" width="${width('soon', fs, 't') + fs * 1.1}" height="${fs * 1.5}" rx="${fs * 0.75}" fill="none" stroke="${t.i2}"/><text class="t" x="${x + fs * 0.55}" y="${y}" font-size="${fs}" fill="${t.i2}">soon</text>` : '';
  // on a phone the card shows at a third of its size: the name alone, big
  const body = phone
    ? `<text class="d" x="36" y="128" font-size="${c.name.length > 8 ? 84 : 100}" fill="${t.i}">${esc(c.name)}</text>${soon(30, 36 + width(c.name, 100) + 24, 118)}`
    : `<text class="d" x="34" y="94" font-size="50" fill="${t.i}">${esc(c.name)}</text>${soon(16, 34 + width(c.name, 50) + 16, 88)}
<text class="t" x="36" y="138" font-size="19" fill="${t.i2}">${esc(c.line)}</text>`;
  return svg(W, H, t, body, `${c.name}: ${c.line}`);
}

function foot(t) {
  const W = 1200, H = 130;
  return svg(W, H, t, `<text class="d" x="46" y="86" font-size="58" fill="${t.i}">gince.tech ↗</text>`, 'gince.tech');
}

// ------------------------------------------------------------------ write
const out = (name, s) => writeFileSync(here(`assets/${name}.svg`), s);
for (const [mode, t] of Object.entries(THEMES)) {
  out(`hero-${mode}`, hero(t, false));
  out(`hero-phone-${mode}`, hero(t, true));
  out(`workflow-${mode}`, feature(t, false));
  out(`workflow-phone-${mode}`, feature(t, true));
  for (const j of JOBS) { out(`job-${j.id}-${mode}`, job(t, j)); out(`job-${j.id}-phone-${mode}`, job(t, j, true)); }
  for (const c of SHELF) { out(`os-${c.id}-${mode}`, card(t, c)); out(`os-${c.id}-phone-${mode}`, card(t, c, true)); }
  out(`foot-${mode}`, foot(t));
}
export { JOBS, SHELF };
console.log('ok');
