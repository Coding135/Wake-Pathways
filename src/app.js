(function(){
'use strict';
/* if the listings never arrive, the menu still works and the page says what went wrong */
var lost=!window.WP;if(lost){window.WP={items:[],map:{towns:{}}};window.wpLost&&wpLost()}
var still=!!window.WP.build,D=window.WP.items,M=window.WP.map,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var nice=function(s){return esc(s).replace(/(\w)'(\w)/g,'$1\u2019$2').replace(/(\w)'/g,'$1\u2019')};
var q=new URLSearchParams(location.search);
var byId=Object.create(null);D.forEach(function(o){byId[o.id]=o});
var WIDE={Countywide:1,'Across NC':1,National:1,Online:1};
var LIKES=[['help','help people','likes helping people'],['outside','be outside'],['animals','work with animals'],['build','build things'],['art','make art or perform'],['science','do science'],['business','learn business'],['say','have a say'],['paid','earn some money'],['college','pay for college'],['anything','try anything']];
var GR=[6,7,8,9,10,11,12],TH=function(g){return g+'th'};
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
var day=function(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])};
/* every date here is a Wake County date, so "now" is read in Eastern time whatever the clock on the device says */
var IN=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),nowT=0,nowS='';
var now=function(){var t=Date.now();if(!nowS||Math.abs(t-nowT)>1e4){var p={};IN.formatToParts(new Date(t)).forEach(function(x){p[x.type]=x.value});nowT=t;nowS=p.year+'-'+p.month+'-'+p.day+'T'+(p.hour==='24'?'00':p.hour)+':'+p.minute}return nowS};
var today=function(){return day(now().slice(0,10))};
var gap=function(s){return Math.round((day(s)-today())/864e5)};
var full=function(s){var d=day(s);return MON[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()};
var short=function(s){var d=day(s);return MON[d.getMonth()].slice(0,3)+' '+d.getDate()};
var left=function(o){var n=gap(when(o));if(when(o)!==o.on)return n<0?'Closes at '+clock(o.end.slice(11)):n===0?'Closes today':n===1?'Closes tomorrow':'Closes in '+n+' days';return n===0?'Today':n===1?'Tomorrow':'In '+n+' days'};
var clock=function(t){var h=+t.slice(0,2),m=t.slice(3);return t==='12:00'?'noon':(h%12||12)+(m==='00'?'':':'+m)+(h<12?' am':' pm')};
/* o.at is the closing hour in Eastern time, when the official page gives one. A page in another time zone can close after midnight here: then o.end is that moment, and o.zone is how the page prints it. */
var ended=function(o){return now()>=(o.end||o.close+'T'+(o.at||'24:00'))};
/* o.then says what you can still do after the closing date, and o.last is the day that stops too. With no such day on the page, o.quiet is when we stop showing it as possible. */
var late=function(o){return !o.shut&&!!o.then&&ended(o)&&now()<(o.last||o.quiet)+'T24:00'};
var live=function(o){return !o.shut&&(o.close?!ended(o)||late(o)&&!!o.last:!!o.on&&gap(o.on)>=0)};
var over=function(o){return !!o.shut||!!o.close&&ended(o)&&!late(o)};
var when=function(o){return late(o)&&o.last||o.close||o.on};
/* not open yet: either we know the day it opens, or the page only says later */
var wait=function(o){return !over(o)&&!late(o)&&(o.opens?now()<o.opens+'T'+(o.oat||'00:00'):!!o.later)};
var hour=function(o){return o.at?' at '+clock(o.at):''};
var shuts=function(o){return short(o.close)+hour(o)};
var opens=function(o){return'Opens '+(gap(o.opens)===0?'today':short(o.opens))+(o.oat?' at '+clock(o.oat):'')};
/* the full closing time, as the listing page, the copied list and the calendar give it */
var exact=function(o){return o.end?' at '+o.zone:o.at?hour(o)+' Eastern':''};
var here=function(o){var d=o.end.slice(0,10);return o.end.slice(11)==='00:00'?'(midnight Eastern)':'('+(d===o.close?'':full(d).replace(/,.*/,'')+' at ')+clock(o.end.slice(11))+' Eastern)'};
/* on the last night of a deadline set in another time zone, say when it really stops */
var soon=function(o){var n=gap(o.close),t=late(o)||!o.end||n>0?left(o)+(late(o)||n<0?'':', '+shuts(o)):n<0?left(o):'Closes tonight at '+o.zone;return o.what?t.replace(/^Closes/,o.what+' closes'):t};
/* the dates are set but the form is not up, and the wording does not say so */
var mute=function(o){return wait(o)&&!o.opens&&!o.close&&!/open|not posted|expected|usually|apply|sign.?up|closed|full|posted/i.test(o.when)};
var tells=function(o){return !o.close||o.shut?(mute(o)?'Not open yet. ':'')+nice(o.when):over(o)?'Closed '+shuts(o):late(o)?nice(o.then):wait(o)?(o.opens?opens(o):'Not open yet')+', closes '+shuts(o):still?(o.what?o.what+' closes ':'Closes ')+shuts(o):soon(o)};
D=D.filter(function(o){return !(o.on&&!o.close&&gap(o.on)<0)});
/* when a closed program opens again, this year's seniors have left and this year's juniors are the seniors */
var fits=function(o,g){if(!g)return true;if(o.shut){if(+g===12)return false;if(o.g[0]===12)return +g===11}return o.g[0]<=g&&g<=o.g[1]};
var rank=function(a,b){return(over(a)?1:0)-(over(b)?1:0)||(live(b)?1:0)-(live(a)?1:0)||(live(a)&&live(b)?(when(a)<when(b)?-1:when(a)>when(b)?1:0):0)||(b.pin||0)-(a.pin||0)};
/* lists show what's open, then what isn't open yet with the soonest opening first, then what's closed. The deadline view uses rank, so it stays in date order. */
var ahead=function(a,b){var x=wait(a),y=wait(b),p=x&&a.opens||'9',q=y&&b.opens||'9';return(over(a)?1:0)-(over(b)?1:0)||(x?1:0)-(y?1:0)||(p<q?-1:p>q?1:0)||rank(a,b)};

/* saved list, kept in this browser only */
var KEY='wp-list',mine=function(){try{var l=JSON.parse(localStorage.getItem(KEY));return Array.isArray(l)?l:[]}catch(e){return[]}};
var setMine=function(l){try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){return false}paintCount();return true};
var paintCount=function(){var n=mine().filter(function(i){return byId[i]}).length;$$('[data-count]').forEach(function(e){e.textContent=n?' ('+n+')':''})};
var toastT,toast=function(h){var t=$('.toast');if(!t)return;t.innerHTML=h;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},3200)};
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-keep]');if(!b)return;
  var id=b.getAttribute('data-keep'),l=mine(),i=l.indexOf(id);i<0?l.push(id):l.splice(i,1);
  if(!setMine(l)){toast(i<0?'Your browser wouldn\u2019t save this. Copy the link to keep it.':'Your browser wouldn\u2019t change your list.');return}
  $$('[data-keep="'+id+'"]').forEach(function(x){x.setAttribute('aria-pressed',i<0);if(x.classList.contains('btn'))x.textContent=i<0?'On your list':'Add to my list'});
  toast(i<0?'Added to your list. <a href="/list">See it</a>':'Taken off your list.');
  if(document.body.dataset.page==='list')listPage();
});

/* the last search in this tab, so a listing can lead back to it with every pick still in place */
var sess=function(k,v){try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
var came=function(){try{var r=new URL(document.referrer);if(r.origin!==location.origin)return'';return/^\/opportunities\/?$/.test(r.pathname)?r.search:/^\/(opportunities\/.|write-it-down$)/.test(r.pathname)?sess('wp-from')||'':''}catch(e){return''}};

/* in the last 7 days before it closes, or before a one-day event, the days left are marked in yellow. The built pages leave this out, because it changes every day. */
var hot=function(o){return !still&&live(o)&&!late(o)&&!wait(o)&&!!when(o)&&gap(when(o))<=7};
var flag=function(o){if(!hot(o))return tells(o);if(!o.close)return'<mark>'+left(o)+'</mark> '+nice(o.when);var t=soon(o).split(', ');return'<mark>'+t.shift()+'</mark>'+(t.length?' '+t.join(', '):'')};
/* one listing, as a row: what it is, then where and who can do it.
   `is` is the short line for the first part. A listing without one uses the first sentence of its description.
   `need` is a shorter `who`, only there when `who` is long. The listing's own page always shows the full `who`, and search reads only the full words, never these two. */
var says=function(o){return o.is||(o.sum.match(/^.*?[a-zA-Z0-9)%]\.(?= [A-Z0-9$]|$)/)||[o.sum])[0]};
var KEEP='<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M3 1.5h14v20.5l-7-5.6-7 5.6z"/></svg>';
var row=function(o,slim){
  var h='<li class="row" data-id="'+o.id+'"><div><h3><a href="/opportunities/'+o.id+'">'+nice(o.t)+'</a></h3><p class="is">'+nice(says(o))+'</p><p class="who">'+(slim?'':'<b>'+esc(o.town)+'</b>. ')+nice(o.need||o.who)+'</p></div>';
  if(slim)return h+'</li>';
  return h+'<p class="fact'+(over(o)?' shut':'')+'"><b>'+nice(/^Free([.,]|$)/.test(o.cost)&&!o.plus?'Free':o.cost)+'</b>'+flag(o)+'</p><button class="keep" data-keep="'+o.id+'" aria-pressed="'+(mine().indexOf(o.id)>=0)+'" aria-label="Keep '+esc(o.t)+' on my list">'+KEEP+'</button></li>';
};

