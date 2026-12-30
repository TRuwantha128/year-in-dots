import {createFilm,clean,num,fmt,MN,THEMES,SAMPLE,D,SIZE,fontsReady,okLink} from './film.js?v=8';
import {save,poster,video,readExport} from './save.js?v=8';
import {PROVIDERS} from './config.js?v=8';
import * as api from './api.js?v=8';
const $=i=>document.getElementById(i),KEY='year-in-dots',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loadImg=(u,cors)=>new Promise((r,j)=>{const m=new Image();if(cors)m.crossOrigin='anonymous';m.onload=()=>r(m);m.onerror=j;m.src=u});

/* player */
function player(box,film,{loop=false}={}){
  box.innerHTML='<canvas role="img" aria-label="Animated year in review"></canvas><div class="ctl"><button>Pause</button><input type="range" min="0" step="0.01" value="0" aria-label="Position in film"></div>';
  const cv=box.querySelector('canvas'),b=box.querySelector('button'),r=box.querySelector('input'),x=cv.getContext('2d');[cv.width,cv.height]=SIZE;r.max=D;
  const p={film,t:still?D:0,playing:!still,busy:false,paint(){p.film.draw(x,p.t);r.value=p.t;b.textContent=p.playing?'Pause':p.t>=D?'Replay':'Play'},show(t){if(p.busy)return;p.t=t;p.playing=false;p.paint()}};
  b.onclick=cv.onclick=()=>{if(!p.playing&&p.t>=D)p.t=0;p.playing=!p.playing;p.paint()};r.oninput=()=>p.show(+r.value);
  let last=0,hold=0;const tick=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(p.playing&&!p.busy&&cv.offsetParent){if(p.t<D)p.t=Math.min(D,p.t+dt);else if(loop&&(hold+=dt)>1){p.t=0;hold=0}else if(!loop)p.playing=false;p.paint()}requestAnimationFrame(tick)};requestAnimationFrame(tick);p.paint();return p}

/* poster cards: they play while pointed at */
function card(f,title,note,href){const a=document.createElement('a'),c=document.createElement('canvas'),sm=document.createElement('small');a.className='card';a.href=href;c.width=540;c.height=675;const g=c.getContext('2d');g.scale(.5,.5);f.draw(g,D);sm.textContent=note;a.append(c,title,sm);
  let run=0;const stop=()=>{run++;f.draw(g,D)},play=()=>{if(still)return;const me=++run,t0=performance.now();(function go(){if(me!=run)return;const t=(performance.now()-t0)/1000;f.draw(g,Math.min(D,t));if(t<D)requestAnimationFrame(go)})()};
  a.onpointerenter=play;a.onpointerleave=stop;a.onfocus=()=>a.matches(':focus-visible')&&play();a.onblur=stop;return a}

/* draft */
let s=clean(SAMPLE),photo='',img=null,touched=false,row=null,hasStats=false;
try{let o=JSON.parse(localStorage.getItem(KEY));if(!o){const v1=JSON.parse(localStorage.getItem('li-year-film'));if(v1)o={s:v1,photo:v1.photo,touched:v1.touched}}if(o){s=clean(o.s);touched=!!o.touched;hasStats=!!o.stats||touched&&s.m.some((v,i)=>num(v)!=SAMPLE.m[i]);if(/^data:image\/jpeg/.test(o.photo))photo=o.photo}}catch{}
const film=createFilm(s),P={},keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({s,photo,touched,stats:hasStats}))}catch{}};
$('mon').innerHTML=MN.map((m,i)=>`<label>${m.slice(0,3)}<input id="m${i}" inputmode="numeric"></label>`).join('');
$('tops').innerHTML=[0,1,2].map(i=>`<div class="t"><label>Topic ${i+1}<input id="tn${i}" maxlength="50"></label><label>Share %<input id="tp${i}" inputmode="decimal"></label></div>`).join('');
$('sws').innerHTML=Object.entries(THEMES).map(([k,v])=>`<button class="sw" data-k="${k}"><i style="background:linear-gradient(135deg,${v.dark.join()})"></i>${k}</button>`).join('');
const TXT=['name','role','year','newf','fol','eng','com','link'],CROP=['zoom','px','py'],shown=v=>typeof v=='number'?fmt(v):v;
function fill(){TXT.forEach(k=>$(k).value=shown(s[k]));s.m.forEach((v,i)=>$('m'+i).value=shown(v));s.tops.forEach((q,i)=>{$('tn'+i).value=q[0];$('tp'+i).value=q[1]});CROP.forEach(k=>$(k).value=s[k])}
function sync(){film.set(s,img);tint(document.body,s.theme);$('tot').textContent=fmt(film.info.total);$('cap').textContent=film.caption();$('samp').hidden=touched;$('crop').hidden=$('nop').hidden=!img;document.querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==s.theme));P.make?.paint();P.stats?.paint();keep()}
$('ed').addEventListener('input',e=>{const id=e.target.id,v=e.target.value;let q;if(e.target.type=='file')return;
  if(CROP.includes(id))s[id]=+v;else if(TXT.includes(id))s[id]=v;else if(q=/^m(\d+)$/.exec(id))s.m[q[1]]=v;else if(q=/^t([np])(\d)$/.exec(id))s.tops[q[2]][q[1]=='n'?0:1]=v;else return;
  touched=true;if(id[0]=='m')hasStats=true;sync();if(!P.make.playing)P.make.show(id[0]=='m'?9.2:CROP.includes(id)?1.2:D)});
