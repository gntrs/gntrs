// builds every svg in assets/ in gince.tech's look: royal blue and cream, allo, prints in their own colors.
// run: node src/readme.mjs (it imports this)
//
// one grid. every picture is drawn on a 1200 wide sheet, so github scales them all by the same amount.
// a row of three cards is three 400 wide sheets placed with no space between them: each card's box sits
// inside its sheet so the three boxes come out equal and one gap apart. every sheet carries its own space
// below, so the gap between rows is the same everywhere.
//
// the guides, measured on ink in the rendered png, not on svg numbers:
// - every card has one inset on all four sides: 56 on the desktop sheets, 44 on the phone sheets.
// - text starts on the left inset by its ink (LSB below takes the glyph side bearings out).
// - the prints in the hero and workflow are one size and one turn, so their ink boxes are the same,
//   stand on one axis and touch the top, right and bottom insets.
// - left of a print, the first line's cap or ascender touches the top inset and the last line sits on the
//   bottom inset: the hero's last row by its baseline, the workflow chain by its pills.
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

const SHEET = 1200;
const IN = { desk: 56, phone: 44 };   // the one inset, per sheet size
// github scales a desktop sheet by 846/1200 and leaves 5 css px under every row of pictures. a phone
// column is 308 wide: the 600 sheets scale by .513, the 400 card sheets by .257. the space under a sheet
// and the gutter between cards are set so rows and cards land on one gap: 17 css px on a desktop, 12 on a phone
const GAP = { desk: 17, phone: 14 };
const GUTTER = { desk: 24, phone: 47 };
const RAD = { desk: 20, phone: 20, card: 40 };   // the card sheets draw at half the phone scale, so twice the radius

// left side bearing of a line's first glyph, in em, measured from the rendered ink
const LSB = { d: { f: -0.015, L: 0.045, a: 0.015, w: 0.007, b: 0.03, T: 0 }, t: { G: 0.04, g: 0, l: 0.06, d: 0.02, a: 0.015, m: 0.03, c: 0.02, '/': 0 } };
const lx = (x, s, size, f) => x - (LSB[f][s[0]] ?? 0) * size;
const ASC = 0.758;   // the top of l, k, f in allo d and t, in em, measured
const CAP = 0.7275;  // cap height, from the font

const FACE = `@font-face{font-family:d;src:url(data:font/woff2;base64,${b64('assets/allo-d.woff2')}) format('woff2')}
@font-face{font-family:t;src:url(data:font/woff2;base64,${b64('assets/allo-t.woff2')}) format('woff2')}
.d{font-family:d,ui-rounded,system-ui,sans-serif}.t{font-family:t,system-ui,sans-serif}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;


const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const width = (s, size, f = 'd') => [...s].reduce((w, c) => w + (M[f].adv[c] ?? 1100), 0) * size / M[f].upm;
const art = (file, mime) => `data:${mime};base64,${b64(`src/art/${file}`)}`;
const r1 = (n) => Math.round(n * 10) / 10;

// a sheet: the card box at [bx, bx + bw], 0 to h, and gap of nothing below it
function sheet(w, h, t, body, label, { bx = 0, bw = w, gap, rx }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${r1(h + gap)}" viewBox="0 0 ${w} ${r1(h + gap)}" role="img" aria-label="${esc(label)}">
<style>${FACE}</style>
<rect x="${r1(bx)}" width="${r1(bw)}" height="${r1(h)}" rx="${rx}" fill="${t.g}"/>
${body}
</svg>`;
}

