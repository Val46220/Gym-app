/* Notifiche push: il telefono prepara i messaggi dei prossimi 14 giorni, Supabase li consegna all'ora giusta. */
(()=>{'use strict';
const VAPID='BLwQeGoB1X2rU-cSZl3lv3o-ufDwNEVMCPy5BR6s2AOWBGIoPvRVIo8G2MFO5Eb9EnMIhH4cxWbduIEU68L2W9g';
const prefs=()=>S.push=S.push||{on:false,time:'08:00'};
let msg='';
const supported=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const groupOf=k=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(k));
function queue(){const out=[],[h,m]=prefs().time.split(':').map(Number),sp=RC.sport(),now=Date.now();
 for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);d.setHours(h,m,0,0);if(d.getTime()<=now)continue;
  const day=wd(d),gym=[...new Set((S.days[day]||[]).map(groupOf).filter(Boolean))],other=Object.keys(RC.SPORT).filter(k=>sp.days[k].includes(day)).map(k=>RC.SPORT[k][0]);
  const rest=Object.entries(RC.analyse(d.getTime())).filter(([,r])=>r&&r.pct<50).map(([id])=>RC.names[id]);
  if(!gym.length&&!other.length&&!rest.length)continue;
  const title=gym.length||other.length?'Oggi: '+[gym.length?'palestra':'',...other].filter(Boolean).join(' e '):'Giorno di recupero';
  const body=[gym.length?'In palestra: '+gym.join(', ')+'.':'',rest.length?'Da far riposare: '+rest.join(', ')+'.':''].filter(Boolean).join(' ')||'Buon allenamento.';
  out.push({at:d.toISOString(),title:title.slice(0,80),body:body.slice(0,240)})}
 return out}
const registration=()=>navigator.serviceWorker.ready;
let last='';
async function upload(force){if(!prefs().on||!supported())return;const sub=await(await registration()).pushManager.getSubscription();
 if(!sub){prefs().on=false;save();return}
 S.me=S.me||uuid();save();
 const body={p_member:S.me,p_sub:sub.toJSON(),p_grp:S.grp||null,p_queue:queue()},key=JSON.stringify(body);if(!force&&key===last)return;
 await rpc('save_push',body);last=key}
async function enable(){
 if(!supported()){msg='Per le notifiche apri l\'app dall\'icona nella schermata Home (serve iOS 16.4 o successivo).';render();return}
 if(await Notification.requestPermission()!=='granted'){msg='Permesso negato. Puoi cambiarlo in Impostazioni, Notifiche, Palestra.';render();return}
 msg='Attivazione…';render();
 try{const reg=await registration();await(reg.pushManager.getSubscription().then(s=>s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(VAPID)})));
  prefs().on=true;save();await upload(true);msg='Notifiche attive.'}
 catch(e){prefs().on=false;save();msg='Attivazione non riuscita. Controlla la connessione e di aver configurato Supabase.'}render()}
async function disable(){prefs().on=false;save();msg='Notifiche disattivate.';render();
 try{await rpc('delete_push',{p_member:S.me})}catch(e){}
 try{(await(await registration()).pushManager.getSubscription())?.unsubscribe()}catch(e){}}
const base=window.render;
window.render=function(){base();if(tab!==5||setup)return;const p=prefs(),h=[...app.querySelectorAll('h2')].find(x=>x.textContent==='Scheda');
 h?.insertAdjacentHTML('beforebegin',`<h2>Notifiche</h2><p class="m">Giorni di allenamento, muscoli da far riposare e sorpassi nelle sfide. Se le attivi, sul server vengono salvati il recapito del telefono per le notifiche e i messaggi in programma.</p>
 <label class="m" for="ntime">Ora del promemoria</label><input id="ntime" class="txt" type="time" value="${p.time}">
 <button class="go" data-a="${p.on?'noff':'non'}">${p.on?'Disattiva notifiche':'Attiva notifiche'}</button><p class="m" aria-live="polite">${msg}</p>`)};
let timer;
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>{upload().catch(()=>{});if(S.grp)sync()},4000)};
window.addEventListener('palestra-changed',later);
document.addEventListener('change',e=>{if(e.target.id==='ntime'&&/^\d\d:\d\d$/.test(e.target.value)){prefs().time=e.target.value;save();later()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='non')enable();else if(a==='noff')disable();else if(['set','undo','done','tog','gnew','gjoin','gleave','import','tab'].includes(a))later()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)upload().catch(()=>{})});
// dopo "Cancella tutti i dati" l'iscrizione rimasta va chiusa
if(supported()&&!S.push?.on)registration().then(r=>r.pushManager.getSubscription()).then(s=>s?.unsubscribe()).catch(()=>{});
window.PN={queue,upload};
upload().catch(()=>{});render();
})();