$('st-sws').innerHTML=$('sws').innerHTML;
$('sws').onclick=$('st-sws').onclick=e=>{const b=e.target.closest('.sw');if(b){s.theme=b.dataset.k;sync()}};
async function setPhoto(m){const k=Math.min(1,800/Math.min(m.width,m.height)),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.88);img=await loadImg(photo);s.zoom=1;s.px=.5;s.py=.3;fill();sync()}
$('photo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const u=URL.createObjectURL(f);await setPhoto(await loadImg(u));URL.revokeObjectURL(u);P.make.show(1.2)}catch{$('msg').textContent='That photo could not be opened. Try a JPG or PNG.'}e.target.value=''};
$('nop').onclick=()=>{photo='';img=null;sync()};
async function importFile(f,say){say('Reading the file…');
  try{const r=await readExport(f,num(s.year));Object.assign(s,{m:r.m,eng:r.eng||'',com:'',newf:r.fdays?r.newf:'',fol:r.fol||'',aud:r.aud});if(s.role==SAMPLE.role)s.role='';if(s.tops.every((q,i)=>q[0]==SAMPLE.tops[i][0]))s.tops=[['',''],['',''],['','']];touched=true;hasStats=true;fill();sync();
    say(`Filled from ${r.days} days of ${s.year}. Compare the total with LinkedIn.`);return true}catch(x){say(x.message)}}
$('xls').onchange=async e=>{const f=e.target.files[0];if(f)await importFile(f,m=>$('xmsg').textContent=m);e.target.value=''};
document.querySelectorAll('[data-drop]').forEach(b=>{const m=b.querySelector('[data-dmsg]')||b.parentNode.querySelector('[data-dmsg]'),go=async f=>{if(f&&await importFile(f,t=>m.textContent=t)){$('st-msg').textContent=m.textContent;if(location.hash=='#stats')stats();else location.hash='stats'}};
  b.querySelector('input').onchange=e=>{go(e.target.files[0]);e.target.value=''};b.ondragover=e=>{e.preventDefault();b.classList.add('over')};b.ondragleave=()=>b.classList.remove('over');b.ondrop=e=>{e.preventDefault();b.classList.remove('over');go(e.dataTransfer.files[0])}});
const copyText=async(b,t)=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}setTimeout(()=>b.textContent=o,2000)};
$('copy').onclick=()=>copyText($('copy'),film.caption());

