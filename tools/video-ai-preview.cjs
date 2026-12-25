/* Local preview only. Serve public source assets, never user files or private QA fixtures. */
const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),port=Number(process.env.ITI_PREVIEW_PORT||4406);
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2",".ico":"image/x-icon",".txt":"text/plain",".wasm":"application/wasm",".tflite":"application/octet-stream",".gz":"application/octet-stream"};
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const workerCsp="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'";
const special=new Set(["/vendor/video-ai/vision-worker.js","/vendor/video-ai/tesseract/worker.min.js"]);
http.createServer((req,res)=>{
 let u;try{u=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname)}catch{return res.writeHead(404).end()}
 if(req.method!=="GET"&&req.method!=="HEAD")return res.writeHead(405).end();
 if(/(^|\/)\.|\\|:|\x00/.test(u))return res.writeHead(404).end();
 if(!path.extname(u)&&!["/","/tools","/tools/video-ratio","/tools/video-ratio/"].includes(u))return res.writeHead(404).end();
 const n=path.extname(u)?u.slice(1):"index.html";
 if(!/^(?:index\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js))$/.test(n))return res.writeHead(404).end();
 const f=path.resolve(root,n);if(!f.startsWith(root+path.sep)||!types[path.extname(f)])return res.writeHead(404).end();
 fs.stat(f,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.writeHead(200,{"Content-Type":types[path.extname(f)],"Content-Length":st.size,"Cache-Control":"no-store","Content-Security-Policy":u==="/vendor/video-ai/vision-worker.js"?workerCsp.replace("connect-src 'self'","connect-src 'self' blob:"):special.has(u)?workerCsp:csp,"X-Content-Type-Options":"nosniff"});if(req.method==="HEAD")return res.end();fs.createReadStream(f).pipe(res)});
}).listen(port,"127.0.0.1",()=>console.log("Local AI preview http://127.0.0.1:"+port+"/tools/video-ratio"));
