import {createFilm,clean,num,fmt,MN,THEMES,SAMPLE,D,SIZE,fontsReady,okLink} from './film.js?v=9';
import {save,poster,video,readExport} from './save.js?v=9';
import {PROVIDERS} from './config.js?v=9';
import * as api from './api.js?v=9';
const $=i=>document.getElementById(i),KEY='year-in-dots',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loadImg=(u,cors)=>new Promise((r,j)=>{const m=new Image();if(cors)m.crossOrigin='anonymous';m.onload=()=>r(m);m.onerror=j;m.src=u});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* player */
function player(box,film,{loop=false}={}){
  box.innerHTML='<canvas role="img" aria-label="Animated year in review"></canvas><div class="ctl"><button>Pause</button><input type="range" min="0" step="0.01" value="0" aria-label="Position in film"></div>';
  const cv=box.querySelector('canvas'),b=box.querySelector('button'),r=box.querySelector('input'),x=cv.getContext('2d');[cv.width,cv.height]=SIZE;r.max=D;
  const p={film,t:still?D:0,playing:!still,busy:false,paint(){p.film.draw(x,p.t);r.value=p.t;b.textContent=p.playing?'Pause':p.t>=D?'Replay':'Play'},show(t){if(p.busy)return;p.t=t;p.playing=false;p.paint()}};
  b.onclick=cv.onclick=()=>{if(!p.playing&&p.t>=D)p.t=0;p.playing=!p.playing;p.paint()};r.oninput=()=>p.show(+r.value);
  let last=0,hold=0;const tick=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(p.playing&&!p.busy&&cv.offsetParent){if(p.t<D)p.t=Math.min(D,p.t+dt);else if(loop&&(hold+=dt)>1.5){p.t=0;hold=0}else if(!loop)p.playing=false;p.paint()}requestAnimationFrame(tick)};requestAnimationFrame(tick);p.paint();return p}

/* poster cards: they play while pointed at */
function card(f,title,note,href){const a=document.createElement('a'),c=document.createElement('canvas'),sm=document.createElement('small');a.className='card';a.href=href;c.width=540;c.height=675;const g=c.getContext('2d');g.scale(.5,.5);f.draw(g,D);sm.textContent=note;a.append(c,title,sm);
  let run=0;const stop=()=>{run++;f.draw(g,D)},play=()=>{if(still)return;const me=++run,t0=performance.now();(function go(){if(me!=run)return;const t=(performance.now()-t0)/1000;f.draw(g,Math.min(D,t));if(t<D)requestAnimationFrame(go)})()};
  a.onpointerenter=play;a.onpointerleave=stop;a.onfocus=()=>a.matches(':focus-visible')&&play();a.onblur=stop;return a}

/* draft */
let s=clean(SAMPLE),photo='',img=null,touched=false,row=null,hasStats=false;
try{let o=JSON.parse(localStorage.getItem(KEY));if(!o){const v1=JSON.parse(localStorage.getItem('li-year-film'));if(v1)o={s:v1,photo:v1.photo,touched:v1.touched}}if(o){s=clean(o.s);touched=!!o.touched;hasStats=!!o.stats||touched&&s.m.some((v,i)=>num(v)!=SAMPLE.m[i]);if(/^data:image\/jpeg/.test(o.photo))photo=o.photo}}catch{}
const film=createFilm(s),P={},keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({s,photo,touched,stats:hasStats}))}catch{}};
$('mon').innerHTML=MN.map((m,i)=>`<label>${m.slice(0,3)}<input id="m${i}" inputmode="numeric"></label>`).join('');
$('posts').innerHTML=[0,1,2].map(i=>`<div class="pr"><label>Post ${i+1}<input id="pt${i}" maxlength="90"></label><label>Impressions<input id="pi${i}" inputmode="numeric"></label><label>Engagements<input id="pe${i}" inputmode="numeric"></label></div>`).join('');
$('sws').innerHTML=$('st-sws').innerHTML=Object.entries(THEMES).map(([k,v])=>`<button class="sw" data-k="${k}"><i style="background:${v.acc};box-shadow:inset 0 0 0 6px ${v.paper},0 0 0 2px ${v.ink}"></i>${k}</button>`).join('');
const TXT=['name','role','year','newf','fol','eng','com','link','yoy','fyoy','reach','out','react','saves','reps'],CROP=['zoom','px','py'],shown=v=>typeof v=='number'?fmt(v):v;
function fill(){TXT.forEach(k=>$(k).value=k=='yoy'||k=='fyoy'||k=='out'?s[k]:shown(s[k]));s.m.forEach((v,i)=>$('m'+i).value=shown(v));s.posts.forEach((p,i)=>{$('pt'+i).value=p[0];$('pi'+i).value=shown(p[1]);$('pe'+i).value=shown(p[2])});CROP.forEach(k=>$(k).value=s[k])}
function sync(){film.set(s,img);document.documentElement.style.setProperty('--acc',THEMES[s.theme].acc);$('tot').textContent=fmt(film.info.total);$('cap').textContent=$('st-cap').textContent=film.caption();$('samp').hidden=touched;$('crop').hidden=$('nop').hidden=!img;
  document.querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==s.theme));P.make?.paint();if(P.stats){P.stats.paint();if(!$('v-stats').hidden)report($('b-stats'),film,true,false)}keep()}
