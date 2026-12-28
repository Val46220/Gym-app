/* Recovery Center: modulo separato. Legge gli allenamenti già salvati (S.log) senza modificarli. */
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
function analyse(at=Date.now()){
 const LOG=S.log.filter(l=>when(l)<=at||at>=Date.now()-6e4);
 const top={},feel={};LOG.forEach(l=>{top[l.k]=Math.max(top[l.k]||0,e1(l));if(l.feel)feel[l.date+l.k]=l.feel});
 const by={};for(const id in M)by[id]={};
 for(const l of LOG){const int=BW.has(l.k)&&!l.kg?Math.min(1,l.reps/(top[l.k]||1))*.75:l.kg/(top[l.k]||1),f=feel[l.date+l.k],
  stim=(.4+int)*Math.sqrt(Math.min(l.reps,30)/10)*(f==='Dura'?1.3:f==='Facile'?.8:1);
  for(const[id,w]of musclesOf(l.k)){const d=by[id][l.date]=by[id][l.date]||{date:l.date,t:0,stim:0,sets:0,aux:0,reps:0,vol:0,int:[],feel:[]};
   d.t=Math.max(d.t,when(l));d.stim+=stim*w;if(w===1)d.sets++;else d.aux++;d.reps+=l.reps;d.vol+=l.kg*l.reps;d.int.push(int);if(f)d.feel.push(f)}}
 const out={};
 for(const id in M){const ses=Object.values(by[id]).sort((a,b)=>a.t-b.t);if(!ses.length){out[id]=null;continue}
  let fatigue=0,hours=0;const now=at;
  ses.forEach((s,i)=>{const prev=ses.slice(Math.max(0,i-12),i).map(x=>x.stim).sort((a,b)=>a-b),usual=Math.max(3,prev.length>=3?prev[prev.length>>1]:6),
   load=Math.max(.25,Math.min(2,s.stim/usual)),freq=ses.filter(x=>x.t<=s.t&&x.t>s.t-28*24*HOUR).length/4,
   need=M[id][1]*(.45+.55*load)*(freq>=1.5?.9:1),el=Math.max(0,(now-s.t)/HOUR),left=Math.min(1,.8*load)*Math.pow(Math.max(0,1-el/need),1.2);
   fatigue=1-(1-fatigue)*(1-left);if(left>0)hours=Math.max(hours,need-el)});
  const last=ses[ses.length-1];out[id]={...last,pct:Math.round(100*(1-fatigue)),hours:Math.ceil(hours),n:ses.filter(x=>x.t>now-28*24*HOUR).length}}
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
 const d=analyse(),r=d[sel],ids=Object.keys(M),ready=ids.filter(i=>level(d[i])==='hi'),avoid=ids.filter(i=>level(d[i])==='lo'),none=ids.filter(i=>!d[i]);
 const list=a=>a.length?a.map(i=>M[i][0]).join(', '):'Nessuno';
 const row=(a,b)=>`<div class="li"><span>${a}</span><b>${b}</b></div>`;
 const usual=r&&r.feel.length?r.feel[r.feel.length-1]:null;
 return`<p class="m">Recupero muscolare stimato dai tuoi allenamenti. Non è una misura biologica.</p>
 <div class="rc-bodies"><svg width="0" height="0" aria-hidden="true"><defs><pattern id="rcHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="2.6" height="6" fill="#0d0d0d"/></pattern></defs></svg>${figure(FRONT,d,'Fronte')}${figure(BACK,d,'Retro')}</div>
 <div class="rc-key"><span>${sw('hi')}Recuperato</span><span>${sw('mid')}Parziale</span><span>${sw('lo')}Basso</span><span>${sw('none')}Nessun dato</span></div>
 <div class="box"><div class="rc-head"><div><h2>${M[sel][0]}</h2><p class="m">${STATE[level(r)]}</p></div><b class="rc-pct">${r?r.pct+'%':'—'}</b></div>
 ${r?`<div class="bar"><i style="width:${r.pct}%"></i></div>`+row('Ultimo allenamento',new Date(r.date+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}))+row('Tempo trascorso',ago(r.t))+row('Stima al recupero completo',r.hours?'circa '+r.hours+' ore':'completato')+row('Serie dirette',r.sets)+row('Serie indirette',r.aux)+row('Ripetizioni',r.reps)+row('Volume',f(Math.round(r.vol))+' kg')+row('Intensità media',Math.round(100*r.int.reduce((a,b)=>a+b,0)/r.int.length)+'%')+row('Sforzo percepito',usual||'non registrato')+row('Sedute negli ultimi 28 giorni',r.n):'<p class="m">Registra una serie che coinvolge questo muscolo per vedere la stima.</p>'}</div>
 <h2>Tutti i muscoli</h2><div class="group">${ids.map(i=>`<button class="rc-row" data-a="rcm" data-v="${i}">${sw(level(d[i]))}<span>${M[i][0]}</span><b>${d[i]?d[i].pct+'%':'—'}</b></button>`).join('')}</div>
 <p class="m">La stima usa gli allenamenti. Sonno e HRV entrano nella Body Battery e nella prontezza.</p>`}

