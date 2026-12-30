// The film: every frame is a pure function of (numbers, photo, time).
const W=1080,H=1350,N=1353,S=[0,3,6.4,10,13.4];export const D=18,SIZE=[W,H];
export const MN='January February March April May June July August September October November December'.split(' ');
// dark/light: background gradients. glow/vivid: dot gradients used on them.
export const THEMES={
Aurora:{dark:['#0a1240','#2a2a8c','#7a3fb8'],light:['#eef4ff','#f6efff','#ffeaf2'],glow:['#6ff0e0','#8fb8ff','#d6a4ff','#ffa9c6'],vivid:['#1f6bff','#7a45f5','#f0427f'],ink:'#120f33',hot:'#2a2a8c',soft:'#c9ccf2'},
Sunset:{dark:['#3a0f4a','#a3245f','#ff7a4d'],light:['#fff4ea','#ffeaea','#fbe6ff'],glow:['#fff3d6','#ffd08a','#ffb0a0','#ffc4e4'],vivid:['#ff7a2f','#ea3a74','#8a3ae0'],ink:'#2b0c2e',hot:'#a3245f',soft:'#f0cdd8'},
Ocean:{dark:['#032b47','#066a8c','#13b09a'],light:['#ecfaff','#e9fbf5','#f2fbe9'],glow:['#ffffff','#a8f7e4','#8fdcff','#dcf79a'],vivid:['#0b63d6','#079bb5','#12b076'],ink:'#04263a',hot:'#066a8c',soft:'#bfe2e6'},
Berry:{dark:['#1c0b38','#5b1a86','#d12e7c'],light:['#fdf0ff','#ffeef5','#fff4e6'],glow:['#ffe0f0','#ff9fce','#d3a6ff','#ffcf8a'],vivid:['#6a2be0','#cf2a8c','#ff6a3d'],ink:'#220c36',hot:'#5b1a86',soft:'#e4cdf0'},
Classic:{dark:['#0f1d2b','#17324d','#28527a'],light:['#ffffff','#f4f7fa','#e7ecf1'],glow:['#ffffff','#dcebfa','#b9d6f2','#ffffff'],vivid:['#17324d','#0a66c2','#2f8fe0'],ink:'#0f1d2b',hot:'#17324d',soft:'#c9d3dd'}};
for(const t of Object.values(THEMES)){t.paper='#ffffff';t.on=t.pop='#ffffff';t.acc=t.vivid[1]}
export const ramp=(st,u)=>{const n=st.length-1,p=Math.min(n-1e-6,Math.max(0,u*n)),i=Math.floor(p);return[0,1,2].map(k=>st[i][k]+(st[i+1][k]-st[i][k])*(p-i))};
export const num=v=>{const n=parseFloat(String(v??'').replace(/[^\d.]/g,''));return isFinite(n)?Math.min(n,1e10):0};
export const fmt=n=>Math.round(n).toLocaleString('en-US');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,p)=>a+(b-a)*p;
const io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,out=p=>1-Math.pow(1-p,4);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const DISP='"Red Hat Display","Arial Black",sans-serif',BODY='"Red Hat Text",system-ui,sans-serif';
export const fontsReady=()=>Promise.all(['900 90px "Red Hat Display"','600 40px "Red Hat Text"','700 40px "Red Hat Text"'].map(f=>document.fonts.load(f,'0123456789'))).catch(()=>{});
export const SAMPLE={name:'Your Name',role:'What you do, in a few words',link:'',year:'2026',m:[1240,1580,2310,1960,3420,2880,4150,3890,5260,4730,9120,7670],newf:1240,fol:3180,eng:1928,com:214,
tops:[['Building in public',42],['Career lessons',33],['Tools I use',25]],theme:'Aurora',zoom:1,px:.5,py:.3};
export const okLink=v=>/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/(in|company)\/[^\s"<>]{1,120}$/i.test(v||'')?v:'';
// Everything read from storage or the database passes through here, so odd values cannot break a film.
export function clean(o){o=o&&typeof o=='object'?o:{};const S1=SAMPLE,tx=(v,n)=>String(v??'').slice(0,n),fr=(v,a,b,d)=>{v=+v;return isFinite(v)?cl(v,a,b):d},nb=v=>v===''||v==null?'':num(v);
 return{name:tx(o.name??S1.name,40),role:tx(o.role,60),link:tx(o.link,160),year:/^\d{4}$/.test(o.year)?String(o.year):'2026',m:MN.map((_,i)=>nb(o.m?.[i])),newf:nb(o.newf),fol:nb(o.fol),eng:nb(o.eng),com:nb(o.com),
 tops:[0,1,2].map(i=>[tx(o.tops?.[i]?.[0],50),nb(o.tops?.[i]?.[1])]),theme:Object.hasOwn(THEMES,o.theme)?o.theme:'Aurora',aud:(Array.isArray(o.aud)?o.aud:[]).slice(0,5).map(a=>[tx(a?.[0],30),tx(a?.[1],60),fr(a?.[2],0,100,0)]),zoom:fr(o.zoom,1,3,1),px:fr(o.px,0,1,.5),py:fr(o.py,0,1,.3)}}

export function createFilm(data,photo){
let s=clean(data),img=photo||null,F=[],C={};
/* numbers and dot formations, rebuilt when a field changes */
function build(){
 const total=s.m.reduce((a,b)=>a+num(b),0),bi=s.m.reduce((b,v,i)=>num(v)>num(s.m[b])?i:b,0),th=THEMES[s.theme];
 C={total,bi,best:num(s.m[bi]),th,c:Object.fromEntries(Object.entries(th).map(([k,v])=>[k,Array.isArray(v)?v.map(rgb):rgb(v)])),newf:num(s.newf),fol:num(s.fol),eng:num(s.eng),com:num(s.com),tops:s.tops.filter(x=>x[0].trim()&&num(x[1])>0)};
 // no topics given: the poster's band shows the audience instead
 C.aud=!C.tops.length&&s.aud.length>2;if(C.aud)C.tops=s.aud.slice(0,3).map(a=>[a[1]+(a[0]=='Seniority'?' level':''),a[2]]);
 C.c.mid=C.c.hot.map((v,n)=>lp(v,C.c.soft[n],.5));C.c.tone=[C.c.soft.map((v,n)=>lp(v,C.c.hot[n],.62)),C.c.soft.map((v,n)=>lp(v,C.c.hot[n],.3))];
 const min=525600/Math.max(total,1);
 C.pace=min<1?`${fmt(1/min)} every minute`:min<1.5?'one every minute':min<90?`one every ${Math.round(min)} minutes`:min<2160?`one every ${Math.round(min/60)} hours`:`one every ${Math.round(min/1440)} days`;
 const f0=[],cols=33,sp=W/cols;
 for(let i=0;i<N;i++)f0.push([(i%cols+.5)*sp,(Math.floor(i/cols)+.5)*H/41]);
 // giant number, one thousands group per line
 const f1=[],oc=document.createElement('canvas');oc.width=W;oc.height=H;const g=oc.getContext('2d',{willReadFrequently:true});
 const ls=fmt(total).split(',').map((x,i,a)=>x+(i<a.length-1?',':''));
 g.font=`900 100px ${DISP}`;const w=Math.max(...ls.map(l=>g.measureText(l).width));
 const fs=Math.min(94000/w,880/ls.length),lh=fs*.95,top=610-(ls.length*lh)/2;
 g.font=`900 ${fs}px ${DISP}`;ls.forEach((l,i)=>g.fillText(l,70,top+lh*i+fs*.8));
 const px=g.getImageData(0,0,W,H).data;let lo=5,hi=60,pts=[];
 for(let k=0;k<14;k++){const st=(lo+hi)/2,q=[];let r=0;for(let y=st/2;y<H;y+=st*.866,r++)for(let x=(r%2)*st/2;x<W;x+=st)if(px[(Math.floor(y)*W+Math.floor(x))*4+3]>128)q.push([x,y]);if(q.length>N)lo=st;else{hi=st;pts=q;C.st=st}}
 const ord=[...pts.keys()].sort((a,b)=>rnd(a)-rnd(b));
 for(let i=0;i<N;i++){const p=pts[ord[i%Math.max(1,pts.length)]]||[W/2,H/2];f1.push([p[0],p[1],i<pts.length?C.st*.47:0])}
 // month towers: each dot is the same number of impressions
 const raw=total/1200,mag=Math.pow(10,Math.floor(Math.log10(Math.max(raw,1))));
 C.unit=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=raw&&x%1==0)||Math.ceil(raw)||1;
 const tower=(ac,cw,base,mh)=>{const cnt=s.m.map(v=>num(v)?Math.max(1,Math.round(num(v)/C.unit)):0),mx=Math.max(...cnt,1),rows=Math.ceil(mx/ac),d=Math.min(cw/ac,mh/rows),a=[];
  cnt.forEach((n,m)=>{const x0=70+m*(940/12)+(940/12-d*ac)/2;for(let j=0;j<n&&a.length<N;j++)a.push([x0+(j%ac+.5)*d,base-(Math.floor(j/ac)+.5)*d,d*.44,m])});
  const o=[...a.keys()].sort((p,q)=>rnd(p+9)-rnd(q+9)),r=[];for(let i=0;i<N;i++){const e=a[o[i]];r.push(e||[rnd(i)*W,base,0,-1])}r.top=base-rows*d;return r};
 const f2=tower(5,70,1180,690),f4=tower(8,68,850,225);C.top4=f4.top;
 // globe: bright dots are this year's followers
 const f3=[],nw=C.fol>C.newf?C.newf/C.fol:1;
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N;f3.push([Math.sqrt(1-y*y),y,i*2.399963,rnd(i+21)<nw?1:0])}
 F=[f0,f1,f2,f3,f4];
}
function form(k,i,t){const f=F[k][i],c=C.c;
 if(k==0){const dx=f[0]-540,dy=f[1]-490,d=Math.hypot(dx,dy),wv=.5+.5*Math.sin(d*.019-t*3.4+Math.sin(Math.atan2(dy,dx)*3)*.7);
  return[f[0],f[1],(2+13*wv)*cl((d-205)/70)*cl((1000-f[1])/190)*lp(.5,1,out(cl(t*1.3-d*.0007))),ramp(c.glow,(f[0]/W+f[1]/1000)/2)]}
 if(k==1)return[f[0],f[1],f[2]*(1+.09*Math.sin(f[0]*.012+f[1]*.006-t*4)),ramp(c.vivid,(f[0]/W*.6+(f[1]-230)/760*.4))];
 if(k==2)return[f[0],f[1],f[2],f[3]==C.bi?ramp(c.vivid,(1180-f[1])/690):ramp(c.tone,(1180-f[1])/690)];
 if(k==3){const a=f[2]+t*.42,X=Math.cos(a)*f[0],Z0=Math.sin(a)*f[0],Y=f[1]*.94-Z0*.34,Z=f[1]*.34+Z0*.94,d=(Z+1)/2;
  const g=f[3]?ramp(c.glow,(X+Y+2)/4+.0):c.mid,m=.18+.82*d,gd=ramp(c.dark,.5);return[540+X*425,755-Y*425,(f[3]?3:2)+d*(f[3]?8:6),[0,1,2].map(n=>lp(gd[n],g[n],m)),Z]}
 return[f[0],f[1],f[2],f[3]==C.bi?ramp(c.vivid,(850-f[1])/225):ramp(c.tone,(850-f[1])/225)]}

