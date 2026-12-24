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
  ]);
  const labels = ['Adapted theatre, puppets, tracking, lessons and choreography',
    'KalaVerse additions', 'Baloo 2', 'Rozha One', 'Yatra One', 'qrcode.react'];
  const text = notices.map((notice, i) => labels[i] + '\n\n' + notice.trim());
  text.push('QR Code generator library (TypeScript)\nCopyright (c) Project Nayuki.\n' +
    notices[0].slice(notices[0].indexOf('Permission is hereby granted')));
  return new Response(text.join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