/* ---------- dati di Apple Salute, importati con Comandi Rapidi. Restano solo sul telefono. ---------- */
const HK='palestra-health-v1';
let H={days:{},synced:0,now:null,today:[]};try{const x=JSON.parse(localStorage.getItem(HK));if(x&&x.days)H=x}catch(e){}
const saveH=()=>{try{localStorage.setItem(HK,JSON.stringify(H))}catch(e){}};
const num=x=>parseFloat(String(x).replace(/[^\d,.\-]/g,'').replace(',','.'));
const date=x=>{x=x.trim();const m=x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})\D+(\d{1,2})[:.](\d{2})/);if(m)return new Date(+m[3]<100?2000+ +m[3]:+m[3],m[2]-1,+m[1],+m[4],+m[5]).getTime();return/^\d{4}-\d\d-\d\d/.test(x)?new Date(x).getTime():NaN};
const stage=v=>/rem/i.test(v)?'rem':/deep|profond/i.test(v)?'deep':/core|essenziale|principale|central|legger/i.test(v)?'light':/awake|svegli|veglia/i.test(v)?'awake':/bed|letto/i.test(v)?null:/asleep|addormentat|sonno|dorm/i.test(v)?'gen':null;
const union=list=>{let tot=0,end=0;for(const[a,b]of list.slice().sort((x,y)=>x[0]-y[0])){if(b>end){tot+=b-Math.max(a,end);end=b}}return tot/6e4};
function importHealth(text){
 const sec={};let cur=null;
 for(const raw of String(text).split(/\r?\n/)){const l=raw.trim();if(!l)continue;const h=l.match(/^#\s*([A-Za-z]+)$/);if(h){cur=sec[h[1].toUpperCase()]=[[]];continue}if(!cur)continue;if(l==='=')cur.push([]);else cur[cur.length-1].push(l)}
 const found={},days={},day=k=>days[k]=days[k]||{};
 // calorie oltre mille scritte con il punto delle migliaia
 if(sec.KCAL?.[1])sec.KCAL[1]=sec.KCAL[1].map(x=>x.replace(/(\d)\.(?=\d{3}(\D|$))/g,'$1'));
 const pairs=n=>{const s=sec[n];if(!s||s.length<2||s[0].length!==s[1].length)return[];return s[0].map((d,i)=>[date(d),num(s[1][i])]).filter(p=>isFinite(p[0])&&isFinite(p[1])&&p[1]>=0)};
 for(const[n,key,mode,lo,hi]of[['HRV','hrv','avg',1,400],['RHR','rhr','avg',25,150],['HR','hr','avg',30,220],['RESP','resp','avg',4,60],['KCAL','kcal','sum',0,20000]]){
  const by={};for(const[t,v]of pairs(n))if(v>=lo&&v<=hi)(by[iso(new Date(t))]=by[iso(new Date(t))]||[]).push(v);
  for(const k in by){const s=by[k].reduce((a,b)=>a+b,0);day(k)[key]=Math.round((mode==='sum'?s:s/by[k].length)*10)/10;found[n]=(found[n]||0)+1}}
 const s=sec.SLEEP;if(s&&s.length>=3&&s[0].length===s[1].length&&s[0].length===s[2].length){const nights={};
  s[0].forEach((a,i)=>{const x=date(a),y=date(s[1][i]),st=stage(s[2][i]);if(!(y>x)||y-x>16*HOUR||!st)return;const d=new Date(y);if(d.getHours()>=18)d.setDate(d.getDate()+1);const k=iso(d);((nights[k]=nights[k]||{})[st]=nights[k][st]||[]).push([x,y])});
  for(const k in nights){const n=nights[k],staged=[...(n.rem||[]),...(n.deep||[]),...(n.light||[])],asleep=staged.length?staged:n.gen||[];if(!asleep.length)continue;
   day(k).sleep={total:Math.round(union(asleep)),rem:staged.length?Math.round(union(n.rem||[])):null,deep:staged.length?Math.round(union(n.deep||[])):null,light:staged.length?Math.round(union(n.light||[])):null,awake:n.awake?Math.round(union(n.awake)):null};found.SLEEP=(found.SLEEP||0)+1}}
 const now=pairs('HRNOW').sort((a,b)=>b[0]-a[0])[0],today=pairs('HRTODAY').sort((a,b)=>a[0]-b[0]);
 if(!Object.keys(days).length&&!now&&!today.length)return null;
 for(const k in days)H.days[k]={...H.days[k],...days[k]};
 Object.keys(H.days).sort().slice(0,-120).forEach(k=>delete H.days[k]);
 if(now){H.now={t:now[0],v:now[1]};found.HRNOW=1}if(today.length){H.today=today.slice(-500);found.HRTODAY=today.length}
 H.synced=Date.now();saveH();return found}

/* ---------- stime ---------- */
const shift=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return iso(d)},TODAY=()=>iso(new Date());
const get=(k,key)=>H.days[k]?.[key];
function baseline(k,key){const v=[];for(let i=1;i<=30;i++){const x=get(shift(k,-i),key);if(x!=null)v.push(x)}if(v.length<5)return{n:v.length};const m=v.reduce((a,b)=>a+b,0)/v.length;
 return{n:v.length,m,sd:Math.max(Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length),m*.05)}}