$('ed').addEventListener('input',e=>{const id=e.target.id,v=e.target.value;let q;if(e.target.type=='file')return;
  if(CROP.includes(id))s[id]=+v;else if(TXT.includes(id))s[id]=v;else if(q=/^m(\d+)$/.exec(id))s.m[q[1]]=v;else if(q=/^p([tie])(\d)$/.exec(id))s.posts[q[2]][{t:0,i:1,e:2}[q[1]]]=v;else return;
  touched=true;if(/^(m\d|p)/.test(id))hasStats=true;sync();if(!P.make.playing)P.make.show(id[0]=='m'?9.2:CROP.includes(id)?2:D)});
$('sws').onclick=$('st-sws').onclick=e=>{const b=e.target.closest('.sw');if(b){s.theme=b.dataset.k;sync()}};
async function setPhoto(m){const k=Math.min(1,800/Math.min(m.width,m.height)),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.88);img=await loadImg(photo);s.zoom=1;s.px=.5;s.py=.3;fill();sync()}
$('photo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const u=URL.createObjectURL(f);await setPhoto(await loadImg(u));URL.revokeObjectURL(u);P.make.show(2)}catch{$('msg').textContent='That photo could not be opened. Try a JPG or PNG.'}e.target.value=''};
$('nop').onclick=()=>{photo='';img=null;sync()};
const isSamplePosts=()=>s.posts.some((p,i)=>p[0]&&p[0]==SAMPLE.posts[i][0]);
async function importFile(f,say){say('Reading the file…');
  try{const r=await readExport(f,num(s.year));Object.assign(s,{m:r.m,eng:r.eng||'',newf:r.fdays?r.newf:'',fol:r.fol||'',aud:r.aud,reach:r.reach||''});
    if(r.posts.length||isSamplePosts())s.posts=[0,1,2].map(i=>r.posts[i]||['','','']);
    if(s.role==SAMPLE.role)s.role='';if(num(s.com)==SAMPLE.com)Object.assign(s,{com:'',react:'',saves:'',reps:'',out:'',yoy:'',fyoy:''});touched=true;hasStats=true;fill();sync();
    say(`Filled from ${r.days} days of ${s.year}. Check the total against LinkedIn, and add the post titles yourself.`);return true}catch(x){say(x.message)}}
$('xls').onchange=async e=>{const f=e.target.files[0];if(f)await importFile(f,m=>$('xmsg').textContent=m);e.target.value=''};
document.querySelectorAll('[data-drop]').forEach(b=>{const m=b.querySelector('[data-dmsg]')||b.parentNode.querySelector('[data-dmsg]'),go=async f=>{if(f&&await importFile(f,t=>m.textContent=t)){$('st-msg').textContent=m.textContent;if(location.hash=='#stats')stats();else location.hash='stats'}};
  b.querySelector('input').onchange=e=>{go(e.target.files[0]);e.target.value=''};b.ondragover=e=>{e.preventDefault();b.classList.add('over')};b.ondragleave=()=>b.classList.remove('over');b.ondrop=e=>{e.preventDefault();b.classList.remove('over');go(e.dataTransfer.files[0])}});
const copyText=async(b,t)=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}setTimeout(()=>b.textContent=o,2000)};
$('copy').onclick=()=>copyText($('copy'),film.caption());$('st-copy').onclick=()=>copyText($('st-copy'),film.caption());