/* fill-in-the-blank choice. With `multi`, the menu stays open while you pick and val is a list. */
var openPick=null;
function picker(el,opts,val,cb,label,num,multi){
  var id='p'+Math.random().toString(36).slice(2,7),b=document.createElement('span'),p=document.createElement('div'),u=document.createElement('ul'),ft,at=0,type='',typeT;
  el.classList.add('pick');el.innerHTML='';b.className='blank';b.tabIndex=0;b.setAttribute('role','combobox');b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);
  p.className='pop'+(multi?' multi':'');u.id=id;u.setAttribute('role','listbox');u.tabIndex=-1;u.setAttribute('aria-label',label);if(multi)u.setAttribute('aria-multiselectable','true');
  opts.forEach(function(o,i){var l=document.createElement('li');l.setAttribute('role','option');l.id=id+'-'+i;l.textContent=o[1];l.dataset.i=i;u.appendChild(l)});
  p.appendChild(u);
  if(multi){ft=document.createElement('div');ft.className='foot';ft.innerHTML='<b aria-live="polite"></b><button class="btn" type="button" tabindex="-1">Done</button>';p.appendChild(ft)}
  el.appendChild(b);el.appendChild(p);
  var L=[].slice.call(u.children);
  var find=function(v){return opts.findIndex(function(o){return String(o[0])===String(v)})};
  var move=function(i){at=(i+L.length)%L.length;L.forEach(function(l,j){l.classList.toggle('at',j===at)});b.setAttribute('aria-activedescendant',L[at].id);var l=L[at];if(l.offsetTop<u.scrollTop)u.scrollTop=l.offsetTop-8;else if(l.offsetTop+l.offsetHeight>u.scrollTop+u.clientHeight)u.scrollTop=l.offsetTop+l.offsetHeight-u.clientHeight+8};
  var isOpen=function(){return el.classList.contains('open')};
  var paint=function(){
    var on=(multi?val:[val]).map(find).filter(function(i){return i>=0}),many=on.length>1;if(!on.length)on=[0];
    if(many){var t=multi.say(on.map(function(i){return opts[i]})).replace(/ (\d+) more$/,' $1\u00a0more'),k=t.lastIndexOf(' ')+1,z=document.createElement('span');b.textContent=t.slice(0,k);z.className='z';z.textContent=t.slice(k);b.appendChild(z)}
    else b.textContent=opts[on[0]][2]||opts[on[0]][1];
    el.classList.toggle('many',many);b.setAttribute('aria-label',label+': '+on.map(function(i){return opts[i][1]}).join(', '));
    L.forEach(function(l,j){l.setAttribute('aria-selected',on.indexOf(j)>=0)});if(!isOpen())at=on[0];
  };
  var set=function(v,quiet){if(multi)val=(v||[]).slice();else{var i=find(v);val=opts[i<0?0:i][0]}paint();if(!quiet)cb(val)};
  var close=function(){el.classList.remove('open');p.classList.remove('keys');b.setAttribute('aria-expanded','false');b.removeAttribute('aria-activedescendant');if(openPick===close)openPick=null};
  /* one pick closes the menu. In a multi menu only the first line does, because it means "no limit". */
  var take=function(i){if(!multi){close();set(opts[i][0]);return}if(!i){close();set([]);return}var v=opts[i][0],n=val.indexOf(v);set(n<0?val.concat([v]):val.filter(function(x){return x!==v}));ft.firstChild.textContent=multi.tally()};
  /* the menu is placed once, when it opens, so it stays still while the words behind it change */
  /* if the list is longer than the menu, end on half a row so it's clear there is more */
  var fit=function(h){var f=ft.offsetHeight,g=L[1].offsetHeight,all=u.scrollHeight+f;if(all>h)h=f+8+(Math.floor((h-f-8)/g-.5)+.5)*g;p.style.maxHeight=h+'px'};
  var place=function(){
    var bar=el.closest('.mini'),W=document.documentElement.clientWidth,R=b.getClientRects(),r=R[R.length-1],many=el.classList.contains('many');
    if(innerWidth<=640){if(!bar)scrollBy({top:(el.closest('.say')||el).getBoundingClientRect().top-84,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});if(multi)fit(innerHeight*.66);return}
    if(!bar)p.style.minWidth=Math.min(Math.max(240,many?0:el.offsetWidth),W-32)+'px';
    var y=bar?bar.getBoundingClientRect().bottom+6:(many?r.bottom:el.getBoundingClientRect().bottom)+10,x=Math.max(16,Math.min(r.left-(bar?14:0),W-16-p.offsetWidth)),s=bar?{left:0,top:0}:el.closest('.say').getBoundingClientRect(),room=innerHeight-y-16;
    p.style.left=x-s.left+'px';p.style.top=y-s.top+'px';
    if(multi){if(room<320&&!bar){scrollBy({top:320-room,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});room=320}fit(Math.min(560,room))}
  };
  var open=function(){if(openPick)openPick();openPick=close;p.style.cssText='';if(num)L.forEach(function(l,i){var n=num(opts[i][0]),s=l.lastElementChild||l.appendChild(document.createElement('span'));s.textContent=n;l.classList.toggle('nil',!n);l.setAttribute('aria-label',opts[i][1]+', '+n+(n===1?' listing':' listings'))});if(multi)ft.firstChild.textContent=val.length?multi.tally():'Pick as many as you want';place();el.classList.add('open');b.setAttribute('aria-expanded','true');move(at)};
  b.addEventListener('click',function(){isOpen()?close():open()});
  u.addEventListener('mousemove',function(e){var l=e.target.closest('li');if(l&&+l.dataset.i!==at)move(+l.dataset.i)});
  u.addEventListener('click',function(e){var l=e.target.closest('li');if(l){if(multi)move(+l.dataset.i);take(+l.dataset.i);b.focus({preventScroll:true})}});
  if(multi)ft.lastChild.addEventListener('click',function(){close();b.focus({preventScroll:true})});
  b.addEventListener('keydown',function(e){
    var on=isOpen(),k=e.key;if(e.metaKey||e.ctrlKey||e.altKey)return;p.classList.add('keys');
    if(!on&&(k==='ArrowDown'||k==='ArrowUp'||k==='Enter'||k===' ')){e.preventDefault();open();return}
    if(!on)return;
    if(k==='ArrowDown'){e.preventDefault();move(at+1)}else if(k==='ArrowUp'){e.preventDefault();move(at-1)}
    else if(k==='Home'){e.preventDefault();move(0)}else if(k==='End'){e.preventDefault();move(L.length-1)}
    else if(k==='Escape'){e.preventDefault();close()}else if(k==='Tab')close();
    else if(k==='Enter'||k===' '){e.preventDefault();take(at)}
    else if(k.length===1){clearTimeout(typeT);type+=k.toLowerCase();typeT=setTimeout(function(){type=''},600);var i=opts.findIndex(function(o){return o[1].toLowerCase().indexOf(type)===0});if(i>=0)move(i)}
  });
  set(val,true);return{set:set,el:el};
}
var wideNow=innerWidth;addEventListener('resize',function(){if(innerWidth!==wideNow){wideNow=innerWidth;if(openPick)openPick()}});
document.addEventListener('pointerdown',function(e){if(openPick&&!e.target.closest('.pick'))openPick()});

/* calendar files */
var pad=function(n){return(n<10?'0':'')+n},stamp=function(d){return''+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())};
/* an Eastern clock time on a given day, as a moment anywhere */
var eastern=function(d,at){var u=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),+at.slice(0,2)+5,+at.slice(3))),h=+u.toLocaleString('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'});return h===+at.slice(0,2)?u:new Date(+u-36e5)};
var utc=function(d){return d.toISOString().replace(/[-:]|\.\d+/g,'')};
var txt=function(s){return String(s).replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\n/g,'\\n')};
var ical=function(list){
  var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wake Pathways//EN','CALSCALE:GREGORIAN'];
  var put=function(o,key,d,at,title,ring){var n=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
    L.push('BEGIN:VEVENT','UID:'+o.id+key+'@wakepathways','DTSTAMP:'+stamp(today())+'T120000Z');
    if(at){var u=eastern(d,at);if(/opens$/.test(key))ring='-PT15M';L.push('DTSTART:'+utc(u),'DTEND:'+utc(new Date(+u+9e5)))}else L.push('DTSTART;VALUE=DATE:'+stamp(d),'DTEND;VALUE=DATE:'+stamp(n));
    L.push('SUMMARY:'+txt(title),'DESCRIPTION:'+txt(o.who+'. '+o.cost+'.'+(o.tip?'\n'+o.tip:'')+'\nCheck the official page: '+o.url),'URL:'+o.url,'BEGIN:VALARM','TRIGGER:'+ring,'ACTION:DISPLAY','DESCRIPTION:'+txt(title),'END:VALARM','END:VEVENT')};
  list.forEach(function(o){
    if(o.opens&&wait(o))put(o,'-opens',day(o.opens),o.oat||'',o.t+' opens'+(o.oat?' at '+clock(o.oat)+' Eastern':''),'PT9H');
    /* A deadline in another time zone sits at its Eastern hour. When that hour falls after midnight here, it stays a whole-day note on the day the program prints, with the Eastern hour in its name, so nobody plans to finish a day late. */
    var at=!late(o)&&o.close&&(o.end?o.end.slice(0,10)===o.close&&o.end.slice(11):o.at);
    put(o,'',day(when(o)),at,o.t+(o.close?(o.what?' '+o.what.toLowerCase():'')+' closes'+(late(o)?'':exact(o)+(o.end?' '+here(o):'')):''),'-P3D')});
  L.push('END:VCALENDAR');
  return L.map(function(l){return l.replace(/(.{60})(?=.)/gu,'$1\r\n ')}).join('\r\n')+'\r\n';
};
function ics(list){
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ical(list)],{type:'text/calendar'}));a.download=list.length>1?'wake-pathways-dates.ics':list[0].id+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
  toast(list.length>1?'Dates saved as a calendar file.':'Saved as a calendar file.');
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ics]');if(b)ics(b.dataset.ics.split(',').map(function(i){return byId[i]}))});
var dated=function(){return D.filter(live).sort(function(a,b){return day(when(a))-day(when(b))})};

/* photo swap */
function swap(box,name,alt){
  var cur=$('img:last-of-type',box);if(cur&&cur.dataset.n===name)return;
  var im=new Image();im.dataset.n=name;im.alt=alt;im.sizes='(max-width:820px) 92vw, 38vw';im.srcset='/img/'+name+'-700.webp 700w, /img/'+name+'-1200.webp 1200w';im.src='/img/'+name+'-700.webp';im.className='out';
  box.dataset.want=name;
  var show=function(){if(box.dataset.want!==name)return;box.appendChild(im);void im.offsetWidth;im.classList.remove('out');setTimeout(function(){$$('img',box).forEach(function(x){if(x!==im)x.remove()})},480)};
  im.decode?im.decode().then(show,show):im.onload=show;
}
var ALT={help:'Two volunteers holding shovels after planting trees',outside:'Volunteers in waders working along a marsh',animals:'A teenager in a bucket hat holding a small brown dog',build:'Students standing around a workbench in a school shop',art:'Three students painting a mural together',science:'A student measuring liquid at a lab bench',business:'Students laughing around a meeting table',say:'Two student volunteers with badges at a public event',paid:'A teenager in a cap working a stall outdoors',college:'Two graduates in gowns holding up their caps',anything:'Four friends sitting on a wall and talking'};

