// writes README.md: every block a picture in the two inks, github's dark mode gets the night blue
// run: node src/make.mjs && node src/readme.mjs
import { writeFileSync } from 'node:fs';
import { JOBS, SHELF } from './make.mjs';

const pic = (name, alt, w) => `<picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/${name}-phone-dark.svg"><source media="(max-width: 600px)" srcset="assets/${name}-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" alt="${alt}"${w ? ` width="${w}"` : ''}></picture>`;
const link = (href, inner) => `<a href="${href}">${inner}</a>`;
const HREF = { based: 'https://basedcollective.ai', begraphic: 'https://begraphic.dev', timo: 'https://timohelps.com' };

const hero = `<a href="https://www.gince.tech"><picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/hero-phone-dark.svg">
<source media="(max-width: 600px)" srcset="assets/hero-phone-light.svg">
<source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
<img src="assets/hero-light.svg" alt="Gintaras Žilinskas, gince. 17, vilnius. find what you Love, Love what you do, and do what you Love.">
</picture></a>`;

const md = `${hero}

${link('https://github.com/gntrs/workflow', pic('workflow', 'workflow: let him (agent) /cook. skills for claude code that plan, build, review themselves and stop for your yes'))}

${JOBS.map((j) => link(HREF[j.id], pic(`job-${j.id}`, `${j.title}: ${j.line}`))).join('\n')}

${SHELF.map((c) => link(c.url, pic(`os-${c.id}`, `${c.name}: ${c.line}`, '49%'))).join('\n')}

${link('https://www.gince.tech', `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/foot-dark.svg"><img src="assets/foot-light.svg" alt="gince.tech"></picture>`)}
`;
writeFileSync(new URL('../README.md', import.meta.url), md);
console.log('readme ok');