/* the report: what the year's numbers actually say */
const pct=(v,d=0)=>(v<1&&v>0?'under 1':v.toFixed(d))+'%';
function report(box,f,full,count=true){const i=f.info,st=f.state,y=+st.year,m=i.m,mx=Math.max(...m,1),H=[];
  const grow=(v,w)=>v?`<b class="up">${v>0?'Up':'Down'} ${fmt(Math.abs(v))}% on ${w}.</b> `:'';
  H.push(`<section><p class="lab">Impressions in ${esc(y)}</p><p class="big" data-n="${i.total}">${fmt(i.total)}</p><p class="sub">${grow(i.yoy,y-1)}About ${esc(i.pace)}, all year.</p>
  <div class="months" role="img" aria-label="Impressions by month, best month ${MN[i.bi]}">${m.map((v,k)=>`<div class="mo${k==i.bi?' best':''}" title="${MN[k]}: ${fmt(v)} impressions"><span>${k==i.bi?fmt(v):''}</span><i style="height:${(100*v/mx).toFixed(1)}%"></i><em>${MN[k].slice(0,3)}</em></div>`).join('')}</div></section>`);
  const figs=[[i.newf&&'+'+fmt(i.newf),'New followers',i.fol>i.newf?`${fmt(i.fol)} follow you now`+(i.fyoy?`, ${i.fyoy>0?'up':'down'} ${fmt(Math.abs(i.fyoy))}%`:''):''],
    [i.reach&&fmt(i.reach),'Members reached','saw at least one post'],[i.eng&&fmt(i.eng),'Engagements',i.rate?`${i.rate.toFixed(1)}% of impressions`:''],
    [i.total&&MN[i.bi],'Best month',`${fmt(i.best)} impressions, ${i.shareWords} of the year`],[i.total&&fmt(Math.round(i.total/12)),'Monthly average','impressions']].filter(q=>q[0]).slice(0,4);
  H.push(`<dl class="figs">${figs.map(q=>`<div><dt>${q[1]}</dt><dd${/\d/.test(q[0])?'':' class="w"'}>${esc(q[0])}</dd><small>${esc(q[2])}</small></div>`).join('')}</dl>`);
  if(i.posts.length){const top=i.posts[0][1],sum=i.posts.reduce((a,p)=>a+p[1],0),rates=i.posts.map(p=>p[2]/p[1]),br=rates.indexOf(Math.max(...rates));
    H.push(`<section class="posts"><h2>The posts that carried the year</h2><ol>${i.posts.map((p,k)=>`<li><b>${k+1}</b><span class="t">${esc(p[0])}</span><span class="v">${fmt(p[1])}</span><div class="bar"><i style="width:${(100*p[1]/top).toFixed(1)}%"></i></div><small>${p[2]?`${fmt(p[2])} engagements, ${pct(100*p[2]/p[1],1)} of the people who saw it`:'Impressions'}</small></li>`).join('')}</ol>
    ${i.total?`<p class="note">These ${i.posts.length==1?'one post brought':i.posts.length+' posts brought'} ${pct(100*sum/i.total)} of all your impressions.${i.posts.length>1&&br>0&&rates[br]>rates[0]*1.2?` Post ${br+1} got fewer views but more people reacted to it. That topic is worth another post.`:''}</p>`:''}</section>`)}
  if(full){
    const parts=[['Reactions',i.react],['Comments',i.com],['Reposts',i.reps],['Saves',i.saves]].filter(q=>q[1]>0),sum=parts.reduce((a,q)=>a+q[1],0);
    if(parts.length>1)H.push(`<section><h2>Where the engagement came from</h2><div class="seg">${parts.map((q,k)=>`<i class="c${k}" style="flex:${q[1]}" title="${q[0]}: ${fmt(q[1])}"></i>`).join('')}</div><ul class="key">${parts.map((q,k)=>`<li><i class="c${k}"></i>${q[0]} <b>${fmt(q[1])}</b> <span>${pct(100*q[1]/sum)}</span></li>`).join('')}</ul>
      ${i.react&&i.com?`<p>For every comment, people left ${fmt(Math.max(1,Math.round(i.react/i.com)))} reactions. Ending a post with a question is the easiest way to turn reactions into comments.</p>`:''}</section>`);
    if(i.out!=null)H.push(`<section><h2>Who you reached</h2><p class="big2">${Math.round(i.out)}%</p><p>of your impressions came from people outside your network: not following you and not connected to you.</p><div class="seg"><i class="c0" style="flex:${100-i.out}"></i><i class="c1" style="flex:${i.out}"></i></div><ul class="key"><li><i class="c0"></i>Your network <b>${Math.round(100-i.out)}%</b></li><li><i class="c1"></i>Everyone else <b>${Math.round(i.out)}%</b></li></ul></section>`);
    if(i.aud.length)H.push(`<section><h2>Who saw your posts</h2><ul class="rows">${i.aud.map(q=>`<li><span>${esc(q[1])}</span><b>${pct(q[2])}</b><div class="bar"><i style="width:${Math.min(100,q[2]*2)}%"></i></div><small>Top ${esc(q[0].toLowerCase())}</small></li>`).join('')}</ul></section>`);
    if(i.total&&i.share>0&&i.share<.5)H.push(`<section><h2>If every month had been ${MN[i.bi]}</h2><p class="big2">${fmt(i.best*12)}</p><p>impressions in a year, ${(i.best*12/i.total).toFixed(1)} times what you got in ${esc(y)}. Look at what you posted in ${MN[i.bi]} and do more of it.</p></section>`)}
  box.innerHTML=H.join('');
  const b=box.querySelector('.big');if(b&&count&&!still){const n=+b.dataset.n,t0=performance.now();(function go(){const p=1-(1-Math.min(1,(performance.now()-t0)/1000))**4;b.textContent=fmt(n*p);if(p<1&&b.isConnected)requestAnimationFrame(go)})()}}
