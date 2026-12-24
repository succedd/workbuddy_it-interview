const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', 'dist');
const types = {'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
types['.pdf'] = 'application/pdf';
types['.zip'] = 'application/zip'; types['.txt'] = 'text/plain';
const server = http.createServer((req, res) => {
  const missing = () => res.writeHead(404).end();
  let url;
  try { url = decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch { return missing(); }
  if (url.includes('\\') || url.includes(':') || url.includes('\0') || /(^|\/)\./.test(url)) return missing();
  const file = path.extname(url) ? url.slice(1) : 'index.html';
  if (!/^(?:index\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js))$/.test(file)) return missing();
  const filename = path.resolve(root,file);
  const mime = types[path.extname(filename)];
  if (!mime || !filename.startsWith(root + path.sep)) return missing();
  fs.readFile(filename,(err,body)=>{
    if (err) return missing();
    res.writeHead(200, {'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store',
      'Content-Security-Policy':"connect-src 'self'; worker-src 'none'; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; frame-src 'none'; form-action 'self'"});
    res.end(body);
  });
});
module.exports = server;
if (require.main === module) server.listen(Number(process.argv[2] || 4382),'127.0.0.1');
