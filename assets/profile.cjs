/* Run with Node 24. Only the scheduled refresh needs GH_TOKEN. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const file = name => path.join(__dirname,name);
const cyan='#60efff', purple='#bd9aff', white='#f3f8ff', muted='#aac1df', mint='#68f3c6', peach='#ffb691';
const tau = Math.PI * 2;
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=(x,y,s,size=16,c=white,w=400,anchor='start',mono=false,italic=false)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${mono?'Consolas,Liberation Mono,monospace':'Profile,Arial,Liberation Sans,sans-serif'}" font-size="${size}" font-style="${italic?'italic':'normal'}" font-weight="${w}" fill="${c}">${xml(s)}</text>`;
const dot=(x,y,r,c,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
const line=(d,c,w=1,a=1)=>`<path d="${d}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}" opacity="${a}" fill="none"/>`;
const box=(x,y,w,h,r,c,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${a}"/>`;
function panel(w,h,inside,tint='#141d39',accent=cyan,pad=0){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><style>${faces}</style>
   <linearGradient id="bg" x2="1" y2=".5"><stop stop-color="#081426"/><stop offset="1" stop-color="${tint}"/></linearGradient>
   <linearGradient id="s"><stop stop-color="${cyan}"/><stop offset=".5" stop-color="#759fff"/><stop offset="1" stop-color="${purple}"/></linearGradient>
   <linearGradient id="area" x2="0" y2="1"><stop stop-color="#52dafe" stop-opacity=".33"/><stop offset="1" stop-color="#4964ec" stop-opacity=".02"/></linearGradient>
   <radialGradient id="glow"><stop stop-color="${accent}" stop-opacity=".65"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  </defs><rect x="${pad+1}" y="${pad+1}" width="${w-2*pad-2}" height="${h-2*pad-2}" rx="16" stroke="#324665" stroke-width="1.5" fill="url(#bg)"/>${inside}</svg>`;
}
function save(name,svg){
 assert(!/<script\b|<foreignObject\b|<image\b/i.test(svg));
 assert(svg.includes('<animate'));
 fs.writeFileSync(file(name+'.svg'),svg+'\n');
}
// Animated SVGs have usable initial frames in static preview renderers.
function animate(attributeName,values,duration,mode='linear',times=null){
 assert(!times||times.length===values.length);
 const points=times?' keyTimes="'+times.join(';')+'"':'';
 return '<animate attributeName="'+attributeName+'" calcMode="'+mode+'" values="'+values.join(';')+'" dur="'+duration+'s"'+points+' repeatCount="indefinite"/>';
}
function show(index,count,seconds,fade=0){
 const t=index/count, end=(index+1)/count;
 const key=[[0,0]];
 if(t>0)key.push([t,fade?0:1]);else key[0][1]=1;
 if(fade&&t>0)key.push([t+fade,1]);
 if(fade)key.push([end-fade,1]);
 key.push([end,0]);
 if(end<1)key.push([1,0]);
 return animate('opacity',key.map(k=>k[1]),seconds,fade?'linear':'discrete',key.map(k=>+k[0].toFixed(7)));
}
const skills=[
 'Linux systems • Docker • NGINX',
 'Automate Everything. Monitor Everything.',
 'I automate server tasks with Bash & Python.',
 'Observability • Monitoring • Security',
 'I build logging pipelines with ELK.',
 'Kubernetes • Ansible • PowerShell',
 'Build Reliable. Secure. Scalable. Infrastructure.'
];
async function terminal(){
 const count=skills.length,seconds=count*4.4;
 let base=dot(26,22,4,'#ff848c')+dot(41,22,4,'#ffcd79')+dot(56,22,4,mint)+box(26,84,788,2,1,'#243656');
 for(let i=0;i<count;i++){
   const s=skills[i],color=[cyan,mint,purple,cyan,peach,mint,cyan][i];
   const fontSize=Math.min(25,Math.floor(1135/s.length)),w=fontSize*.60*s.length;
   const frames=[];
   const push=(local,n)=>frames.push([+((i+local)/count).toFixed(7),n/s.length]);
   if(i>0)frames.push([0,0]);
   for(let j=0;j<=s.length;j++)push(.46*j/s.length,j);
   for(let j=1;j<=s.length;j++)push(.84+.15*j/s.length,s.length-j);
   frames.push([1,0]);
   const track=(attr,start,dist)=>animate(attr,frames.map(f=>+(start+dist*f[1]).toFixed(2)),seconds,'discrete',frames.map(f=>f[0]));
   const mask='<defs><clipPath id="type'+i+'"><rect x="76" y="35" width="'+(w+2)+'" height="44">'+track('width',1,w)+'</rect></clipPath></defs>';
   let v=label(815,27,'0'+(i+1)+' / 07',13,muted,500,'end',true);
   v+=line('M28 48l10 9-10 9',color,3.8)+line('M45 67h12',color,3);
   v+=mask+'<g clip-path="url(#type'+i+')">'+label(77,65,s,fontSize,color,700,'start',true).replace('<text ','<text xml:space="preserve" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" ')+'</g>';
   v+='<rect x="'+(78+w)+'" y="43" width="3.5" height="26" rx="1" fill="'+white+'">'+track('x',78,w)+animate('opacity',[1,1,.25,1],1.2)+'</rect>';
   v+='<rect x="26" y="84" width="788" height="2" rx="1" fill="url(#s)">'+track('width',0,788)+'</rect>';
   base+='<g opacity="'+Number(i===0)+'">'+show(i,count,seconds)+v+'</g>';
 }
 save('terminal',panel(840,102,base));
}
// The speaker and the quote come from the same API record. No fixed names,
// stored quote library, HTML scraping or API keys are used here.
const feeds=[
 {title:'Programming Quotes',url:'https://programming-quotesapi.vercel.app/api/bulk'},
 {title:'ZenQuotes.io',url:'https://zenquotes.io/api/quotes'},
 {title:'DummyJSON',url:'https://dummyjson.com/quotes?limit=0'}
];
const dateLabel=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'2-digit',month:'short',year:'numeric'});
const epoch=d=>Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
async function download(url){
 const r=await fetch(url,{headers:{Accept:'application/json','User-Agent':'esfahaniha-profile/1.0'},
   signal:AbortSignal.timeout(14000),redirect:'error'});
 if(!r.ok||!r.body)throw Error('HTTP '+r.status);
 const chunks=[];let size=0;
 for await(const bytes of r.body){
   size+=bytes.length;
   if(size>2500000)throw Error('Response too large');
   chunks.push(bytes);
 }
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
const tech=/\b(?:program(?:s|mer|mers|ming)?|cod(?:e|ers?|ing)|software|engineer(?:s|ing)?|debug(?:ging)?|bugs?|simple|simplicity|automation|automate|linux|systems?|reliability|computers?|design|testing|algorithms?|infrastructure|security|developers?|development|architecture|technology|maintainability)\b/i;
const motivation=/\b(?:success(?:ful|fully)?|goals?|progress|efforts?|achiev\w*|persist\w*|discipline|practice|better|improv\w*|work(?:ing)?|learn\w*|skills?|ambiti\w*|persever\w*|dreams?|courage|confidence|believe|opportunit\w*|fail\w*|try(?:ing)?|winners?|winning|quit|determination|talent|excellence|wisdom|action|start(?:ed|ing)?|innovation|create|creativity|passion|curiosity|challenge\w*|preparation|focus|bravery|dedication|greatness)\b/i;
const reject=/[<>\u0000-\u0008\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]|https?:|www\.|@|\b(?:kill\w*|criminal|beating|violent|hate|hell|sex\w*|death|die|dead|religion|god|politic\w*|war|shit\w*|fuck\w*|damn|asshole|idiot\w*|stupid|slav\w*|suicide|fool\w*|violence|murder|API key|rate limit|too many requests|zenquotes)\b/i;
const clean=v=>typeof v==='string'?v.normalize('NFKC').replace(/\s+/gu,' ').trim():'';
function parse(feed,payload){
 const rows=Array.isArray(payload)?payload:payload?.quotes;
 if(!Array.isArray(rows))throw Error('Invalid quote response');
 const items=[];
 for(const raw of rows.slice(0,8000)){
   const author=clean(raw?.author??raw?.a);
   const text=clean(raw?.quote??raw?.q);
   if(!/^[\p{L}][\p{L}\p{M} .’'\-]{1,43}$/u.test(author)||
      /\b(?:anon\w*|unknown|unattributed|various|proverb|source|unspecified|unsourced|unsure|unidentified|undefined|null|traditional|author|community|nobody)\b/i.test(author))continue;
   if(/[a-z][.!?][A-Z]|[a-z][’\x27][A-Z]\b/.test(text))continue;
   if(text.length<18||text.length>109||!/[a-zA-Z]{3}/.test(text)||reject.test(text+' '+author))continue;
   if(!/^[\p{Script=Latin}\p{M}\p{N}\p{P}\p{Zs}+=&%$]+$/u.test(text))continue;
   if(wrap(text).some(l=>l.length>59||measure(l)>32))continue;
   const topic=tech.test(text)?'ENGINEERING':motivation.test(text)?'MOTIVATION':null;
   if(topic)items.push({author,text,title:feed.title,topic});
 }
 return items;
}
function choose(candidates,random=Math.random){
 const pool=candidates.slice();
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
 }
 const chosen=[],names=new Set(),words=new Set(),used=new Set();
 const key=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
 function take(test){
   const item=pool.find(x=>test(x)&&!names.has(key(x.author))&&!words.has(key(x.text)));
   if(!item)return false;
   chosen.push(item);names.add(key(item.author));words.add(key(item.text));used.add(item.title);
   return true;
 }
 // Prefer personal growth, then engineering. A healthy provider can fill in
 // for a failed one. The order never depends on a particular author's name.
 take(x=>x.topic==='MOTIVATION'&&x.title===feeds[1].title)||take(x=>x.topic==='MOTIVATION');
 take(x=>x.topic==='ENGINEERING'&&x.title===feeds[0].title)||take(x=>x.topic==='ENGINEERING');
 while(chosen.length<3){
   if(!take(x=>!used.has(x.title)&&x.topic==='MOTIVATION')&&!take(x=>!used.has(x.title))&&!take(()=>true))break;
 }
 return chosen;
}
async function onlineQuotes(date,read=download,random=Math.random){
 const groups=await Promise.all(feeds.map(async feed=>{
   try{
    const candidates=parse(feed,await read(feed.url));
    console.log(feed.title,candidates.length,'eligible quotes');
    return candidates;
   }catch(e){console.warn('Quote API unavailable:',feed.title);return [];}
 }));
 return choose(groups.flat(),random);
}
const widths=require('./widths.json');
const faces=Object.entries({body:400,display:700}).map(([name,weight])=>
 '@font-face{font-family:Profile;font-weight:'+weight+';src:url(data:font/woff;base64,'+fs.readFileSync(file(name+'.woff')).toString('base64')+') format("woff")}').join('');
const measure=(text,font='body')=>[...text].reduce((n,c)=>n+(widths[font][c]??1),0);
function wrap(s){
 if(measure(s)<24)return [s];
 const options=Array.from(s.matchAll(/ /g),m=>[s.slice(0,m.index),s.slice(m.index+1)]);
 const score=a=>Math.max(...a.map(v=>measure(v)));
 return options.sort((a,b)=>score(a)-score(b))[0]||[s];
}
async function daily(date,read=download,random=Math.random){
 const entries=await onlineQuotes(date,read,random);
 if(entries.length<3 && fs.existsSync(file('daily.svg'))){
   console.warn('::warning::Keeping previous quotes. Fewer than three authors available.');
   return false;
 }
 if(entries.length!==3)throw Error('Missing quotes');
 renderDaily(date,entries);
 return true;
}
function renderDaily(date,entries){
 let inside='';
 for(let i=0;i<3;i++){
   const {text,author,topic}=entries[i],color=[purple,mint,cyan][i],lines=wrap(text);
   let v=label(30,37,topic,15,color,700)+label(165,37,dateLabel(date).toUpperCase(),14,muted,500,'start',true);
   v+=line('M148 24v14','#475674',1.3);
   v+='<path d="M32 100v-14q0-22 19-25v9q-10 4-9 14h10v16zm26 0v-14q0-22 19-25v9q-10 4-9 14h10v16z" fill="'+color+'"/>';
   const size=Math.min(28,Math.floor(681/Math.max(...lines.map(l=>measure(l)))));
   v+=lines.map((l,j)=>label(97,lines.length===1?101:82+j*34,l,size,white,400)).join('');
   v+=line('M99 147h22',color,2)+label(132,153,author,Math.min(19,Math.floor(480/measure(author,'display'))),color,700);
   for(let j=0;j<3;j++)v+=box(677+48*j,144,39,4,2,j<i?color:'#354467');
   v+='<rect x="'+(677+48*i)+'" y="144" width="39" height="4" rx="2" fill="'+color+'">'+animate('width',[0,39],12)+'</rect>';
   inside+='<g opacity="'+Number(i===0)+'">'+show(i,3,36,.008)+v+'</g>';
 }
 save('daily',panel(840,181,inside,'#1c1b38'));
 fs.writeFileSync(file('quotes.json'),JSON.stringify({date,entries},null,2)+'\n');
}
function summary(data){
 const active=Object.keys(data.days).filter(d=>data.days[d]>0&&d<=data.asOf).sort();
 let last=-2, best=0,run=0,total=0;
 for(const d of active){
    const t=epoch(d);
    run=t===last+1?run+1:1;
    best=Math.max(run,best);
    last=t; total+=data.days[d];
 }
 const current=epoch(data.asOf)-last<=1?run:0;
 const months=[];
 for(let i=11;i>=0;i--){
    const t=new Date(data.asOf+'T00:00:00Z');
    t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()-i);
    const key=t.toISOString().slice(0,7);
    const value=active.filter(d=>d.startsWith(key)).reduce((acc,d)=>acc+data.days[d],0);
    months.push({key,value,name:t.toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'})});
 }
 return {...data,active:active.length,months,total,current,best,recent:months.reduce((a,m)=>a+m.value,0)};
}
const polar=(cx,cy,r,t)=>[cx+r*Math.cos(t),cy+r*Math.sin(t)];
const arc=(cx,cy,r,t,a,c,w)=>line('M'+polar(cx,cy,r,t)+' A'+r+' '+r+' 0 '+(a>Math.PI?1:0)+' 1 '+polar(cx,cy,r,t+a),c,w);
function emblem(cx,cy,t,left){
 const accent=left?cyan:purple, sec=left?mint:'#ff9ea9';
 let v=dot(cx,cy,73,'url(#glow)',.53);
 for(let i=0;i<36;i++){
    const p=i*tau/36;
    v+=line('M'+polar(cx,cy,50,p)+' L'+polar(cx,cy,i%3?52:55,p),accent,1.3,i%3?.26:.66);
 }
 v+='<g><animateTransform attributeName="transform" type="rotate" from="0 '+cx+' '+cy+'" to="360 '+cx+' '+cy+'" dur="4.8s" repeatCount="indefinite"/>';
 v+=arc(cx,cy,44,0,6.282,'#293a59',2)+arc(cx,cy,44,tau*t,2.4,accent,2.6)+arc(cx,cy,44,tau*t+3.1,1.8,sec,2);
 v+=arc(cx,cy,37,-t*tau,1.8,accent,1.2)+arc(cx,cy,37,-t*tau+Math.PI,1.8,accent,1.2);
 const [x,y]=polar(cx,cy,44,t*tau+2.4);
 v+=dot(x,y,9,accent,.19)+dot(x,y,3.8,white)+'</g>';
 const s=1+Math.sin(2*tau*t)*.055;
 const emblem=left?'M-1 -26C4 -10 17 -11 17 6A17 17 0 0 1 -17 6C-17 1 -16 -4 -12 -10Q-12 -2 -8 0C-6 -6 0 -12 -1 -26Z':'M0 -23L6.9 -7.5L23 -6L11 5L14 22L0 13L-14 22L-11 5L-23 -6L-7 -7.5Z';
 v+='<g transform="translate('+cx+' '+cy+') scale('+s+')"><path d="'+emblem+'" fill="'+accent+'" stroke="'+white+'" stroke-width="1.5" stroke-linejoin="round"/>';
 if(left)v+='<path d="M1 1Q15 16 0 23Q-14 17 1 1Z" fill="#135693"/>';
 else v+=line('M-14 -4L-4 -5 0 -15',white,1.8);
 return v+'</g>';
}
async function card(s,left){
 const a=left?cyan:purple, b=left?mint:peach;
 const values=left?[['Current streak',s.current+'d'],['Best streak',s.best+'d']]:[['Public repos',s.repositories],['Active days',s.active]];
    const t=0;
    let v=emblem(311,83,t,left);
    v+=label(27,39,left?'CONTRIBUTIONS':'STARS RECEIVED',14,a,700,'start',true);
    v+=label(26,96,left?s.total:s.stars,54,white,700);
    v+=label(28,118,left?'All time':'Across public repos',14,muted);
    v+=line('M27 137H361','#31415e')+line('M194 150V182','#31415e');
    for(let k=0;k<2;k++){
        let x=k?212:27;
        v+=label(x,170,values[k][0],14,muted,400);
        v+=label(x+145,172,values[k][1],21,k?b:a,700,'end');
    }
    save(left?'pulse':'orbit',panel(388,203,v,left?'#10263d':'#241b42',a,4));
}

function describe(s){
 return s.months.map(m=>{
   const counts=Object.entries(s.days)
      .filter(([d,n])=>n>0 && d.startsWith(m.key+'-') && d<=s.asOf)
      .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
   const best=counts[0];
   const peak=best?best[1]:0;
   const bestDates=counts.filter(a=>a[1]===peak).map(([d])=>Number(d.slice(-2)));
   return {...m,month:m.name+' '+m.key.slice(0,4),active:counts.length,
     day:best?bestDates.join(', ')+' '+m.name:'—',peak};
 });
}

async function graph(s){
 const months=describe(s);
 const peak=Math.max(...months.map(m=>m.value));
 const leaders=months.filter(m=>m.value===peak&&peak);
 const active=months.reduce((a,m)=>a+m.active,0);
 const max=Math.max(peak,1);
 const y0=220, span=106;
 const pts=months.map((m,i)=>[49+62*i,y0-span*m.value/max]);
 let path='M'+pts[0].join(' ');
 // Horizontal tangents through the actual values, with no overshoot.
 for(let i=1;i<12;i++){
   const [x,y]=pts[i], [px,py]=pts[i-1];
   path+=' C'+(px+25)+' '+py+' '+(x-25)+' '+y+' '+x+' '+y;
 }
 let chart='<defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#56e6fc" stop-opacity=".30"/><stop offset="1" stop-color="#6184ff" stop-opacity=".025"/></linearGradient></defs>';
 chart+=label(29,43,'Monthly contributions',25,white,700);
 chart+=label(30,69,months[0].month+' – '+months[11].month,16,muted,400);
 const recent=String(s.recent);
 chart+=label(620,45,recent,Math.min(31,Math.floor(108/measure(recent,'display'))),cyan,700,'end');
 chart+=label(620,69,'Contributions',15,muted,400,'end');
 chart+=line('M644 24V69','#35486b');
 chart+=label(750,45,active,31,purple,700,'end')+label(750,69,'Active days',15,muted,400,'end');
 for(let i=0;i<4;i++){
   const gy=y0-i*span/3;
   chart+=line('M30 '+gy+'H750','#445b83',1,i===0?.75:.39);
 }
 chart+='<path d="'+path+'V224H49Z" fill="url(#wash)"/>';
 chart+=line(path,'url(#s)',9,.085)+line(path,'url(#s)',3.2);
 const colors=['#5ceefa','#61dffc','#67d5fd','#6bc6ff','#71baff','#7faeff','#8ca7ff','#999fff','#a99dff','#b29dff','#bb9cff','#c69bff'];
 for(const [i,[x,y]] of pts.entries()){
   const m=months[i],best=peak>0&&m.value===peak,accent=best?mint:colors[i];
   if(best){
     chart+=line('M'+x+' '+(y+10)+'V220',mint,1.3,.24).replace('<path ','<path stroke-dasharray="3 5" ');
     chart+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+mint+'" opacity=".14">'+animate('r',[10,17,10],4.6)+animate('opacity',[.22,.06,.22],4.6)+'</circle>';
     chart+=box(x-24,231,48,28,9,'#173846');
   }
   if(m.value)chart+=dot(x,y,9,accent,.13);
   chart+=dot(x,y,best?6:5,accent)+dot(x,y,best?3.2:2.6,best?white:'#101d35');
   const value=String(m.value);
   chart+=label(x,y-16,value,Math.min(18,Math.floor(51/measure(value,'display'))),best?mint:m.value?white:muted,700,'middle');
   chart+=label(x,251,m.name,16,best?mint:muted,700,'middle');
 }
 chart+=line('M30 273H750','#314462',1);
 const bestText=leaders.length===1?'Peak month   ·   '+leaders[0].month+'   ·   '+peak:
   leaders.length?'Peak   ·   '+peak+' contributions in '+leaders.length+' months':'No contributions in this period';
 chart+=line('M32 306l8-8 6 5 10-12M48 291h8v8',mint,2);
 chart+=label(69,305,bestText,16,mint,700);
 chart+=label(749,305,'Updated '+dateLabel(s.asOf),15,muted,400,'end');
 const md=file('../README.md'),prev=fs.readFileSync(md,'utf8');
 const start='<!--activity:start-->',end='<!--activity:end-->';
 assert(prev.split(start).length===2 && prev.split(end).length===2 && prev.indexOf(end)>prev.indexOf(start),'Missing or duplicate activity markers');
 const table=[
   start,
   '<details>',
   '<summary><strong>Monthly breakdown</strong></summary>','',
   '| Month | Contributions | Active days | Busiest day | Count |',
   '| :--- | ---: | ---: | :--- | ---: |',
   ...[...months].reverse().map(m=>'| '+m.month+' | '+m.value+' | '+m.active+' | '+m.day+' | '+(m.peak||'—')+' |'),
   '', '</details>',end
 ].join('\n');
 const next=prev.slice(0,prev.indexOf(start))+table+prev.slice(prev.indexOf(end)+end.length);
 fs.writeFileSync(file('timeline.svg'),panel(780,330,chart,'#181d39',cyan,4)+'\n');
 fs.writeFileSync(md,next);
}
async function github(query,variables){
 const result=await fetch('https://api.github.com/graphql',{method:'POST',
    headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json','User-Agent':'esfahaniha-profile'},
    body:JSON.stringify({query,variables}),signal:AbortSignal.timeout(30000)});
 if(!result.ok)throw Error('GitHub API status '+result.status);
 const payload=await result.json();
 if(payload.errors)throw Error(payload.errors.map(e=>e.message).join(', '));
 return payload.data.user;
}
async function collect(asOf,request=github){
 const login='esfahaniha';
 let cursor=null,repositories=0,stars=0,startYear;
 do{
   const user=await request(`query($login:String!,$cursor:String){
     user(login:$login){createdAt
       repositories(first:100,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER]){
         totalCount nodes{stargazerCount} pageInfo{hasNextPage endCursor}
       }
     }
   }`,{login,cursor});
   startYear=Number(user.createdAt.slice(0,4));
   const repos=user.repositories;
   repositories+=repos.nodes.length;
   stars+=repos.nodes.reduce((n,r)=>n+r.stargazerCount,0);
   cursor=repos.pageInfo.hasNextPage?repos.pageInfo.endCursor:null;
   if(!cursor)assert.equal(repos.totalCount,repositories);
 }while(cursor);
 const days={};
 for(let y=startYear;y<=Number(asOf.slice(0,4));y++){
   const to=String(y)===asOf.slice(0,4)?asOf:y+'-12-31';
   const user=await request(`query($login:String!,$from:DateTime!,$to:DateTime!){
      user(login:$login){contributionsCollection(from:$from,to:$to){
        contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
      }}
   }`,{login,from:y+'-01-01T00:00:00Z',to:to+'T23:59:59Z'});
   const cal=user.contributionsCollection.contributionCalendar;
   let checksum=0;
   assert.ok(cal.weeks.length);
   for(const week of cal.weeks)for(const d of week.contributionDays){
     if(!d.date.startsWith(y+'-')||d.date>to)continue;
     assert.ok(Number.isSafeInteger(d.contributionCount)&&d.contributionCount>=0);
     if(d.contributionCount)days[d.date]=d.contributionCount;
     checksum+=d.contributionCount;
   }
   assert.equal(cal.totalContributions,checksum,'Incomplete calendar for '+y);
 }
 assert.ok(Object.keys(days).length,'No contribution data from GitHub');
 return {asOf,repositories,stars,days};
}

async function build(data){
 const s=summary(data);
 await card(s,true);await card(s,false);await graph(s);

 fs.writeFileSync(file('activity.json'),JSON.stringify(data,null,2)+'\n');
}
async function main(){
 const cmd=process.argv[2],today=new Date().toISOString().slice(0,10);
 if(cmd==='daily')return daily(today);
 if(cmd==='terminal')return terminal();
 if(cmd==='refresh')return build(await collect(today));
 if(cmd==='local')return build(JSON.parse(fs.readFileSync(file('activity.json'),'utf8')));
 throw Error('Use daily | terminal | refresh | local');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={collect,summary,onlineQuotes,parse,choose,feeds,renderDaily,describe,daily,wrap};