/* home */
function home(){
  var g=11,like='help',deal=0,out=$('#hits'),after=$('#after'),box=$('#shot');
  var draw=function(){
    var all=D.filter(function(o){return fits(o,g)&&!over(o)&&(like==='anything'||o.in.indexOf(like)>=0)});
    var set;
    if(like==='anything'){all=all.filter(function(o){return o.pin});var s=deal*7+g;set=all.map(function(o,i){return[(Math.sin((i+1)*12.9898+s*78.233)*43758.5453)%1,o]}).sort(function(a,b){return a[0]-b[0]}).slice(0,5).map(function(x){return x[1]})}
    else{var first={help:'Volunteering',animals:'Volunteering',paid:'Paid work',college:g>10?'Scholarships':0}[like],kinds={};set=all.sort(function(a,b){return(b.k===first?1:0)*(b.pin||0)-(a.k===first?1:0)*(a.pin||0)||(wait(a)?1:0)-(wait(b)?1:0)||(b.pin||0)-(a.pin||0)||rank(a,b)});if(!first)set=set.filter(function(o){return o.pin&&(kinds[o.k]=(kinds[o.k]||0)+1)<3}).concat(set).filter(function(o,i,l){return l.indexOf(o)===i});set=set.slice(0,5)}
    var name=LIKES.find(function(l){return l[0]===like})[1],none=!all.length,tot=D.filter(function(o){return fits(o,g)&&o.in.indexOf(like)>=0}).length;
    if(none)set=D.filter(function(o){return fits(o,g)&&o.pin&&o.k==='Volunteering'}).sort(rank).slice(0,4);
    out.innerHTML=(none?'<li class="hs">'+(function(m){return like==='paid'?'Nothing on our list pays before '+TH(m)+' grade.':'Nothing we list to '+name+' takes '+TH(g)+' graders yet.'})(Math.min.apply(0,D.filter(function(o){return o.in.indexOf(like)>=0}).map(function(o){return o.g[0]})))+' Here\u2019s what '+TH(g)+' graders can do now.</li>':'')+set.map(function(o){return row(o)}).join('');
    if(like==='anything')after.innerHTML='<button class="btn" id="deal">Show me five more</button><a class="link" href="/opportunities?grade='+g+'">See everything for '+TH(g)+' grade</a>';
    else if(none)after.innerHTML='<a class="btn" href="/opportunities?grade='+g+'">See everything for '+TH(g)+' grade</a>';
    else if(tot>5)after.innerHTML='<a class="btn" href="/opportunities?grade='+g+'&like='+like+'">See all '+tot+'</a>';
    else after.innerHTML='<p>'+'That\u2019s all we have for '+TH(g)+' graders who want to '+name+'. If you know of another one, tell us.</p><a class="link" href="/suggest">Suggest one</a>';
    var d=$('#deal');if(d)d.onclick=function(){deal++;draw();$('#deal').focus({preventScroll:true})};
    swap(box,like,ALT[like]);
    /* a screen reader reads the sentence with the choices in it */
    var w=$$('#find .say .pick>.blank').map(function(b){return b.textContent});if(w.length>1)$('#find .say').setAttribute('aria-label','I\u2019m in '+w[0]+' and I\u2019d like to '+w[1]+'.');
  };
  picker($('#pg'),GR.map(function(n){return[n,TH(n)+' grade']}),g,function(v){g=+v;sess('wp-grade',g);draw()},'Your grade');
  picker($('#pl'),LIKES.map(function(l){return[l[0],l[1]]}),like,function(v){like=v;draw()},'What you would like to do');
  draw();
  /* get the other photos ready before anyone picks them, but only on a screen that uses the small ones. Phones show the big ones, so for them this would be 740 KB nobody sees. */
  var ready=function(){var p=$('img',box);if(!p)setTimeout(ready,1000);else if(/-700\./.test(p.currentSrc))LIKES.forEach(function(l){new Image().src='/img/'+l[0]+'-700.webp'})};setTimeout(ready,2500);

  var ds=dated(),pickd=[];ds.filter(function(o){return o.pin}).concat(ds).forEach(function(o){if(pickd.length<6&&!pickd.some(function(p){return when(p)===when(o)}))pickd.push(o)});pickd.sort(function(a,b){return when(a)<when(b)?-1:1});
  $('#dates').innerHTML=!pickd.length?'<li class="nodates">Nothing on our list has a date coming up right now.</li>':pickd.map(function(o){
    return'<li class="date"><time datetime="'+when(o)+'">'+short(when(o))+'</time><div><h3><a href="/opportunities/'+o.id+'">'+nice(o.t)+'</a></h3><p>'+nice(o.who)+'. '+nice(o.on?o.when:o.cost)+'.</p></div><div class="left"><b>'+(wait(o)&&o.opens?opens(o):left(o)+(o.at&&!late(o)?', by '+clock(o.at):''))+'</b><button class="link" data-ics="'+o.id+'">Add to my calendar</button></div></li>'}).join('');
  if(ds.length>pickd.length)$('#alldates').textContent='See all '+ds.length+' dates';else $('.alld').remove();
  var a=$('#allics');if(pickd.length>1)a.dataset.ics=pickd.map(function(o){return o.id}).join(',');else a.remove();
  mapInit();
}

/* map */
function mapInit(){
  var el=$('#map'),names=Object.keys(M.towns),SH={'Wendell':[822,556],'Knightdale':[690,470],'Zebulon':[905,398],'Rolesville':[752,284],'Wake Forest':[668,176],'Cary':[262,520],'Apex':[172,604],'Garner':[530,668],'Fuquay-Varina':[300,836],'Raleigh':[490,430],'Morrisville':[226,424],'Holly Springs':[226,712]};
  var of=function(t){return D.filter(function(o){return o.town===t})};
  var s='<svg viewBox="0 0 1000 '+M.h+'" role="img" aria-label="Map of the towns in Wake County"><path class="county" d="'+M.county+'"/>'+names.map(function(n){return'<path class="t" fill-rule="evenodd" data-t="'+n+'" d="'+M.towns[n].d+'"/>'}).join('')+'</svg>';
  names.sort(function(a,b){return SH[a][1]-SH[b][1]}).forEach(function(n){var c=of(n).length;s+='<button type="button" data-t="'+n+'" style="left:'+SH[n][0]/10+'%;top:'+SH[n][1]/M.h*100+'%" aria-label="'+n+', '+c+(c===1?' listing':' listings')+'">'+n+(c?' '+c:'')+'</button>'});
  el.innerHTML=s;
  var go=function(t){
    $$('[data-t]',el).forEach(function(x){var on=x.dataset.t===t;x.classList.toggle('on',on);if(x.tagName==='BUTTON')x.setAttribute('aria-pressed',on)});
    var l=of(t).sort(ahead);
    $('#town').innerHTML='<h3>'+t+'</h3>'+(l.length?'<ul class="rows">'+l.slice(0,4).map(function(o){return row(o,1)}).join('')+'</ul>'+(l.length>4?'<a class="link" href="/opportunities?town='+encodeURIComponent(t)+'">See all '+l.length+', plus '+of('Countywide').length+' all over the county</a>':''):'<p class="none">We have nothing listed in '+t+' yet. That doesn\u2019t mean there is nothing there. If you know a place that takes teenagers, send it to us and it can go on the map.</p><a class="link" href="/suggest?town='+encodeURIComponent(t)+'">Suggest a place in '+t+'</a>');
  };
  el.addEventListener('click',function(e){var t=e.target.closest('[data-t]');if(t)go(t.dataset.t)});
  var hov=function(e,on){var t=e.target.closest&&e.target.closest('[data-t]');if(t){var p=$('path[data-t="'+t.dataset.t+'"]',el);p.classList.toggle('hov',on)}};
  el.addEventListener('mouseover',function(e){hov(e,true)});el.addEventListener('mouseout',function(e){hov(e,false)});
  go('Cary');
}