/* statistics */
const N$='http://www.w3.org/2000/svg';
let gid=0;
function area(svg,m,bi){const id=svg.dataset.g||(svg.dataset.g='ar'+gid++);const w=svg.clientWidth||300,h=svg.clientHeight||80,lab=h>120,b=lab?h-24:h-4,mx=Math.max(...m,1),X=i=>8+i*(w-16)/11,Y=v=>b-(b-(lab?26:8))*v/mx;
  let d=`M${X(0)} ${Y(m[0])}`;for(let i=1;i<12;i++){const c=(X(i-1)+X(i))/2;d+=`C${c} ${Y(m[i-1])} ${c} ${Y(m[i])} ${X(i)} ${Y(m[i])}`}
  svg.innerHTML=`<defs><linearGradient id="${id}"><stop stop-color="var(--w1)"/><stop offset=".5" stop-color="var(--w2)"/><stop offset="1" stop-color="var(--w3)"/></linearGradient><linearGradient id="${id}f" x2="0" y2="1"><stop stop-color="var(--w2)" stop-opacity=".55"/><stop offset="1" stop-color="var(--w2)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${X(11)} ${b}L${X(0)} ${b}Z" fill="url(#${id}f)"/><path d="${d}" fill="none" stroke="url(#${id})" stroke-width="${lab?5:4}" stroke-linecap="round"/><circle cx="${X(bi)}" cy="${Y(m[bi])}" r="7" fill="#fff" stroke="var(--w3)" stroke-width="3"/>`+(lab?`<text x="${cl(X(bi),36,w-36)}" y="${Y(m[bi])-13}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">${fmt(m[bi])}</text>`+m.map((v,i)=>`<text x="${X(i)}" y="${h-3}" text-anchor="middle" font-size="13" fill="var(--mute)">${MN[i].slice(0,w<460?1:3)}</text><rect x="${X(i)-(w/24)}" y="0" width="${w/12}" height="${b}" fill="transparent"><title>${MN[i]}: ${fmt(v)} impressions</title></rect>`).join(''):'')}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),watchers=new Map(),size=new ResizeObserver(es=>es.forEach(e=>watchers.get(e.target)?.()));
// the page takes the colours of the chosen style
function tint(el,k){const h=THEMES[k];h.dark.forEach((c,i)=>el.style.setProperty('--d'+(i+1),c));h.vivid.forEach((c,i)=>el.style.setProperty('--v'+(i+1),c));[0,2,3].forEach((g,i)=>el.style.setProperty('--w'+(i+1),h.glow[g]));h.light.forEach((c,i)=>el.style.setProperty('--l'+(i+1),c))}
function tiles(box,f,full){const i=f.info,st=f.state,m=st.m.map(num);box.replaceChildren();
  const T=(label,val,note,wide)=>{const t=document.createElement('div'),a=document.createElement('span'),b=document.createElement('b'),n=document.createElement('small');t.className='tile'+(wide?' wide':'');a.textContent=label;n.textContent=note||'';t.append(a,b,n);box.append(t);
    if(typeof val=='number'&&!still){const t0=performance.now();b.textContent='0';(function go(){const p=1-(1-Math.min(1,(performance.now()-t0)/1100))**4;b.textContent=(val<0?'':label.startsWith('New')?'+':'')+fmt(val*p);if(p<1&&b.isConnected)requestAnimationFrame(go)})()}else b.textContent=typeof val=='number'?(label.startsWith('New')?'+':'')+fmt(val):val;return t};
  const bar=(t,p)=>{const b=document.createElement('div'),x=document.createElement('i');b.className='bar';x.style.width=cl(p,0,100)+'%';b.append(x);t.append(b)};
  const t=T('Impressions in '+st.year,i.total,i.total?i.pace[0].toUpperCase()+i.pace.slice(1):'',full),g=document.createElementNS(N$,'svg');g.setAttribute('class','chart');g.setAttribute('role','img');g.setAttribute('aria-label','Impressions by month');t.append(g);t.classList.add('lead');watchers.set(g,()=>area(g,m,i.bi));size.observe(g);
  if(i.newf)bar(T('New followers',i.newf,i.fol>i.newf?`${fmt(i.fol)} in total`:''),i.fol>i.newf?100*i.newf/i.fol:100);
  if(i.total)bar(T('Best month',MN[i.bi],`${fmt(i.best)} impressions, ${Math.round(100*i.best/i.total)}% of the year`),100*i.best/i.total);
  if(full){if(i.eng)T('Engagement rate',(100*i.eng/Math.max(1,i.total)).toFixed(1)+'%',`${fmt(i.eng)} engagements`+(i.com?`, ${fmt(i.com)} comments`:''));T('Monthly average',Math.round(i.total/12),'impressions');
    if(st.aud.length){const w=T('Who saw your posts','Top audience','',true),l=document.createElement('div');w.querySelector('b').remove();l.className='aud';for(const[c,v,p]of st.aud){const r=document.createElement('div'),x=document.createElement('span'),y=document.createElement('span');x.textContent=`${v} (${c.toLowerCase()})`;y.textContent=p<1?'under 1%':Math.round(p)+'%';r.append(x,y);bar(r,p);l.append(r)}w.append(l)}}}
