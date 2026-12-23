// Writes plan.json for the Blender scripts from the same numbers the page uses.
import { writeFileSync, readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../src/plan.js', import.meta.url));
const m = await import('data:text/javascript;base64,' + src.toString('base64'));
const pick = ['W', 'D', 'FH', 'FLOORS', 'OPEN', 'WALLS', 'ROOMS', 'COLUMNS', 'FIT', 'RUNS', 'BALCONY'];
writeFileSync(new URL('plan.json', import.meta.url), JSON.stringify(Object.fromEntries(pick.map(k => [k, m[k]]))));
