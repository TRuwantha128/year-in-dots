// Video and image export, plus reading LinkedIn's analytics export. All of it runs in the browser.
import {D,SIZE,num} from './film.js?v=9';
const [W,H]=SIZE;
export const script=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=()=>j(Error('Part of the page did not load. Check your connection and try again.'));document.head.append(e)});
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
export async function save(name,blob){if(dl)return dl.save({filename:name,data:blob});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
export function poster(film,scale=2){const c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;const g=c.getContext('2d');g.scale(scale,scale);film.draw(g,D);return new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error('no image')),'image/png'))}

async function encode(film,say){
  const cfg={codec:'avc1.640028',width:W,height:H,bitrate:9e6,framerate:30};
  if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(cfg)).supported)return null;
  if(!window.Mp4Muxer)await script('vendor/mp4-muxer.js');
  const mx=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H},fastStart:'in-memory'});let bad;
  const en=new VideoEncoder({output:(c,m)=>mx.addVideoChunk(c,m),error:e=>bad=e});en.configure(cfg);
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),n=D*30;
  for(let i=0;i<n;i++){if(bad)throw bad;film.draw(g,i/30);const f=new VideoFrame(c,{timestamp:i*1e6/30,duration:1e6/30});en.encode(f,{keyFrame:i%60==0});f.close();
    if(i%10==0){say(`Making your video, ${Math.round(100*i/n)}%`);await new Promise(r=>setTimeout(r));while(en.encodeQueueSize>12)await new Promise(r=>setTimeout(r,15))}}
  await en.flush();mx.finalize();return new Blob([mx.target.buffer],{type:'video/mp4'})}

// Fallback for browsers without a video encoder: record the film in real time.
function record(film,say){return new Promise((r,j)=>{const ty=['video/mp4;codecs=avc1.640028','video/mp4','video/webm;codecs=vp9','video/webm'].find(q=>window.MediaRecorder?.isTypeSupported(q));if(!ty)return j(Error('no recorder'));
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');film.draw(g,0);
  const rec=new MediaRecorder(c.captureStream(30),{mimeType:ty,videoBitsPerSecond:9e6}),ch=[],t0=performance.now();rec.ondataavailable=e=>ch.push(e.data);rec.onerror=j;rec.onstop=()=>r(new Blob(ch,{type:ty.split(';')[0]}));rec.start();
  (function go(){const t=Math.min(D,(performance.now()-t0)/1000);film.draw(g,t);if(t>=D)return setTimeout(()=>rec.stop(),200);say(`Recording, ${Math.ceil(D-t)} seconds left. Keep this page open.`);requestAnimationFrame(go)})()})}
export async function video(film,say){let b=null;try{b=await encode(film,say)}catch{}return b||record(film,say)}

// LinkedIn export: a workbook with daily impressions and daily new followers.
export async function readExport(file,year){
  if(!window.XLSX)await script('vendor/xlsx.full.min.js');
  const wb=XLSX.read(await file.arrayBuffer(),{cellDates:true}),out={m:Array(12).fill(0),days:0,eng:0,newf:0,fdays:0,fol:0,aud:[],reach:0,posts:[]};
  for(const n of wb.SheetNames){const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''});
    for(const r of rows){let i=r.findIndex(c=>/total followers/i.test(c));if(i>=0)out.fol=num(r[i+1])||out.fol;i=r.findIndex(c=>/^members reached$/i.test(String(c).trim()));if(i>=0)out.reach=num(r[i+1])||out.reach}
    // top posts sheet: the export lists links and dates, not titles
    if(/top posts/i.test(n)){const h=rows.findIndex(r=>r.some(c=>/post url/i.test(c))&&r.some(c=>/impressions/i.test(c)));if(h>=0){const T=rows[h].map(c=>String(c).trim().toLowerCase()),u=T.findIndex(c=>c.includes('post url')),d=T.findIndex(c=>c.includes('publish date')),im=T.findIndex(c=>c.startsWith('impressions'));
      for(const r of rows.slice(h+1)){if(out.posts.length>=3)break;const v=num(r[im]);if(!r[u]||!v)continue;const dt=r[d] instanceof Date?r[d]:new Date(r[d]);out.posts.push([isNaN(dt)?'Post '+(out.posts.length+1):'Post from '+dt.toLocaleDateString('en-GB',{day:'numeric',month:'long'}),v,''])}}}
    // audience sheet: category, value, share
    if(/demograph/i.test(n)){const seen={};for(const r of rows){const[c,v,p]=r.map(q=>String(q).trim()),raw=parseFloat(p),pc=/%/.test(p)?raw:raw<=1?raw*100:raw;if(c&&v&&isFinite(pc)&&!seen[c]){seen[c]=1;out.aud.push([c,v,pc])}}}
    const h=rows.findIndex(r=>r.some(c=>/^date$/i.test(String(c).trim())));if(h<0)continue;
    const T=rows[h].map(c=>String(c).trim().toLowerCase()),col=q=>T.findIndex(c=>c.startsWith(q)),di=T.indexOf('date'),ii=col('impressions'),ei=col('engagements'),fi=col('new followers');
    const body=rows.slice(h+1),parts=body.map(r=>String(r[di]??'').split(/[\/.\-]/).map(Number)),dmy=parts.some(p=>p[0]>12&&p[0]<32);
    body.forEach((r,j)=>{const v=r[di],p=parts[j];let y,m;
      if(v instanceof Date){const d=new Date(+v+432e5);y=d.getFullYear();m=d.getMonth()}else if(p[0]>1000){y=p[0];m=p[1]-1}else if(p.length==3){y=p[2]<100?2000+p[2]:p[2];m=(dmy?p[1]:p[0])-1}else return;
      if(y!=year||!(m>=0&&m<12))return;
      if(ii>=0){out.m[m]+=num(r[ii]);out.days++;if(ei>=0)out.eng+=num(r[ei])}
      if(fi>=0){out.newf+=num(r[fi]);out.fdays++}})}
  if(!out.days)throw Error(`No daily impressions for ${year} were found in that file. You can still type the months in below.`);
  return out}
