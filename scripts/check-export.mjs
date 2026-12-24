import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'out';
const html = await readFile(join(root,'index.html'), 'utf8');
for (const label of ['KalaVerse', 'Play duet', 'Pass the strings', 'Story Theatre', 'Story Creator', 'Motion print', 'हिन्दी में सुनें', 'og:image']) {
  assert(html.includes(label), 'Missing studio content: '+label);
}
const assets = new Set(['credits.txt','mark.svg','join-rani.png','kalaverse.jpg','raja-solo.json','404.html']);
for (const name of await readdir('public/hi')) assets.add('hi/' + name);
for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  if (path.startsWith('//') || path==='/') continue;
  assets.add(decodeURIComponent(path.split(/[?#]/)[0].slice(1)));
}
assert([...assets].some(x => x.endsWith('.js')), 'No client bundle referenced');
assert([...assets].some(x => x.endsWith('.css')), 'No stylesheet referenced');
for (const asset of assets) {
  const f = await stat(join(root,asset));
  assert(f.isFile() && f.size, 'Missing asset: '+asset);
}
const credits = await readFile(join(root,'credits.txt'), 'utf8');
for (const file of ['LICENSE', 'LICENSE.sajal', 'node_modules/mediabunny/LICENSE',
  'node_modules/@mediabunny/aac-encoder/LICENSE', 'node_modules/@mediabunny/aac-encoder/licenses/ffmpeg/COPYING.LGPLv2.1',
  'node_modules/qrcode.react/LICENSE', 'node_modules/@fontsource-variable/baloo-2/LICENSE',
  'node_modules/@fontsource/rozha-one/LICENSE', 'node_modules/@fontsource/yatra-one/LICENSE']) {
  assert(credits.includes((await readFile(file, 'utf8')).trim()), 'Missing attribution for '+file);
}
const files = await readdir(root, {recursive:true});
for (const file of files) {
  assert(!/(^|[\\/])(?:\.env(?:\.|$)|\.git(?:[\\/]|$)|\.vercel(?:[\\/]|$)|node_modules(?:[\\/]|$)|.*\.(?:pem|key|map)$)/i.test(file), 'Unexpected build output: '+file);
}
console.log('Static export verified. Checked',assets.size,'assets and',files.length,'output paths.');
