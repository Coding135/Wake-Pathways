// Pages about one subject, such as /volunteering, that people can find on Google. build.mjs writes them with real listings from data.js.
const WAKE=new Set(['Raleigh','Cary','Apex','Morrisville','Holly Springs','Fuquay-Varina','Garner','Knightdale','Wendell','Zebulon','Rolesville','Wake Forest','Countywide']);
const TRI=new Set([...WAKE,'Durham','Chapel Hill']);
const wake=o=>WAKE.has(o.town),tri=o=>TRI.has(o.town);
// the youngest age a listing names, or the usual age of its youngest grade
const from=o=>{const m=o.who.match(/\bages? (\d{1,2})/i)||o.who.match(/\b(\d{1,2})(?:\+| and up| or older| and older)/);return m?+m[1]:o.g[0]+5};
const kind=k=>o=>o.k===k,is=(...f)=>o=>f.every(g=>g(o)),into=(...t)=>o=>t.some(x=>o.in.includes(x));
const L=(t,h)=>`<a class="link" href="${h}">${t}</a>`,X=(t,h)=>`<a class="link" href="${h}" target="_blank" rel="noopener">${t}</a>`;
// open to someone anywhere in the state: statewide, online or national, but not the ones that need something from Wake County
const inNC=o=>o.town==='Across NC',net=o=>o.town==='Online'&&!/Wake County/.test(o.who+o.org),far=o=>!tri(o)&&!['Across NC','Online','National','New Hill','Moncure','Pittsboro','Hillsborough'].includes(o.town);
const SENIORS=new Set(['north-carolina-teaching-fellows-program','next-nc-scholarship','robert-e-barnhill-sr-scholarship','charles-edward-cathey-scholarship','do-it-4-w-scholarship','common-ground-scholarship','jim-graham-emerging-cooperators-scholarship','nc-hispanic-college-fund','nchsaa-athlete-scholarships','data-center-careers-scholarship']);
const all=q=>'/opportunities?'+q;
const PERMIT=X('state work permit','https://www.labor.nc.gov/workplace-rights/youth-employment-rules/apply-youth-employment-certificate'),HOURS=X('NC Department of Labor','https://www.labor.nc.gov/workplace-rights/youth-employment-rules/work-hour-limitations-youths'),BUS=X('Youth GoPass','https://gotriangle.org/youth-gopass');
const RIDE=`Need a ride? If you’re 13 to 18, GoRaleigh and GoTriangle buses are free with a ${BUS}. A parent signs you up.`;
const FRESH='Every listing links to the official page and shows the day we last checked it. Dates change, so read the official page before you sign up.';

