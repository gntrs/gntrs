// writes README.md: one paragraph of pictures, so github puts the same gap under every row.
// the cards sit on one line with nothing between them: their gutters are inside the pictures.
// run: node src/readme.mjs
import { writeFileSync } from 'node:fs';
import { JOBS } from './make.mjs';

const pic = (name, alt, w) => `<picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/${name}-phone-dark.svg"><source media="(max-width: 600px)" srcset="assets/${name}-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" alt="${alt}"${w ? ` width="${w}"` : ''}></picture>`;
const link = (href, inner) => `<a href="${href}">${inner}</a>`;

const md = [
  link('https://www.gince.tech', pic('hero', 'Gintaras Žilinskas, gince, 17, vilnius. find what you Love, Love what you do, and do what you Love.')),
  link('https://github.com/gntrs/workflow', pic('workflow', 'workflow: let him (agent) /cook. skills for claude code that plan, build, review themselves and stop for your yes')),
  JOBS.map((j) => link(j.href, pic(`job-${j.id}`, `${j.title}: ${j.lines.join(' ')}`, j.cols === 2 ? '66.66%' : '33.33%'))).join(''),
].join('\n') + '\n';

writeFileSync(new URL('../README.md', import.meta.url), md);
console.log('readme ok');