// a print: a photo in its own colors on a paper edge, turned a little
const TURN = 4;
const edgeOf = (pw) => Math.round(pw * 0.045);
// half the ink box of a print turned by TURN: the hero and the workflow prints share it
function reach(pw, ph) {
  const e = edgeOf(pw), w = pw / 2 + e, h = ph / 2 + e, a = TURN * Math.PI / 180;
  return { x: w * Math.cos(a) + h * Math.sin(a), y: h * Math.cos(a) + w * Math.sin(a) };
}
function print(t, href, cx, cy, pw, ph, turn, cls = '', id = '') {
  const e = edgeOf(pw);
  const pic = id ? `<use href="#${id}"/>` : `<image href="${href}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice"/>`;
  return `<g transform="translate(${r1(cx)} ${r1(cy)})"><g${cls ? ` class="${cls}"` : ''} transform="rotate(${turn})"><rect x="${-pw / 2 - e}" y="${-ph / 2 - e}" width="${pw + e * 2}" height="${ph + e * 2}" rx="4" fill="${t.edge}" stroke="${t.line}"/>${pic}</g></g>`;
}
// the print size per sheet: desktop fills the card height between the insets, phone a fixed 4:5
const PRINT = { desk: { pw: 242, ph: 302.5 }, phone: { pw: 216, ph: 270 } };

// ------------------------------------------------------------------ the hero
// his line, a bar that walks from one Love to the next. the prints shuffle like the hero's stack on the site.
const ROWS = [['find what you ', 'Love', ','], ['Love', ' what you do,'], ['and do what you ', 'Love']];
const PRINTS = ['goofy', 'pout', 'finger', 'pull'];

function rows(t, x, y0, size, lead) {
  let out = '', n = 0;
  ROWS.forEach((row, r) => {
    let cx = lx(x, row[0], size, 'd');
    const y = y0 + r * lead;
    for (const seg of row) {
      const w = width(seg, size);
      if (seg === 'Love') {
        // a bar under the word, walking from one Love to the next
        const k = n++, bh = r1(size * 0.085);
        out += `<text class="d" x="${r1(cx)}" y="${y}" font-size="${size}" fill="${t.i}">Love</text>
<rect class="love l${k}" x="${r1(cx + size * 0.04)}" y="${r1(y + size * 0.13)}" width="${r1(w - size * 0.06)}" height="${bh}" rx="${r1(bh / 2)}" fill="${t.i}"/>`;
      } else {
        out += `<text class="d" x="${r1(cx)}" y="${y}" font-size="${size}" fill="${t.i}" xml:space="preserve">${esc(seg)}</text>`;
      }
      cx += w;
    }
  });
  const css = `.love{opacity:0;animation:love 7.2s cubic-bezier(.22,1,.36,1) infinite}.l0{opacity:1}
.l1{animation-delay:2.4s}.l2{animation-delay:4.8s}
@keyframes love{0%{opacity:0}4%{opacity:1}30%{opacity:1}34%{opacity:0}100%{opacity:0}}`;
  return { out, css };
}

function stack(t, cx, cy, pw, ph) {
  const defs = `<defs>${PRINTS.map((p, k) => `<image id="i${k}" href="${art(`stack-${p}-480.webp`, 'image/webp')}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice"/>`).join('')}</defs>`;
  // two still prints underneath, the top one cycles through all four. the widest turn is TURN, like the marmot
  const backs = print(t, '', cx, cy, pw, ph, TURN, '', 'i2') + print(t, '', cx, cy, pw, ph, -TURN + 1, '', 'i3');
  const tops = PRINTS.map((p, k) => print(t, '', cx, cy, pw, ph, 0, `pr p${k}`, `i${k}`)).join('\n');
  const css = `.pr{opacity:0;animation:flick 12s cubic-bezier(.76,0,.24,1) infinite}.p0{opacity:1}
.p1{animation-delay:3s}.p2{animation-delay:6s}.p3{animation-delay:9s}
@keyframes flick{0%{opacity:0;transform:scale(.97)}3%{opacity:1;transform:none}23%{opacity:1;transform:none}27%{opacity:0;transform:translate(${r1(pw * 0.9)}px,${r1(-ph * 0.08)}px) rotate(14deg)}100%{opacity:0}}`;
  return { out: defs + backs + tops, css };
}

// the desktop hero and workflow: one height, the print column on the right inset
const H = 455;
const deskPrint = () => {
  const { pw, ph } = PRINT.desk, r = reach(pw, ph);
  return { pw, ph, cx: SHEET - IN.desk - r.x, cy: H / 2, left: SHEET - IN.desk - 2 * r.x };
};
const phonePrint = () => { const { pw, ph } = PRINT.phone, r = reach(pw, ph); return { pw, ph, cx: 300, ry: r.y }; };