export const guides=[
{path:'/volunteering',title:'Volunteer opportunities for teens in Wake County, NC',desc:'Where middle and high school students can volunteer in Raleigh, Cary and the rest of Wake County, sorted by the age you can start.',
 h1:'Where teens can volunteer in Wake County',lead:'Your age decides most of this, so the list is sorted by the youngest age each place takes. Some of them want a parent there with you if you’re under 16.',
 groups:[['You can start at 13 or younger',is(kind('Volunteering'),wake,o=>from(o)<14)],['You can start at 14 or 15',is(kind('Volunteering'),wake,o=>from(o)>13&&from(o)<16)],['You have to be 16 or older',is(kind('Volunteering'),wake,o=>from(o)>15)]],
 all:['See all volunteering',all('type=Volunteering')],
 know:[RIDE,'If you need hours for school or a club, ask how they sign off on them before your first shift. It’s easier than asking months later.',FRESH]},
{path:'/volunteering-in-cary',title:'Volunteer opportunities for teens in Cary, NC',desc:'Places in Cary that take student volunteers, plus programs that run all over Wake County and nearby in Apex, Morrisville and Raleigh.',
 h1:'Where teens can volunteer in Cary',lead:'Cary has a few places that take student volunteers. You can also sign up for anything that runs all over the county, and Apex, Morrisville and Raleigh aren’t far.',
 groups:[['In Cary',is(kind('Volunteering'),o=>o.town==='Cary')],['All over the county',is(kind('Volunteering'),o=>o.town==='Countywide')],['Close to Cary',is(kind('Volunteering'),o=>['Apex','Morrisville','Holly Springs'].includes(o.town))]],
 all:['See all volunteering near Cary',all('type=Volunteering&town=Cary')],
 know:['GoCary buses are free for everyone through June 2027.',FRESH]},
{path:'/volunteering-in-raleigh',title:'Volunteer opportunities for teens in Raleigh, NC',desc:'Museums, food banks, parks, hospitals and shelters in Raleigh that take student volunteers, sorted by the age you can start.',
 h1:'Where teens can volunteer in Raleigh',lead:'Raleigh has more places that take student volunteers than any other town in the county. Most of them don’t care which town you live in.',
 groups:[['You can start at 13 or younger',is(kind('Volunteering'),o=>o.town==='Raleigh',o=>from(o)<14)],['You can start at 14 or 15',is(kind('Volunteering'),o=>o.town==='Raleigh',o=>from(o)>13&&from(o)<16)],['You have to be 16 or older',is(kind('Volunteering'),o=>o.town==='Raleigh',o=>from(o)>15)]],
 all:['See all volunteering in Raleigh',all('type=Volunteering&town=Raleigh')],
 know:[RIDE,FRESH]},
{path:'/volunteering-from-home',title:'Online volunteer opportunities for middle and high school students',desc:'Ways students can volunteer online from home, with the ages each one takes. No car needed.',
 h1:'Volunteer without leaving home',lead:'You can do all of these on a computer or phone, so you don’t need a ride.',
 groups:[['Online volunteering',is(kind('Volunteering'),o=>o.town==='Online')]],
 all:['See everything you can do online',all('town=Online')],
 know:['Check with your school or club before you count online hours. Some only accept hours done in person.',RIDE,FRESH]},
{path:'/jobs',title:'Jobs for teens in Raleigh, Cary and Wake County, NC',desc:'Places in Wake County that hire at 14, 15, 16 and 17, with the pay when it is posted and the North Carolina work permit rules.',
 h1:'Jobs you can get before you’re 18',lead:'These places say they hire teenagers. They’re sorted by the youngest age they take, and we show the pay when the employer posts it.',
 groups:[['They hire at 14 or 15',is(kind('Paid work'),wake,o=>from(o)<16)],['They hire at 16 or 17',is(kind('Paid work'),wake,o=>from(o)>15)]],
 all:['See all paid jobs',all('type=Paid+work')],
 know:[`If you’re under 18, you need a ${PERMIT}. You apply for it after a job offers to hire you.`,`At 14 and 15, you can work up to 3 hours on a school day and 18 hours in a school week. At 16 and 17, you can’t work between 11 pm and 5 am before a school day unless your parents and principal agree in writing. Those rules come from the ${HOURS}.`,FRESH]},
{path:'/internships',title:'High school internships in Raleigh and the Triangle',desc:'Internships near Raleigh that accept high school students, split into paid and unpaid, with when to apply.',
 h1:'Internships that take high schoolers',lead:'Most internships want college students. These say they take high schoolers, and we list what they pay.',
 groups:[['Paid',is(kind('Internships'),tri,o=>/^Paid/.test(o.cost))],['Unpaid, or pay isn’t posted',is(kind('Internships'),tri,o=>!/^Paid/.test(o.cost))],['Online, or somewhere else',is(kind('Internships'),o=>!tri(o))]],
 all:['See all internships',all('type=Internships')],
 know:['A lot of summer internships open between January and March. If one isn’t open yet, add it to your list so you can find it again.',FRESH]},
{path:'/summer-programs',title:'Summer programs for middle and high school students near Raleigh, NC',desc:'Summer 2027 camps and programs in Raleigh, Durham, Chapel Hill and Wake County, by subject, with prices and sign-up dates.',
 h1:'Summer programs near Wake County',lead:'These are in Wake County, Durham or Chapel Hill, so you can go home at night for most of them. Prices run from free to several thousand dollars, and we show each one.',
 groups:[['Science, building and medicine',is(kind('Summer programs'),tri,into('science','build'))],['Art, music, writing and theater',is(kind('Summer programs'),tri,into('art'),o=>!into('science','build')(o))],['Everything else',is(kind('Summer programs'),tri,o=>!into('science','build','art')(o))]],
 all:['See all summer programs',all('type=Summer+programs')],
 know:[`If price is the problem, look at ${L('summer programs that cost nothing','/free-summer-programs')} first.`,'Programs that cost a lot often have financial aid, and it can run out before the deadline. Ask about it when you apply, not after.',FRESH]},
{path:'/free-summer-programs',title:'Free summer programs for middle and high school students in North Carolina',desc:'Summer programs that charge students nothing, near Raleigh, around North Carolina and across the country. Extra costs like travel are shown.',
 h1:'Summer programs that cost nothing',lead:'None of these charge you to attend. A few ask for a deposit you get back, or you pay for the trip there. The listing says so when that’s the case.',
 groups:[['In the Triangle',is(kind('Summer programs'),tri,o=>/^Free/.test(o.cost)&&o.free)],['Elsewhere in North Carolina',is(kind('Summer programs'),o=>!tri(o)&&!['National','Online'].includes(o.town),o=>/^Free/.test(o.cost)&&o.free)],['Online or out of state',is(kind('Summer programs'),o=>['National','Online'].includes(o.town),o=>/^Free/.test(o.cost)&&o.free)]],
 all:['See all free summer programs',all('type=Summer+programs&price=free')],
 know:['Free programs are often the hardest to get into, so apply to more than one.',FRESH]},
{path:'/scholarships',title:'Scholarships for Wake County, NC high school students',desc:'Scholarships only Wake County students can win, North Carolina awards and ones you can apply for before senior year, by deadline.',
 h1:'Scholarships Wake County students can win',lead:'Start with the local ones. Fewer people can apply for them, because you have to live here or go to a certain school.',
 groups:[['Only for students around here',is(kind('Scholarships'),tri),14],['For students across North Carolina',is(kind('Scholarships'),o=>o.town==='Across NC')],['You don’t have to be a senior',is(kind('Scholarships'),o=>o.g[0]<12&&!tri(o)&&o.town!=='Across NC')]],
 all:['See every scholarship by deadline',all('type=Scholarships&by=date')],
 know:['Real scholarships don’t charge you to apply. If a page asks for a credit card, close it.','Several awards from the Triangle Community Foundation use the same main form, and each one adds its own questions. You have to finish both parts.',FRESH]},
{path:'/middle-school',title:'Opportunities for middle school students in Wake County, NC',desc:'Volunteering, clubs, summer programs and contests that take 6th, 7th and 8th graders in Raleigh, Cary and Wake County.',
 h1:'What you can do in middle school',lead:'A lot of places say 16 and up. These take 6th, 7th or 8th graders.',
 groups:[['Volunteering',is(kind('Volunteering'),wake,o=>o.g[0]<8)],['Clubs and councils',is(kind('Councils and clubs'),wake,o=>o.g[0]<8)],['Summer programs',is(kind('Summer programs'),tri,o=>o.g[0]<8)],['Contests',is(kind('Competitions'),o=>o.g[0]<8&&(wake(o)||o.town==='Across NC'))]],
 all:['See everything for 7th grade',all('grade=7')],
 know:[RIDE,'If you’re under 13, some places need a parent to sign up for you or stay with you.',FRESH]},
{path:'/cary',title:'Things for teens to do in Cary, NC: jobs, clubs, volunteering and classes',desc:'Jobs, teams, clubs, volunteering, classes and scholarships for middle and high school students in Cary, North Carolina.',
 h1:'What teens can do in Cary',lead:'Jobs, teams, clubs, classes and places to volunteer, all in Cary.',
 groups:[['Paid jobs',is(kind('Paid work'),o=>o.town==='Cary')],['Clubs, councils and teams',is(kind('Councils and clubs'),o=>o.town==='Cary')],['Volunteering',is(kind('Volunteering'),o=>o.town==='Cary')],['Classes and events',is(kind('Classes and events'),o=>o.town==='Cary')],['Scholarships',is(kind('Scholarships'),o=>o.town==='Cary')]],
 all:['See everything in Cary',all('town=Cary')],
 know:['GoCary buses are free for everyone through June 2027.','The Town of Cary often opens sign-ups to residents first, so check both dates.',FRESH]},
{path:'/north-carolina',title:'Opportunities for middle and high school students anywhere in North Carolina',desc:'Jobs, internships, volunteering, free summer programs, contests, online classes and scholarships open to students in every part of North Carolina.',
 h1:'What you can do from anywhere in North Carolina',lead:'You don’t have to live in Wake County for these. Some are online, some take students from the whole state, and some take students from the whole country.',
 groups:[['Jobs and internships',o=>(inNC(o)||net(o))&&['Paid work','Internships'].includes(o.k)],['Volunteering and councils',o=>(inNC(o)||net(o))&&['Volunteering','Councils and clubs'].includes(o.k)],['Free summer programs in the state',is(kind('Summer programs'),o=>inNC(o)||far(o),o=>/^Free/.test(o.cost))],['Contests for North Carolina students',is(kind('Competitions'),inNC)],['Classes and talks online',is(kind('Classes and events'),net)],['Scholarships for North Carolina seniors',o=>SENIORS.has(o.id)],['Open to students in every state',is(o=>o.town==='National',o=>!!o.pin)]],
 all:['See more online and across the state',all('town=Across+NC&town=Online&town=National&town=far')],
 know:[`Wake Pathways started in Wake County, so that’s where most of our local listings are. If you know a good one in your county, ${L('send it to us','/suggest')}.`,'Some summer programs at colleges come with a dorm room, so they can work even if the college is hours away. Check what housing costs before you apply.',FRESH]},
{path:'/raleigh',title:'Things for teens to do in Raleigh, NC: jobs, clubs, volunteering and camps',desc:'Jobs, internships, clubs, volunteering, camps and classes for middle and high school students in Raleigh, North Carolina.',
 h1:'What teens can do in Raleigh',lead:'You usually don’t have to live in Raleigh to join in. If something is only for residents, the listing says so.',
 groups:[['Paid jobs',is(kind('Paid work'),o=>o.town==='Raleigh')],['Internships',is(kind('Internships'),o=>o.town==='Raleigh')],['Volunteering',is(kind('Volunteering'),o=>o.town==='Raleigh')],['Clubs and councils',is(kind('Councils and clubs'),o=>o.town==='Raleigh')],['Summer programs',is(kind('Summer programs'),o=>o.town==='Raleigh')],['Classes and events',is(kind('Classes and events'),o=>o.town==='Raleigh')]],
 all:['See everything in Raleigh',all('town=Raleigh')],
 know:[RIDE,FRESH]}];