/* search: whole words, plurals and the everyday words students use for the same thing */
var find=(function(){
  var flat=function(s){return s.normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()};
  var KIN=['coding code programming software computer computers','drama theater theatre acting actor','cooking cook baking bake baker bakery culinary chef','poetry poem poet','newspaper journalism journalist news reporter','politics political government election legislature','lawyer law legal trial','vet veterinary veterinarian vetcamp','babysitting babysit babysitter childcare daycare','hiking hike','biking bike cycling bicycle','swimming swim','investing invest investment stock finance','climate environment environmental sustainability','emt ems paramedic','movie film cinema filmmaking','aviation pilot flight flying airport airplane aerospace','photography photo photograph photographer','hispanic latino latina latinx','architecture architect','sewing sew fashion quilt stitch','disability disabled','singing sing choir chorus','robotics robot','contest competition','biology bio','retail store cashier','walk walker walking'].map(function(l){return l.split(' ')});
  var ALSO={music:['band','orchestra','choir','chorus']};['medical','medicine','doctor','healthcare','nurse','nursing'].forEach(function(w,i,l){ALSO[w]=l.concat('hospital')});
  var HEALTH=['healthcare','nursing','nurse'];Object.assign(ALSO,{nhs:['volunteer'],biology:['biomedical','biotech','biotechnology','bioinformatics','ecology','genetics','medical','veterinary','fisheries'],psychology:['mental','brain','neuroscience'],cna:HEALTH,dental:['healthcare'],dentist:['healthcare'],dentistry:['healthcare'],rotc:['cadet','cadets','military'],jrotc:['cadet','cadets','military'],asl:['deaf']});
  var KINDS={'Paid work':'paidjob','Volunteering':'volunteer','Competitions':'contest','Scholarships':'scholarship'},TAGS={animals:'animals',outside:'outside outdoors nature',science:'science stem',business:'business'};
  /* names made of two common words only count together */
  var NAMES=[[/\b(nc|north carolina) state\b/g,'ncstate'],[/\bwake tech(nical)?\b/g,'waketech'],[/\bfood bank\b/g,'foodbank'],[/\bchapel hill\b/g,'chapelhill'],[/\b(teen|youth) councils?\b/g,'teencouncil'],[/\b4 h\b/g,'fourh'],[/\bholly springs\b/g,'hollysprings'],[/\bwake forest\b/g,'wakeforest'],[/\bfuquay varina\b/g,'fuquayvarina'],[/\b(national )?(junior )?honou?r society\b|\bnjhs\b|\b(national )?beta club\b/g,'nhs']];
  /* worked out from the wording of a listing */
  var MEANS=[[/\b(video|digital|tabletop|board|computer) games?\b|\bgame (design|jam|dev|night)|\b(minecraft|esports?|gaming)\b/,'videogame'],[/\b(virtual|virtually|remote|remotely|from home|zoom)\b/,'fromhome'],[/\bhealth ?(careers?|sciences?|rex|profession)/,'healthcare'],[/\bocean (guardian|lab|science|dives?)|\bmarine (science|lab|life)|\bsea turtles?\b|\bfisheries\b/,'oceanlife'],[/\b(community|free|hot|weekend) (dinners?|meals?)\b|\bsalvation army kitchen\b|\bhomeless\b/,'mealhelp'],[/\b(older adults?|assisted living|nursing homes?|carehome|retirement (home|community|center)|with seniors|music for seniors)\b/,'olderadults']];
  var SAME=[[/\b(video ?games?|esports?|gaming|gamers?)\b/g,'videogame'],[/\b(remote|virtual|online|(from|at) home)\b/g,'fromhome'],[/\bjobs?\b(?! shadow)/g,'paidjob'],[/\b(computer science|cs)\b/g,'coding'],[/\bspecial needs\b/g,'disability'],[/\bmarine (biology|biologists?|sciences?)\b|\boceanography\b|\baquariums?\b/g,'oceanlife'],[/\bsoup kitchens?\b|\bhomeless shelters?\b/g,'mealhelp'],[/\b(elderly|old people|senior citizens?|senior centers?|nursing homes?|retirement homes?|assisted living)\b/g,'olderadults'],[/\bsign language\b/g,'asl'],[/\bgraphic design(er|ers)?\b/g,'design'],[/\b(community service|(service|volunteer) hours?)\b/g,'volunteer'],[/\bhome ?school(s|ed|ers?|ing)?\b/g,'homeschool'],[/\b(non|not|without)( an?)?( us| american)? ?citizen(s|ship)?\b/g,'noncitizen']];
  /* status words a listing uses for students who are not US citizens. Each one means something different, so the results say to check. */
  var STATUS=/\b(undocumented|daca|tps|dreamers?|refugees?|asylees?|immigrants?|visas?|green card|permanent residents?|legal residents?|nationals)\b/g,ANY=/\b(not|no) (have to|need to) be (an? )?(us )?citizens?\b|\bany (\w+ ){0,3}status\b/,
  /* and the lines that shut someone out, which must not count */
  OUT=/\b(green card( holders?)?|permanent residents?|visas?)( \w+){0,2} cannot\b|\bincludes green card holders?\b/g;
  var SKIP=/^(a|an|and|the|for|of|to|in|on|at|or|with|near|me|my|i|that|are|is|year|years|yr|yrs|yo|old|olds|age|ages|aged|teen|teens|teenager|teenagers|student|students|opportunity|opportunities|stuff|things)$/;
  /* a job or a volunteer spot that runs in June, July or August is a summer one, even if nobody wrote the word */
  var summer=function(o){return/\b(june|july|august)\b/i.test(o.when.replace(/june (to|through) (april|may)/gi,'').replace(/[^.;]*\b(appl|sign|regist|deadline|due|clos|open|post|nominat|submit|entr|last|was )[^.;]*/gi,''))};
  /* something that runs all over the county counts for every Wake County town, the same as in the town menu */
  var TOWNS=Object.keys(M.towns).map(function(t){return flat(t).replace(/ /g,'')});
  var text=function(o){if(!o.hay){var s=flat([o.t,o.org,o.sum,o.who,o.cost,o.when,o.town,o.k,KINDS[o.k]||''].concat(o.in.map(function(i){return TAGS[i]||''})).join(' '));NAMES.concat(MEANS).forEach(function(n){if(s.search(n[0])>=0)s+=' '+n[1]});if(/\bjobs?\b/i.test(o.t))s+=' paidjob';if(o.town==='Online')s+=' fromhome';if(o.town==='Countywide')s+=' '+TOWNS.join(' ');if(summer(o))s+=' summer';if(/\bhome ?school/.test(s))s+=' homeschool';var r=flat([o.who,o.tip||'',o.k==='Scholarships'?o.t+' '+o.sum:''].join(' ')).replace(OUT,' '),st=r.match(STATUS);if(st)s+=' '+st.join(' ');if(st||ANY.test(r))s+=' noncitizen';o.hay=' '+s+' '}return o.hay};
  var word=function(h,w){return h.indexOf(' '+w+' ')>=0||h.indexOf(' '+w+'s ')>=0};
  /* "jobs for 14 year olds": read the ages a listing gives, or use its grades when it gives none */
  var aged=function(o,n){var m=o.who.match(/(up to |under )?\bages? (\d{1,2})(?: ?(?:to|-|through) ?(\d{1,2}))?( (?:or|and) (?:under|younger))?/i)||o.who.match(/(\0)?\b(\d{1,2})(?:\+| (?:and|or) (?:up|older|over))/)||o.who.match(/(\0)?\bat least (\d{1,2})/i),top=m&&(m[1]||m[4]);return o.g[0]<=n-5&&o.g[1]>=n-6&&(!m||(top?n<=+m[2]:n>=+m[2]&&n<=(+m[3]||99)))};
  var memo={},plan=function(w){
    if(memo[w])return memo[w];
    var all=[w];if(w.length>3&&w!=='news'){if(/ies$/.test(w))all.push(w.slice(0,-3)+'y',w.slice(0,-1));else if(/[^s]s$/.test(w))all.push(w.slice(0,-1));if(/ing$/.test(w)&&w.length>5&&!KIN.some(function(l){return l.indexOf(w)>=0})){all.push(w.slice(0,-3)+'e');if(w.length>6)all.push(w.slice(0,-3))}}
    var more=all.slice(1);KIN.forEach(function(l){if(all.some(function(x){return l.indexOf(x)>=0}))more=more.concat(l)});all.forEach(function(x){if(ALSO[x])more=more.concat(ALSO[x])});
    /* a short word such as AI or art has to match exactly, unless nothing does (someone is still typing) */
    var start=w.length>5?2:w.length>3||w.length<2||!D.some(function(o){return word(text(o),w)});
    return memo[w]={w:w,start:start,more:more};
  };
  var fit=function(h,p){return(p.start?h.indexOf((p.start>1?'':' ')+p.w)>=0:word(h,p.w))||p.more.some(function(x){return word(h,x)})};
  /* how well a listing answers one word: the name counts most, then who runs it, then what it says. The exact word beats a related one, and a nursing home or a turtle hospital isn't about nursing.
     A word for a kind of thing, like jobs or scholarships, puts that whole kind first. */
  var part=function(s){s=flat(s).replace(/\bnursing homes?\b/g,'carehome').replace(/\bturtle hospital\b/g,'turtle rescue');NAMES.concat(MEANS,SAME).forEach(function(n){if(s.search(n[0])>=0)s+=' '+n[1]});return' '+s+' '};
  var near=function(o,p){var all=[p.w].concat(p.more);if(all.indexOf(KINDS[o.k])>=0)return 7;if(all.indexOf('paidjob')>=0)return 0;if(flat(o.town).replace(/ /g,'')===p.w)return 5;var b=o.bits||(o.bits=[part(o.t),part(o.org),part(o.sum)]),n=0;b.forEach(function(h,i){var top=[6,4,2][i];n=Math.max(n,(p.start?h.indexOf((p.start>1?'':' ')+p.w)>=0:word(h,p.w))?top:p.more.some(function(x){return word(h,x)})?top-1:0)});return n};
  /* a word nothing matches is probably a typo, so try the closest word that listings do use */
  var bank,apart=function(a,b){var p=[],c=[],o,i,j;for(j=0;j<=b.length;j++)c[j]=j;for(i=1;i<=a.length;i++){o=p;p=c;c=[i];for(j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],o[j-2]+1)}}return c[b.length]};
  var typo={},mend=function(w){
    if(w in typo)return typo[w];
    typo[w]=w;if(w.length<4||/\d/.test(w)||D.some(function(o){return fit(text(o),plan(w))}))return w;
    if(!bank){bank={};D.forEach(function(o){text(o).split(' ').forEach(function(x){if(x.length>3&&!/\d/.test(x))bank[x]=(bank[x]||0)+1})});KIN.forEach(function(l){l.forEach(function(x){bank[x]=(bank[x]||0)+1})})}
    var best=9,much=0,most=w.length<6?1:2;Object.keys(bank).forEach(function(x){if(bank[x]<2||Math.abs(x.length-w.length)>most)return;var d=apart(w,x);if(d>most)return;if(x[0]!==w[0])d+=.5;if(d<best||d===best&&bank[x]>much){best=d;much=bank[x];typo[w]=x}});
    return typo[w];
  };
  var look=function(q){
    var s=flat(q),g=0,y=0,lo=0,hi=0;NAMES.concat(SAME).forEach(function(n){s=s.replace(n[0],n[1])});
    s=s.replace(/\b(?:grades? (6|7|8|9|1[0-2])|(6|7|8|9|1[0-2])(?:th)? ?grade(?:rs?)?)\b/,function(m,n,k){g=+(n||k);return' '});
    s=s.replace(/\b(high|middle) school(ers?|s)?\b/g,function(m,k){if(k==='high')hi=1;else lo=1;return' '});
    if(!/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/.test(s))s=s.replace(/\b(1[1-8])\b/,function(m,n){y=+n;return' '});
    var l=s.split(' ').filter(Boolean),k=l.filter(function(x){return !SKIP.test(x)&&!(/^programs?$/.test(x)&&l.indexOf('summer')<0)});if(k.length||g||y||hi||lo)l=k;
    var fixed=[];l=l.map(function(w){var x=mend(w);if(x!==w)fixed.push([w,x]);return plan(x)});
    var who=function(o){return(!g||fits(o,g))&&(!y||aged(o,y))&&(!hi&&!lo||hi&&o.g[1]>8||lo&&o.g[0]<9)},has=function(o,l){return l.filter(function(p){return fit(text(o),p)}).length};
    /* when nothing has every word, look past the town first, then take what has the most of the words */
    var need=l.length,use=l,loose=need>1&&!D.some(function(o){return who(o)&&has(o,l)===need});
    if(loose){var far=l.filter(function(p){return TOWNS.indexOf(p.w)<0});if(far.length&&far.length<l.length&&D.some(function(o){return who(o)&&has(o,far)===far.length})){use=far;need=far.length}else need=D.reduce(function(n,o){return who(o)?Math.max(n,has(o,l)):n},0);loose=need>0}
    var hit=function(o){return who(o)&&(!use.length||need>0&&has(o,use)>=need)};hit.loose=loose;
    /* with close matches, the less common word says more about what someone wants, so it goes first */
    var rare=loose&&use.map(function(p){return[p,D.filter(function(o){return fit(text(o),p)}).length]}).filter(function(x){return x[1]}).sort(function(a,b){return a[1]-b[1]})[0];hit.honor=l.some(function(p){return p.w==='nhs'});
    var seen={};hit.score=function(o){return o.id in seen?seen[o.id]:seen[o.id]=l.reduce(function(n,p){return n+near(o,p)},rare&&fit(text(o),rare[0])?8:0)};hit.money=l.some(function(p){return p.w==='scholarship'||p.more.indexOf('scholarship')>=0});
    hit.fixed=fixed;hit.status=l.some(function(p){return p.w==='noncitizen'});return hit;
  };
  /* read every listing before the first letter is typed, so that letter doesn't wait */
  look.warm=function(){D.forEach(text)};
  return look;
})();