const zed=(k,key)=>{const x=get(k,key),b=baseline(k,key);return x!=null&&b.m!=null?(x-b.m)/b.sd:null};
const clamp=x=>Math.max(0,Math.min(100,x));
function sleepScore(s){if(!s)return null;const dur=Math.min(1,s.total/480);if(s.deep==null||!s.total)return Math.round(dur*100);
 return Math.round(dur*55+Math.min(1,s.deep/s.total/.16)*17+Math.min(1,s.rem/s.total/.21)*17+Math.max(0,1-(s.awake||0)/75)*11)}
const muscleAvg=t=>{const v=Object.values(analyse(t)).filter(Boolean).map(r=>r.pct);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null};
function battery(k,live){
 const parts=[],add=(n,v,w)=>{if(v!=null)parts.push([n,Math.round(clamp(v)),w])};
 add('Sonno',sleepScore(get(k,'sleep')),.35);const h=zed(k,'hrv'),r=zed(k,'rhr');add('HRV',h==null?null:70+h*17,.25);add('Frequenza a riposo',r==null?null:70-r*17,.2);
 if(!parts.length)return null;
 const y=get(shift(k,-1),'kcal'),b=baseline(k,'kcal');add('Attività di ieri',y!=null&&b.m?100-35*(y/b.m):null,.1);
 add('Recupero muscolare',muscleAvg(live?Date.now():new Date(k+'T07:00').getTime()),.15);
 let v=parts.reduce((a,p)=>a+p[1]*p[2],0)/parts.reduce((a,p)=>a+p[2],0),drain=0;
 if(live){const t=get(k,'kcal');if(t!=null&&b.m)drain+=Math.min(18,12*t/b.m);drain+=Math.min(15,S.log.filter(l=>l.date===k).length*.6)}
 return{v:Math.round(clamp(v-drain)),morning:Math.round(v),drain:Math.round(drain),parts,provisional:Math.max(baseline(k,'hrv').n,baseline(k,'rhr').n)<14}}