function stats(){const u=api.user,a=u?api.account():{},nm=s.name==SAMPLE.name?(a.name||'Your statistics'):s.name;$('st-name').textContent=nm;
  $('st-sub').textContent=[s.role==SAMPLE.role?'':s.role,u?`Signed in with ${PNAME(a.provider)}`:''].filter(Boolean).join(', ')||(hasStats?`Your ${s.year} on LinkedIn`:'Add your file to see the full year.');
  const src=photo||a.picture||'',pic=$('st-pic');pic.hidden=!src;$('st-ph').hidden=!!src;if(src){pic.referrerPolicy='no-referrer';pic.src=src}else $('st-ph').textContent=nm=='Your statistics'?'':[...nm][0];
  $('st-empty').hidden=hasStats;$('st-full').hidden=$('st-act').hidden=$('st-sws').hidden=!hasStats;$('nav-s').hidden=!hasStats&&!u;
  if(hasStats){tiles($('b-stats'),film,true);if(P.stats){P.stats.t=still?D:0;P.stats.playing=!still}else P.stats=player($('f-stats'),film)}}

/* save */
const say=m=>$('msg').textContent=$('st-msg').textContent=m,lock=b=>{P.make.busy=b;if(P.stats)P.stats.busy=b;['vid','png','st-vid','st-png'].forEach(i=>$(i).disabled=b)};
$('png').onclick=async()=>{lock(true);try{await save(`linkedin-${num(s.year)}-poster.png`,await poster(film));say('Poster ready, 2160 by 2700 pixels.')}catch{say('The poster was not saved. Press Save poster image to try again.')}lock(false)};
$('vid').onclick=async()=>{lock(true);let b;try{b=await video(film,say)}catch{say('This browser cannot make the video. Try Chrome or Edge on a computer.');return lock(false)}
  try{await save(`linkedin-${num(s.year)}-film.${b.type.includes('mp4')?'mp4':'webm'}`,b);say('Video ready. Upload it to LinkedIn as a video post.')}catch{say('The video was made but not saved. Press Save video to try again.')}lock(false)};

$('st-vid').onclick=()=>$('vid').click();$('st-png').onclick=()=>$('png').click();

/* accounts */
let ON={};
const signIn=async(id,out)=>{try{sessionStorage.setItem('back','stats')}catch{}try{await api.signIn(id)}catch(x){out(`Sign-in did not start. ${x.message||''}`)}};
async function access(){if(api.ready)try{ON=await api.providers()}catch{}
  const any=PROVIDERS.some(p=>ON[p[0]]),li=!!ON.linkedin_oidc;$('acct').hidden=!any;$('share').hidden=!any;if(any){$('nav-p').textContent='People';$('ppl-h').textContent="People's years"}
  document.querySelectorAll('[data-li]').forEach(b=>{b.disabled=!li;b.onclick=()=>api.user?location.hash='stats':signIn('linkedin_oidc',m=>{const p=document.querySelector('[data-soon]');p.hidden=false;p.textContent=m})});document.querySelectorAll('[data-soon]').forEach(p=>p.hidden=li)}