var KS=['Volunteering','Internships','Paid work','Summer programs','Scholarships','Councils and clubs','Classes and events','Competitions'];
/* a search puts the best match first and closed listings last. The section with the best match comes first too, and a tie goes to the one that closes soonest.
   Scholarships wait behind things to do unless the search asks for them. */
var best=function(hit){return function(x,y){return(over(x)?1:0)-(over(y)?1:0)||hit.score(y)-hit.score(x)||ahead(x,y)}};
var order=function(r,hit){var top={};r.forEach(function(o){var s=over(o)?-1:hit.score(o)-(o.k==='Scholarships'&&!hit.money?2:0),d=live(o)&&!wait(o)?when(o):'9',t=top[o.k];if(!t||s>t[0]||s===t[0]&&d<t[1])top[o.k]=[s,d]});return KS.filter(function(k){return top[k]}).sort(function(a,b){return top[b][0]-top[a][0]||(top[a][1]<top[b][1]?-1:top[a][1]>top[b][1]?1:0)||KS.indexOf(a)-KS.indexOf(b)})};

/* browse */
function browse(){
  /* links to the old site used other words for the same choices */
  var WAS={internship:'Internships',volunteer:'Volunteering',scholarship:'Scholarships',summer_program:'Summer programs',competition:'Competitions',leadership:'Councils and clubs',job:'Paid work'}[q.get('category')];
  if(WAS&&!q.has('type'))q.set('type',WAS);
  if(q.get('city')&&!q.has('town'))q.set('town',q.get('city').toLowerCase().replace(/(^|[ -])[a-z]/g,function(c){return c.toUpperCase()}));
  if(q.get('search')&&!q.has('q'))q.set('q',q.get('search'));
  if(q.get('is_free')==='true')q.set('price','free');if(q.get('sort')==='deadline_asc')q.set('by','date');
  var KP={'Volunteering':'volunteering','Internships':'internships','Paid work':'paid jobs','Summer programs':'summer programs','Scholarships':'scholarships','Councils and clubs':'councils and clubs','Classes and events':'classes and events','Competitions':'competitions'};
  var towns={};D.forEach(function(o){towns[o.town]=1});
  var near=Object.keys(M.towns).filter(function(t){return towns[t]}).sort(),far=Object.keys(towns).filter(function(t){return near.indexOf(t)<0&&!WIDE[t]&&t!=='Durham'&&t!=='Chapel Hill'});
  /* two picks are written out in full. After that it counts the rest, so the sentence can't run away. The bar has less room, so it counts sooner. */
  var run=function(l,or,low){var n=l.length,k=low?1:2;return n===2&&(!low||(l[0]+l[1]).length<24)?l[0]+or+l[1]:l.slice(0,k).join(', ')+' and '+(n-k)+' more'};
  var SAY={type:function(l,low){return run(l.map(function(o){return{'Councils and clubs':'clubs','Classes and events':'classes'}[o[0]]||o[1]}),' and ',low)},
    town:function(l,low){return run(l.map(function(o,i){return o[2]&&(!i||!l[i-1][2])?o[2]:o[1]}),' or ',low)},
    like:function(l,low){return run(l.map(function(o){return o[0]==='art'?'make art':o[1]}),' or ',low)}};
  var F=[['type','Kind',[['','everything']].concat(KS.map(function(k){return[k,KP[k]]}))],
    ['grade','Grade',[[0,'any grade']].concat(GR.map(function(n){return[n,TH(n)+' grade']}))],
    ['town','Town',[['','anywhere'],['wake','anywhere in Wake County']].concat(near.concat(['Durham','Chapel Hill']).map(function(t){return[t,t,'in '+t]}),[['Countywide','all over the county'],['Across NC','across the state'],['far','farther away in NC'],['Online','online'],['National','anywhere in the country']])],
    ['price','Price',[['','at any price'],['free','for free']]],
    ['like','What you would like to do',[['','do anything']].concat(LIKES.slice(0,-1).map(function(l){return[l[0],l[1]]}))]];
  var picks=function(n){var ok=F[n][2].map(function(o){return o[0]});return q.getAll(F[n][0]).filter(function(v,i,l){return v&&ok.indexOf(v)>=0&&l.indexOf(v)===i})};
  var st={type:picks(0),grade:GR.indexOf(+q.get('grade'))<0?0:+q.get('grade'),town:picks(2),price:q.get('price')==='free'?'free':'',like:picks(4),q:q.get('q')||'',by:q.get('by')==='date'?'date':'',open:q.get('open')==='now'?'now':''},has=function(k){return Array.isArray(st[k])?st[k].length>0:!!st[k]};
  /* coming back: open the same "Show more" sections, then go to the listing they left from */
  var last=sess('wp-search')||{},back=sess('wp-back');sess('wp-back',0);
  var same=last.u===location.search,nav=(performance.getEntriesByType('navigation')[0]||{}).type;
  var ex=same&&(back||nav==='back_forward')&&last.ex||{};
  /* the field that marks the first list, the two headings, and how many of each the overview shows */
  var PARTS={Volunteering:['go','Pick a day and go','Apply or commit first',[4,4]],'Classes and events':['set','School programs and free college classes','Classes, clubs and events',[3,5]]};
  /* a Wake County town also brings what runs all over the county */
  var wake=function(t){return near.indexOf(t)>=0};
  /* with one town picked, a button adds the towns next to it, so a student in Cary also sees what's a short drive away in Raleigh */
  var NEXT={Apex:['Cary','Holly Springs'],Cary:['Apex','Morrisville','Raleigh'],'Fuquay-Varina':['Holly Springs'],Garner:['Raleigh'],'Holly Springs':['Apex','Fuquay-Varina'],Knightdale:['Raleigh','Wendell'],Morrisville:['Cary','Raleigh'],Raleigh:['Cary','Garner','Knightdale'],Rolesville:['Wake Forest'],'Wake Forest':['Rolesville'],Wendell:['Knightdale','Zebulon'],Zebulon:['Wendell']};
  var nextTo=function(){return st.town.length===1&&NEXT[st.town[0]]||[]};
  var pull=function(s){var hit=find(s.q);return D.filter(function(o){return(!s.type.length||s.type.indexOf(o.k)>=0)&&fits(o,s.grade)&&(!s.town.length||s.town.indexOf(o.town)>=0||s.town.indexOf('wake')>=0&&(o.town==='Countywide'||wake(o.town))||o.town==='Countywide'&&s.town.some(wake)||far.indexOf(o.town)>=0&&s.town.indexOf('far')>=0)&&(!s.price||o.free)&&(!s.like.length||s.like.some(function(x){return o.in.indexOf(x)>=0}))&&hit(o)&&(!s.by||live(o))&&(!s.open||!over(o)&&!wait(o))})};
  var cw=function(o){return o.town==='Countywide'&&st.town.some(wake)?1:0},near1=function(x,y){return cw(x)-cw(y)||ahead(x,y)};
  var tally=function(n){return n.toLocaleString('en-US')+(n===1?' result':' results')};
  /* the days the whole list was checked. Once the oldest check is more than 45 days back, the line goes away and each listing still shows its own day. */
  var ck=D.map(function(o){return o.ck}).sort(),c0=ck[0],c1=ck[ck.length-1],md=function(s){return full(s).split(',')[0]};
  var checked=gap(c0)<-45?'':'All listings checked '+(c0===c1?'on '+md(c0):gap(c1)-gap(c0)===1?'on '+md(c0)+' and '+(c0.slice(0,7)===c1.slice(0,7)?+c1.slice(8):md(c1)):'between '+md(c0)+' and '+md(c1));
  var where=function(){var l=F[2][2].filter(function(o){return o[0]&&o[0]!=='Countywide'&&st.town.indexOf(o[0])>=0}).sort(function(x,y){return st.town.indexOf(x[0])-st.town.indexOf(y[0])});return l.length>2?'in the places you picked':l.length>1?SAY.town(l):l[0][2]||l[0][1]};
  var ask=function(){var w=$$('h1 .pick>.blank').map(function(b){return b.textContent});$('h1').setAttribute('aria-label','Show me '+w[0]+' for '+w[1]+', '+w[2]+', '+w[3]+'. I\u2019d like to '+w[4]+'.')};
  var draw=function(){
    ask();var r=pull(st),n0=r.filter(function(o){return !cw(o)}).length,n1=r.length-n0;
    var p=new URLSearchParams;Object.keys(st).forEach(function(k){if(has(k))[].concat(st[k]).forEach(function(v){p.append(k,v)})});try{history.replaceState(null,'',location.pathname+(String(p)?'?'+p:''))}catch(e){}
    last={u:String(p)?'?'+p:'',n:r.length,ex:ex,at:last.at};sess('wp-search',last);sess('wp-grade',st.grade);
    var fx=st.q.trim()?find(st.q).fixed:[],said=fx.length?' for \u201c'+fx.map(function(f){return f[1]}).join(' ')+'\u201d. Nothing matched \u201c'+fx.map(function(f){return f[0]}).join(' ')+'\u201d.':st.q.trim()&&find(st.q).loose&&r.length?'. '+(r.length===1?'It doesn\u2019t have':'None has')+' every word in \u201c'+st.q.trim()+'\u201d.':'';
    $('#count').textContent=said?tally(r.length)+said:r.length===D.length?r.length.toLocaleString('en-US')+' listings':tally(r.length)+(st.town.some(wake)&&r.length?n1?', '+(n0||'none')+' '+where()+(n0||st.town.length>1?'':' itself')+' and '+n1+' all over the county':', all '+where():'');$('#mcount').textContent=tally(r.length);
    $('#ck').textContent=checked;$('#ck').hidden=!checked||!r.length;
    var one=has('type')||!!st.q.trim(),base=st.type.length>1?12:one?30:6,rows=function(l){return'<ul class="rows">'+l.map(function(o,i){return(!st.by&&cw(o)&&(!i||!cw(l[i-1]))?'<li class="hs cw">All over the county</li>':'')+row(o)}).join('')+'</ul>'},head=function(h,n,l,more){return '<section class="group" data-k="'+h+'"><div class="gh"><h2>'+h+'<small>'+n+(n===1?' listing':' listings')+'</small>'+(h==='Paid work'?'<small class="tip">Under 18, you also need a <a class="link" href="https://www.labor.nc.gov/workplace-rights/youth-employment-rules/apply-youth-employment-certificate" target="_blank" rel="noopener">state work permit</a>.</small>':h==='Volunteering'?'<small class="tip">Want more one-day shifts? <a class="link" href="https://volunteer.activategood.org/" target="_blank" rel="noopener">Activate Good\u2019s list</a> lets you search by age.</small>':'')+'</h2></div><div>'+(typeof l==='string'?l:rows(l))+(more||'')+'</div></section>'};
    var G=st.by?r.reduce(function(m,o){var d=day(when(o)),k=MON[d.getMonth()]+(d.getFullYear()===today().getFullYear()?'':' '+d.getFullYear());(m[k]=m[k]||[]).push(o);return m},{}):0;
    if(G)r.sort(rank);var hit=st.q.trim()?find(st.q):0;
    $('#res').innerHTML=(r.length&&hit&&hit.honor?'<p class="note">Honor societies ask for service hours, so these are places to earn them. Ask your adviser what counts.</p>':'')+(r.length&&st.q.trim()&&find(st.q).status?'<p class="note">Each of these takes some students who aren\u2019t US citizens. One may take green cards only, and another may take refugees or DACA, so check who can apply.</p>':'')+(!r.length?'<div class="empty"><h2>Nothing fits all of that.</h2><p>Try a different town, grade or word. Most of what\u2019s in Raleigh is open to students from anywhere in the county.</p><button class="link" id="reset">Clear all</button></div>':
      G?Object.keys(G).sort(function(x,y){return when(G[x][0])<when(G[y][0])?-1:1}).map(function(k){return head(k,G[k].length,G[k].sort(rank))}).join(''):
      (hit?order(r,hit):KS).map(function(k){var l=r.filter(function(o){return o.k===k}).sort(hit?function(x,y){return cw(x)-cw(y)||best(hit)(x,y)}:near1),n=base+(ex[k]||0);if(!l.length)return'';if(l.length<=n+2)n=l.length;
        /* two sections are really two lists: volunteering you can just show up for, and the few school programs that would get lost among one-day classes. A search ranks everything together, so it skips this. */
        var pt=!hit&&PARTS[k],two=pt&&[l.filter(function(o){return o[pt[0]]}),l.filter(function(o){return !o[pt[0]]})];
        if(two&&two[0].length&&two[1].length){
          return head(k,l.length,two.map(function(x,j){var key=k+'/'+j,m=n===l.length?x.length:(one?15:pt[3][j])+(ex[key]||0);if(x.length<=m+2)m=x.length;return'<div class="part" data-part="'+key+'"><h3>'+pt[1+j]+'</h3>'+rows(x.slice(0,m))+(one&&x.length>m?'<button class="btn line more" data-more="'+key+'">Show '+Math.min(30,x.length-m)+' more</button>':'')+'</div>'}).join(''),!one?n<l.length?'<button class="btn line more" data-type="'+k+'">Show all '+l.length+'</button>':'':'')}
        return head(k,l.length,l.slice(0,n),l.length>n?(one?'<button class="btn line more" data-more="'+k+'">Show '+Math.min(30,l.length-n)+' more</button>':'<button class="btn line more" data-type="'+k+'">Show all '+l.length+'</button>'):'')}).join(''));
    /* a long section says what comes after it, so nobody has to scroll past 40 internships to reach the jobs */
    var S=$$('#res .group');S.forEach(function(g,i){var t=S[i+1];if(!t||$$('.row',g).length<9)return;var k=t.dataset.k;$('.gh',g).insertAdjacentHTML('beforeend','<button class="link" type="button" data-skip>Skip to '+(KS.indexOf(k)<0?k:k.toLowerCase())+'</button>')});
    var nx=nextTo(),nb=$('#nb');nb.hidden=!nx.length;if(nx.length){nb.textContent='Add '+(nx.length>2?nx.slice(0,-1).join(', ')+' and '+nx[nx.length-1]:nx.join(' and '))+' too'}
    var by=$('#by');by.textContent=st.by?'Group by kind instead':'Show by deadline';$('#now').textContent=st.open?'Show what isn\u2019t open yet too':'Only show what\u2019s open now';
    var x=$('#reset');if(x)x.onclick=function(){clear();$('#ft .blank').focus()};
    var any=has('q')||has('open')||F.some(function(f){return has(f[0])});$('#clear').hidden=!r.length||!any;$('#mclear').hidden=!any;
    var mq=$('#mq');mq.hidden=!st.q.trim();mq.firstChild.textContent='\u201c'+st.q.trim()+'\u201d';mq.setAttribute('aria-label','Stop searching for '+st.q.trim());snug();
  };
  /* the same five choices sit in the sentence and in the bar that follows you down the list */
  var bar=$('#mini'),P=[];
  var hush=0,sync=function(){P.forEach(function(p){p[1].set(st[p[0]],true);p[1].el.classList.toggle('set',has(p[0]))});hush=Date.now();if(innerWidth<=640||!$('.open',bar))$('.scr',bar).scrollLeft=0};
  /* on a narrow window the bar says "2 kinds" and "3 places" so all five choices still fit */
  var tight=false,snug=function(){var s=$('.scr',bar),go=function(t){tight=t;P.slice(5).forEach(function(p){p[1].set(st[p[0]],true)})};hush=Date.now();go(false);if(innerWidth>640&&s.scrollWidth>s.clientWidth)go(true)};
  var land=function(){scrollTo({top:$('.tally').getBoundingClientRect().top+scrollY-$('.top').offsetHeight-bar.offsetHeight-16,behavior:'instant'})};
  var choose=function(k,v,low){st[k]=k==='grade'?+v:v;ex={};sync();draw();if(low)land()};
  ['#ft','#fg','#fw','#fp','#fl'].concat($$('.scr>span',bar)).forEach(function(e,n){var f=F[n%5];var say=SAY[f[0]];P.push([f[0],picker(typeof e==='string'?$(e):e,f[2],st[f[0]],function(v){choose(f[0],v,n>4)},f[1],function(v){var s=Object.assign({},st);s[f[0]]=say?v?[v]:[]:f[0]==='grade'?+v:v;return pull(s).length},say&&{say:function(l){return n>4&&tight?l.length+' '+{type:'kinds',town:'places',like:'interests'}[f[0]]:say(l,n>4)},tally:function(){return tally(pull(st).length)}})])});
  /* back to everything; the deadline view is a separate switch, so it stays as it was */
  var clear=function(){st.type=[];st.town=[];st.like=[];st.price=st.q=st.open='';st.grade=0;ex={};i.value='';sync();draw()};
  var stuck=function(on){if(!on&&bar.classList.contains('on')){if(openPick&&$('.open',bar))openPick();var n=$$('.blank',bar).indexOf(document.activeElement);if(n>=0)$('.blank',P[n][1].el).focus({preventScroll:true})}bar.classList.toggle('on',on);bar.inert=!on};
  new IntersectionObserver(function(e){e=e[e.length-1];stuck(!e.isIntersecting&&e.boundingClientRect.top<0)},{rootMargin:-$('.top').offsetHeight+'px 0px 0px 0px'}).observe($('h1'));
  new IntersectionObserver(function(e){e=e[e.length-1];bar.classList.toggle('past',!e.isIntersecting&&e.boundingClientRect.top<innerHeight/2)},{rootMargin:-($('.top').offsetHeight+bar.offsetHeight)+'px 0px 0px 0px'}).observe($('.tally'));
  $('.scr',bar).addEventListener('scroll',function(){if(openPick&&innerWidth>640&&Date.now()-hush>250&&$('.open',bar))openPick()},{passive:true});
  var i=$('#fq');i.value=st.q;i.addEventListener('input',function(){st.q=i.value;ex={};draw()});i.addEventListener('focus',function(){setTimeout(find.warm)},{once:true});
  $('#clear').onclick=function(){clear();$('#ft .blank').focus({preventScroll:true})};
  $('#mclear').onclick=function(){clear();land();$('.blank',bar).focus({preventScroll:true})};
  $('#mq').onclick=function(){i.value='';choose('q','',true);$('.blank',bar).focus({preventScroll:true})};
  $('#nb').onclick=function(){choose('town',st.town.concat(nextTo()));$('#by').focus({preventScroll:true})};
  $('#by').onclick=function(){st.by=st.by?'':'date';ex={};draw()};
  $('#now').onclick=function(){st.open=st.open?'':'now';ex={};draw()};
  $('#res').addEventListener('click',function(e){var l=e.target.closest('.row h3 a');if(l){last.at=[l.getAttribute('href'),Math.round(l.getBoundingClientRect().top)];sess('wp-search',last)}},true);
  $('#res').addEventListener('click',function(e){var m=e.target.closest('[data-more]'),t=e.target.closest('[data-type]'),s=e.target.closest('[data-skip]');
    if(s){var to=s.closest('.group').nextElementSibling,h=$('h2',to);h.tabIndex=-1;h.focus({preventScroll:true});scrollTo({top:h.parentNode.getBoundingClientRect().top+scrollY-$('.top').offsetHeight-bar.offsetHeight-18,behavior:'instant'});return}
    if(m){var k=m.dataset.more,n=$$('.row',m.closest('.part')||m.closest('.group')).length;ex[k]=(ex[k]||0)+30;draw();var a=$$('#res [data-k="'+k+'"] .row h3 a,#res [data-part="'+k+'"] .row h3 a')[n];if(a)a.focus({preventScroll:true})}
    else if(t)choose('type',[t.dataset.type],true)});
  /* the browser's own Back button and Refresh try to find the old place before the list is as tall as it was, and then slide to the wrong spot. So we keep the place and go there ourselves. */
  var spot=same&&back&&last.at,down=same&&!back&&/^(back_forward|reload)$/.test(nav)&&last.y||0;
  history.scrollRestoration=down?'manual':'auto';
  addEventListener('pagehide',function(){last.y=Math.round(scrollY);sess('wp-search',last)});
  sync();draw();document.documentElement.classList.remove('wait','all','first');
  if(down)scrollTo({top:down,behavior:'instant'});
  if(spot){var put=function(){var l=$('#res a[href="'+spot[0]+'"]');if(l){scrollTo({top:l.getBoundingClientRect().top+scrollY-spot[1],behavior:'instant'});return scrollY}},y0=put();if(document.fonts)document.fonts.ready.then(function(){if(scrollY===y0)put()})}
  addEventListener('resize',snug);if(document.fonts)document.fonts.ready.then(snug);
}

