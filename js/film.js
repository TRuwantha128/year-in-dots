// The film: every frame is a pure function of (numbers, photo, time).
const W=1080,H=1350,N=2880,S=[0,3,6.4,10,13.4];export const D=18,SIZE=[W,H];
export const MN='January February March April May June July August September October November December'.split(' ');
// Each style is a two-colour print job: one paper, one ink, one signal colour.
export const THEMES={
Red:{paper:'#f4f2ec',ink:'#141414',acc:'#e8331c'},
Blue:{paper:'#f1f2f4',ink:'#10121a',acc:'#2747ff'},
Green:{paper:'#f0f2ec',ink:'#111611',acc:'#008a57'},
Orange:{paper:'#f6f0e8',ink:'#19130e',acc:'#ff5a10'},
Night:{paper:'#151515',ink:'#f2efe8',acc:'#ff4b33'}};
const OLD={Aurora:'Blue',Sunset:'Orange',Ocean:'Green',Berry:'Red',Classic:'Blue',Navy:'Blue',Executive:'Blue',Graphite:'Night',Forest:'Green',Burgundy:'Red',Stone:'Orange',Vermilion:'Red',Cobalt:'Blue',Raspberry:'Red',Lagoon:'Green'};
export const num=v=>{const n=parseFloat(String(v??'').replace(/[^\d.]/g,''));return isFinite(n)?Math.min(n,1e10):0};
export const fmt=n=>Math.round(n).toLocaleString('en-US');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,p)=>a+(b-a)*p;
const io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,out=p=>1-Math.pow(1-p,4);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,p)=>`rgb(${rgb(a).map((v,i)=>Math.round(lp(v,rgb(b)[i],p)))})`;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const FONT='Archivo,"Helvetica Neue",Arial,sans-serif';
export const fontsReady=()=>Promise.all(['900 90px Archivo','800 40px Archivo','700 40px Archivo','600 40px Archivo'].map(f=>document.fonts.load(f,'0123456789'))).catch(()=>{});
export const SAMPLE={name:'Your Name',role:'What you do',link:'',year:'2026',m:[1240,1580,2310,1960,3420,2880,4150,3890,5260,4730,9120,7670],
newf:1240,fol:3180,eng:1928,com:214,react:1590,saves:44,reps:80,reach:18400,out:61,yoy:212,fyoy:64,
posts:[['Why I stopped writing long posts',6120,188],['What my first year as a team lead taught me',4870,240],['The one tool I open every morning',3910,96]],
tops:[],aud:[['Job title','Software Engineer',14],['Location','Colombo',22],['Industry','Software Development',19]],theme:'Red',zoom:1,px:.5,py:.3};
export const okLink=v=>/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/(in|company)\/[^\s"<>]{1,120}$/i.test(v||'')?v:'';
// Everything read from storage or the database passes through here, so odd values cannot break a film.
export function clean(o){o=o&&typeof o=='object'?o:{};const tx=(v,n)=>String(v??'').slice(0,n),fr=(v,a,b,d)=>{v=+v;return isFinite(v)?cl(v,a,b):d},nb=v=>v===''||v==null?'':num(v),
 pc=v=>v===''||v==null?'':Math.min(100,num(v)),sg=v=>{if(v===''||v==null)return'';const n=parseFloat(String(v).replace(/[^\d.\-]/g,''));return isFinite(n)?cl(n,-100,1e6):''};
 return{name:tx(o.name??SAMPLE.name,40),role:tx(o.role,60),link:tx(o.link,160),year:/^\d{4}$/.test(o.year)?String(o.year):'2026',m:MN.map((_,i)=>nb(o.m?.[i])),
 newf:nb(o.newf),fol:nb(o.fol),eng:nb(o.eng),com:nb(o.com),react:nb(o.react),saves:nb(o.saves),reps:nb(o.reps),reach:nb(o.reach),out:pc(o.out),yoy:sg(o.yoy),fyoy:sg(o.fyoy),
 posts:[0,1,2].map(i=>{const p=Array.isArray(o.posts)?o.posts[i]:null;return[tx(p?.[0],90),nb(p?.[1]),nb(p?.[2])]}),
 tops:[0,1,2].map(i=>[tx(o.tops?.[i]?.[0],50),nb(o.tops?.[i]?.[1])]),theme:Object.hasOwn(THEMES,o.theme)?o.theme:Object.hasOwn(OLD,o.theme)?OLD[o.theme]:'Red',
 aud:(Array.isArray(o.aud)?o.aud:[]).slice(0,5).map(a=>[tx(a?.[0],30),tx(a?.[1],60),fr(a?.[2],0,100,0)]),zoom:fr(o.zoom,1,3,1),px:fr(o.px,0,1,.5),py:fr(o.py,0,1,.3)}}

export function createFilm(data,photo){
let s=clean(data),img=photo||null,F=[],C={};
const initials=()=>s.name.trim().split(/\s+/).slice(0,2).map(v=>[...v][0]||'').join('').toUpperCase()||'?';
const COLS=48,PITCH=W/COLS,ROWS_P=44;
// How dark each halftone cell is (0 to 1), from the photo, or from the initials when there is none.
function halftone(useImg){const c=document.createElement('canvas');c.width=COLS;c.height=ROWS_P;const g=c.getContext('2d',{willReadFrequently:true}),aw=W,ah=ROWS_P*PITCH,k=COLS/aw;
 g.fillStyle='#fff';g.fillRect(0,0,COLS,ROWS_P);
 if(useImg){const z=Math.max(aw/img.width,ah/img.height)*s.zoom,w=img.width*z,h=img.height*z;g.drawImage(img,-(w-aw)*s.px*k,-(h-ah)*s.py*k,w*k,h*k)}
 else{const b=document.createElement('canvas');b.width=aw;b.height=ah;const q=b.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,aw,ah);q.fillStyle='#000';q.textAlign='center';q.textBaseline='middle';
  let fs=640;q.font=`900 ${fs}px ${FONT}`;const tw=q.measureText(initials()).width;if(tw>860){fs*=860/tw;q.font=`900 ${fs}px ${FONT}`}q.fillText(initials(),aw/2,ah*.53);g.drawImage(b,0,0,COLS,ROWS_P)}
 let d;try{d=g.getImageData(0,0,COLS,ROWS_P).data}catch{return useImg?halftone(false):Array(COLS*ROWS_P).fill(0)}
 const L=[];for(let i=0;i<COLS*ROWS_P;i++)L.push((.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255);
 if(useImg){const so=[...L].sort((a,b)=>a-b),lo=so[Math.floor(L.length*.02)],hi=so[Math.floor(L.length*.99)],dk=L.map(v=>cl((hi-v)/Math.max(.08,hi-lo)));
  // expose for the face: the middle of the frame should land on mid-grey dots, whatever the background
  const mid=[];for(let r=Math.floor(ROWS_P*.2);r<ROWS_P*.75;r++)for(let c=Math.floor(COLS*.3);c<COLS*.7;c++)mid.push(dk[r*COLS+c]);mid.sort((a,b)=>a-b);
  const md=cl(mid[mid.length>>1]||.5,.05,.95),gm=cl(Math.log(.42)/Math.log(md),.6,2.6);return dk.map(v=>Math.pow(v,gm))}
 // no photo: a field of dots with the initials knocked out of it
 return L.map((v,i)=>v*(.22+.5*Math.floor(i/COLS)/ROWS_P))}
function build(){
 const th=THEMES[s.theme],m=s.m.map(num),total=m.reduce((a,b)=>a+b,0),bi=m.reduce((b,v,i)=>v>m[b]?i:b,0);
 C={th,m,total,bi,best:m[bi],newf:num(s.newf),fol:num(s.fol),eng:num(s.eng),com:num(s.com),react:num(s.react),saves:num(s.saves),reps:num(s.reps),reach:num(s.reach),
  out:s.out===''?null:s.out,yoy:s.yoy===''||s.yoy==0?null:s.yoy,fyoy:s.fyoy===''||s.fyoy==0?null:s.fyoy,mute:mix(th.ink,th.paper,.42),ci:rgb(th.ink),cp:rgb(th.paper),ca:rgb(th.acc)};
 C.rate=total&&C.eng?100*C.eng/total:0;
 C.posts=s.posts.filter(p=>p[0].trim()&&num(p[1])>0).map(p=>[p[0].trim(),num(p[1]),num(p[2])]).sort((a,b)=>b[1]-a[1]);
 C.aud=s.aud.filter(a=>a[1].trim()&&a[2]>0);C.tops=s.tops.filter(x=>x[0].trim()&&num(x[1])>0);
 C.list=C.posts.length?['Most seen posts',C.posts.map(p=>[p[0],fmt(p[1])])]:C.aud.length?['Who saw my posts',C.aud.map(q=>[q[1],q[2]<1?'<1%':Math.round(q[2])+'%'])]:C.tops.length?['What I wrote about',C.tops.map(q=>[q[0],Math.round(num(q[1]))+'%'])]:null;
 const min=525600/Math.max(total,1);
 C.pace=min<1?`${fmt(1/min)} every minute`:min<1.5?'one every minute':min<90?`one every ${Math.round(min)} minutes`:min<2160?`one every ${Math.round(min/60)} hours`:`one every ${Math.round(min/1440)} days`;
 const sh=total?C.best/total:0;C.share=sh;C.shareWords=Math.abs(sh-.5)<.03?'half':Math.abs(sh-1/3)<.025?'a third':Math.abs(sh-.25)<.02?'a quarter':Math.abs(sh-.2)<.015?'a fifth':Math.round(sh*100)+'%';
 // 0: halftone portrait over the top of the frame
 let lum;try{lum=halftone(!!img)}catch{lum=halftone(false)}
 const f0=[];for(let i=0;i<N;i++){const c=i%COLS,r=Math.floor(i/COLS);f0.push([(c+.5)*PITCH,(r+.5)*PITCH,r<ROWS_P?lum[r*COLS+c]*PITCH*.64:0])}
 // 1: the year's total, built from dots, one thousands group per line
 const f1=[],oc=document.createElement('canvas');oc.width=W;oc.height=H;const g=oc.getContext('2d',{willReadFrequently:true});
 const ls=fmt(total).split(',').map((x,i,a)=>x+(i<a.length-1?',':''));
 g.font=`900 100px ${FONT}`;const w=Math.max(...ls.map(l=>g.measureText(l).width));
 const fs=Math.min(94000/w,800/ls.length),lh=fs*.95,top=640-(ls.length*lh)/2;
 g.font=`900 ${fs}px ${FONT}`;ls.forEach((l,i)=>g.fillText(l,64,top+lh*i+fs*.8));
 const px=g.getImageData(0,0,W,H).data;let lo=4,hi=60,pts=[];
 for(let k=0;k<14;k++){const st=(lo+hi)/2,q=[];let r=0;for(let y=st/2;y<H;y+=st*.866,r++)for(let x=(r%2)*st/2;x<W;x+=st)if(px[(Math.floor(y)*W+Math.floor(x))*4+3]>128)q.push([x,y]);if(q.length>N)lo=st;else{hi=st;pts=q;C.st=st}}
 const ord=[...pts.keys()].sort((a,b)=>rnd(a)-rnd(b));
 for(let i=0;i<N;i++){const p=pts[ord[i%Math.max(1,pts.length)]]||[W/2,H/2];f1.push([p[0],p[1],i<pts.length?C.st*.47:0])}
 // 2 and 4: one tower per month; every dot stands for the same number of impressions
 const raw=total/1200,mag=Math.pow(10,Math.floor(Math.log10(Math.max(raw,1))));
 C.unit=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=raw&&x%1==0)||Math.ceil(raw)||1;
 const tower=(ac,cw,base,mh)=>{const cnt=m.map(v=>v?Math.max(1,Math.round(v/C.unit)):0),mx=Math.max(...cnt,1),rows=Math.ceil(mx/ac),d=Math.min(cw/ac,mh/rows),a=[];
  cnt.forEach((n,k)=>{const x0=70+k*(940/12)+(940/12-d*ac)/2;for(let j=0;j<n&&a.length<N;j++)a.push([x0+(j%ac+.5)*d,base-(Math.floor(j/ac)+.5)*d,d*.44,k])});
  const o=[...a.keys()].sort((p,q)=>rnd(p+9)-rnd(q+9)),r=[];for(let i=0;i<N;i++){const e=a[o[i]];r.push(e||[rnd(i)*W,base,0,-1])}r.top=base-rows*d;return r};
 const f2=tower(5,70,1120,680),f4=tower(8,68,835,170);C.top4=f4.top;
 // 3: a turning globe of followers; the ones who joined this year are in ink
 const f3=[],nw=C.fol>C.newf?C.newf/C.fol:1;
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N;f3.push([Math.sqrt(1-y*y),y,i*2.399963,rnd(i+21)<nw?1:0])}
 F=[f0,f1,f2,f3,f4];
}
function form(k,i,t){const f=F[k][i];
 if(k==0){const reveal=out(cl(t*1.3-(f[1]/1000)*.85)),br=1+.05*Math.sin(t*2.2+f[0]*.012+f[1]*.008);return[f[0],f[1],f[2]*reveal*br,C.ci]}
 if(k==1)return[f[0],f[1],f[2]*(1+.07*Math.sin(f[0]*.012+f[1]*.006-t*4)),C.cp];
 if(k==2||k==4)return[f[0],f[1],f[2],f[3]==C.bi?C.ca:C.ci];
 const a=f[2]+t*.38,X=Math.cos(a)*f[0],Z0=Math.sin(a)*f[0],Y=f[1]*.94-Z0*.34,Z=f[1]*.34+Z0*.94,d=(Z+1)/2;
 return[540+X*395,750-Y*395,f[3]?2+d*6:1.5+d*4.3,f[3]?C.ci:C.ca.map((v,n)=>lp(v,C.cp[n],.25+.75*d)),Z]}