const dlg=$('dlg');$('dlg-x').onclick=()=>dlg.close();
function askSignIn(){$('provs').replaceChildren();
  if(api.user){$('dlg-h').textContent='Your account';$('dlg-p').textContent=`Signed in with ${PNAME(api.account().provider)} as ${api.account().name||api.user.email||'you'}.`;const a=document.createElement('button');a.textContent='Sign out';a.onclick=async()=>{await api.signOut();dlg.close()};$('provs').append(a)}
  else if(!api.ready){$('dlg-h').textContent='Sign-in is not switched on yet';$('dlg-p').textContent='The site owner still has to connect accounts. You can already make your film and save it.'}
  else{$('dlg-h').textContent='Sign in';$('dlg-p').textContent='Pick the account to use. Nothing is posted for you, and your page stays unpublished until you press Publish.';
    for(const[id,n]of PROVIDERS.filter(p=>ON[p[0]])){const b=document.createElement('button');b.textContent=`Continue with ${n}`;if(id=='linkedin_oidc')b.className='li';b.onclick=()=>signIn(id,m=>$('dlg-p').textContent=m);$('provs').append(b)}}
  dlg.showModal();const g=$('dlg-art').getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,840,300);g.fillStyle='#fff';for(let y=0;y<12;y++)for(let x=0;x<33;x++){const d=Math.hypot(x-16,(y-5.5)*1.1);g.beginPath();g.arc(20+x*25,15+y*24.5,1.5+8*(.5+.5*Math.sin(d*.85-1.2))*Math.max(.12,1-d/19),0,7);g.fill()}}
$('acct').onclick=$('pub-in').onclick=askSignIn;
const pm=m=>$('pmsg').textContent=m,HANDLE=/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/,slug=v=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30).replace(/-+$/,'');
function pubState(){$('pub-out').hidden=!!api.user;$('pub-on').hidden=!api.user;$('delme').hidden=!api.user;$('unpub').hidden=$('pub-view').hidden=!row;$('publish').textContent=row?'Update my page':'Publish my page';if(row)$('pub-view').href='#p-'+row.handle}
const PNAME=p=>(PROVIDERS.find(q=>q[0]==p)||[,p||'Sign-in'])[1];
// Try the picture directly first, then through the avatar function, which works when the direct read is blocked.
async function accountPhoto(){const a=api.account();if(!a.picture)return $('who-msg').textContent='This account sent no picture. Add one below.';
  try{await setPhoto(await loadImg(a.picture,true));return true}catch{}
  try{const u=URL.createObjectURL(await api.avatar());await setPhoto(await loadImg(u));URL.revokeObjectURL(u);return true}catch{$('who-msg').textContent='Your picture could not be placed in the film. Add the same photo below.'}}
$('who-use').onclick=async()=>{const a=api.account();if(a.name){s.name=clean({name:a.name}).name;fill();sync()}if(await accountPhoto())$('who-msg').textContent='Your account name and photo are in the film.';P.make.show(1.2)};
async function onUser(u){row=null;if(!u)$('acct').textContent='Sign in';
  const w=$('who');w.hidden=!u;
  if(u){const a=api.account();$('who-name').textContent=a.name||'Your account';$('who-mail').textContent=a.email?a.email+' (only you see this)':'';$('who-ok').textContent=`Signed in with ${PNAME(a.provider)}`;$('who-msg').textContent='';
    const pic=$('who-pic');pic.hidden=true;$('who-ph').hidden=false;$('acct').textContent=(a.name||'Account').split(/\s+/)[0];
    if(a.picture){pic.onload=()=>{pic.hidden=false;$('who-ph').hidden=true;const m=new Image();m.alt='';m.referrerPolicy='no-referrer';m.src=a.picture;$('acct').querySelector('img')||$('acct').prepend(m)};pic.src=a.picture}
    try{row=await api.mine();if(row&&!touched){s=clean(row.data);hasStats=true;if(row.photo)try{const z=[s.zoom,s.px,s.py];await setPhoto(await loadImg(api.photoUrl(row),true));[s.zoom,s.px,s.py]=z}catch{}touched=true;fill();sync()}}catch{pm('Your page could not be checked just now. Reload to try again.')}
    if(!row){if(s.name==SAMPLE.name&&a.name){s.name=clean({name:a.name}).name;fill();sync()}if(!photo)await accountPhoto()}
    $('handle').value=row?.handle||slug(s.name==SAMPLE.name?'':s.name)}
  document.querySelectorAll('[data-li] span').forEach(b=>b.textContent=u?'Open my statistics':'Continue with LinkedIn');pubState();$('nav-s').hidden=!u&&!hasStats;if(location.hash=='#stats')stats()}