/* one listing. The build writes the same pieces into each page, so the words are there before this script runs. */
var PLACE={Countywide:'All over Wake County','Across NC':'Across North Carolina',National:'Open nationwide',Online:'Online'};
var backTo=function(o,from,n){return from?'<a class="link back" data-back href="/opportunities'+esc(from)+'">Back to your '+(n>1?n+' results':n?'result':'results')+'</a>':'<a class="link back" href="/opportunities?type='+encodeURIComponent(o.k)+'">All '+o.k.toLowerCase()+'</a>'};
var info=function(o){
  var k=!still&&mine().indexOf(o.id)>=0,tip=o.tip;
  var F=[['Who',o.who],['When',o.when],o.opens&&wait(o)?['Opens',full(o.opens)+(o.oat?' at '+clock(o.oat)+' Eastern':'')]:mute(o)?['Opens','Not open yet. Check the official page']:0,o.close?[o.what?o.what+' closes':'Closes',full(o.close)+exact(o)+(o.end?' '+here(o):'')+(still?'':ended(o)?'. This date has passed':gap(o.close)<0?', later tonight':', '+left(o).replace('Closes ',''))]:0,o.then&&!(ended(o)&&!late(o))?['After that',o.then]:0,[o.k==='Scholarships'?'Worth':/^(Paid|Pays|Unpaid|Pay not)\b/.test(o.cost)?'Pay':'Cost',o.cost],['Where',PLACE[o.town]||o.town]].filter(Boolean);
  return '<h1>'+nice(o.t)+'</h1>'+(o.org&&o.org!==o.t?'<p class="org">'+nice(o.org)+'</p>':'')+'<p class="sum">'+nice(o.sum)+'</p><dl class="facts">'+F.map(function(f){return'<div><dt>'+f[0]+'</dt><dd>'+nice(f[1])+'</dd></div>'}).join('')+(tip?'<div><dt>Know first</dt><dd>'+nice(tip)+'</dd></div>':'')+(o.log?'<div class="jot"><dt>Keep count&nbsp;of</dt><dd>'+nice(o.log)+'<a class="link" href="/write-it-down#about='+o.id+'">How to write it on an application or resume</a></dd></div>':'')+'</dl><div class="acts"><a class="btn" href="'+esc(o.url)+'" target="_blank" rel="noopener">Go to the official page</a><button class="btn line" data-keep="'+o.id+'" aria-pressed="'+k+'">'+(k?'On your list':'Add to my list')+'</button>'+(!still&&live(o)?'<button class="btn line" data-ics="'+o.id+'">Add to my calendar</button>':'')+'</div><p class="po">Official page: '+esc(o.url)+'</p><p class="note">We last checked this on '+full(o.ck)+'. Dates and rules change, so read the official page before you apply. <a class="link" href="/contact#about='+o.id+'">Tell us if something is wrong</a></p>';
};
var more=function(o,g){
  var sim=D.filter(function(x){return x!==o&&fits(x,g)}).map(function(x){var s=(x.k===o.k?2:0)+(x.town===o.town?1.5:0)+x.in.filter(function(i){return o.in.indexOf(i)>=0}).length*1.6+(x.g[0]<=o.g[1]&&o.g[0]<=x.g[1]?1:0)+(x.pin?.6:0)-(over(x)?9:0);return[s,x]}).sort(function(a,b){return b[0]-a[0]}).slice(0,4);
  return '<h2>You might also like</h2><ul class="rows">'+sim.map(function(x){return row(x[1])}).join('')+'</ul>';
};
function listing(){
  var o=byId[document.body.dataset.id],m=$('#one');if(!o)return;
  var from=came(),was=sess('wp-search')||{};sess('wp-from',from);
  $('.back',m).outerHTML=backTo(o,from,was.u===from?was.n:0);$('.one>div',m).innerHTML=info(o);
  /* only suggest what the grade they picked can do; their other picks don't limit this */
  var g=+new URLSearchParams(from).get('grade')||+sess('wp-grade')||0;if(GR.indexOf(g)<0)g=0;
  var bk=$('[data-back]',m);if(bk)bk.onclick=function(){sess('wp-back',1)};
  $('#more').innerHTML=more(o,g);
}

