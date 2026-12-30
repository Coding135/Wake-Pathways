// Checks the date and search rules before the site is built. Run: node test.mjs
// It moves the clock around a few made-up listings, and runs again as if the device were in Los Angeles, Tokyo and London.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const app=fs.readFileSync(new URL('./src/app.js',import.meta.url),'utf8'),base={k:'Competitions',town:'National',g:[9,12],in:[],who:'Grades 9 to 12',cost:'Free',when:'Soon',sum:'A test.',org:'Test',url:'https://example.org',ck:'2026-12-24',free:1};
const items=[
  {id:'winter',close:'2026-12-30',at:'16:00'},{id:'summer',close:'2027-07-09',at:'16:00'},{id:'allday',close:'2027-01-15'},
  {id:'pacific',close:'2027-01-03',end:'2027-01-04T02:59',zone:'11:59 pm Pacific'},{id:'opening',opens:'2027-02-05',oat:'17:00',close:'2027-02-07',at:'17:00'},
  {id:'lottery',what:'Lottery',close:'2027-01-14',then:'Open sign-up starts January 15',quiet:'2027-06-11'},{id:'latefee',close:'2027-03-26',then:'Late sign-up costs $55',last:'2027-03-30'},
  {id:'central',close:'2027-01-20',end:'2027-01-20T18:00',zone:'5 pm Central'},{id:'event',on:'2027-02-20'},{id:'shut',shut:1,close:'2027-05-01'},
  {id:'home1',who:'Grades 9 to 12, homeschool included'},{id:'home2',who:'Public, private or home school students'},
  {id:'status1',k:'Scholarships',who:'Seniors, undocumented or DACA'},{id:'status2',k:'Scholarships',who:'Seniors, US citizens only'},{id:'status3',who:'Grades 9 to 12',tip:'You do not have to be a US citizen.'},{id:'status4',k:'Scholarships',who:'Seniors who are US citizens',tip:'Green card holders cannot apply.'},{id:'status5',who:'Seniors, any citizenship status'},{id:'helper',k:'Volunteering',sum:'Help refugee families move in.'},
  {id:'middle',t:'Robotics & <b>gears</b>',g:[6,8],who:'Grades 6 to 8',cost:'$20'},{id:'work14',k:'Paid work',who:'Ages 14 to 17'},{id:'work16',k:'Paid work',who:'Ages 16 and up'}
].map(o=>({...base,t:'Test '+o.id,...o}));
let view;const none=()=>null,win={WP:{items,map:{towns:{}},build:v=>{view=v}}};
const box=vm.createContext({window:win,document:{addEventListener:none,querySelector:none,querySelectorAll:()=>[],body:{dataset:{}}},location:{search:'',origin:''},addEventListener:none,URLSearchParams,URL,innerWidth:1200,localStorage:{getItem:none},sessionStorage:{getItem:none},console});
vm.runInContext('Date.now=function(){return CLOCK}',Object.assign(box,{CLOCK:0}));
const at=iso=>{box.CLOCK=Date.parse(iso)};at('2026-12-26T12:00:00-05:00');vm.runInContext(app,box);
const by=Object.fromEntries(items.map(o=>[o.id,o])),is=(iso,id,want)=>{at(iso);const o=by[id],got=view.late(o)?'late':view.over(o)?'over':view.wait(o)?'wait':view.live(o)?'live':'open';assert.equal(got,want,id+' at '+iso)};
const says=(iso,id,want)=>{at(iso);assert.equal(view.soon(by[id]),want,id+' at '+iso)};
// an Eastern hour, in winter and in summer
is('2026-12-30T15:59:00-05:00','winter','live');is('2026-12-30T16:00:00-05:00','winter','over');is('2027-07-09T15:59:00-04:00','summer','live');is('2027-07-09T16:00:00-04:00','summer','over');
// no hour: open until midnight here
is('2027-01-15T23:59:00-05:00','allday','live');is('2027-01-16T00:00:00-05:00','allday','over');says('2027-01-15T09:00:00-05:00','allday','Closes today, Jan 15');says('2027-01-14T23:30:00-05:00','allday','Closes tomorrow, Jan 15');
// a Pacific deadline that ends the next morning here
is('2027-01-04T00:15:00-05:00','pacific','live');is('2027-01-04T02:58:00-05:00','pacific','live');is('2027-01-04T02:59:00-05:00','pacific','over');says('2027-01-03T20:00:00-05:00','pacific','Closes tonight at 11:59 pm Pacific');says('2027-01-04T00:15:00-05:00','pacific','Closes at 2:59 am');
// opens later in the day
is('2027-02-05T10:00:00-05:00','opening','wait');is('2027-02-05T17:00:00-05:00','opening','live');at('2027-02-05T10:00:00-05:00');assert.equal(view.opens(by.opening),'Opens today at 5 pm');
// a lottery, then open sign-up. A late round with its own last day.
says('2027-01-10T12:00:00-05:00','lottery','Lottery closes in 4 days, Jan 14');is('2027-01-15T13:00:00-05:00','lottery','late');is('2027-06-12T00:00:00-04:00','lottery','over');is('2027-03-30T23:00:00-04:00','latefee','late');is('2027-03-31T00:00:00-04:00','latefee','over');at('2027-03-30T23:00:00-04:00');assert.ok(view.live(by.latefee));
is('2027-02-20T23:00:00-05:00','event','live');is('2027-02-01T12:00:00-05:00','shut','over');
// lists show what's open, then what isn't open yet with the soonest opening first, then what's closed
at('2027-01-03T12:00:00-05:00');const mix=[{id:'closed',shut:1},{id:'later',later:1,pin:1},{id:'opens2',opens:'2027-03-01',close:'2027-03-02'},{id:'opens1',opens:'2027-01-25',close:'2027-05-01'},{id:'always'},{id:'closes2',close:'2027-04-01'},{id:'closes1',close:'2027-01-09'}].map(o=>({...base,...o}));
for(const l of [mix,[...mix].reverse()])assert.equal([...l].sort(view.ahead).map(o=>o.id).join(' '),'closes1 closes2 always opens1 opens2 later closed');
// the calendar file, read as text
const cal=(iso,id)=>{at(iso);return view.ical([by[id]]).replace(/\r\n /g,'')},has=(iso,id,...want)=>{const c=cal(iso,id);for(const w of want)assert.ok(c.includes(w),id+' calendar needs '+w+'\n'+c)};
has('2026-12-26T12:00:00-05:00','winter','DTSTART:20261230T210000Z','closes at 4 pm Eastern');has('2027-06-01T12:00:00-04:00','summer','DTSTART:20270709T200000Z');
has('2026-12-26T12:00:00-05:00','allday','DTSTART;VALUE=DATE:20270115');
has('2026-12-26T12:00:00-05:00','central','DTSTART:20270120T230000Z','closes at 5 pm Central (6 pm Eastern)');
has('2026-12-26T12:00:00-05:00','pacific','DTSTART;VALUE=DATE:20270103','closes at 11:59 pm Pacific (January 4 at 2:59 am Eastern)');
has('2026-12-26T12:00:00-05:00','opening','DTSTART:20270205T220000Z','DTSTART:20270207T220000Z');
// a listing page names the Eastern day when it is the next one
at('2027-01-02T12:00:00-05:00');assert.ok(view.info(by.pacific).includes('January 3, 2027 at 11:59 pm Pacific (January 4 at 2:59 am Eastern)'));assert.ok(view.info(by.central).includes('January 20, 2027 at 5 pm Central (6 pm Eastern)'));
// search
const hits=q=>items.filter(view.find(q)).map(o=>o.id).sort().join(' ');
for(const q of ['homeschool','home school','home-school','homeschooled','Home schooler'])assert.equal(hits(q),'home1 home2',q);
for(const q of ['non citizen','non-citizen','noncitizen','not a US citizen','non-US citizen','not a citizen'])assert.equal(hits(q),'status1 status3 status5',q);
assert.equal(hits('undocumented'),'status1');
// a search puts names first, then who runs it, then the rest. Closed listings go last, and scholarships wait unless the search asks for them.
at('2026-12-26T12:00:00-05:00');const pool=[{id:'garden',k:'Volunteering',sum:'Plant food for a nursing home.'},{id:'ward',k:'Volunteering',t:'Hospital volunteers',sum:'Help nurses.'},{id:'award',k:'Scholarships',t:'Nursing award',close:'2027-01-02'},{id:'camp',k:'Summer programs',t:'Robotics camp',sum:'Build.'},{id:'cup',t:'Robotics cup',close:'2026-12-30'},{id:'old',t:'Robotics league',shut:1},{id:'shift',k:'Paid work',t:'Pool aide'},{id:'talk',k:'Classes and events',t:'Talk about jobs'}].map(o=>({...base,t:'Test',...o}));
const first=q=>{const h=view.find(q),r=pool.filter(h);return Array.from(view.order(r,h)).flatMap(k=>r.filter(o=>o.k===k).sort(view.best(h))).map(o=>o.id).join(' ')};
{const list=view.shown,keep=list.splice(0,list.length,...pool);try{assert.equal(first('nursing'),'ward garden award');assert.equal(first('nursing scholarship'),'award');assert.equal(first('robotics'),'cup old camp');assert.equal(first('jobs'),'shift talk')}finally{list.splice(0,list.length,...keep)}}
// a grade or an age in the search, a spelling mistake, and a closed program that this year's seniors can't come back to
assert.equal(hits('7th grade'),'middle');assert.equal(hits('jobs for 14 year olds'),'work14');assert.equal(hits('jobs for 16 year olds'),'work14 work16');assert.equal(hits('robotcis'),'middle');
assert.ok(!hits('grade 12').split(' ').includes('shut')&&hits('grade 11').split(' ').includes('shut'));
// when nothing has every word, the search shows what comes closest and says so
{const close=q=>{const h=view.find(q);return[hits(q),!!h.loose]};assert.deepEqual(close('robotics zzyzx'),['middle',true]);assert.deepEqual(close('homeschool'),['home1 home2',false]);assert.deepEqual(close('zzyzx'),['',false]);
const h=view.find('refugee gears');assert.ok(h.loose&&h.score(by.middle)>h.score(by.home1))}
assert.equal(hits('NHS'),items.filter(o=>o.k==='Volunteering').map(o=>o.id).sort().join(' '));assert.ok(view.find('beta club').honor);
// a listing can't call its sign-up open and be marked as not open yet
{const box={window:{}};vm.runInNewContext(fs.readFileSync(new URL('./src/data.js',import.meta.url),'utf8'),box);const bad=box.window.WP.items.filter(o=>o.later&&(o.opens||/(^|[.] )(open now|(sign-?up|registration|entry) (is|are) open)/i.test(o.when)));assert.equal(bad.map(o=>o.id).join(' '),'','says open and not open yet')}
// every row says what it is in one short line, and the two split sections both have something under each heading
{const box={window:{}};vm.runInNewContext(fs.readFileSync(new URL('./src/data.js',import.meta.url),'utf8'),box);const I=box.window.WP.items,ids=l=>l.map(o=>o.id).join(' ');
assert.equal(ids(I.filter(o=>{const s=view.says(o);return s.length>84||!/[.?"\u201d]$/.test(s)})),'','the "is" line is too long or has no period');assert.equal(ids(I.filter(o=>(o.need||o.who).length>94)),'','the "who" line in the list is too long, so it needs a shorter "need"');
assert.equal(ids(I.filter(o=>/[\u2013\u2014;!]|\s{2}/.test((o.is||'')+(o.need||'')))),'','fix the "is" or "need" line');assert.equal(ids(I.filter(o=>o.go&&o.k!=='Volunteering'||o.set&&o.k!=='Classes and events')),'','"go" is for volunteering and "set" is for classes');
for(const[k,f]of[['Volunteering','go'],['Classes and events','set']]){const l=I.filter(o=>o.k===k),n=l.filter(o=>o[f]).length;assert.ok(n>2&&l.length-n>2,k+' has an empty heading')}}
// listing names use title case. Small words (a, the, and, for, to, of, in, at...) stay lowercase in the middle, and a few brands spell themselves their own way.
{const box={window:{}};vm.runInNewContext(fs.readFileSync(new URL('./src/data.js',import.meta.url),'utf8'),box);const small=/^(a|an|the|and|or|but|nor|for|to|of|in|on|at|by|as|vs)$/,brand=/^(eCYBERMISSION|iContact|iNaturalist|i9|al|\d.*)$/;
const bad=box.window.WP.items.filter(o=>o.t.split(' ').some((w,i,l)=>{const b=w.replace(/^[^\p{L}\d$]+|[^\p{L}\d]+$/gu,'');return/^[a-z]/.test(b)&&!brand.test(b)&&(!small.test(b)||i===0||i===l.length-1)}));assert.equal(bad.map(o=>o.t).join(' | '),'','these names need capitals')}
// the price is on the page, and a name can't put its own code there
assert.ok(view.info(by.middle).includes('<dt>Cost</dt><dd>$20</dd>'));for(const h of [view.info(by.middle),view.row(by.middle)])assert.ok(h.includes('Robotics &amp; &lt;b&gt;gears&lt;/b&gt;')&&!h.includes('<b>gears'));
// the newsletter sheet: things with 10 days left come first, and one with an early step leaves when that step is over
{const kinds=['Paid work','Internships','Volunteering','Summer programs','Competitions','Scholarships'],made=[];
for(let i=0;i<18;i++)made.push({...base,id:'near'+i,t:'Near '+i,k:kinds[i%6],pin:1,close:'2027-01-08'},{...base,id:'far'+i,t:'Far '+i,k:kinds[i%6],close:'2027-01-28'});
made.push({...base,id:'step',t:'Step',k:'Councils and clubs',pin:1,close:'2027-01-31',by:'2027-01-16',first:'Go to a meeting January 16 first'});
const list=view.shown,keep=list.splice(0,list.length,...made),ids=iso=>{at(iso);return Array.from(view.sheet('2027-01'),o=>o.id)};
try{let l=ids('2027-01-06T12:00:00-05:00');assert.equal(l.length,12);assert.ok(l.includes('step')&&!l.some(i=>i.startsWith('near')),'near deadlines took a spot: '+l);
for(const h of [view.dueText('2027-01'),view.dueText('2027-01',1),view.duePage('2027-01')])assert.ok(h.includes('Go to a meeting January 16 first.'));
assert.ok(!ids('2027-01-17T12:00:00-05:00').includes('step'),'the step is over');
list.splice(0,list.length,...made.filter(o=>!o.id.startsWith('far')));l=ids('2027-01-06T12:00:00-05:00');assert.equal(l.length,12);assert.ok(l.includes('near0'),'near ones fill empty spots')}
finally{list.splice(0,list.length,...keep)}}
/* anything that reads the site without running scripts gets links to real listings, never an error */
{const {make}=await import('./src/pages.mjs'),P=make();for(const f of ['index.html','browse.html','list.html']){const h=P[f].replace(/<script[\s\S]*?<\/script>/g,'').split('<footer')[0];assert.ok(!/didn.t load/.test(h),f+' shows an error before it has tried to load');for(const u of ['/volunteering','/jobs','/scholarships'])assert.ok(h.includes('href="'+u+'"'),f+' is missing the link to '+u)}}
if(!process.env.ZONE_TEST)for(const TZ of ['America/Los_Angeles','Asia/Tokyo','Europe/London']){const r=spawnSync(process.execPath,[fileURLToPath(import.meta.url)],{env:{...process.env,TZ,ZONE_TEST:'1'},encoding:'utf8'});if(r.status)throw new Error('fails when the device is in '+TZ+'\n'+r.stderr)}
if(!process.env.ZONE_TEST)console.log('date and search checks pass, in four time zones');