const band=v=>v<=20?'Energia molto bassa':v<=40?'Energia bassa':v<=60?'Energia moderata':v<=80?'Buona energia':'Energia ottima';
function readiness(){const k=TODAY(),b=battery(k,true),sl=sleepScore(get(k,'sleep')),m=muscleAvg(Date.now()),h=zed(k,'hrv'),r=zed(k,'rhr');
 if(!b&&m==null)return null;const why=[];
 if(b)why.push(`Body Battery ${b.v} su 100`);if(sl!=null)why.push(`sonno ${sl} su 100`);if(h!=null)why.push(h<-1?'HRV sotto la tua media':h>1?'HRV sopra la tua media':'HRV nella tua media');if(r!=null)why.push(r>1?'frequenza a riposo più alta del solito':'frequenza a riposo regolare');if(m!=null)why.push(`recupero muscolare medio ${m}%`);
 let level=2;if((b&&b.v<40)||(sl!=null&&sl<45)||(h!=null&&r!=null&&h<-1.5&&r>1)||(m!=null&&m<45))level=1;else if((!b||b.v>=65)&&(sl==null||sl>=65)&&(m==null||m>=75))level=3;
 return{level,label:['','Privilegia il recupero','Allenamento moderato','Pronto per allenarti forte'][level],why:why.join(', ').replace(/^./,c=>c.toUpperCase())+'.',partial:!b}}

