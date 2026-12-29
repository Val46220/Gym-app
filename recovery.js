/* Recupero muscolare: modulo separato. Legge gli allenamenti già salvati (S.log) senza modificarli. */
(()=>{'use strict';
// id: [nome, ore base di recupero]
const M={petto:['Petto',64],schiena:['Schiena',64],spalle:['Spalle',52],bicipiti:['Bicipiti',46],tricipiti:['Tricipiti',46],quadricipiti:['Quadricipiti',72],femorali:['Femorali',72],glutei:['Glutei',64],polpacci:['Polpacci',36],addome:['Addominali',34]};
const code={P:'petto',S:'schiena',D:'spalle',B:'bicipiti',T:'tricipiti',Q:'quadricipiti',F:'femorali',G:'glutei',C:'polpacci',A:'addome'};
// esercizio: muscoli principali (peso 1) | muscoli secondari (peso 0,4)
const MAP={};const add=(keys,m)=>keys.split(' ').forEach(k=>MAP[k]=m);
add('panca spinte pmanubri pmulti chest multi pieg','P|TD');add('dip','PT|D');add('croci pecfly','P|');
add('lat latn latsup trazioni pulley rematore rematman','S|B');add('pulldown','S|');
add('stacco','SGF|Q');add('rumeno','FG|S');add('squat sqmulti hack pressa','QG|F');add('affondi','QG|F');add('hipthrust','G|F');
add('legext','Q|');add('legcurl','F|');add('polpacci calfsed calflib','C|');
add('laterali frontali latcavo','D|');add('military lentoman','D|T');add('mento scrollate','D|S');add('facepull','D|S');
add('push estens french corda kickback','T|');add('stretta dippanca','T|PD');add('scott curlcavo curlbil curlman martello','B|');
add('crunch cruncav legraise plank','A|');add('mountain','A|QD');
const musclesOf=k=>{const c=(S.custom||[]).find(x=>x.id===k),m=MAP[c?c.base:k];if(!m)return[];const[a,b]=m.split('|');return[...[...a].map(x=>[code[x],1]),...[...b].map(x=>[code[x],.4])]};
const HOUR=36e5,when=l=>l.t||new Date(l.date+'T18:00').getTime();
const e1=l=>BW.has(l.k)&&!l.kg?l.reps:l.kg*(1+l.reps/30);
/* boxe e nuoto: quanto lavora ogni muscolo (stima generale) */
const SPORT={boxe:['Boxe',{spalle:1,addome:.8,polpacci:.8,tricipiti:.7,petto:.4,schiena:.4,quadricipiti:.4,bicipiti:.3}],
 nuoto:['Nuoto',{schiena:1,spalle:1,tricipiti:.7,petto:.6,addome:.5,bicipiti:.4,quadricipiti:.3,femorali:.3,glutei:.3,polpacci:.2}],
 corsa:['Corsa',{polpacci:1,quadricipiti:.9,femorali:.8,glutei:.7,addome:.3},30],
 bici:['Bici',{quadricipiti:1,glutei:.7,femorali:.5,polpacci:.5},60],
 calcio:['Calcio',{quadricipiti:1,femorali:.9,polpacci:.9,glutei:.7,addome:.4},60],
 camminata:['Camminata',{polpacci:.35,quadricipiti:.2,glutei:.2,femorali:.2},45],
 racchette:['Padel o tennis',{spalle:.8,quadricipiti:.7,polpacci:.8,glutei:.5,addome:.5,tricipiti:.4},60],
 altro:['Altro sport',{quadricipiti:.5,polpacci:.5,glutei:.4,addome:.4,schiena:.3,spalle:.3},60]};
/* ognuno ha i suoi orari: la durata si imposta una volta nella scheda */
const minutes=k=>sport().min?.[k]||SPORT[k][2]||60;
const sport=()=>{const x=S.sport=S.sport||{};x.days=x.days||{};x.log=x.log||[];for(const k in SPORT)x.days[k]=x.days[k]||[];return x};
function analyse(at=Date.now()){
 const top={},feel={};S.log.forEach(l=>{top[l.k]=Math.max(top[l.k]||0,e1(l));if(l.feel)feel[l.date+l.k]=l.feel});
 const by={};for(const id in M)by[id]={};
 for(const l of S.log){const int=BW.has(l.k)&&!l.kg?Math.min(1,l.reps/(top[l.k]||1))*.75:l.kg/(top[l.k]||1),f=feel[l.date+l.k],
  stim=(.4+int)*Math.sqrt(Math.min(l.reps,30)/10)*(f==='Dura'?1.3:f==='Facile'?.8:1);
  for(const[id,w]of musclesOf(l.k)){const d=by[id][l.date]=by[id][l.date]||{date:l.date,t:0,stim:0,sets:0,aux:0,reps:0,vol:0,int:[],feel:[]};
   d.t=Math.max(d.t,when(l));d.stim+=stim*w;if(w===1)d.sets++;else d.aux++;d.reps+=l.reps;d.vol+=l.kg*l.reps;d.int.push(int);if(f)d.feel.push(f)}}
 const out={};
 for(const id in M){const ses=Object.values(by[id]).sort((a,b)=>a.t-b.t);
  const extra=sport().log.filter(x=>SPORT[x.s]&&SPORT[x.s][1][id]&&x.t<=Math.max(at,Date.now())&&at-x.t<7*24*HOUR);
  if(!ses.length&&!extra.length){out[id]=null;continue}
  let fatigue=0,hours=0;const now=at;
  ses.forEach((s,i)=>{const prev=ses.slice(Math.max(0,i-12),i).map(x=>x.stim).sort((a,b)=>a-b),usual=Math.max(3,prev.length>=3?prev[prev.length>>1]:6),
   load=Math.max(.25,Math.min(2,s.stim/usual)),freq=ses.filter(x=>x.t<=s.t&&x.t>s.t-28*24*HOUR).length/4,
   need=M[id][1]*(.45+.55*load)*(freq>=1.5?.9:1),el=Math.max(0,(now-s.t)/HOUR),left=Math.min(1,.8*load)*Math.pow(Math.max(0,1-el/need),1.2);
   fatigue=1-(1-fatigue)*(1-left);if(left>0)hours=Math.max(hours,need-el)});
  for(const x of extra){const load=Math.min(1.6,x.min/60*({Facile:.6,Giusta:.9,Dura:1.2}[x.eff]||.9))*SPORT[x.s][1][id],need=M[id][1]*(.35+.4*load),el=Math.max(0,(now-x.t)/HOUR),
   left=Math.min(.8,.55*load)*Math.pow(Math.max(0,1-el/need),1.2);fatigue=1-(1-fatigue)*(1-left);if(left>.02)hours=Math.max(hours,need-el)}
  const last=ses[ses.length-1];out[id]={...last,gym:!!last,other:extra.sort((a,b)=>b.t-a.t)[0],pct:Math.round(100*(1-fatigue)),hours:Math.ceil(hours),n:ses.filter(x=>x.t>now-28*24*HOUR).length}}
 return out}
const level=r=>!r?'none':r.pct>=80?'hi':r.pct>=50?'mid':'lo';
const STATE={hi:'Recuperato',mid:'Recupero parziale',lo:'Da recuperare',none:'Nessun dato'};
const ago=t=>{const h=Math.max(0,Math.floor((Date.now()-t)/HOUR));return h<1?'meno di un\'ora fa':h<48?h+(h===1?' ora fa':' ore fa'):Math.floor(h/24)+' giorni fa'};

/* corpo: si disegna il lato destro e si specchia */
const R=(d)=>`<path d="${d}"/>`;
const BODY='M100 8c-12 0-19 9-19 21 0 9 4 16 9 20v9c-9 5-22 6-31 11-9 5-12 14-13 27l-4 34c-5 12-9 30-11 48l-4 18c-2 9 2 14 8 14s8-6 9-13l5-21c7-13 12-28 15-43l6-18c2 17 5 30 7 41-4 14-9 27-9 45 0 26 5 52 10 72-1 8-5 16-5 30 0 17 6 42 10 58l-4 12c-2 7 1 10 10 10h9c4 0 6-3 5-8l-2-13c3-20 9-42 9-60 0-13-3-20-3-29 3-19 6-48 7-66';
const FRONT={spalle:R('M128 66c10 2 17 7 19 19 1 6 0 11-2 14-9-4-16-12-20-23z'),petto:R('M102 72c10-4 20-3 25 2 4 9 9 17 14 24-5 12-17 18-28 15-7-1-11-5-11-10z'),bicipiti:R('M147 104c4 9 6 21 5 33-1 6-4 9-8 8-5-3-8-13-9-24-1-9 0-15 3-19z'),addome:R('M102 118h16c5 3 8 7 7 12l-3 50c-3 12-11 20-20 22z'),quadricipiti:R('M104 210c8-4 19-10 25-18 6 17 7 45 2 68-2 14-6 26-9 32-6 2-11-1-13-8-5-24-7-52-5-74z'),polpacci:R('M112 312c6-4 12-2 16 4 2 14-1 34-6 50-5-2-8-8-9-18-2-13-2-27-1-36z')};
const BACK={schiena:R('M102 66c8 2 15 3 22 6 3 12 10 21 17 27-6 20-13 35-19 52-5 12-12 20-20 24z'),spalle:R('M129 67c10 2 16 8 18 19 1 6 0 10-2 13-10-3-17-12-20-24z'),tricipiti:R('M146 103c5 11 8 24 6 36-2 7-6 9-10 6-5-6-8-18-8-28 1-7 3-12 6-15z'),glutei:R('M102 180c10-6 20-6 25 0 5 10 5 24-2 31-8 7-18 7-23 2z'),femorali:R('M104 220c8 2 18 0 25-7 3 18 2 40-3 62-2 9-6 15-10 16-5-1-8-6-9-14-3-20-4-41-3-57z'),polpacci:R('M110 306c6-6 14-6 19 2 4 14 1 30-6 44-4 4-8 2-11-4-4-12-5-28-2-42z')};
let sel='petto';
const two=x=>x+`<g transform="matrix(-1 0 0 1 200 0)">${x}</g>`;
const figure=(parts,data,label)=>`<figure><svg viewBox="22 0 156 388" role="group" aria-label="Corpo, ${label}"><g class="rc-line">${two(R(BODY+'L100 218z'))}</g><g class="rc-fill">${two(R(BODY+'L100 218z'))}</g>${Object.entries(parts).map(([id,p])=>`<g class="rc-m ${level(data[id])} ${sel===id?'sel':''}" data-a="rcm" data-v="${id}" role="button" tabindex="0" aria-label="${M[id][0]}: ${data[id]?data[id].pct+'%':'nessun dato'}">${two(p)}</g>`).join('')}</svg><figcaption>${label}</figcaption></figure>`;
const sw=l=>`<i class="rc-sw ${l}"></i>`;
function view(){
 const d=analyse(),r=d[sel],ids=Object.keys(M),avoid=ids.filter(i=>level(d[i])==='lo');
 const list=a=>a.length?a.map(i=>M[i][0]).join(', '):'Nessuno';
 const row=(a,b)=>`<div class="li"><span>${a}</span><b>${b}</b></div>`;
 const usual=r?.feel?.length?r.feel[r.feel.length-1]:null;
 return`<h1>Recupero</h1><p class="m">Stima da pesi, boxe e nuoto. Non è una misura biologica.</p>
 <div class="box"><h2>Da riposare oggi</h2>${S.log.length||sport().log.length?`<p><b>${list(avoid)}</b></p>${ids.some(i=>level(d[i])==='mid')?`<p class="m">Recupero parziale: ${list(ids.filter(i=>level(d[i])==='mid'))}</p>`:''}`:'<p class="m">Registra un allenamento per vedere quali muscoli devono riposare.</p>'}</div>
 <div class="rc-bodies"><svg width="0" height="0" aria-hidden="true"><defs><pattern id="rcHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="2.6" height="6" fill="#0d0d0d"/></pattern></defs></svg>${figure(FRONT,d,'Fronte')}${figure(BACK,d,'Retro')}</div>
 <div class="rc-key"><span>${sw('hi')}Recuperato</span><span>${sw('mid')}Parziale</span><span>${sw('lo')}Basso</span><span>${sw('none')}Nessun dato</span></div>
 <div class="box"><div class="rc-head"><div><h2>${M[sel][0]}</h2><p class="m">${STATE[level(r)]}</p></div><b class="rc-pct">${r?r.pct+'%':'—'}</b></div>
 ${r?`<div class="bar"><i style="width:${r.pct}%"></i></div>`+(r.other?row('Ultima attività',SPORT[r.other.s][0]+' · '+r.other.min+' min · '+ago(r.other.t)):'')+row('Stima al recupero completo',r.hours?'circa '+r.hours+' ore':'completato')+(r.gym?row('Ultimo allenamento pesi',new Date(r.date+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}))+row('Tempo trascorso',ago(r.t))+row('Serie dirette',r.sets)+row('Serie indirette',r.aux)+row('Ripetizioni',r.reps)+row('Volume',f(Math.round(r.vol))+' kg')+row('Intensità media',Math.round(100*r.int.reduce((a,b)=>a+b,0)/r.int.length)+'%')+row('Sforzo percepito',usual||'non registrato')+row('Sedute negli ultimi 28 giorni',r.n):''):'<p class="m">Registra una serie che coinvolge questo muscolo per vedere la stima.</p>'}</div>
 <h2>Tutti i muscoli</h2><div class="group">${ids.map(i=>`<button class="rc-row" data-a="rcm" data-v="${i}">${sw(level(d[i]))}<span>${M[i][0]}</span><b>${d[i]?d[i].pct+'%':'—'}</b></button>`).join('')}</div>
`}

const today=()=>iso(new Date());

const style=document.createElement('style');style.textContent=`
.rc-bodies{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--soft);border-radius:18px;padding:14px 8px;margin-top:16px}.rc-bodies>svg{position:absolute}.rc-bodies figure{margin:0;text-align:center;font-size:12px;color:var(--mut)}.rc-bodies figure svg{width:100%;display:block}
.rc-line path{fill:none;stroke:#9a9a9a;stroke-width:3;stroke-linejoin:round}.rc-fill path{fill:#fff;stroke:none}
.rc-m{cursor:pointer;stroke:#0d0d0d;stroke-width:1.2;stroke-linejoin:round;outline:none}.rc-m.hi{fill:#fff}.rc-m.mid{fill:url(#rcHatch)}.rc-m.lo{fill:#0d0d0d}.rc-m.none{fill:#e4e4e4;stroke-dasharray:3 3;stroke:#8a8a8a}.rc-m.sel,.rc-m:focus-visible{stroke-width:3.5}
.rc-key{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:12px;margin:12px 0}.rc-key span{display:flex;align-items:center;gap:6px}
.rc-sw{width:14px;height:14px;flex:none;border-radius:4px;border:1px solid #0d0d0d;background:#fff}.rc-sw.mid{background:repeating-linear-gradient(45deg,#0d0d0d 0 2px,#fff 2px 4.5px)}.rc-sw.lo{background:#0d0d0d}.rc-sw.none{background:#e4e4e4;border-style:dashed;border-color:#8a8a8a}
.rc-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.rc-days button{padding:10px 0}
.box .row{margin-bottom:8px}.week~.box{margin-bottom:14px}
.rc-head{display:flex;justify-content:space-between;align-items:center}.rc-head h2,.rc-head p{margin:0}.rc-pct{font-size:40px;letter-spacing:-.03em}
.box .li{justify-content:space-between;font-size:14px}.box .li span{width:auto}
.rc-row{display:flex;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:14px 0;text-align:left}.rc-row:last-child{border:0}.rc-row span{flex:1}`;
document.head.append(style);

// si aggancia alla schermata senza modificare quelle esistenti
const base=window.render;
/* nella scheda, sotto il giorno scelto, ci sono anche le altre attività */
function planSport(){const x=sport(),h=[...app.querySelectorAll('h2')].find(e=>e.textContent.startsWith('Esercizi di'));if(!h)return;
 h.insertAdjacentHTML('beforebegin',`<h2>Altre attività di ${DAYS[edit].toLowerCase()}</h2><div class="row">${Object.entries(SPORT).map(([k,v])=>`<button data-a="spd" data-v="${k}:${edit}" class="${x.days[k].includes(edit)?'on':''}" aria-pressed="${x.days[k].includes(edit)}">${v[0]}</button>`).join('')}</div>${Object.keys(SPORT).filter(k=>x.days[k].includes(edit)).map(k=>`<p class="m">Durata ${SPORT[k][0]} (minuti)</p><div class="row">${[30,45,60,90].map(m=>`<button data-a="spmin" data-v="${k}:${m}" class="${minutes(k)===m?'on':''}">${m}</button>`).join('')}</div>`).join('')}`);
 app.querySelectorAll('[data-a=pick]').forEach(b=>{const i=+b.dataset.v;if(!(S.days[i]||[]).length&&Object.keys(SPORT).some(k=>x.days[k].includes(i)))b.textContent+=' •'});
 const note=[...app.querySelectorAll('p')].find(e=>e.textContent.startsWith('Nessun esercizio aggiunto'));if(note)note.textContent='Un giorno senza esercizi e senza attività è di riposo.'}
window.render=function(){base();if(setup){if(setup!==1)planSport();return}if(tab===1)app.innerHTML=view();
 if(tab===4){const x=sport();app.querySelectorAll('.week i').forEach((c,i)=>{if(!c.className&&Object.keys(SPORT).some(k=>x.days[k].includes(i)))c.className='p'});}
 if(tab===4){const x=sport(),names=Object.keys(SPORT).filter(k=>x.days[k].includes(wd(new Date()))),done=k=>x.log.some(l=>l.s===k&&l.date===today());
  names.slice().reverse().forEach(k=>{const l=x.log.find(l=>l.s===k&&l.date===today());app.querySelector('.week')?.insertAdjacentHTML('afterend',l
   ?`<div class="card"><div><b>Fatto: ${SPORT[k][0]}</b><div class="m">${l.eff} · conta nel recupero</div></div><button data-a="spdel" data-v="${l.t}">Annulla</button></div>`
   :`<div class="box"><b>Oggi: ${SPORT[k][0]}</b><p class="m">Quando hai finito, tocca com'è andata.</p><div class="row">${['Facile','Giusta','Dura'].map(e=>`<button data-a="spdone" data-v="${k}:${e}">${e}</button>`).join('')}</div></div>`)})}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,v=b.dataset.v,keep=()=>{save();render();window.dispatchEvent(new Event('palestra-changed'))};
 if(a==='rcm'){sel=v;render()}
 else if(a==='spdone'){const[k,eff]=v.split(':');if(!sport().log.some(l=>l.s===k&&l.date===today())){sport().log.push({s:k,min:minutes(k),eff,date:today(),t:Date.now()});sport().log=sport().log.slice(-300);keep()}}
 else if(a==='spdel'){const x=sport();x.log=x.log.filter(l=>l.t!==+v);keep()}
 else if(a==='spmin'){const[k,m]=v.split(':'),x=sport();(x.min=x.min||{})[k]=+m;keep()}
 else if(a==='spd'){const[k,i]=v.split(':'),d=sport().days[k],n=d.indexOf(+i);n<0?d.push(+i):d.splice(n,1);keep()}
else if(b.dataset.a==='tab'&&b.dataset.v==='1')scrollTo(0,0)});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.rc-m');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel=b.dataset.v;render()}});
window.RC={analyse,musclesOf,names:Object.fromEntries(Object.entries(M).map(([k,v])=>[k,v[0]])),sport,SPORT};
render();
})();