function draw(x,t){
 const th=C.th,at=k=>S[k]-.35;
 const fit=(str,sz,wt,fam,mw)=>{x.font=`${wt} ${sz}px ${fam}`;const w=x.measureText(str).width;if(w>mw)sz*=mw/w;x.font=`${wt} ${sz}px ${fam}`;return sz};
 // text rises out of a clipped line; a=in time, b=out time
 const T=(str,X,Y,sz,{c=th.ink,w=600,f=BODY,mw=940,al='left',a=0,b=99}={})=>{const p=out(cl((t-a)/.7)),q=io(cl((t-b)/.35));if(p<=0||q>=1||!str)return;x.save();sz=fit(str,sz,w,f,mw);x.textAlign=al;x.beginPath();x.rect(0,Y-sz*1.05,W,sz*1.4);x.clip();x.fillStyle=c;x.fillText(str,X,Y+(1-p)*sz*1.4-q*sz*1.4);x.restore()};
 // grounds, each opening as a circle
 const lin=(st,x0,y0,x1,y1)=>{const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g};
 const DK=lin(th.dark,0,0,W*.75,H),LT=lin(th.light,0,0,W,H),VV=lin(th.vivid,64,0,980,0),gr=[DK,LT,LT,DK,LT],org=[[540,490],[540,490],[70+(C.bi+.5)*78.3,1180],[540,755],[540,755]];
 const halo=(cx,cy,r,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H)};
 const paint=k=>{x.fillStyle=gr[k];x.fillRect(0,0,W,H);if(k==0)halo(540,490,620,.26);if(k==3)halo(400,600,640,.24)};
 paint(0);
 for(let k=1;k<5;k++){const p=io(cl((t-at(k))/.95));if(p>0){x.save();x.beginPath();x.arc(...org[k],p*1560,0,7);x.clip();paint(k);x.restore()}}
 // poster band
 const bp=C.tops.length?out(cl((t-S[4]-.7)/.8)):0;
 if(bp>0){x.save();x.translate(0,(1-bp)*270);x.fillStyle=lin(th.dark,0,1085,W,1350);x.fillRect(0,1085,W,265);
  const sum=C.tops.reduce((a,b)=>a+num(b[1]),0),of=Math.max(100,sum),cs=[th.glow[0],th.glow[2],th.glow[3]];let X=0;
  if(C.aud){x.fillStyle=lin(th.glow,0,0,W,0);x.fillRect(0,1318,W*out(cl((t-S[4]-1.1)/1)),32)}else C.tops.forEach((q,i)=>{const w=W*num(q[1])/of*out(cl((t-S[4]-1.1-i*.15)/.8));x.fillStyle=cs[i];x.fillRect(X,1318,w+1,32);X+=w});x.restore();
  C.tops.forEach((q,i)=>{const X=70+i*320,a=S[4]+1.2+i*.12,o=C.aud?34:0;if(C.aud&&!i)T('Who saw my posts',70,1140,30,{c:th.glow[1],w:700,a:a-.1});T(Math.round(num(q[1]))+'%',X,1172+o,58,{c:th.paper,w:900,f:DISP,mw:290,a});
   x.font=`600 30px ${BODY}`;const l=[''];for(const w of q[0].split(/\s+/)){const n=(l[l.length-1]+' '+w).trim();if(x.measureText(n).width>285&&l[l.length-1])l.push(w);else l[l.length-1]=n}
   l.slice(0,3).forEach((v,j)=>T(v,X,1217+o+j*35,30,{c:th.paper,mw:290,a:a+.1}))})}
 // dots
 let k=0;for(let j=1;j<5;j++)if(t>=at(j))k=j;const ps=[];
 for(let i=0;i<N;i++){let p=form(k,i,t);if(k){const e=io(cl((t-at(k)-rnd(i+3)*.55)/.95));if(e<1){const q=form(k-1,i,t),dx=p[0]-q[0],dy=p[1]-q[1],sw=Math.sin(e*Math.PI)*(.16+.2*rnd(i+7))*(k%2?1:-1);
   p=[lp(q[0],p[0],e)-dy*sw,lp(q[1],p[1],e)+dx*sw,Math.max(0,lp(q[2],p[2],e)+Math.sin(e*Math.PI)*1.5),p[3].map((v,n)=>lp(q[3][n],v,cl(e*1.6))|0),p[4]]}}
  if(p[2]>.2)ps.push(p)}
 if(k==3)ps.sort((a,b)=>(a[4]||0)-(b[4]||0));
 for(const p of ps){x.fillStyle=`rgb(${p[3].map(Math.round)})`;x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()}
 // portrait
 const e1=io(cl((t-at(1))/.6)),e4=out(cl((t-S[4]-.35)/.8)),end=t>S[3];
 const P=end?[152,160,90*e4]:[540,490,205*(1-e1)];
 if(P[2]>1){x.fillStyle=lin(end?th.vivid:th.glow,P[0]-P[2],P[1]-P[2],P[0]+P[2],P[1]+P[2]);x.beginPath();x.arc(P[0],P[1],P[2]*1.055+3,0,7);x.fill();x.save();x.beginPath();x.arc(P[0],P[1],P[2],0,7);x.fillStyle=end?th.hot:th.ink;x.fill();x.clip();
  if(img){const z=2*P[2]*s.zoom/Math.min(img.width,img.height),w=img.width*z,h=img.height*z;x.drawImage(img,P[0]-P[2]-(w-2*P[2])*s.px,P[1]-P[2]-(h-2*P[2])*s.py,w,h)}
  else{x.fillStyle=end?th.on:th.soft;x.textAlign='center';x.textBaseline='middle';x.font=`900 ${P[2]*.62}px ${DISP}`;x.fillText(s.name.trim().split(/\s+/).slice(0,2).map(v=>[...v][0]||'').join('').toUpperCase(),P[0],P[1]+P[2]*.03)}
  x.restore()}
 // words
 const d={f:DISP,w:900};let b=at(1)-.05;
 T(s.name,540,1110,96,{...d,c:th.on,al:'center',a:-.6,b});T(`My ${s.year} on LinkedIn`,540,1190,50,{c:th.on,al:'center',a:-.5,b});
 let a=S[1]+.35;b=at(2)-.05;
 T('My posts earned',70,170,58,{a,b});T(`impressions in ${s.year}`,70,1130,68,{w:700,a:a+.5,b});T(`That's ${C.pace}, all year long.`,70,1205,42,{c:th.acc,a:a+.8,b});
 a=S[2]+.45;b=at(3)-.05;
 T(MN[C.bi],70,190,124,{...d,c:VV,a,b});T('was my biggest month',70,265,54,{w:700,a:a+.12,b});T(`${fmt(C.best)} impressions, ${Math.round(100*C.best/Math.max(C.total,1))}% of the year`,70,325,38,{a:a+.3,b});
 MN.forEach((m,i)=>T(m.slice(0,3),70+(i+.5)*78.33,1228,30,{al:'center',w:i==C.bi?700:600,a:a+i*.03,b}));
 T(`Each dot is ${C.unit==1?'one impression':fmt(C.unit)+' impressions'}`,70,1290,30,{a:a+.6,b});
 a=S[3]+.4;b=at(4)-.05;
 T(C.newf?'+'+fmt(C.newf*out(cl((t-a)/1.4))):'Thank you',540,190,150,{...d,c:th.on,al:'center',a,b});T(C.newf?'new followers':'for being here',540,268,56,{c:th.on,w:700,al:'center',a:a+.15,b});
 T(C.fol>C.newf&&C.newf?`${fmt(C.fol)} people now. The bright dots joined in ${s.year}.`:'',540,1275,38,{c:th.on,al:'center',a:a+.5,b});
 a=S[4]+.45;
 T(s.name,272,s.role?155:180,62,{...d,mw:738,a});T(s.role,272,212,34,{mw:738,a:a+.08});
 T(fmt(C.total),64,456,248,{...d,mw:948,a:a+.15,c:VV});T(`impressions in ${s.year}, ${C.pace}`,70,540,40,{a:a+.3,w:700});
 T(fmt(C.best),cl(70+(C.bi+.5)*78.33,130,950),C.top4-14,30,{al:'center',w:700,a:a+.7});
 MN.forEach((m,i)=>T(m[0],70+(i+.5)*78.33,888,28,{al:'center',a:a+.3+i*.03}));
 const st=[[C.newf&&'+'+fmt(C.newf),'new followers'],[C.eng&&fmt(C.eng),'engagements'],[C.eng&&(100*C.eng/Math.max(C.total,1)).toFixed(1)+'%','engagement rate'],[C.com&&fmt(C.com),'comments']].filter(q=>q[0]);
 st.forEach((q,i)=>{const w=940/st.length;T(q[0],70+i*w,995,56,{...d,mw:w-24,a:a+.5+i*.08});T(q[1],70+i*w,1038,27,{mw:w-10,a:a+.6+i*.08})});
}
function caption(){const L=[`My ${s.year} on LinkedIn: ${fmt(C.total)} impressions${C.newf?` and ${fmt(C.newf)} new followers`:''}.`,`${MN[C.bi]} was the biggest month, with ${fmt(C.best)} impressions.`];
 if(C.tops.length)L.push(`I wrote most about ${C.tops.slice().sort((a,b)=>num(b[1])-num(a[1]))[0][0].trim()}.`);L.push('Thank you to everyone who read, replied and shared. What should I write about next year?');return L.join('\n\n')}
build();
return{draw,caption,rebuild:build,set(d,p){s=clean(d);img=p||null;build()},get info(){return C},get state(){return s}}}