function hero(t, phone) {
  const label = 'Gintaras Žilinskas, gince, 17, vilnius. find what you Love, Love what you do, and do what you Love.';
  const name = 'Gintaras Žilinskas', meta = 'gince, 17, vilnius';
  if (!phone) {
    const P = IN.desk, p = deskPrint();
    const nameY = P + CAP * 24;                          // the G's top on the top inset
    const r = rows(t, P, H - P - 160, 66, 80);           // the last row's baseline on the bottom inset
    const s = stack(t, p.cx, p.cy, p.pw, p.ph);
    return sheet(SHEET, H, t, `<style>${r.css}${s.css}</style>
<text class="t" x="${r1(lx(P, name, 24, 't'))}" y="${r1(nameY)}" font-size="24" fill="${t.i}">${name}</text>
<text class="t" x="${r1(lx(P, meta, 20, 't'))}" y="${r1(nameY + 32)}" font-size="20" fill="${t.i2}">${meta}</text>
${r.out}
${s.out}`, label, { gap: GAP.desk, rx: RAD.desk });
  }
  const W = 600, P = IN.phone, p = phonePrint(), GROUP = 40;
  const nameY = P + CAP * 24, metaY = nameY + 32;
  const printTop = metaY + 0.2 * 20 + GROUP;            // below the descender of the meta line
  const rowsY = printTop + 2 * p.ry + GROUP + ASC * 46;
  const h = rowsY + 2 * 58 + P;
  const r = rows(t, P, rowsY, 46, 58), s = stack(t, p.cx, printTop + p.ry, p.pw, p.ph);
  return sheet(W, h, t, `<style>${r.css}${s.css}</style>
<text class="t" x="${r1(lx(P, name, 24, 't'))}" y="${r1(nameY)}" font-size="24" fill="${t.i}">${name}</text>
<text class="t" x="${r1(lx(P, meta, 20, 't'))}" y="${r1(metaY)}" font-size="20" fill="${t.i2}">${meta}</text>
${s.out}
${r.out}`, label, { gap: GAP.phone, rx: RAD.phone });
}

// ------------------------------------------------------------------ workflow, the main thing
// the cook meme from the workflow's wrapped release as a print, and a pill that walks the chain like the Love pill
const CHAIN = ['/cook', 'build', '/review', '/ship'];
const PILL_H = 1.7, PILL_UP = 0.68;   // a pill is 1.7 em tall, 0.68 of it above the baseline

function chain(t, x0, y, fs) {
  const gap = fs * 0.5, arrow = width('→', fs, 't');
  let cx = x0, out = '', css = '';
  const step = 1.6, total = step * CHAIN.length;
  CHAIN.forEach((c, k) => {
    const w = width(c, fs, 't') + fs * 1.3, h = fs * PILL_H;
    const box = (fill, ink, stroke) => `<rect x="${r1(cx + 0.5)}" y="${r1(y - h * PILL_UP + 0.5)}" width="${r1(w - 1)}" height="${r1(h - 1)}" rx="${r1(h / 2 - 0.5)}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>
<text class="t" x="${r1(cx + fs * 0.65)}" y="${r1(y)}" font-size="${fs}" fill="${ink}">${esc(c)}</text>`;
    out += box('none', t.i, t.line) + `<g class="ch c${k}">${box(t.pill, t.pillInk)}</g>`;
    cx += w;
    if (k < CHAIN.length - 1) { out += `<text class="t" x="${r1(cx + gap + arrow / 2)}" y="${r1(y)}" font-size="${fs}" text-anchor="middle" fill="${t.i2}">→</text>`; cx += gap * 2 + arrow; }
    css += `.c${k}{animation-delay:${(k * step).toFixed(1)}s}`;
  });
  const on = 100 / CHAIN.length;
  css = `.ch{opacity:0;animation:ch ${total}s cubic-bezier(.22,1,.36,1) infinite}.c0{opacity:1}${css}
@keyframes ch{0%{opacity:0}3%{opacity:1}${(on - 2).toFixed(1)}%{opacity:1}${on.toFixed(1)}%{opacity:0}100%{opacity:0}}`;
  return { out, css, end: cx };
}

