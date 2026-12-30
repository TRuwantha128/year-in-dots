// Accounts and shared profiles, kept in Supabase. Without the two values in config.js the maker still works.
import {SUPABASE_URL,SUPABASE_KEY} from './config.js?v=4';
import {script} from './save.js?v=4';
export const ready=!!(SUPABASE_URL&&SUPABASE_KEY);
let db;export let user=null;
export async function connect(onUser){if(!ready)return;
  await script('vendor/supabase.js');
  db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:'pkce'}});
  db.auth.onAuthStateChange((_e,s)=>{const was=user?.id;user=s?.user||null;if(user?.id!==was)setTimeout(()=>onUser(user))});
  const{data}=await db.auth.getSession();user=data.session?.user||null;setTimeout(()=>onUser(user))}
// Which sign-ins the owner has switched on in Supabase.
export async function providers(){const r=await fetch(SUPABASE_URL+'/auth/v1/settings',{headers:{apikey:SUPABASE_KEY}});return(await r.json()).external||{}}
const must=({data,error})=>{if(error)throw error;return data};
export const signIn=async p=>must(await db.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+location.pathname}}));
// The account's own details, taken from the sign-in itself. LinkedIn sends name, picture and email only.
export function account(){const ids=user?.identities||[],i=ids.find(q=>q.provider=='linkedin_oidc')||ids[0],d=i?.identity_data||user?.user_metadata||{},pic=d.picture||d.avatar_url||'';
  return{provider:i?.provider||user?.app_metadata?.provider||'',name:d.name||d.full_name||d.user_name||'',email:user?.email||'',picture:/^https:/.test(pic)?pic:''}}
export async function avatar(){const{data}=await db.auth.getSession(),r=await fetch(SUPABASE_URL+'/functions/v1/avatar',{headers:{authorization:'Bearer '+data.session.access_token,apikey:SUPABASE_KEY}});if(!r.ok)throw Error('no picture');return r.blob()}
export const signOut=()=>db.auth.signOut();
const COLS='id,handle,data,photo,account_name,account_provider';
export const photoUrl=r=>r.photo?`${SUPABASE_URL}/storage/v1/object/public/photos/${r.id}.jpg?v=${r.photo}`:'';
export const people=async(from,n)=>must(await db.from('profiles').select(COLS).order('updated_at',{ascending:false}).range(from,from+n-1));
export const byHandle=async h=>must(await db.from('profiles').select(COLS).eq('handle',h).maybeSingle());
export const mine=async()=>must(await db.from('profiles').select(COLS).eq('id',user.id).maybeSingle());
export async function publish(handle,data,photoBlob){const f=db.storage.from('photos'),name=user.id+'.jpg';let photo=null;
  if(photoBlob){must(await f.upload(name,photoBlob,{upsert:true,contentType:'image/jpeg'}));photo=Date.now()}
  must(await db.from('profiles').upsert({id:user.id,handle,data,photo}));
  if(!photoBlob)await f.remove([name])}
export async function unpublish(){must(await db.storage.from('photos').remove([user.id+'.jpg']));must(await db.from('profiles').delete().eq('id',user.id))}
export async function deleteAccount(){must(await db.storage.from('photos').remove([user.id+'.jpg']));must(await db.rpc('delete_me'));await db.auth.signOut({scope:'local'})}