/* ---------- grafici in bianco e nero ---------- */
const ring=(v,label)=>`<svg class="rc-ring" viewBox="0 0 120 120" role="img" aria-label="${label}: ${v??'non disponibile'}"><circle cx="60" cy="60" r="52" fill="none" stroke="#ececec" stroke-width="9"/>${v!=null?`<circle class="rc-arc" cx="60" cy="60" r="52" fill="none" stroke="#0d0d0d" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${v} 100" transform="rotate(-90 60 60)"/>`:''}<text x="60" y="68" text-anchor="middle" font-size="32" font-weight="700">${v??'—'}</text></svg>`;
function chart(title,vals,unit,bars){const have=vals.filter(v=>v[1]!=null);if(!have.length)return`<div class="box"><h2>${title}</h2><p class="m">Dato non disponibile.</p></div>`;
 const hi=Math.max(...have.map(v=>v[1])),lo=bars?0:Math.min(...have.map(v=>v[1])),n=vals.length,x=i=>6+i*288/Math.max(1,n-1),y=v=>hi===lo?50:88-(v-lo)/(hi-lo)*76;
 const body=bars?vals.map((v,i)=>v[1]==null?'':`<rect x="${(i+.2)*300/n}" y="${y(v[1])}" width="${180/n}" height="${Math.max(1,88-y(v[1]))}" rx="1.5" fill="#0d0d0d"/>`).join(''):`<polyline fill="none" stroke="#0d0d0d" stroke-width="2" stroke-linejoin="round" points="${vals.map((v,i)=>v[1]==null?'':x(i)+','+y(v[1])).join(' ')}"/>`+vals.map((v,i)=>v[1]==null?'':`<circle cx="${x(i)}" cy="${y(v[1])}" r="${n>10?2:3.5}" fill="#0d0d0d"/>`).join('');
 const d=k=>new Date(k+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'}),last=have[have.length-1];
 return`<div class="box"><div class="rc-head"><h2>${title}</h2><b>${f(Math.round(last[1]*10)/10)}${unit[0]==='/'||unit==='%'?'':' '}${unit}</b></div><svg viewBox="0 0 300 96" width="100%" role="img" aria-label="${title}, da ${f(Math.min(...have.map(v=>v[1])))} a ${f(hi)} ${unit}"><path d="M0 89H300" stroke="#e5e5e5"/>${body}</svg><div class="rc-axis"><span>${d(vals[0][0])}</span><span>min ${f(Math.round(Math.min(...have.map(v=>v[1]))))} · max ${f(Math.round(hi))}</span><span>${d(vals[n-1][0])}</span></div></div>`}
const series=(n,fn)=>Array.from({length:n},(_,i)=>{const k=shift(TODAY(),i-n+1);return[k,fn(k)]});

/* ---------- schermate ---------- */
let sub='oggi',range=7,msg='',draft='';
// il gestore principale ridisegna la pagina prima di questo modulo: il testo va conservato mentre si scrive
document.addEventListener('input',e=>{if(e.target.id==='rctext')draft=e.target.value});
const synced=()=>H.synced?`Ultimi dati importati: ${new Date(H.synced).toLocaleString('it-IT',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}`:'Nessun dato di Apple Salute importato';
const hm=m=>m==null?'—':Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,'0')+' min';
const row=(a,b)=>`<div class="li"><span>${a}</span><b>${b}</b></div>`;
const importer=()=>`<div class="box"><h2>Apple Salute</h2><p class="m">${synced()}</p><button class="go" data-a="rcpaste">Incolla dati Salute</button><p class="m" aria-live="polite">${msg}</p>
 <details><summary>Incolla a mano</summary><textarea id="rctext" class="txt" rows="4" placeholder="Incolla qui il testo del comando rapido" aria-label="Dati di Salute"></textarea><button data-a="rcmanual">Importa</button></details>
 ${H.synced?'<button data-a="rcdel">Elimina i dati Salute</button><p class="m">Per revocare l\'accesso: app Salute, profilo, App, Comandi Rapidi.</p>':''}</div>`;
function todayView(){const k=TODAY(),b=battery(k,true),r=readiness(),sl=get(k,'sleep'),d=analyse(),ids=Object.keys(M),ready=ids.filter(i=>level(d[i])==='hi'),avoid=ids.filter(i=>level(d[i])==='lo'),list=a=>a.length?a.map(i=>M[i][0]).join(', '):'Nessuno';
 const ok=g=>g.every(i=>!d[i]||d[i].pct>=70),types=[['Spinta (petto, spalle, tricipiti)',['petto','spalle','tricipiti']],['Tiro (schiena, bicipiti)',['schiena','bicipiti']],['Gambe',['quadricipiti','femorali','glutei','polpacci']]].filter(t=>ok(t[1])).map(t=>t[0]);
 const plan=S.days[wd(new Date())]||[],tired=[...new Set(plan.flatMap(x=>musclesOf(x).filter(m=>m[1]===1&&d[m[0]]&&d[m[0]].pct<50).map(m=>M[m[0]][0])))];
 return`<div class="box rc-center">${ring(b?b.v:null,'Body Battery')}<h2>Body Battery</h2><p class="m">${b?band(b.v)+' · stima'+(b.provisional?' provvisoria':''):'Servono i dati di sonno, HRV o frequenza a riposo di oggi.'}</p>
 ${b?`<div class="rc-parts">${b.parts.map(p=>row(p[0],p[1])).join('')}${row('Consumo di oggi','−'+b.drain)}</div>`:''}</div>
 <div class="box"><h2>Prontezza</h2>${r?`<div class="rc-seg">${[1,2,3].map(i=>`<i class="${i<=r.level?'on':''}"></i>`).join('')}</div><p><b>${r.label}</b></p><p class="m">${r.why}${r.partial?' Senza i dati di Salute la stima usa solo gli allenamenti.':''}</p>`:'<p class="m">Registra un allenamento o importa i dati di Salute.</p>'}</div>
 <div class="box"><h2>Consiglio di oggi</h2>${row('Sonno',sl?hm(sl.total)+' · '+sleepScore(sl)+'/100':'non disponibile')}${row('Energia',b?b.v+'/100':'non disponibile')}
 ${S.log.length?`<p><b>Recuperati:</b> ${list(ready)}</p><p><b>Meglio evitare:</b> ${list(avoid)}</p><p><b>Indicato:</b> ${r&&r.level===1?'riposo, camminata o mobilità':types.length?types.join(' oppure '):'seduta leggera sui muscoli già recuperati'}${r&&r.level===2?', con una serie in meno':''}.</p>${tired.length?`<p class="m">La scheda di oggi usa ${tired.join(', ')}, ancora affaticati: riduci il carico o cambia giorno.</p>`:''}`:'<p class="m">Il consiglio sui muscoli richiede almeno un allenamento registrato.</p>'}</div>
 ${importer()}`}
