if(!window.CONFIG && typeof CONFIG==='undefined') throw new Error('Konfigurasi aplikasi belum dibuat. Jalankan build dengan environment variables yang benar.');
const sb=supabase.createClient(CONFIG.url,CONFIG.anon);
const ok=r=>{if(r.error)throw r.error;return r.data};
const session=new Promise((done,reject)=>addEventListener('DOMContentLoaded',async()=>{
  let s;try{s=ok(await sb.auth.getSession()).session}catch(e){reject(e);return}if(s)return done(s);
  const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:20;background:var(--bg);display:grid;place-content:center;gap:8px';
  d.innerHTML='<h1>MEDTRACK</h1><label>Email<input type="email" autocomplete="username" placeholder="Email" required></label><label>Password<input type="password" autocomplete="current-password" placeholder="Password" required></label><button class="p">Masuk</button><small role="alert"></small>'; 
  document.body.append(d);const [e,p]=d.querySelectorAll('input');
  d.querySelector('button').onclick=async()=>{const b=d.querySelector('button');b.disabled=true;const r=await sb.auth.signInWithPassword({email:e.value.trim(),password:p.value});b.disabled=false;if(r.error)d.querySelector('small').textContent='Gagal masuk: '+r.error.message;else{d.remove();done(r.data.session)}};
}));
const files=()=>sb.storage.from('files');
const api={
  user:async()=>({id:async()=>(await session).user.id}),
  db:async()=>{const uid=(await session).user.id,t=()=>sb.from('docs');return{collection:()=>({
    get:async()=>({docs:ok(await t().select('id,data')).map(r=>({id:r.id,data:()=>r.data})),metadata:{}}),
    doc:id=>({set:async data=>ok(await t().upsert({user_id:uid,id,data,updated_at:new Date().toISOString()})),delete:async()=>ok(await t().delete().eq('id',id))})})}},
  assets:async()=>({upload:async f=>{const id=(await session).user.id+'/'+crypto.randomUUID()+'-'+(f.name||'foto.jpg').replace(/[^\w.-]/g,'_');ok(await files().upload(id,f));return{id}},delete:async id=>ok(await files().remove([id]))}),
  downloads:async()=>({save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click()}})
};
window.claude={use:n=>api[n]?api[n]():Promise.resolve(null)};
const signed=async p=>ok(await files().createSignedUrl(p.slice(7),3600)).signedUrl;
addEventListener('click',async e=>{const a=e.target.closest('a[href^="/_blob/"]');if(!a)return;e.preventDefault();const w=open();try{w.location=await signed(a.getAttribute('href'))}catch{w.close();alert('File tidak ditemukan. Unggah ulang.')}},true);
new MutationObserver(()=>document.querySelectorAll('img[src^="/_blob/"]').forEach(async i=>{const p=i.getAttribute('src');i.removeAttribute('src');try{i.src=await signed(p)}catch{}})).observe(document,{subtree:true,childList:true});
let hidden=0;addEventListener('visibilitychange',()=>{if(document.hidden)hidden=Date.now();else if(hidden&&Date.now()-hidden>600000)location.reload()});