function stats(){const u=api.user,a=u?api.account():{},nm=s.name==SAMPLE.name?(a.name||'Your year'):s.name;$('st-name').textContent=nm;
  $('st-sub').textContent=[s.role==SAMPLE.role?'':s.role,u?`Signed in with ${PNAME(a.provider)}`:''].filter(Boolean).join('. ')||(hasStats?`${s.year} on LinkedIn`:'');
  const src=photo||a.picture||'',pic=$('st-pic');pic.hidden=!src;$('st-ph').hidden=!!src;if(src){pic.referrerPolicy='no-referrer';pic.src=src}else $('st-ph').textContent=nm=='Your year'?'':[...nm][0];
  $('st-empty').hidden=hasStats;$('st-full').hidden=$('st-act').hidden=$('st-ink').hidden=!hasStats;$('nav-s').hidden=!hasStats&&!u;
  if(hasStats){report($('b-stats'),film,true);if(P.stats){P.stats.t=still?D:0;P.stats.playing=!still}else P.stats=player($('f-stats'),film)}}

/* save */
const say=m=>$('msg').textContent=$('st-msg').textContent=m,lock=b=>{P.make.busy=b;if(P.stats)P.stats.busy=b;['vid','png','st-vid','st-png'].forEach(i=>$(i).disabled=b)};
$('png').onclick=async()=>{lock(true);try{await save(`linkedin-${num(s.year)}-poster.png`,await poster(film));say('Poster saved, 2160 by 2700 pixels.')}catch{say('The poster was not saved. Press Save poster to try again.')}lock(false)};
$('vid').onclick=async()=>{lock(true);let b;try{b=await video(film,say)}catch{say('This browser cannot make the video. Try Chrome or Edge on a computer.');return lock(false)}
  try{await save(`linkedin-${num(s.year)}-film.${b.type.includes('mp4')?'mp4':'webm'}`,b);say('Video saved. Upload it to LinkedIn as a video post, with the text below.')}catch{say('The video was made but not saved. Press Save video to try again.')}lock(false)};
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
  else if(!api.ready){$('dlg-h').textContent='Sign-in is not on yet';$('dlg-p').textContent='You can still make your film and save it.'}
  else{$('dlg-h').textContent='Sign in';$('dlg-p').textContent='Nothing is posted for you, and your page stays private until you press Publish.';
    for(const[id,n]of PROVIDERS.filter(p=>ON[p[0]])){const b=document.createElement('button');b.textContent=`Sign in with ${n}`;if(id=='linkedin_oidc')b.className='li';b.onclick=()=>signIn(id,m=>$('dlg-p').textContent=m);$('provs').append(b)}}
  dlg.showModal();const g=$('dlg-art').getContext('2d'),c=getComputedStyle(document.body).backgroundColor;g.clearRect(0,0,880,240);g.fillStyle=c;for(let y=0;y<10;y++)for(let x=0;x<36;x++){const r=Math.max(0,11*(1-x/40)*(.5+.5*Math.sin(y*.7+x*.25)));if(r>.5){g.beginPath();g.arc(12+x*24.5,12+y*24,r,0,7);g.fill()}}}