// what the foot of every page calls them
export const NAMES=[['/volunteering','Volunteering'],['/volunteering-in-cary','Volunteering in Cary'],['/volunteering-in-raleigh','Volunteering in Raleigh'],['/volunteering-from-home','Volunteering from home'],['/jobs','Jobs for teens'],['/internships','Internships'],['/summer-programs','Summer programs'],['/free-summer-programs','Free summer programs'],['/scholarships','Scholarships'],['/middle-school','Middle school'],['/cary','Cary'],['/raleigh','Raleigh'],['/north-carolina','All of North Carolina'],['/deadlines','Deadlines to print']];

export const guideBody=(g,items,v)=>{
  const taken=new Set,secs=g.groups.map(([h,f,n=10])=>{
    const l=items.filter(o=>!v.over(o)&&!taken.has(o.id)&&f(o)).sort((a,b)=>(v.wait(a)?1:0)-(v.wait(b)?1:0)||(b.pin||0)-(a.pin||0)||v.rank(a,b)).slice(0,n);l.forEach(o=>taken.add(o.id));
    if(l.length<2)throw new Error(g.path+' has too little under '+h);
    return`<section class="group"><h2>${h}</h2><div><ul class="rows">${l.map(o=>v.row(o)).join('')}</ul></div></section>`});
  g.count=taken.size;
  return`<div class="page wrap"><div class="about-top"><h1>${g.h1}</h1><p>${g.lead}</p></div>
${secs.join('\n')}
<p class="alld"><a class="btn" href="${g.all[1]}">${g.all[0]}</a></p>
<section class="prose"><h2>Good to know</h2><div class="t">${g.know.map(p=>`<p>${p}</p>`).join('')}</div></section></div>`};
