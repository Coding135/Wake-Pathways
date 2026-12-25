// Local copy of the site at http://localhost:8930, with the same addresses and old links as the live one. Run: npm start
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',ico:'image/x-icon',woff2:'font/woff2',xml:'application/xml',txt:'text/plain'};
const go=Object.fromEntries(JSON.parse(fs.readFileSync('vercel.json','utf8')).redirects.map(r=>[r.source,r.destination]));
http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),p=decodeURIComponent(u.pathname);const move=to=>{s.writeHead(308,{location:to});s.end()};
  if(p.length>1&&p.endsWith('/'))return move(p.slice(0,-1)+u.search);if(go[p])return move(go[p]);if(p.endsWith('.html'))return move((p.replace(/(\/index)?\.html$/,'')||'/')+u.search);
  const file=[p==='/'?'/index.html':p,p+'.html',p+'/index.html'].map(f=>path.join('dist',path.normalize(f))).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
  const f=file||'dist/404.html';s.writeHead(file?200:404,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(8930,'127.0.0.1',()=>console.log('http://localhost:8930'));