$('acct').onclick=$('pub-in').onclick=askSignIn;
const pm=m=>$('pmsg').textContent=m,HANDLE=/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/,slug=v=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30).replace(/-+$/,'');
function pubState(){$('pub-out').hidden=!!api.user;$('pub-on').hidden=!api.user;$('delme').hidden=!api.user;$('unpub').hidden=$('pub-view').hidden=!row;$('publish').textContent=row?'Update my page':'Publish my page';if(row)$('pub-view').href='#p-'+row.handle}
const PNAME=p=>(PROVIDERS.find(q=>q[0]==p)||[,p||'Sign-in'])[1];
// Try the picture directly first, then through the avatar function, which works when the direct read is blocked.
async function accountPhoto(){const a=api.account();if(!a.picture)return $('who-msg').textContent='This account sent no picture. Add one below.';
  try{await setPhoto(await loadImg(a.picture,true));return true}catch{}
  try{const u=URL.createObjectURL(await api.avatar());await setPhoto(await loadImg(u));URL.revokeObjectURL(u);return true}catch{$('who-msg').textContent='Your picture could not be placed in the film. Add the same photo below.'}}
$('who-use').onclick=async()=>{const a=api.account();if(a.name){s.name=clean({name:a.name}).name;fill();sync()}if(await accountPhoto())$('who-msg').textContent='Your account name and photo are in the film.';P.make.show(2)};
async function onUser(u){row=null;if(!u)$('acct').textContent='Sign in';
  const w=$('who');w.hidden=!u;
  if(u){const a=api.account();$('who-name').textContent=a.name||'Your account';$('who-mail').textContent=a.email?a.email+' (only you see this)':'';$('who-ok').textContent=`Signed in with ${PNAME(a.provider)}`;$('who-msg').textContent='';
    const pic=$('who-pic');pic.hidden=true;$('who-ph').hidden=false;$('acct').textContent=(a.name||'Account').split(/\s+/)[0];
    if(a.picture){pic.onload=()=>{pic.hidden=false;$('who-ph').hidden=true;const m=new Image();m.alt='';m.referrerPolicy='no-referrer';m.src=a.picture;$('acct').querySelector('img')||$('acct').prepend(m)};pic.src=a.picture}
    try{row=await api.mine();if(row&&!touched){s=clean(row.data);hasStats=true;if(row.photo)try{const z=[s.zoom,s.px,s.py];await setPhoto(await loadImg(api.photoUrl(row),true));[s.zoom,s.px,s.py]=z}catch{}touched=true;fill();sync()}}catch{pm('Your page could not be checked just now. Reload to try again.')}
    if(!row){if(s.name==SAMPLE.name&&a.name){s.name=clean({name:a.name}).name;fill();sync()}if(!photo)await accountPhoto()}
    $('handle').value=row?.handle||slug(s.name==SAMPLE.name?'':s.name)}
  document.querySelectorAll('[data-li] span').forEach(b=>b.textContent=u?'Open my year':'Sign in with LinkedIn');pubState();$('nav-s').hidden=!u&&!hasStats;if(location.hash=='#stats')stats()}
