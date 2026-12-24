import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json',
  '.mp3':'audio/mpeg','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.txt':'text/plain','.wasm':'application/wasm'};
const port = Number(process.env.PORT || 3000);
createServer(async (req,res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path==='/' ? 'index.html' : path.slice(1);
    if (!/^[a-z0-9_./~-]+$/i.test(file) || file.split('/').includes('..')) throw Error();
    const bytes = await readFile(join('out', file));
    if (file === 'raja-solo.json') res.setHeader('Content-Disposition', 'attachment; filename="raja-solo.json"');
    res.writeHead(200,{'content-type':types[extname(file)] || 'application/octet-stream'});
    res.end(bytes);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port,'127.0.0.1',()=>console.log('KalaVerse at http://127.0.0.1:'+port));