$('publish').onclick=async()=>{const h=slug($('handle').value);$('handle').value=h;
  if(!touched||!s.name.trim()||s.name.trim()==SAMPLE.name||!film.info.total)return pm('Add your own name and numbers first. The sample cannot be published.');
  const same=[[s.role==SAMPLE.role,'what you do'],[s.m.filter((v,i)=>num(v)==SAMPLE.m[i]).length>2,'the monthly impressions'],[num(s.newf)==SAMPLE.newf,'new followers'],[num(s.fol)==SAMPLE.fol,'followers now'],[num(s.eng)==SAMPLE.eng,'engagements'],[num(s.com)==SAMPLE.com,'comments'],[s.tops.some((q,i)=>q[0]==SAMPLE.tops[i][0]),'the topics']].filter(q=>q[0]).map(q=>q[1]);
  if(same.length)return pm(`These still show the sample: ${same.join(', ')}. Change or empty them, then publish.`);
  if(!HANDLE.test(h))return pm('Choose a page name of 3 to 30 letters, numbers or hyphens.');
  if(s.link&&!okLink(s.link))return pm('The LinkedIn address should look like https://www.linkedin.com/in/your-name.');
  $('publish').disabled=true;pm('Publishing…');
  try{await api.publish(h,clean(s),photo?await(await fetch(photo)).blob():null);row={id:api.user.id,handle:h};grid=null;pubState();pm('Your page is live. Open it and copy the link to share.')}
  catch(x){pm(x.code=='23505'?'That page name is taken. Try another.':'Your page was not published. Check your connection and try again.')}
  $('publish').disabled=false};
$('unpub').onclick=async()=>{if($('unpub').dataset.sure!='1'){$('unpub').dataset.sure='1';$('unpub').textContent='Press again to take it down';return setTimeout(()=>{$('unpub').dataset.sure='';$('unpub').textContent='Take my page down'},5000)}
  try{await api.unpublish();row=null;grid=null;pubState();pm('Your page is down and its data is deleted. Your draft is still in this browser.')}catch{pm('Your page could not be taken down. Try again.')}};
$('delme').onclick=async()=>{const b=$('delme');if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='Press again to delete for good';return setTimeout(()=>{b.dataset.sure='';b.textContent='Delete my account'},5000)}
  try{await api.deleteAccount();$('prmsg').textContent='Your account and page are deleted.'}catch{$('prmsg').textContent='Your account was not deleted. Try again.'}};
$('wipe').onclick=()=>{s=clean(SAMPLE);photo='';img=null;touched=hasStats=false;fill();sync();try{localStorage.removeItem(KEY);localStorage.removeItem('li-year-film')}catch{}$('prmsg').textContent='The draft is cleared.'};

/* people and profiles */
let grid=null;const PAGE=12;
async function rowFilm(r){let m=null;if(r.photo)try{m=await loadImg(api.photoUrl(r),true)}catch{}return createFilm(r.data,m)}
async function people(more){const msg=$('ppl-msg');
  if(!api.ready){msg.textContent='Pick a style, add your numbers and photo, and post it.';return}
  if(grid&&!more)return;if(!more){grid=0;$('grid').replaceChildren()}msg.textContent='Loading…';
  try{const rs=await api.people(grid,PAGE);grid+=rs.length;$('more').hidden=rs.length<PAGE;msg.textContent=grid?'Films shared by the people who made them.':'No one has published a page yet. Yours could be the first.';
    $('ppl-real').hidden=!grid;const fs=await Promise.all(rs.map(rowFilm));
    fs.forEach((f,i)=>$('grid').append(card(f,f.state.name,`${fmt(f.info.total)} impressions in ${f.state.year}`+(rs[i].account_provider=='linkedin_oidc'?'. Signed in with LinkedIn':''),'#p-'+rs[i].handle)))}
  catch{grid=null;msg.textContent='Pages could not be loaded. Reload to try again.'}}