function workflow(t, phone) {
  const label = 'workflow: let him (agent) /cook. /cook, build, /review, /ship. skills for claude code that plan, build, review themselves and stop for your yes';
  const cook = art('salt-cook.jpg', 'image/jpeg');
  const title = 'workflow', line = 'let him (agent) /cook';
  if (!phone) {
    const P = IN.desk, p = deskPrint(), TS = 150, FS = 26;
    // title, line and chain are one block, centred on the marmot's middle: the k and f tops to the pills' bottoms
    const lStep = 58, cStep = 0.2 * 32 + 26 + FS * PILL_H * PILL_UP;
    const block = ASC * TS + lStep + cStep + FS * PILL_H * (1 - PILL_UP);
    const tY = p.cy - block / 2 + ASC * TS, lY = tY + lStep, cY = lY + cStep;
    const c = chain(t, P, cY, FS);
    return sheet(SHEET, H, t, `<style>${c.css}</style>
<text class="d" x="${r1(lx(P, title, TS, 'd'))}" y="${r1(tY)}" font-size="${TS}" fill="${t.i}">${title}</text>
<text class="t" x="${r1(lx(P, line, 32, 't'))}" y="${r1(lY)}" font-size="32" fill="${t.i2}">${esc(line)}</text>
${c.out}
${print(t, cook, p.cx, p.cy, p.pw, p.ph, TURN)}`, label, { gap: GAP.desk, rx: RAD.desk });
  }
  const W = 600, P = IN.phone, p = phonePrint(), GROUP = 40, TS = 100, FS = 23;
  const tY = P + 2 * p.ry + GROUP + ASC * TS;
  const lY = tY + 50;
  const cY = lY + 0.2 * 30 + 28 + FS * PILL_H * PILL_UP;
  const h = cY + FS * PILL_H * (1 - PILL_UP) + P;
  const c = chain(t, P, cY, FS);
  return sheet(W, h, t, `<style>${c.css}</style>
${print(t, cook, p.cx, P + p.ry, p.pw, p.ph, -TURN)}
<text class="d" x="${r1(lx(P, title, TS, 'd'))}" y="${r1(tY)}" font-size="${TS}" fill="${t.i}">${title}</text>
<text class="t" x="${r1(lx(P, line, 30, 't'))}" y="${r1(lY)}" font-size="30" fill="${t.i2}">${esc(line)}</text>
${c.out}`, label, { gap: GAP.phone, rx: RAD.phone });
}

// ------------------------------------------------------------------ based collective, beGraphic, Timo: three equal cards
// one frame for the three, a paper edge like the prints: each holds its logo in its own colors on the paper (logo: its width over the tile height, so the two read the same size)
export const JOBS = [
  { id: 'based', href: 'https://basedcollective.ai', title: 'based collective', phone: ['based', 'collective'], lines: ['did some work.', 'everywhere'], logo: 0.66 },
  { id: 'begraphic', href: 'https://begraphic.dev', title: 'beGraphic', phone: ['beGraphic'], lines: ['deving...', 'cooking...', 'creating...'], logo: 0.52 },
  { id: 'timo', href: 'https://timohelps.com', title: 'Timo', phone: ['Timo'], lines: ['ai speech companion for kids', 'my own app, still has', 'paying users'], logo: 0.52 },
];