function sleepView(){const k=Object.keys(H.days).filter(x=>H.days[x].sleep).sort().pop(),s=k&&get(k,'sleep');if(!s)return`<div class="box"><p class="m">Dati del sonno non disponibili.</p></div>${importer()}`;
 const week=[1,2,3,4,5,6,7].map(i=>get(shift(k,-i),'sleep')).filter(Boolean),avg=week.length?week.reduce((a,x)=>a+x.total,0)/week.length:null,diff=avg==null?null:Math.round(s.total-avg);
 const phases=[['Profondo',s.deep,'deep'],['REM',s.rem,'rem'],['Leggero',s.light,'light'],['Veglia',s.awake,'awake']],tot=phases.reduce((a,p)=>a+(p[1]||0),0);
 return`<div class="box rc-center">${ring(sleepScore(s),'Qualità del sonno')}<h2>${hm(s.total)}</h2><p class="m">Notte del risveglio ${new Date(k+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'})} · punteggio indicativo</p></div>
 <div class="box"><h2>Fasi</h2>${s.deep==null?'<p class="m">Fasi non disponibili per questa notte.</p>':`<div class="rc-stack">${phases.map(p=>p[1]?`<i class="${p[2]}" style="flex:${p[1]/tot}"></i>`:'').join('')}</div>`}${phases.map(p=>row(`<i class="rc-dot ${p[2]}"></i>${p[0]}`,hm(p[1]))).join('')}${row('Frequenza respiratoria',get(k,'resp')!=null?f(get(k,'resp'))+' al minuto':'non disponibile')}${row('Rispetto ai 7 giorni prima',diff==null?'non disponibile':(diff>0?'+':'−')+hm(Math.abs(diff)))}</div>
 ${chart('Ore di sonno',series(range,x=>get(x,'sleep')?Math.round(get(x,'sleep').total/6)/10:null),'h',true)}<p class="m">${synced()}</p>`}