$('more').onclick=()=>people(true);
const blank=clean({name:'',m:[]});
async function profile(h){const set=(n,r)=>{$('pf-name').textContent=n;$('pf-role').textContent=r};set('Loading…','');$('pf-stats').replaceChildren();$('pf-li').hidden=$('pf-copy').hidden=true;$('pf-note').hidden=$('pf-ok').hidden=true;$('f-profile').hidden=true;
  let r=null;try{r=api.ready?await api.byHandle(h):null}catch{return set('This page could not be loaded','Check your connection and reload.')}
  if(location.hash!='#p-'+h)return;if(!r)return set('No page here','It may have been taken down, or the address has a typo.');
  const f=await rowFilm(r);if(location.hash!='#p-'+h)return;const d=f.state,i=f.info;set(d.name,d.role);document.title=`${d.name}, ${d.year} in dots`;
  for(const[k,v]of[['impressions',fmt(i.total)],['new followers',i.newf&&'+'+fmt(i.newf)],['best month',i.total&&MN[i.bi]],['engagement rate',i.eng&&(100*i.eng/Math.max(1,i.total)).toFixed(1)+'%']]){if(!v)continue;const w=document.createElement('div'),t=document.createElement('dt'),q=document.createElement('dd');t.textContent=k;q.textContent=v;w.append(t,q);$('pf-stats').append(w)}
  if(r.account_name){$('pf-ok').hidden=false;$('pf-ok').lastElementChild.textContent=`Published from the ${PNAME(r.account_provider)} account of ${r.account_name}`}
  const l=okLink(d.link);$('pf-li').hidden=!l;if(l)$('pf-li').href=l;$('pf-copy').hidden=$('pf-note').hidden=$('f-profile').hidden=false;
  if(P.profile){P.profile.film=f;P.profile.t=still?D:0;P.profile.playing=!still;P.profile.paint()}else P.profile=player($('f-profile'),f)}
$('pf-copy').onclick=()=>copyText($('pf-copy'),location.href);

/* styles */
const EX=[['Aurora',1],['Sunset',.62],['Ocean',1.7],['Berry',.35],['Classic',2.6]].map(([k,n],i)=>[k,createFilm({...SAMPLE,theme:k,role:'Your job title',m:SAMPLE.m.map((v,j)=>Math.round(v*n*(1+.55*Math.sin(j*1.3+i*2.1)))),newf:Math.round(1240*n),fol:Math.round(3180*n),eng:Math.round(1928*n),com:Math.round(214*n)})]);
function styles(box){if(box.children.length)return;for(const[k,f]of EX){const a=card(f,k,'Example','#make');a.addEventListener('click',()=>{s.theme=k;sync()});box.append(a)}}

/* views */
function route(){const h=location.hash.slice(1),v=h.startsWith('p-')?'profile':['make','people','privacy','stats'].includes(h)?h:'home';
  for(const n of['home','make','people','privacy','profile','stats'])$('v-'+n).hidden=n!=v;document.title='Year in Dots';scrollTo(0,0);
  document.querySelectorAll('#v-'+v+' .styles').forEach(styles);if(v=='home'&&!P.home){const f=createFilm({...SAMPLE});P.home=player($('f-home'),f,{loop:true});tiles($('b-home'),f)}if(v=='stats')stats();$('nav-s').hidden=!api.user&&!hasStats;if(v=='make')P.make??=player($('f-make'),film);if(v=='people')people();if(v=='profile')profile(h.slice(2))}
await Promise.race([fontsReady(),new Promise(r=>setTimeout(r,1500))]);fontsReady().then(()=>{film.rebuild();for(const p of Object.values(P)){p.film.rebuild();p.paint()}});
if(photo)try{img=await loadImg(photo)}catch{photo=''}
P.make=player($('f-make'),film);fill();sync();
const q=new URLSearchParams(location.search),back=(()=>{try{const b=sessionStorage.getItem('back');sessionStorage.removeItem('back');return b}catch{}})();
const failed=q.get('error_description')||new URLSearchParams(location.hash.slice(1)).get('error_description');
if(q.has('code')||q.has('error'))location.hash=failed?'home':back||'stats';
// Show the page first; accounts connect in the background, because the database can take seconds to wake.
const needsDb=()=>api.ready&&/^#(people|p-)/.test(location.hash);
if(!needsDb())route();addEventListener('hashchange',route);
try{await api.connect(onUser)}catch{}
if(q.has('code')||q.has('error'))history.replaceState(null,'',location.pathname+location.hash);
if(needsDb())route();
await access();
if(failed){const p=document.querySelector('[data-soon]');p.hidden=false;p.textContent=`Sign-in did not finish: ${failed}`}
