'use strict';
const client=supabase.createClient('https://moddqmwknzmctspobisd.supabase.co','sb_publishable_DzroSJB-VrkrYS0D9IMcKQ_SExQfFPh',{auth:{flowType:'pkce',storage:sessionStorage,storageKey:'valeh-office-panel-v1'}});
const el=id=>document.getElementById(id);
const notice=message=>el('notice').textContent=message;
let room,rooms=[],draftId=crypto.randomUUID(),readId=0;
function locked(){el('office').hidden=true;el('gate').hidden=false;el('entries').replaceChildren();rooms=[];room=null;readId++}
async function selectRoom(next){
  if(room!==next&&el('body').value.trim()&&!confirm('Yazılmamış mətni buraxıb otağı dəyişmək istəyirsən?'))return;
  if(room!==next){el('body').value='';draftId=crypto.randomUUID()}
  room=next;
  el('title').textContent=rooms.find(r=>r.id===room).name;
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',Number(b.value)===room));
  const request=++readId;
  el('entries').textContent='Yüklənir…';
  const {data,error}=await client.from('office_entries').select('kind,body,created_at').eq('room',room).order('created_at',{ascending:false}).limit(100);
  if(request!==readId)return;
  const list=el('entries');list.replaceChildren();
  if(error){list.textContent='Yaddaşı yükləmək mümkün olmadı.';return}
  if(!data.length)list.textContent='Bu otaqda hələ yazı yoxdur.';
  for(const item of data){const article=document.createElement('article'),meta=document.createElement('small'),body=document.createElement('p');meta.textContent=item.kind+' · '+new Date(item.created_at).toLocaleString('az-AZ');body.textContent=item.body;article.append(meta,body);list.append(article)}
}
async function start(){
 const {data,error}=await client.auth.getSession();el('login').disabled=false;
 if(error){notice('Giriş baş tutmadı. Yenidən cəhd et.');return}
 if(!data.session)return;
 el('out').hidden=false;
 const response=await client.from('office_rooms').select('id,name').order('id');
 if(response.error||!response.data.length){notice(response.error?'Ofisə bağlantı alınmadı.':'Bu hesabın ofisə giriş icazəsi yoxdur.');return}
 rooms=response.data;el('gate').hidden=true;el('office').hidden=false;
 for(const r of rooms){const b=document.createElement('button');b.textContent=r.name;b.value=r.id;b.onclick=()=>selectRoom(r.id);document.querySelector('nav').append(b)}
 await selectRoom(rooms[0].id)
}
el('login').onclick=async()=>{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://aze1411-cpu.github.io/valeh-office-panel/'}});if(error)notice('Google girişi açıla bilmədi.')};
el('out').onclick=async()=>{const {error}=await client.auth.signOut({scope:'local'});if(error){notice('Çıxış alınmadı.');return}location.replace(location.pathname)};
el('body').oninput=el('kind').onchange=()=>{draftId=crypto.randomUUID()};
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const body=el('body').value.trim();if(!body||el('save').disabled)return;
 const id=draftId,selected=room;el('save').disabled=true;
 try{const {error}=await client.from('office_entries').insert({id,room:selected,kind:el('kind').value,body});
 if(error&&error.code!=='23505'){notice('Saxlanmadı. Yenidən cəhd et.');return}
 if(id===draftId&&selected===room){el('body').value='';draftId=crypto.randomUUID()}
 notice('Yazı saxlanıldı.');if(room===selected)await selectRoom(room)
 }finally{el('save').disabled=false}
};
client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){locked();el('body').value='';el('out').hidden=true;document.querySelector('nav').replaceChildren()}});
start().catch(()=>notice('Bağlantını yoxlayıb səhifəni yenilə.'));

