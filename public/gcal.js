let token='',status='Belum tersambung',cals=[],busy=false,client;
const sig=e=>JSON.stringify([e.title,e.date,e.time,e.mins,e.type,e.pri,!!e.done,e.block||'',e.mat||'']);
const pad=n=>String(n).padStart(2,'0'),hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
async function g(path,method='GET',body){const r=await fetch('https://www.googleapis.com/calendar/v3/'+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
  if(r.status==401){token='';throw Error('Sesi Google habis, sambungkan lagi')}
  if(method=='DELETE'&&(r.ok||r.status==404||r.status==410))return;
  if(!r.ok)throw Object.assign(Error('Google Calendar: '+r.status),{code:r.status});return r.json()}
function toG(e){const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;let start,end;
  if(e.time){const a=new Date(e.date+'T'+e.time),b=new Date(+a+(e.mins||60)*6e4);start={dateTime:a.toISOString(),timeZone:tz,date:null};end={dateTime:b.toISOString(),timeZone:tz,date:null}}
  else{start={date:e.date,dateTime:null};end={date:shift(e.date,1),dateTime:null}}
  return{summary:e.title,start,end,extendedProperties:{private:{type:e.type,pri:e.pri,done:e.done?'1':'0',block:e.block||'',mat:e.mat||''}}}}
function fromG(v,old){const p=v.extendedProperties?.private||{},t=v.start.dateTime&&new Date(v.start.dateTime);
  return{...old,id:old?.id||uid(),gid:v.id,title:v.summary||'(tanpa judul)',date:t?day(t):v.start.date,time:t?hm(t):'',mins:t?Math.round((new Date(v.end.dateTime)-t)/6e4):0,type:p.type||old?.type||'Belajar',pri:p.pri||old?.pri||'Medium',done:p.done=='1',block:p.block||'',mat:p.mat||''}}
const mark=(e,v)=>{e.gid=v.id;e.gup=v.updated;e.base=sig(e)};
async function sync(){if(!token||!M.gcal||busy)return;busy=true;show('Menyinkronkan…');
  try{const c='calendars/'+encodeURIComponent(M.gcal)+'/events',remote=new Map;let page='';
    do{const r=await g(c+'?singleEvents=true&maxResults=2500&timeMin='+new Date(Date.now()-30*864e5).toISOString()+'&timeMax='+new Date(Date.now()+365*864e5).toISOString()+(page?'&pageToken='+page:''));r.items.forEach(v=>remote.set(v.id,v));page=r.nextPageToken}while(page);
    M.gmap??=[];const gone=M.gmap.filter(id=>!evs().some(e=>e.gid==id));
    if(gone.length&&confirm('Hapus '+gone.length+' acara di Google Calendar yang sudah dihapus di MEDTRACK?'))for(const id of gone)await g(c+'/'+id,'DELETE');
    gone.forEach(id=>remote.delete(id));
    for(const e of [...evs()]){
      if(!e.gid){const id='mt'+[...e.id].map(x=>x.charCodeAt(0).toString(16)).join('');let v;
        try{v=await g(c,'POST',{...toG(e),id})}catch(x){if(x.code!=409)throw x;v=await g(c+'/'+id,'PATCH',{...toG(e),status:'confirmed'})}
        mark(e,v);remote.delete(v.id);continue}
      let v=remote.get(e.gid);remote.delete(e.gid);
      if(!v)try{v=await g(c+'/'+e.gid)}catch(x){if(x.code!=404&&x.code!=410)throw x;v={status:'cancelled'}}
      const mine=sig(e)!=e.base;
      if(v.status=='cancelled'){if(!mine||confirm('"'+e.title+'" dihapus di Google tetapi diubah di sini. OK = ikut hapus, Batal = buat ulang')){M.ev=evs().filter(x=>x!=e)}else delete e.gid;continue}
      const theirs=v.updated!=e.gup;
      if(mine&&(!theirs||confirm('Konflik pada "'+e.title+'". OK = pakai versi MEDTRACK, Batal = pakai versi Google')))mark(e,await g(c+'/'+e.gid,'PATCH',toG(e)));
      else if(theirs){Object.assign(e,fromG(v,e));mark(e,v)}}
    for(const v of remote.values()){if(v.status=='cancelled')continue;const e=fromG(v);mark(e,v);evs().push(e)}
    M.gmap=evs().map(e=>e.gid).filter(Boolean);save('meta');draw();show('Sinkron terakhir '+hm(new Date))
  }catch(e){save('meta');show('Gagal: '+e.message)}finally{busy=false}}
function connect(){if(!window.google?.accounts?.oauth2){show('Layanan login Google belum siap. Muat ulang halaman lalu coba lagi.');return}client??=google.accounts.oauth2.initTokenClient({client_id:CONFIG.google,scope:'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly',
  callback:async r=>{if(r.error)return show('Izin Google ditolak');token=r.access_token;try{cals=(await g('users/me/calendarList?minAccessRole=writer')).items;show('Tersambung');sync()}catch(e){show(e.message)}}});client.requestAccessToken()}
function disconnect(){if(token)google.accounts.oauth2.revoke(token);token='';cals=[];evs().forEach(e=>{delete e.gid;delete e.gup;delete e.base});delete M.gcal;delete M.gmap;save('meta');show('Terputus. Data MEDTRACK tetap ada.')}
function show(t){if(t)status=t;const x=document.getElementById('ext');if(!x)return;
  x.innerHTML='<h2>Google Calendar</h2><p>'+esc(status)+'</p><div class="r"><button id="gc">Sambungkan</button><select id="gs"><option value="">Pilih kalender</option>'+cals.map(c=>'<option value="'+esc(c.id)+'" '+(c.id==M.gcal?'selected':'')+'>'+esc(c.summary)+'</option>').join('')+'</select><button id="gy">Sinkron sekarang</button><button id="gd">Putuskan</button></div><h2>Akun</h2><div class="r"><input type="password" id="np" placeholder="Password baru"><button id="cp">Ganti password</button><button id="lo">Keluar</button></div>';
  const q=i=>x.querySelector('#'+i);q('gc').onclick=connect;q('gy').onclick=sync;q('gd').onclick=disconnect;
  q('gs').onchange=e=>{const v=e.target.value;if(M.gcal&&M.gcal!=v){evs().forEach(e=>{delete e.gid;delete e.base});M.gmap=[]}M.gcal=v;save('meta');sync()};
  q('cp').onclick=async()=>{const r=await sb.auth.updateUser({password:q('np').value});show(r.error?r.error.message:'Password diganti')};
  q('lo').onclick=async()=>{await sb.auth.signOut();location.reload()}}
new MutationObserver(()=>{const x=document.getElementById('ext');if(x&&!x.firstChild)show()}).observe(document.getElementById('m'),{childList:true});
setInterval(sync,300000);
