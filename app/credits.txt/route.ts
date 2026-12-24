import { readFile } from 'node:fs/promises';

// Include the actual notices shipped with this build instead of maintaining copies.
export const dynamic = 'force-static';

export async function GET() {
  const notices = await Promise.all([
    readFile('LICENSE', 'utf8'),
    readFile('LICENSE.sajal', 'utf8'),
    readFile('node_modules/@fontsource-variable/baloo-2/LICENSE', 'utf8'),
    readFile('node_modules/@fontsource/rozha-one/LICENSE', 'utf8'),
    readFile('node_modules/@fontsource/yatra-one/LICENSE', 'utf8'),
    readFile('node_modules/qrcode.react/LICENSE', 'utf8'),
    readFile('node_modules/mediabunny/LICENSE', 'utf8'),
    readFile('node_modules/@mediabunny/aac-encoder/licenses/ffmpeg/COPYING.LGPLv2.1', 'utf8'),
    readFile('node_modules/@mediabunny/aac-encoder/licenses/ffmpeg/LICENSE.md', 'utf8'),
  ]);
  const labels = ['Adapted theatre, puppets, tracking, lessons and choreography',
    'KalaVerse additions', 'Baloo 2', 'Rozha One', 'Yatra One', 'qrcode.react',
    'Mediabunny and @mediabunny/aac-encoder 1.66.8 (MPL 2.0)\n' +
    'Copyright (c) Vanilagy and contributors. Source and build instructions\n' +
    'https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz\n' +
    'https://registry.npmjs.org/@mediabunny/aac-encoder/-/aac-encoder-1.66.8.tgz',
    'AAC fallback uses unmodified FFmpeg (LGPL 2.1 or later)\n' +
    'https://github.com/FFmpeg/FFmpeg/tree/60a2818f76dcd1fee3155b1791304af104a0fc1b\n' +
    'To replace FFmpeg, follow the encoder package README and rebuild the site.',
    'FFmpeg license notes'];
  const text = notices.map((notice, i) => labels[i] + '\n\n' + notice.trim());
  text.push('QR Code generator library (TypeScript)\nCopyright (c) Project Nayuki.\n' +
    notices[0].slice(notices[0].indexOf('Permission is hereby granted')));
  return new Response(text.join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