/* a page about one subject. The build writes its rows, and this brings their dates up to date. */
function guide(){
  $$('.row[data-id]').forEach(function(l){var o=byId[l.dataset.id];if(o&&!over(o))l.outerHTML=row(o);else l.remove()});
  $$('.group').forEach(function(g){if(!$('.row',g))g.remove()});
}

/* the monthly deadline sheet: up to 12 of the best things closing in one month, short enough to print on one page.
   Newsletters take days to go out, so things with 10 or more days left come first, and the rest only fill empty spots.
   A listing with a must-do step before its deadline has the step's words in "first" and its last day in "by". It leaves the sheet once that day passes.
   It shows the month that is 10 days ahead, so late in a month it is already on the next one. Nothing here needs updating by hand. */
var ONE={'Paid work':'Job',Internships:'Internship',Volunteering:'Volunteering','Councils and clubs':'Club or team','Summer programs':'Summer program','Classes and events':'Class or event',Competitions:'Contest',Scholarships:'Scholarship'};
var MOST={'Paid work':3,Internships:3,Volunteering:3,'Councils and clubs':2,'Summer programs':3,'Classes and events':2,Competitions:3,Scholarships:3};
var closing=function(k){return D.filter(function(o){return !o.shut&&o.close&&!ended(o)&&o.close.slice(0,7)===k})};
var months=function(){var t=today(),l=[];for(var i=0;i<6;i++){var d=new Date(t.getFullYear(),t.getMonth()+i,1),k=d.getFullYear()+'-'+pad(d.getMonth()+1);if(closing(k).length>5)l.push(k)}return l};
var inDays=function(n){var d=today();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var nextUp=function(){var l=months(),k=inDays(10).slice(0,7);return l.filter(function(m){return m>=k})[0]||l[l.length-1]||''};
var sheet=function(k){
  var n={},now=inDays(0),far=inDays(10),act=function(o){return o.by||o.close},roomy=function(o){return act(o)>=far?1:0},pts=function(o){return(o.pin?4:0)+(M.towns[o.town]||o.town==='Countywide'||o.town==='Across NC'?2:o.town==='National'?0:1)+(o.free?1:0)},soonest=function(a,b){return a.close<b.close?-1:a.close>b.close?1:a.id<b.id?-1:1};
  return closing(k).filter(function(o){return act(o)>=now}).sort(function(a,b){return roomy(b)-roomy(a)||pts(b)-pts(a)||soonest(a,b)}).filter(function(o){return(n[o.k]=(n[o.k]||0)+1)<=MOST[o.k]}).slice(0,12).sort(soonest)};
var called=function(k){return MON[+k.slice(5)-1]};
var costs=function(o){return /^Free([.,]|$)/.test(o.cost)&&!o.plus?'Free':o.cost};
/* a long price keeps its first sentence on paper. The screen shows all of it. */
var brief=function(c){var i=c.length>64?c.search(/\. (?=[A-Z$0-9])/):-1;return i<0?nice(c):nice(c.slice(0,i))+'<span class="noprint">'+nice(c.slice(i))+'</span>'};
var due=function(o){return'<li class="due"><time datetime="'+o.close+'">'+short(o.close)+'</time><div><h2><a href="/opportunities/'+o.id+'">'+nice(o.t)+'</a></h2><p>'+nice(o.who)+'.'+(o.first?' '+nice(o.first)+'.':'')+'</p></div><p class="fact"><b>'+(/^Apply to /.test(o.t)?'School':ONE[o.k])+(WIDE[o.town]&&o.town!=='Online'?'':o.town==='Online'?', online':', '+esc(o.town))+'</b>'+brief(costs(o))+(wait(o)?'. '+(o.opens?opens(o):'Not open yet'):'')+(o.at?'. Closes at '+clock(o.at):'')+'</p></li>'};
var duePage=function(k){
  var l=k?sheet(k):[],all=k?closing(k).length:0,ms=months();
  return'<div class="about-top"><h1>'+(k?called(k)+' deadlines':'Deadlines')+'</h1><p>'+(k?(all>l.length?l.length+' picks from <a class="link" href="/opportunities?by=date">'+all+' '+called(k)+' deadlines</a> for middle and high school students in Wake County.':l.length+' things middle and high school students in Wake County can still apply for in '+called(k)+'.'):'Nothing on our list has a deadline coming up right now.')+'</p></div>'+
  (k?'<div class="acts noprint"><button class="btn" id="print">Print it on one page</button><button class="btn line" id="copy">Copy it for a newsletter</button></div>':'')+
  (ms.length>1?'<nav class="months noprint" aria-label="Pick a month">'+ms.map(function(m){return'<a href="/deadlines?month='+called(m).toLowerCase()+'"'+(m===k?' aria-current="page"':'')+'>'+called(m)+'</a>'}).join('')+'</nav>':'')+
  '<ol class="dues">'+l.map(due).join('')+'</ol><p class="alld noprint"><a class="link" href="/opportunities?by=date">'+(all>l.length?'See all '+all+' '+called(k)+' deadlines and the ones after':'See every deadline')+'</a></p>'};
/* the same list as plain words, with links kept when it is pasted into an email or a newsletter */
var dueText=function(k,html){
  var l=sheet(k),h=called(k)+' deadlines for Wake County students',n=closing(k).length-l.length,end=(n>0?'There are '+n+' more. ':'')+'Get the links at ';
  return html?'<h2>'+h+'</h2><ul>'+l.map(function(o){return'<li><b>'+short(o.close)+':</b> <a href="'+location.origin+'/opportunities/'+o.id+'">'+nice(o.t)+'</a>. '+nice(o.who)+'. '+nice(costs(o))+'.'+(o.first?' '+nice(o.first)+'.':'')+'</li>'}).join('')+'</ul><p>'+end+'<a href="'+location.origin+'/deadlines">wakepathways.com/deadlines</a>, a free list made by a Wake County high school student.</p>':
  h+'\n\n'+l.map(function(o){return short(o.close)+': '+o.t+'. '+o.who+'. '+costs(o)+'.'+(o.first?' '+o.first+'.':'')}).join('\n')+'\n\n'+end+'wakepathways.com/deadlines, a free list made by a Wake County high school student.'};
function deadlines(){
  var box=$('#due'),k,want=(q.get('month')||'').toLowerCase(),named=function(n){return months().filter(function(m){return called(m).toLowerCase()===n})[0]};
  var title=function(){document.title=called(k)+' deadlines for Wake County students | Wake Pathways'};
  k=named(want)||nextUp();box.innerHTML=duePage(k);if(!k)return;title();
  $('.about-top p',box).setAttribute('aria-live','polite');
  /* another month changes only the words on the page. Loading the page again would read every listing again, which takes over half a second. */
  box.addEventListener('click',function(e){
    var a=e.target.closest('.months a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var n=named(a.textContent.toLowerCase());if(!n)return;e.preventDefault();if(n===k)return;
    k=n;var t=document.createElement('div'),y=a.getBoundingClientRect().top;t.innerHTML=duePage(k);
    ['.about-top h1','.about-top p','.dues','.alld'].forEach(function(c){$(c,box).innerHTML=$(c,t).innerHTML});
    $$('.months a',box).forEach(function(b){if(b===a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
    /* a longer month name can wrap on a phone, so keep the month they pressed under their finger */
    var d=a.getBoundingClientRect().top-y;if(d)scrollBy({top:d,behavior:'instant'});
    title();try{history.replaceState(null,'',a.getAttribute('href'))}catch(x){}
  });
  $('#print').onclick=function(){print()};
  $('#copy').onclick=function(){var t=dueText(k),ok=function(){toast('Copied. Paste it into your newsletter.')},old=function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove()};
    try{navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([t],{type:'text/plain'}),'text/html':new Blob([dueText(k,1)],{type:'text/html'})})]).then(ok,old)}catch(e){old()}};
}