$('publish').onclick=async()=>{const h=slug($('handle').value);$('handle').value=h;
  if(!touched||!s.name.trim()||s.name.trim()==SAMPLE.name||!film.info.total)return pm('Add your own name and numbers first. The sample cannot be published.');
  const same=[[s.role==SAMPLE.role,'what you do'],[s.m.filter((v,i)=>num(v)==SAMPLE.m[i]).length>2,'the monthly impressions'],[num(s.newf)==SAMPLE.newf,'new followers'],[num(s.fol)==SAMPLE.fol,'followers now'],[num(s.eng)==SAMPLE.eng,'engagements'],[num(s.com)==SAMPLE.com,'comments'],[num(s.reach)==SAMPLE.reach,'members reached'],[isSamplePosts(),'the post titles']].filter(q=>q[0]).map(q=>q[1]);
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
  if(!api.ready){msg.textContent='Pick an ink, add your numbers and photo, and post it.';return}
  if(grid&&!more)return;if(!more){grid=0;$('grid').replaceChildren()}msg.textContent='Loading…';
  try{const rs=await api.people(grid,PAGE);grid+=rs.length;$('more').hidden=rs.length<PAGE;msg.textContent=grid?'Years shared by the people who lived them.':'No one has published a page yet. Yours could be the first.';
    $('ppl-real').hidden=!grid;const fs=await Promise.all(rs.map(rowFilm));
    fs.forEach((f,i)=>$('grid').append(card(f,f.state.name,`${fmt(f.info.total)} impressions in ${f.state.year}`+(rs[i].account_provider=='linkedin_oidc'?'. Signed in with LinkedIn':''),'#p-'+rs[i].handle)))}
  catch{grid=null;msg.textContent='Pages could not be loaded. Reload to try again.'}}
$('more').onclick=()=>people(true);
async function profile(h){const set=(n,r)=>{$('pf-name').textContent=n;$('pf-role').textContent=r};set('Loading…','');$('pf-li').hidden=$('pf-copy').hidden=true;$('pf-ok').hidden=true;$('pf-body').hidden=true;$('pf-pic').hidden=true;$('pf-ph').hidden=false;$('pf-ph').textContent='';
  let r=null;try{r=api.ready?await api.byHandle(h):null}catch{return set('This page could not be loaded','Check your connection and reload.')}
  if(location.hash!='#p-'+h)return;if(!r)return set('No page here','It may have been taken down, or the address has a typo.');
  const f=await rowFilm(r);if(location.hash!='#p-'+h)return;const d=f.state;set(d.name,[d.role,`${d.year} on LinkedIn`].filter(Boolean).join('. '));document.title=`${d.name}, ${d.year} in dots`;
  if(r.photo){$('pf-pic').src=api.photoUrl(r);$('pf-pic').hidden=false;$('pf-ph').hidden=true}else $('pf-ph').textContent=[...d.name][0]||'';
  if(r.account_name){$('pf-ok').hidden=false;$('pf-ok').textContent=`Published from the ${PNAME(r.account_provider)} account of ${r.account_name}`}
  const l=okLink(d.link);$('pf-li').hidden=!l;if(l)$('pf-li').href=l;$('pf-copy').hidden=$('pf-body').hidden=false;report($('pf-rep'),f,true);
  if(P.profile){P.profile.film=f;P.profile.t=still?D:0;P.profile.playing=!still;P.profile.paint()}else P.profile=player($('f-profile'),f)}
$('pf-copy').onclick=()=>copyText($('pf-copy'),location.href);

/* inks */
const EX=[['Red',1],['Blue',.62],['Green',1.7],['Orange',.35],['Night',2.6]].map(([k,n],i)=>[k,createFilm({...SAMPLE,theme:k,role:'Your job title',m:SAMPLE.m.map((v,j)=>Math.round(v*n*(1+.55*Math.sin(j*1.3+i*2.1)))),newf:Math.round(1240*n),fol:Math.round(3180*n),eng:Math.round(1928*n),com:Math.round(214*n),reach:Math.round(18400*n),posts:SAMPLE.posts.map(p=>[p[0],Math.round(p[1]*n),Math.round(p[2]*n)])})]);
function styles(box){if(box.children.length)return;for(const[k,f]of EX){const a=card(f,k,'Sample numbers','#make');a.addEventListener('click',()=>{s.theme=k;sync()});box.append(a)}}

/* views */
function route(){const h=location.hash.slice(1),v=h.startsWith('p-')?'profile':['make','people','privacy','stats'].includes(h)?h:'home';
  for(const n of['home','make','people','privacy','profile','stats'])$('v-'+n).hidden=n!=v;document.title='Year in Dots';scrollTo(0,0);
  document.querySelectorAll('#v-'+v+' .styles').forEach(styles);
  if(v=='home'&&!P.home){const f=createFilm({...SAMPLE,theme:s.theme});P.home=player($('f-home'),f,{loop:true});report($('b-home'),f,false)}
  if(v=='stats')stats();$('nav-s').hidden=!api.user&&!hasStats;if(v=='make')P.make??=player($('f-make'),film);if(v=='people')people();if(v=='profile')profile(h.slice(2))}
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
