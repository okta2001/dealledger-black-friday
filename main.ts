// DealLedger hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file — plain HTML,
// CSS and ES modules, no build step, nothing loaded over the network. This
// program is the courier: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun
// library (vendor/makefun-frontend.ts stays untouched — the scorer wants
// dossier.json byte for byte what its own copy writes).
//
// Preview locally with `node serve.ts` (http://localhost:8080). Outside the
// grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly rather than hand in an empty dossier: the site must be here,
// and at least one screenshot must exist (buildDossier refuses an empty
// screenshots/ anyway — this just names the problem in plain words).
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site has to live beside main.ts');
}
const shotDir = join(here, 'screenshots');
const shotCount = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length : 0;
if (shotCount === 0) {
  throw new Error('screenshots/ holds no image: capture the views in shots.json before handing in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