// each card's logo in its own colors, centred in a box of side s at (x + s/2, cy)
const svgIn = (f) => readFileSync(here(`src/art/${f}`), 'utf8').replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '');
function mark(id, x, cy, s) {
  const y = cy - s / 2;
  if (id === 'timo') {
    // the app icon from timohelps.com, rounded like beGraphic's
    return `<clipPath id="m"><rect x="${r1(x)}" y="${r1(y)}" width="${s}" height="${s}" rx="${r1(s * 0.3)}"/></clipPath>
<image href="${art('mark-timo.jpg', 'image/jpeg')}" x="${r1(x)}" y="${r1(y)}" width="${s}" height="${s}" clip-path="url(#m)"/>`;
  }
  if (id === 'begraphic') return svgIn('mark-begraphic.svg').replace(/<svg[^>]*>/, `<svg x="${r1(x)}" y="${r1(y)}" width="${s}" height="${s}" viewBox="0 0 32 32" fill="none">`);
  // based: the symbol, as wide as the box, on the box's middle
  const h = s * 200 / 267;
  return svgIn('mark-based.svg').replace(/<svg[^>]*>/, `<svg x="${r1(x)}" y="${r1(cy - h / 2)}" width="${s}" height="${r1(h)}" viewBox="0 0 267 200" fill="none">`);
}

function job(t, j, k, phone) {
  const size = phone ? 'phone' : 'desk';
  // where this card's box sits inside its 400 wide sheet, so the three boxes are equal and one gap apart
  const g = GUTTER[size], bw = (SHEET - 2 * g) / 3;
  const bx = k * (bw + g) - k * (SHEET / 3);
  // phone cards draw at .257: 12 css px of title is 46.8 here. the inset is the widest that still fits the
  // widest phone title line (beGraphic) at that size, 20 css px, near the big cards' 22
  const PT = 46.8, LONGEST = Math.max(...JOBS.flatMap((o) => o.phone.map((l) => width(l, PT))));
  const P = phone ? Math.floor((bw - LONGEST) / 2) : IN.desk, x = bx + P;
  // the paper edge: 11 here is 7.8 css px on a desktop, like the prints; on the phone as thick as fits
  const S = bw - P * 2, SH = S * 3 / 4, e = phone ? 10 : 11;
  // the picture: paper edge outside the crop box, so the box itself sits on the insets
  const pic = `<rect x="${r1(x)}" y="${P}" width="${r1(S)}" height="${r1(SH)}" rx="${phone ? 8 : 4}" fill="${t.edge}" stroke="${t.line}"/>
${j.logo
    ? `${mark(j.id, x + S / 2 - SH * j.logo / 2, P + SH / 2, r1(SH * j.logo))}`
    : `<clipPath id="c"><rect x="${r1(x + e)}" y="${P + e}" width="${r1(S - 2 * e)}" height="${r1(SH - 2 * e)}" rx="2"/></clipPath>
<image href="${art(j.pic, 'image/jpeg')}" x="${r1(x + e)}" y="${P + e}" width="${r1(S - 2 * e)}" height="${r1(SH - 2 * e)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)"/>`}`;
  let body, h;
  if (phone) {
    // one title size for the three, tops aligned; the card is tall enough for the longest (two lines)
    const LEAD = 52, lines = Math.max(...JOBS.map((o) => o.phone.length));
    const y = P + SH + 36 + ASC * PT;
    h = y + (lines - 1) * LEAD + P;
    body = `${pic}
${j.phone.map((l, n) => `<text class="d" x="${r1(lx(x, l, PT, 'd'))}" y="${r1(y + n * LEAD)}" font-size="${PT}" fill="${t.i}">${esc(l)}</text>`).join('')}`;
  } else {
    const TT = 38, y = P + SH + 40 + ASC * TT;
    h = y + 38 + 27 * (Math.max(...JOBS.map((o) => o.lines.length)) - 1) + P;   // room for the longest, three lines
    body = `${pic}
<text class="d" x="${r1(lx(x, j.title, TT, 'd'))}" y="${r1(y)}" font-size="${TT}" fill="${t.i}">${esc(j.title)}</text>
${j.lines.map((l, n) => `<text class="t" x="${r1(lx(x, l, 19, 't'))}" y="${r1(y + 38 + n * 27)}" font-size="19" fill="${t.i2}">${esc(l)}</text>`).join('')}`;
  }
  return sheet(SHEET / 3, h, t, body, `${j.title}: ${j.lines.join(' ')}`, { bx, bw, gap: phone ? 8 : GAP.desk, rx: phone ? RAD.card : RAD.desk });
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