/* saved */
function listPage(){
  var l=mine().map(function(i){return byId[i]}).filter(Boolean),m=$('#mine');
  if(!l.length){m.innerHTML='<div class="empty"><p>Nothing here yet. Press the bookmark next to anything you like and it will wait for you on this page. You don\u2019t need an account. Your list stays in this browser.</p><a class="link" href="/opportunities">Find something</a></div>';return}
  var d=l.filter(live),line=function(o){return row(o).replace('</p></div>','</p>'+(o.tip?'<p class="po">Know first: '+nice(o.tip)+'</p>':'')+'<p class="po">'+esc(o.url)+'</p></div>')},rows=function(x){return'<ul class="rows">'+x.map(line).join('')+'</ul>'};
  /* split by kind, the same way Browse is, with what closes soonest first */
  var G=KS.map(function(k){return[k,l.filter(function(o){return o.k===k}).sort(ahead)]}).filter(function(g){return g[1].length});
  m.innerHTML='<div class="acts noprint"><button class="btn" id="copy">Copy my list</button><button class="btn line" id="print">Print it</button>'+(d.length?'<button class="btn line" data-ics="'+d.map(function(o){return o.id}).join(',')+'">Put the dates in my calendar</button>':'')+'</div><p class="note noprint">Your list stays in this browser. Copy or print it to share with a parent or your counselor.</p>'+G.map(function(g){var n=g[1].length;return'<section class="group"><div class="gh"><h2>'+g[0]+'<small>'+n+(n===1?' listing':' listings')+'</small></h2></div><div>'+rows(g[1])+'</div></section>'}).join('');
  $('#print').onclick=function(){print()};
  $('#copy').onclick=function(){var t=G.map(function(g){return g[0].toUpperCase()+'\n\n'+g[1].map(function(o){return o.t+'\n'+o.who+'. '+o.cost+'. '+(live(o)&&o.close?(wait(o)?(o.opens?'Opens '+full(o.opens)+(o.oat?' at '+clock(o.oat)+' Eastern':''):'Not open yet')+'. ':'')+(late(o)?o.then:(o.what?o.what+' closes ':'Closes ')+full(o.close)+exact(o)+(o.then?'. '+o.then:'')):late(o)?o.then:o.when)+'.'+(o.tip?'\nKnow first: '+o.tip:'')+'\n'+o.url}).join('\n\n')}).join('\n\n\n');
    var ok=function(){toast('Copied. Paste it in a text or email.')},no=function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove()};
    navigator.clipboard&&isSecureContext?navigator.clipboard.writeText(t).then(ok,no):no()};
}

/* forms. Web3Forms emails us what was typed. Its key only stands in for our address, so it is fine in public. */
function send(subject,fields,done){
  var f=$('#form'),b=$('[type=submit]',f),er=$('.err',f),say=b.textContent;
  f.addEventListener('submit',function(e){
    e.preventDefault();if(b.getAttribute('aria-disabled')==='true')return;
    var d={access_key:f.elements.access_key.value,from_name:'Wake Pathways site',subject:subject()};if(f.elements.botcheck.checked)d.botcheck=true;
    var x=fields();Object.keys(x).forEach(function(k){var v=String(x[k]||'').trim();if(v)d[k]=v});
    b.setAttribute('aria-disabled','true');b.textContent='Sending';er.textContent='';
    var stop=new AbortController,t=setTimeout(function(){stop.abort()},15000);
    fetch(f.getAttribute('action'),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d),signal:stop.signal})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.success)throw new Error('not sent')})})
      .then(function(){f.outerHTML='<div class="sent" tabindex="-1">'+done+'</div>';$('.sent').focus()},function(){b.removeAttribute('aria-disabled');b.textContent=say;er.textContent='That didn\u2019t send. What you typed is still here, so please try again in a minute.'})
      .then(function(){clearTimeout(t)});
  });
  return f.elements;
}
function suggest(){
  var f=send(function(){return'Suggestion: '+f.what.value.trim()},function(){return{'What it is called':f.what.value,'Link':f.link.value,'Town':f.town.value,'Who it is for':f.who.value,'Anything else':f.note.value,'email':f.email.value}},'<h2>Got it. Thank you.</h2><p>We\u2019ll check it against the official page before it goes up.</p><a class="btn ink" href="/opportunities">Back to browsing</a>');
  if(q.get('town'))f.town.value=q.get('town');
  f.link.addEventListener('change',function(){var v=f.link.value.trim();if(/^[^\s:@]+\.[^\s@]+$/.test(v))f.link.value='https://'+v});
}
function contact(){
  /* the listing comes after a #, so search engines see one contact page and not one for every listing. Old links with a ? still work. */
  var o=byId[new URLSearchParams(location.hash.slice(1)).get('about')||q.get('about')];
  var f=send(function(){return o?'Something is off: '+o.t:'Message from the site'},function(){return{'Message':f.message.value,'Listing':o?o.t:'','Listing page':o?location.origin+'/opportunities/'+o.id:'','Official page':o?o.url:'','email':f.email.value}},'<h2>Got it. Thank you.</h2><p>'+(o?'We\u2019ll check the official page and fix the listing if it\u2019s wrong.':'Your message is in our inbox.')+'</p><a class="btn ink" href="'+(o?'/opportunities/'+o.id:'/opportunities')+'">'+(o?'Back to the listing':'Back to browsing')+'</a>');
  if(o){$('h1').textContent='What\u2019s wrong with it?';$('#why').innerHTML='You\u2019re writing about <b>'+nice(o.t)+'</b>. Tell us what looks off and we\u2019ll check it against the official page.';$('#form label span').textContent='What should we fix?'}
}

if(still){window.WP.build({info:info,alt:ALT,more:more,backTo:backTo,shown:D,row:row,says:says,rank:rank,ahead:ahead,over:over,wait:wait,live:live,late:late,soon:soon,opens:opens,find:find,ical:ical,sheet:sheet,duePage:duePage,nextUp:nextUp,dueText:dueText,best:best,order:order});return}

/* the visit counter gets the page, never the search words or choices in the address */
window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
window.va('beforeSend',function(e){e.url=e.url.split(/[?#]/)[0];return e});

/* chrome */
var top=$('.top'),on=function(){top.classList.toggle('solid',scrollY>6)};on();addEventListener('scroll',on,{passive:true});
var sh=$('.sheet'),mb=$('.menu-b');
if(sh){var tog=function(v){sh.classList.toggle('open',v);sh.inert=!v;mb.setAttribute('aria-expanded',v);document.documentElement.style.overflow=v?'hidden':'';$$('body>*').forEach(function(x){if(x!==sh&&x.tagName!=='SCRIPT')x.inert=v});(v?$('button',sh):mb).focus({preventScroll:true})};sh.inert=true;mb.onclick=function(){tog(true)};$('button',sh).onclick=function(){tog(false)};sh.addEventListener('click',function(e){if(e.target.closest('a'))tog(false)});addEventListener('keydown',function(e){if(e.key==='Escape'&&sh.classList.contains('open'))tog(false)});
  /* a wider window hides the menu, so let go of the page behind it */
  addEventListener('resize',function(){if(sh.classList.contains('open')&&getComputedStyle(sh).display==='none')tog(false)})}
paintCount();
(function(){var u=(sess('wp-search')||{}).u;if(u&&document.body.dataset.page!=='browse')$$('header a[href="/opportunities"],.nav a[href="/opportunities"],.sheet a[href="/opportunities"],footer a[href="/opportunities"]').forEach(function(x){x.setAttribute('href','/opportunities'+u)})})();
if(!lost||/^(suggest|contact)$/.test(document.body.dataset.page))({home:home,browse:browse,listing:listing,list:listPage,guide:guide,deadlines:deadlines,suggest:suggest,contact:contact}[document.body.dataset.page]||function(){})();
})();