function draw(x,t){
 const th=C.th,at=k=>S[k]-.35;
 const fit=(str,sz,wt,mw)=>{x.font=`${wt} ${sz}px ${FONT}`;const w=x.measureText(str).width;if(w>mw)sz*=mw/w;x.font=`${wt} ${sz}px ${FONT}`;return sz};
 const ell=(str,mw,wt,sz)=>{x.font=`${wt} ${sz}px ${FONT}`;if(x.measureText(str).width<=mw)return str;let a=[...str];while(a.length>1&&x.measureText(a.join('')+'…').width>mw)a.pop();return a.join('').trimEnd()+'…'};
 // text rises out of a clipped line; a=in time, b=out time
 const T=(str,X,Y,sz,{c=th.ink,w=600,mw=940,al='left',a=0,b=99}={})=>{const p=out(cl((t-a)/.7)),q=io(cl((t-b)/.35));if(p<=0||q>=1||!str)return;x.save();sz=fit(String(str),sz,w,mw);x.textAlign=al;x.beginPath();x.rect(0,Y-sz*1.05,W,sz*1.4);x.clip();x.fillStyle=c;x.fillText(String(str),X,Y+(1-p)*sz*1.4-q*sz*1.4);x.restore()};
 // grounds: each scene's sheet slides down over the last
 const gr=[th.paper,th.ink,th.paper,th.acc,th.paper];
 x.fillStyle=gr[0];x.fillRect(0,0,W,H);
 for(let k=1;k<5;k++){const p=io(cl((t-at(k))/.8));if(p>0){x.fillStyle=gr[k];x.fillRect(0,0,W,H*p)}}
 // poster rules
 const er=out(cl((t-S[4]-.3)/.8));if(er>0){x.fillStyle=th.ink;x.fillRect(70,226,940*er,8);x.fillRect(70,898,940*er,2);if(C.list)x.fillRect(70,1052,940*er,5)}
 // dots
 let k=0;for(let j=1;j<5;j++)if(t>=at(j))k=j;const ps=[];
 for(let i=0;i<N;i++){let p=form(k,i,t);if(k){const e=io(cl((t-at(k)-rnd(i+3)*.55)/.95));if(e<1){const q=form(k-1,i,t),dx=p[0]-q[0],dy=p[1]-q[1],sw=Math.sin(e*Math.PI)*(.16+.2*rnd(i+7))*(k%2?1:-1);
   p=[lp(q[0],p[0],e)-dy*sw,lp(q[1],p[1],e)+dx*sw,Math.max(0,lp(q[2],p[2],e)+Math.sin(e*Math.PI)*1.2),p[3].map((v,n)=>lp(q[3][n],v,cl(e*1.6))),p[4]]}}
  if(p[2]>.35)ps.push(p)}
 if(k==3)ps.sort((a,b)=>(a[4]||0)-(b[4]||0));
 for(const p of ps){x.fillStyle=`rgb(${p[3].map(Math.round)})`;x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()}
 // scene 0: name under the portrait, with a signal-colour rule
 let a=-.6,b=at(1)-.05;
 T(s.name,70,1120,104,{w:900,a,b});T(`My ${s.year} on LinkedIn`,70,1190,40,{w:700,a:a+.15,b});
 const r0=out(cl((t-.4)/.9))*(1-io(cl((t-b)/.35)));if(r0>0){x.fillStyle=th.acc;x.fillRect(70,1236,940*r0,12)}
 // scene 1: impressions
 a=S[1]+.35;b=at(2)-.05;const yr=+s.year;
 T('My posts were seen',70,175,58,{w:700,c:th.paper,a,b});T(`times in ${s.year}`,70,1125,64,{w:700,c:th.paper,a:a+.5,b});
 T(C.yoy?(C.yoy>0?`That's ${fmt(C.yoy)}% more than in ${yr-1}.`:`That's ${fmt(-C.yoy)}% fewer than in ${yr-1}.`):`About ${C.pace}, all year.`,70,1200,42,{w:700,c:th.acc,a:a+.8,b});
 // scene 2: best month
 a=S[2]+.45;b=at(3)-.05;
 T(MN[C.bi],70,215,150,{w:900,c:th.acc,a,b});T('was the big month.',70,288,56,{w:700,a:a+.12,b});
 T(`${fmt(C.best)} impressions, ${C.shareWords} of the whole year.`,70,345,36,{w:600,c:C.mute,a:a+.3,b});
 MN.forEach((m,i)=>T(m.slice(0,3),70+(i+.5)*78.33,1170,28,{al:'center',w:i==C.bi?800:600,c:i==C.bi?th.acc:th.ink,a:a+i*.03,b}));
 T(`One dot = ${C.unit==1?'one impression':fmt(C.unit)+' impressions'}`,70,1285,30,{w:600,c:C.mute,a:a+.6,b});
 // scene 3: followers
 a=S[3]+.4;b=at(4)-.05;
 T(C.newf?'+'+fmt(C.newf*out(cl((t-a)/1.4))):'Thank you',70,215,150,{w:900,c:th.paper,a,b});T(C.newf?'new followers':'for reading this year',70,288,56,{w:700,c:th.paper,a:a+.15,b});
 T(C.fol>C.newf&&C.newf?`${fmt(C.fol)} people follow me now.`:'',70,1225,42,{w:700,c:th.paper,a:a+.5,b});
 T(C.fyoy?`${C.fyoy>0?'Up':'Down'} ${fmt(Math.abs(C.fyoy))}% on last year.`:C.fol>C.newf&&C.newf?'The dark dots joined this year.':'',70,1282,36,{w:700,c:th.ink,a:a+.7,b});
 // scene 4: the poster
 a=S[4]+.45;
 const e4=out(cl((t-S[4]-.35)/.7));
 if(e4>0){x.save();x.beginPath();x.rect(70,70,130,130*e4);x.clip();
  if(img){const z=Math.max(130/img.width,130/img.height)*s.zoom,w=img.width*z,h=img.height*z;x.drawImage(img,70-(w-130)*s.px,70-(h-130)*s.py,w,h)}
  else{x.fillStyle=th.ink;x.fillRect(70,70,130,130);x.fillStyle=th.paper;x.font=`900 56px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(initials(),135,137)}x.restore()}
 T(s.name,230,s.role?128:150,58,{w:900,mw:560,a});T(s.role,230,178,28,{w:600,c:C.mute,mw:560,a:a+.08});
 T(s.year,1010,128,58,{w:900,c:th.acc,al:'right',a:a+.05});
 T(`Impressions in ${s.year}`,70,292,30,{w:700,c:C.mute,a:a+.12});
 T(fmt(C.total),62,498,240,{w:900,mw:950,a:a+.18});
 T(C.yoy?`${C.yoy>0?'Up':'Down'} ${fmt(Math.abs(C.yoy))}% on ${yr-1}. About ${C.pace}.`:`About ${C.pace}.`,70,606,34,{w:700,c:C.yoy?th.acc:C.mute,a:a+.3});
 T(fmt(C.best),cl(70+(C.bi+.5)*78.33,110,970),C.top4-12,26,{al:'center',w:800,c:th.acc,a:a+.7});
 MN.forEach((m,i)=>T(m[0],70+(i+.5)*78.33,868,26,{al:'center',c:i==C.bi?th.acc:C.mute,w:700,a:a+.3+i*.03}));
 const figs=[[C.newf&&'+'+fmt(C.newf),'new followers'],[C.reach&&fmt(C.reach),'people reached'],[C.eng&&fmt(C.eng),'engagements'],[C.rate&&C.rate.toFixed(1)+'%','engagement rate'],[C.com&&fmt(C.com),'comments']].filter(q=>q[0]).slice(0,4);
 figs.forEach((q,i)=>{const w=940/figs.length;T(q[0],70+i*w,982,52,{w:900,mw:w-24,a:a+.5+i*.08});T(q[1],70+i*w,1020,24,{w:600,c:C.mute,mw:w-14,a:a+.6+i*.08})});
 if(C.list){T(C.list[0],70,1102,28,{w:800,c:th.acc,a:a+.75});
  C.list[1].slice(0,3).forEach((r,i)=>{const y=1162+i*60,aa=a+.85+i*.1;T(String(i+1),70,y,34,{w:900,c:th.acc,a:aa});T(r[1],1010,y,30,{w:800,al:'right',a:aa});T(ell(r[0],760,600,30),118,y,30,{w:600,mw:770,a:aa})})}
}
function caption(){const y=+s.year,L=[`My ${y} on LinkedIn, in numbers:`,''];
 L.push(`${fmt(C.total)} impressions${C.yoy?` (${C.yoy>0?'up':'down'} ${fmt(Math.abs(C.yoy))}% on ${y-1})`:''}`);
 if(C.newf)L.push(`${fmt(C.newf)} new followers${C.fol>C.newf?`, ${fmt(C.fol)} in total`:''}`);
 if(C.reach)L.push(`${fmt(C.reach)} people reached`);
 if(C.total)L.push(`${MN[C.bi]} was the best month`);
 if(C.posts.length)L.push('',`The post people saw most: ${C.posts[0][0]} (${fmt(C.posts[0][1])} impressions).`);
 L.push('',`Thank you to everyone who read, commented and shared. What should I write about in ${y+1}?`);return L.join('\n')}
build();
return{draw,caption,rebuild:build,set(d,p){s=clean(d);img=p||null;build()},get info(){return C},get state(){return s}}}
