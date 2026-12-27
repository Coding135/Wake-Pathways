// Builds the whole site into dist/. Run: node build.mjs
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {page,make,fix,esc,photos,V,SITE} from './src/pages.mjs';import {guides,guideBody} from './src/guides.mjs';
const read=f=>fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),out='dist/';
fs.rmSync(out,{recursive:true,force:true});fs.cpSync('public',out,{recursive:true,filter:f=>!f.endsWith('.DS_Store')});fs.mkdirSync(out+'opportunities',{recursive:true});
const files={css:'site.css',data:'data.js',app:'app.js'},text={};
// The site gets the listings turned on their side: every name, then every town, and so on. It's 25 KB less to download, and the first line puts them back.
const source=vm.runInNewContext(read('data.js')+';window.WP',{window:{}}),fields=[...new Set(source.items.flatMap(o=>Object.keys(o)))];
const pack='window.WP=(function(w){var c=w.items;w.items=c.id.map(function(_,i){var o={};for(var k in c)if(c[k][i]!=null)o[k]=c[k][i];return o});return w})('+JSON.stringify({...source,items:Object.fromEntries(fields.map(k=>[k,source.items.map(o=>o[k])]))})+')';
for(const[k,f]of Object.entries(files)){text[k]=k==='data'?pack:read(f);V[k]=createHash('sha256').update(text[k]).digest('hex').slice(0,10);fs.writeFileSync(out+f,text[k])}

// run the site's own script once, without a browser, to borrow the code that writes a listing
let view;const none=()=>null,win={},plain=x=>JSON.parse(JSON.stringify(x));
const box=vm.createContext({window:win,document:{addEventListener:none,querySelector:none,querySelectorAll:()=>[],body:{dataset:{}}},location:{search:'',origin:SITE},addEventListener:none,URLSearchParams,URL,innerWidth:1200,localStorage:{getItem:none},sessionStorage:{getItem:none},console});
vm.runInContext(text.data,box);assert.deepEqual(plain(win.WP),plain(source),'the packed listings are not the same as data.js');win.WP.build=v=>{view=v};vm.runInContext(text.app,box);
const items=win.WP.items,shown=new Set(Array.from(view.shown,o=>o.id));

// photos.json picks one photo for each listing: the real place when there is a free photo of it, or else the same kind of activity.
// A listing that isn't in there yet gets the old photo for its topic.
const pic=o=>{const f=photos.of[o.id],p=photos.photos[f],k=o.in[0]||'anything';
  if(p&&!fs.existsSync(out+'img/p/'+f+'.webp'))throw new Error('photo is missing: '+f);
  if(!p)console.log('no photo picked yet: '+o.id);
  const img=p?`<img src="/img/p/${f}.webp" width="900" height="900" alt="${esc(p.alt)}">`:`<img src="/img/${k}-700.webp" srcset="/img/${k}-700.webp 700w, /img/${k}-1200.webp 1200w" sizes="(max-width:820px) 92vw, 36vw" alt="${esc(view.alt[k])}">`,say=p&&p.place?p.note:'Photo shows the type of activity, not this program.';
  return`<figure class="photo"><div class="shot">${img}</div>${say?`<figcaption>${esc(say)}</figcaption>`:''}</figure>`};

// "Keep count of" on a job, volunteering or internship: what to write down while you do it. 0 means it's a one-day thing and doesn't need one.
for(const o of items)if(['Paid work','Volunteering','Internships'].includes(o.k)){if(o.log===undefined)console.log('no "Keep count of" yet: '+o.id);else if(o.log&&(o.log.length>95||/[\u2013\u2014;!.]$|[\u2013\u2014;!]/.test(o.log)))throw new Error('fix the "Keep count of" line: '+o.id)}

const P=make();P['deadlines.html']=P['deadlines.html'].replace('<!--due-->',()=>view.duePage(view.nextUp()));
for(const[f,h]of Object.entries(P))fs.writeFileSync(out+(f==='browse.html'?'opportunities/index.html':f),h);
// /flyer is the homepage at a second address. The QR code on the printed school flyer opens it, so the visit counts show how many people scanned.
// Keep it working for as long as flyers are up. Search engines are pointed at / instead, and it stays out of the sitemap.
// /friends goes in texts and group chats, and /share goes in messages to groups. Apps and email don't say where a visit came from, so the address does.
for(const f of ['flyer','friends','share'])fs.writeFileSync(out+f+'.html',P['index.html']);
const seen=new Set;
for(const o of items){
  if(!/^[a-z0-9-]+$/.test(o.id)||o.id==='index'||seen.has(o.id))throw new Error('bad or repeated id: '+o.id);seen.add(o.id);
  let d=o.sum;if(d.length>160){d=d.slice(0,158);const e=Math.max(d.lastIndexOf('. '),d.lastIndexOf('? '));d=e>70?d.slice(0,e+1):d.slice(0,d.lastIndexOf(' '))+'...'}
  fs.writeFileSync(out+'opportunities/'+o.id+'.html',fix(page({id:'listing',item:o.id,path:'/opportunities/'+o.id,title:esc(o.t)+' | Wake Pathways',desc:esc(d),body:`<div class="page wrap"><div id="one">${view.backTo(o,'',0)}<div class="one"><div>${view.info(o)}</div>${pic(o)}</div></div><section class="more" id="more">${view.more(o,0)}</section></div>`})));
}
for(const g of guides)fs.writeFileSync(out+g.path.slice(1)+'.html',P[g.path]=fix(page({id:'guide',path:g.path,title:g.title+' | Wake Pathways',desc:g.desc,body:guideBody(g,items,view)})));
const urls=[['/'],...guides.map(g=>[g.path]),['/opportunities'],['/deadlines'],['/write-it-down'],['/about'],['/suggest'],['/contact'],['/privacy'],...items.filter(o=>shown.has(o.id)).map(o=>['/opportunities/'+o.id,o.ck])];
fs.writeFileSync(out+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(([u,d])=>`<url><loc>${SITE}${u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')+'\n</urlset>\n');
fs.writeFileSync(out+'robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// every old link has to land on something real
const conf=JSON.parse(fs.readFileSync('vercel.json','utf8'));
for(const r of conf.redirects)if(['/flyer','/friends','/share'].includes(r.source))throw new Error('old link hides a counted address: '+r.source);
for(const r of conf.redirects){const to=r.destination.split('?')[0];if(to.startsWith('/opportunities/')&&!seen.has(to.slice(15)))throw new Error('old link goes nowhere: '+r.source);if(seen.has(r.source.replace('/opportunities/','')))throw new Error('old link hides a listing: '+r.source)}
for(const r of conf.redirects)if(guides.some(g=>g.path===r.source))throw new Error('old link hides a page: '+r.source);
// the browse page is written with the words app.js starts from, so nothing changes when the script runs
for(const[,w]of P['browse.html'].matchAll(/class="blank">([^<]+)</g))if(!text.app.includes("'"+w+"']"))throw new Error('the browse page starts with words app.js does not use: '+w);
const words=Object.values(P).join(' ').replace(/<[^>]+>/g,' ');if(/[\u2013\u2014]/.test(words))throw new Error('dash in page copy');
console.log(items.length+' listing pages, '+Object.keys(P).length+' other pages, '+urls.length+' in the sitemap, '+conf.redirects.length+' old links');