function heartView(){const k=TODAY(),v=(key,u)=>get(k,key)!=null?f(get(k,key))+' '+u:'non disponibile oggi',cmp=(key)=>{const b=baseline(k,key),x=get(k,key);return x!=null&&b.m!=null?(x>=b.m?'+':'−')+f(Math.abs(Math.round((x-b.m)*10)/10))+' sulla media':'servono più giorni'};
 const t=H.today.filter(p=>iso(new Date(p[0]))===k),tc=t.length>1?(()=>{const lo=Math.min(...t.map(p=>p[1])),hi=Math.max(...t.map(p=>p[1])),a=t[0][0],z=t[t.length-1][0];return`<div class="box"><h2>Andamento di oggi</h2><svg viewBox="0 0 300 96" width="100%" role="img" aria-label="Battito di oggi da ${lo} a ${hi}"><polyline fill="none" stroke="#0d0d0d" stroke-width="1.5" points="${t.map(p=>(z===a?150:(p[0]-a)/(z-a)*300)+','+(hi===lo?48:88-(p[1]-lo)/(hi-lo)*80)).join(' ')}"/></svg><p class="m">Da ${Math.round(lo)} a ${Math.round(hi)} bpm</p></div>`})():'';
 return`<div class="box">${row('Ultimo battito',H.now?Math.round(H.now.v)+' bpm · '+new Date(H.now.t).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'non disponibile')}${row('Media di oggi',v('hr','bpm'))}${row('A riposo',v('rhr','bpm'))}${row('Confronto a riposo',cmp('rhr'))}${row('HRV',v('hrv','ms'))}${row('Confronto HRV',cmp('hrv'))}</div>
 ${tc}${chart('Frequenza media',series(range,x=>get(x,'hr')??null),'bpm')}${chart('Frequenza a riposo',series(range,x=>get(x,'rhr')??null),'bpm')}${chart('HRV',series(range,x=>get(x,'hrv')??null),'ms')}<p class="m">${synced()}. Questi dati non sostituiscono un parere medico.</p>`}
function historyView(){return`${chart('Body Battery al risveglio',series(range,x=>battery(x,false)?.morning??null),'',false)}${chart('Qualità del sonno',series(range,x=>sleepScore(get(x,'sleep'))),'/100',true)}
 ${chart('Recupero muscolare medio',series(range,x=>muscleAvg(new Date(x+'T23:59').getTime())),'%')}${chart('Serie di allenamento',series(range,x=>S.log.filter(l=>l.date===x).length),'serie',true)}${chart('Calorie attive',series(range,x=>get(x,'kcal')??null),'kcal',true)}<p class="m">Confronta le serie con il recupero e la Body Battery dei giorni successivi.</p>`}
function hub(){const tabs=[['oggi','Oggi'],['muscoli','Muscoli'],['sonno','Sonno'],['cuore','Cuore'],['storico','Storico']];
 return`<div class="top"><button data-a="tab" data-v="4">‹ Home</button></div><h1>Recovery Center</h1><div class="seg">${tabs.map(t=>`<button data-a="rcs" data-v="${t[0]}" class="${sub===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>
 ${['sonno','cuore','storico'].includes(sub)?`<div class="row m">${[7,30].map(n=>`<button data-a="rcr" data-v="${n}" class="${range===n?'on':''}">${n} giorni</button>`).join('')}</div>`:''}
 ${{oggi:todayView,muscoli:view,sonno:sleepView,cuore:heartView,storico:historyView}[sub]()}`}
function doImport(t){const r=importHealth(t);if(!r){msg='Nessun dato riconosciuto. Controlla il comando rapido.';return}
 const names={HRV:'HRV',RHR:'riposo',HR:'battito',RESP:'respiro',KCAL:'calorie',SLEEP:'sonno',HRNOW:'ultimo battito',HRTODAY:'battito di oggi'};msg='Importati: '+Object.keys(r).map(k=>names[k]).join(', ')+'.'}

const style=document.createElement('style');style.textContent=`
.rc-bodies{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--soft);border-radius:18px;padding:14px 8px;margin-top:16px}.rc-bodies>svg{position:absolute}.rc-bodies figure{margin:0;text-align:center;font-size:12px;color:var(--mut)}.rc-bodies figure svg{width:100%;display:block}
.rc-line path{fill:none;stroke:#9a9a9a;stroke-width:3;stroke-linejoin:round}.rc-fill path{fill:#fff;stroke:none}
.rc-m{cursor:pointer;stroke:#0d0d0d;stroke-width:1.2;stroke-linejoin:round;outline:none}.rc-m.hi{fill:#fff}.rc-m.mid{fill:url(#rcHatch)}.rc-m.lo{fill:#0d0d0d}.rc-m.none{fill:#e4e4e4;stroke-dasharray:3 3;stroke:#8a8a8a}.rc-m.sel,.rc-m:focus-visible{stroke-width:3.5}
.rc-key{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:12px;margin:12px 0}.rc-key span{display:flex;align-items:center;gap:6px}
.rc-sw{width:14px;height:14px;flex:none;border-radius:4px;border:1px solid #0d0d0d;background:#fff}.rc-sw.mid{background:repeating-linear-gradient(45deg,#0d0d0d 0 2px,#fff 2px 4.5px)}.rc-sw.lo{background:#0d0d0d}.rc-sw.none{background:#e4e4e4;border-style:dashed;border-color:#8a8a8a}
.rc-center{text-align:center}.rc-center h2{margin:6px 0 0}.rc-ring{width:160px;height:160px;display:block;margin:0 auto;fill:#0d0d0d}.rc-arc{animation:rcarc .8s ease-out}@keyframes rcarc{from{stroke-dasharray:0 100}}@media(prefers-reduced-motion:reduce){.rc-arc{animation:none}}
.rc-parts{text-align:left;margin-top:12px}.rc-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0}.rc-seg i{height:8px;border-radius:9px;background:#e8e8e8}.rc-seg i.on{background:#0d0d0d}
.rc-stack{display:flex;height:16px;border-radius:8px;overflow:hidden;border:1px solid #0d0d0d;margin:10px 0}.rc-stack i,.rc-dot{display:block}.deep{background:#0d0d0d}.rem{background:#6b6b6b}.light{background:#c9c9c9}.awake{background:repeating-linear-gradient(45deg,#0d0d0d 0 2px,#fff 2px 4px)}.rc-dot{display:inline-block;width:11px;height:11px;border-radius:3px;border:1px solid #0d0d0d;margin-right:8px}
.rc-axis{display:flex;justify-content:space-between;font-size:11px;color:var(--mut)}
.rc-head{display:flex;justify-content:space-between;align-items:center}.rc-head h2,.rc-head p{margin:0}.rc-pct{font-size:40px;letter-spacing:-.03em}
.box .li{justify-content:space-between;font-size:14px}.box .li span{width:auto}
.rc-row{display:flex;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:14px 0;text-align:left}.rc-row:last-child{border:0}.rc-row span{flex:1}`;
document.head.append(style);

// si aggancia alla schermata senza modificare quelle esistenti
const base=window.render;
window.render=function(){
 if(tab===6&&!setup){tab=4;base();tab=6;app.innerHTML=hub();return}
 base();
 if(tab===4&&!setup){const b=battery(TODAY(),true),r=readiness();
  app.insertAdjacentHTML('beforeend',`<h2>Recupero</h2><div class="card"><div><b>Recovery Center</b><div class="m">${b?'Body Battery '+b.v+' · ':''}${r?r.label:'Energia, muscoli, sonno e cuore'}</div></div><button data-a="tab" data-v="6">Apri</button></div>`)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,v=b.dataset.v;
 if(a==='wipe'){let gone=false;try{gone=!localStorage.getItem(KEY);if(gone)localStorage.removeItem(HK)}catch(e){}return}
 if(a==='rcm'){sel=v;render()}
 else if(a==='rcs'){sub=v;msg='';render()}
 else if(a==='rcr'){range=+v;render()}
 else if(a==='rcmanual'){doImport(draft);draft='';render()}
 else if(a==='rcpaste'){if(!navigator.clipboard?.readText){msg='Usa "Incolla a mano" qui sotto.';render();return}navigator.clipboard.readText().then(t=>{doImport(t);render()},()=>{msg='Incolla non consentito: usa "Incolla a mano".';render()})}
 else if(a==='rcdel'){H={days:{},synced:0,now:null,today:[]};try{localStorage.removeItem(HK)}catch(e){}msg='Dati Salute eliminati.';render()}else if(b.dataset.a==='tab'&&b.dataset.v==='6')scrollTo(0,0)});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.rc-m');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel=b.dataset.v;render()}});
window.RC={analyse,musclesOf,importHealth,battery,readiness};
render();
})();
