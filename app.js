{
const $=s=>document.querySelector(s),vue=$('#vue'),sea=$('#seance');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),ymd=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fd=(d,o={day:'numeric',month:'long'})=>d.toLocaleDateString('fr-FR',o),fr=n=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:1});
const num=v=>{const s=String(v??'').trim().replace(',','.');return s&&isFinite(s)?+s:null},cap=s=>s[0].toUpperCase()+s.slice(1);
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};

// ---- Données : un document par élément, dans l'espace privé de la personne
let docs={},ready=false,local=false,col=null,ui={},cur=ls.get('cuivre-seance'),timer=null,dirty=false;
const all=t=>Object.entries(docs).filter(([,d])=>d.type===t).map(([id,d])=>({id,...d}));
const etat=t=>{$('#etat').hidden=!t;$('#etat').textContent=t||''};
let tt;const toast=t=>{$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2600)};
async function put(id,data){
 if(!ready){toast('Tes données se chargent encore');return false}
 const old=docs[id];data?docs[id]=data:delete docs[id];render();
 if(local){try{localStorage.setItem('cuivre-docs',JSON.stringify(docs));return true}catch{old?docs[id]=old:delete docs[id];render();toast('Pas enregistré : mémoire du téléphone indisponible.');return false}}
 try{data?await col.doc(id).set(data):await col.doc(id).delete();return true}
 catch(e){old?docs[id]=old:delete docs[id];render();toast('Pas enregistré. Vérifie ta connexion et réessaie.');return false}
}
async function start(){
 const slow=setTimeout(()=>etat('Tes données tardent à arriver. Tu peux déjà consulter les figures et le programme.'),10000);
 const goLocal=()=>{clearTimeout(slow);local=ready=true;docs=ls.get('cuivre-docs')||{};navigator.storage?.persist?.().catch(()=>{});render()};
 try{
  if(!window.claude?.use)return goLocal();
  const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=db&&user&&await user.id();
  if(!id)return goLocal();
  col=db.collection('data/users/'+id);
  col.onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;clearTimeout(slow);etat('');docs={};s.docs.forEach(d=>docs[d.id]=d.data());ready=true;render()},()=>{clearTimeout(slow);etat('Impossible de charger tes données. Ferme puis rouvre l’appli.')});
 }catch{clearTimeout(slow);etat('Impossible de charger tes données. Ferme puis rouvre l’appli.')}
}

// ---- Logique
const got=id=>!!docs['acquis-'+id],skill=id=>SKILLS.find(s=>s.id===id),nowStep=s=>s.steps.find(x=>!got(x.id))||s.steps.at(-1),nOk=s=>s.steps.filter(x=>got(x.id)).length;
const flex=()=>SKILLS.filter(s=>s.cat==='souplesse'),focus=()=>skill(docs.reglages?.focus)||skill('avant'),forme=()=>docs['forme-'+ymd()]||{dos:0,coude:0};
const focus2=()=>{const L=flex().filter(s=>!s.warn||s===focus()),i=L.indexOf(focus()),w=Math.floor(day(ymd())/6048e5);return L[(i+1+w%(L.length-1))%L.length]};
const gear=h=>docs[h?'materiel-maison':'materiel-salle']?.items||(h?['barre']:[]);
const rest=(x,u)=>u==='min'?0:/^s/.test(u)?30:x?.kg?90:60;
const exSkill=s=>{const x=nowStep(s);return{k:x.id,n:x.n,d:x.d,how:x.how,pose:x.pose,step:x.id,ok:x.ok,rest:s.id==='traction'?90:s.cat==='souplesse'?20:60}};
function build(key,home){
 const g=gear(home),used=new Set(),out=[],F=key==='R'?{}:forme();
 let list=PLANS[key].list;
 if(F.dos===2)list=['marchedouce','mobdos','genoux','pontdoux'];
 else{if(F.dos===1)list=list.map(s=>s==='jambes'?'pontdoux':s).filter(s=>s!=='arriere'&&s!=='@lsit');if(F.coude)list=list.filter(s=>!['tirage','pousse','@pompe'].includes(s))}
 for(const s of list){
  let e;
  if(s[0]==='@'){
   const sk=s==='@focus'?(F.dos&&focus().warn?skill('avant'):focus()):s==='@focus2'?focus2():skill(s.slice(1));
   if(sk.id==='traction'&&!g.includes('barre'))continue;
   e=exSkill(sk);
   if(sk.id==='traction'&&F.coude){const x=sk.steps[0];e={...e,k:x.id,n:x.n,d:[2,15,'s'],pose:x.pose,step:null,how:'Garde les pieds en appui au sol ou sur une chaise pour alléger. Arrête si le coude fait mal.'}}
  }else{
   const fit=SLOTS[s].filter(o=>(!o.q||g.includes(o.q))&&(!o.q2||g.includes(o.q2))),o=fit.find(o=>o.k?.startsWith('c-')||!used.has(o.k||nowStep(skill(o.skill)).id))||fit.at(-1);
   e=o.skill?exSkill(skill(o.skill)):{...o,rest:rest(o,o.d[2])};
  }
  if(used.has(e.k)&&!e.k.startsWith('c-'))continue;
  used.add(e.k);out.push(e);
 }
 return out;
}
const dose=d=>d[2]==='min'?(d[0]>1?d[0]+' × ':'')+d[1]+' min':`${d[0]} × ${d[1]} ${d[2].replace('/',' par ')}`;
const mins=L=>Math.round(L.reduce((t,e)=>{const[s,r,u]=e.d,w=u==='min'?r*60:/^s/.test(u)?r*(u.includes('/')?2:1):45;return t+s*(w+(e.rest||0))+30},0)/60);
const homeDay=()=>docs.reglages?.jourMaison??0,pday=k=>k==='C'?homeDay():PLANS[k].day;
const seances=()=>all('seance').sort((a,b)=>b.t-a.t);
const monday=(d=new Date())=>add(d,-((d.getDay()+6)%7));
function next(){const done=new Set(seances().map(s=>s.date)),t=new Date();for(let i=0;i<14;i++){const d=add(t,i),k=['A','B','C'].find(k=>pday(k)===d.getDay());if(k&&!done.has(ymd(d)))return{k,d,i}}return{k:'A',d:t,i:0}}
const poids=()=>all('poids').sort((a,b)=>a.date<b.date?-1:1);
const rungs=s=>`<div class="rungs" aria-hidden="true">${s.steps.map(x=>`<i class="${got(x.id)?'ok':x===nowStep(s)?'now':''}"></i>`).join('')}</div>`;

// ---- Vues
const bilan=F=>`<div><p>Ton dos aujourd’hui</p><div class="pick p0">${['Bien','Raide','Bloqué'].map((t,i)=>`<button id="d-${i}" data-dos="${i}" aria-pressed="${F.dos===i}">${t}</button>`).join('')}</div><p>Ton coude</p><div class="pick p0 two">${['Bien','Sensible'].map((t,i)=>`<button id="e-${i}" data-coude="${i}" aria-pressed="${F.coude===i}">${t}</button>`).join('')}</div>${F.dos===2?'<p class="sm">Ne fais que ce qui ne réveille pas la douleur. Appelle le 15 ou le 112 si tu as une perte de force dans une jambe, un engourdissement entre les jambes ou du mal à uriner. Consulte vite en cas de fièvre ou après une chute.</p>':F.dos?'<p class="sm dim">Séance allégée : pas de charge pour les jambes, et des étirements doux.</p>':''}${F.coude&&F.dos!==2?'<p class="sm dim">Coude ménagé : suspension avec appui, pas de tirage lourd ni de poussée.</p>':''}</div>`;
function vJour(){
 const s=skill('traction'),x=nowStep(s),i=s.steps.indexOf(x)+1,n=next(),home=PLANS[n.k].home||ui.home,L=build(n.k,home),won=got('tr-une');
 const when=n.i===0?'Aujourd’hui':n.i===1?'Demain':cap(fd(n.d,{weekday:'long',day:'numeric',month:'long'})),W=poids(),last=W.at(-1),goal=docs.reglages?.objectif,cap90=docs.reglages?.cap,w0=monday(),F=forme();
 const f=focus(),fx=nowStep(f);
 const guide=ready&&!docs.reglages?.guide,rd=all('routine').some(r=>r.date===ymd()),nm=F.dos===2?'Séance douce':PLANS[n.k].n;
 return `${guide?`<section class="next guide"><h2>Comment ça marche</h2><ol><li><b>Dis comment tu vas.</b> La séance s’adapte à ton dos et à ton coude.</li><li><b>Appuie sur « Commencer ».</b> L’appli te montre un exercice à la fois. Tu coches chaque série faite.</li><li><b>Appuie sur « J’y arrive »</b> quand tu réussis une position. Tu passes alors à la suivante.</li></ol><button id="guide" data-guide="1">J’ai compris</button></section>`:''}
 <section class="next"><div><p class="cu">${when}, ${home?'à la maison':PLANS[n.k].h}</p><h1>${nm}</h1><p class="dim">${L.length} exercices, environ ${mins(L)} min</p></div>
 ${bilan(F)}
 ${PLANS[n.k].home?'':`<div><p>Où t’entraînes-tu ?</p><div class="seg"><button id="aSalle" data-home="0" aria-pressed="${!home}">À la salle</button><button id="aMaison" data-home="1" aria-pressed="${!!home}">À la maison</button></div>${!home&&!gear(0).length?'<p class="sm dim" style="margin-top:10px">Une fois sur place, <a class="cu" href="#salle">coche les machines que tu vois</a>. En attendant, voici une séance sans machine.</p>':''}</div>`}
 <button class="go wide" id="go" data-go="${n.k}" data-h="${home?1:0}">${cur?'Reprendre la séance en cours':'Commencer'}</button>
 <details id="exos"><summary>Voir les exercices</summary><ul class="exo">${L.map(e=>`<li>${e.pose?fig(e.pose,{label:e.n}):''}<div><h3>${esc(e.n)}</h3><p class="cu sm">${dose(e.d)}</p><p class="sm dim">${esc(e.how)}</p></div></li>`).join('')}</ul></details></section>
 <section class="next"><div><h2 style="margin:0">Réveil du dos</h2><p class="dim">${mins(build('R',1))} minutes le matin, avant de porter du lourd, pour ne pas démarrer à froid.</p></div>${rd?'<p class="cu">Fait aujourd’hui</p>':cur?'':'<button id="rdos" data-go="R" data-h="1">Faire le réveil du dos</button>'}</section>
 <section class="hero">${fig(x.pose,{label:x.n,min:175})}<h2>${won?'Première traction acquise':'Ton objectif : une traction'}</h2><p>${won?'Bravo, c’est ta première traction.':`Étape ${i} sur ${s.steps.length}, ${esc(x.n.toLowerCase())}. À réussir : ${esc(x.ok)}.`}</p>${rungs(s)}<p><a class="cu" href="#c-traction">Voir toutes les étapes</a></p></section>
 <div class="cols"><section><h2>Ta semaine</h2><ul class="lst">${['A','B','C'].map(k=>{const d=add(w0,(pday(k)+6)%7),ok=seances().some(s=>s.plan===k&&s.date>=ymd(w0));return `<li><span><b>${PLANS[k].n}</b><br><span class="dim sm">${cap(fd(d,{weekday:'long',day:'numeric'}))}, ${PLANS[k].h}</span></span>${ok?'<span class="cu">Faite</span>':`<button data-go="${k}" data-h="${PLANS[k].home?1:0}">Lancer</button>`}</li>`}).join('')}</ul></section>
 <section><h2>Poids</h2>${last?`<div class="big">${fr(last.kg)}<small> kg</small></div><p>${goal?(last.kg>goal?`Encore ${fr(last.kg-goal)} kg jusqu’à ${fr(goal)} kg.`:'Objectif atteint.'):''}</p>`:'<p class="dim">Aucune pesée pour l’instant.</p>'}${last&&cap90&&last.kg>cap90?`<p class="cu">Premier cap : ${fr(cap90)} kg, plus que ${fr(last.kg-cap90)} kg.</p>`:''}<p><a class="cu" href="#progres">Noter mon poids</a></p>
 <h2>Souplesse du moment</h2><p><b>${esc(f.n)}</b>, étape ${f.steps.indexOf(fx)+1} sur ${f.steps.length} : ${esc(fx.n.toLowerCase())}.</p><p><a class="cu" href="#c-${f.id}">Ouvrir la figure</a></p></section></div>${docs.reglages?.guide?'<button class="txt" id="guide" data-guide="0">Revoir comment ça marche</button>':''}`;
}
const vComp=()=>`<h1>Compétences</h1><p class="dim">Chaque figure se remplit de cuivre à mesure que tu valides ses étapes.</p>${CATS.map(c=>{const L=SKILLS.filter(s=>s.cat===c.id);return `<h2>${c.n}</h2><div class="grid">${L.map(s=>`<a class="sk" href="#c-${s.id}">${fig(s.steps.at(-1).pose,{dull:!nOk(s),label:s.n})}<h3>${esc(s.n)}</h3>${rungs(s)}<span class="dim sm">${nOk(s)===s.steps.length?'Acquis':`${nOk(s)} sur ${s.steps.length} étapes`}</span></a>`).join('')}</div>`}).join('')}`;
function vSkill(s){
 const n=nowStep(s),isF=s===focus();
 return `<a class="back" href="#competences">Toutes les compétences</a><h1>${esc(s.n)}</h1><p>${esc(s.why)}</p>${s.cat==='souplesse'?`<p class="sm dim">Échauffe-toi 5 minutes avant. Tu dois sentir un étirement, jamais une douleur vive.</p><button id="focus" data-focus="${s.id}" ${isF?'disabled':''}>${isF?'Travaillée à chaque séance':'Travailler à chaque séance'}</button>`:''}${s.warn?`<p class="sm warn">${esc(s.warn)}</p>`:''}${s.id==='traction'?'<p class="sm dim">Avant de te suspendre chez toi, vérifie que ta barre est bien fixée et prévue pour ton poids.</p>':''}
 <ol>${s.steps.map((x,i)=>{const ok=docs['acquis-'+x.id];return `<li class="st ${x===n&&!ok?'now':''}">${fig(x.pose,{dull:!ok&&x!==n,label:x.n})}<div>${x===n&&!ok?'<span class="chip">Étape en cours</span>':''}<h3>${i+1}. ${esc(x.n)}</h3><p>${esc(x.how)}</p><p class="dim sm">Entraînement : ${dose(x.d)}<br>Acquis quand : ${esc(x.ok)}</p><button id="ok-${x.id}" class="${ok?'on':''}" aria-pressed="${!!ok}" data-ok="${x.id}">${ok?'Acquis le '+fd(day(ok.date)):'J’y arrive, acquis'}</button></div></li>`}).join('')}</ol>`;
}
function records(){
 const R={};for(const s of[...seances()].reverse())for(const e of s.items||[]){const kg=e.sets.map(x=>x.kg).filter(x=>x>0),v=kg.length?(e.less?Math.min(...kg):Math.max(...kg)):Math.max(...e.sets.map(x=>x.r||0)),u=kg.length?(e.less?'kg d’aide':'kg'):e.u;if(!v||e.u==='min')continue;const k=e.k+(kg.length?'k':'r'),r=R[k]??={n:e.n,u,first:v,best:v};r.best=e.less&&kg.length?Math.min(r.best,v):Math.max(r.best,v)}
 return Object.values(R);
}
const SAUVE='<h2>Sauvegarde</h2><p class="dim">Ton suivi est enregistré sur ce téléphone uniquement. Garde une copie de temps en temps, surtout avant de changer de téléphone.</p><div class="row" style="justify-content:start;flex-wrap:wrap"><button id="exporter" data-exp="1">Créer une copie</button><button id="importer" data-imp="1">Reprendre une copie</button></div>';
function vProg(){
 const W=poids(),r=docs.reglages||{},last=W.at(-1),S=seances(),R=records(),w0=monday();
 if(ready&&!r.objectif)return `<h1>Progrès</h1><p>Indique ton point de départ et ton objectif pour lancer le suivi.</p><form id="fDep"><label>Poids actuel (kg)<input id="dep" inputmode="decimal" required></label><label>Objectif (kg)<input id="obj" inputmode="decimal" required></label><label>Premier cap (kg), facultatif<input id="cap" inputmode="decimal"></label><button class="go">Enregistrer</button></form>${SAUVE}`;
 const left=last&&r.objectif?last.kg-r.objectif:0;
 return `<h1>Progrès</h1><div class="cols"><section><h2>Poids</h2>${last?`<div class="big">${fr(last.kg)}<small> kg</small></div><p>${left>0?`Objectif ${fr(r.objectif)} kg. À 0,5 kg par semaine, tu y es vers le ${fd(add(day(last.date),Math.ceil(left*14)),{day:'numeric',month:'long',year:'numeric'})}.`:'Objectif atteint.'}</p>`:''}<svg id="courbe" role="img" aria-label="Courbe de poids"></svg>
 <form id="fPoids"><label>Poids du jour (kg)<input id="kg" inputmode="decimal" value="${esc(ui.kg||'')}" required></label><button class="go">Noter</button></form><p class="sm dim">Une pesée par semaine suffit, le matin, dans les mêmes conditions. L’alimentation compte autant que les séances.</p>
 ${W.length?`<details id="pesees"><summary class="dim" style="padding:12px 0">Toutes les pesées</summary><ul class="lst">${[...W].reverse().map(p=>`<li><span>${fd(day(p.date),{day:'numeric',month:'long',year:'numeric'})}</span><b class="num">${fr(p.kg)} kg</b><button class="txt" data-del="${esc(p.id)}">Supprimer</button></li>`).join('')}</ul></details>`:''}</section>
 <section><h2>Régularité</h2><div class="wk">${[7,6,5,4,3,2,1,0].map(i=>{const a=ymd(add(w0,-7*i)),b=ymd(add(w0,-7*i+7)),n=S.filter(s=>s.date>=a&&s.date<b).length;return `<div role="img" aria-label="Semaine du ${fd(day(a))} : ${n} sur 3">${[2,1,0].map(j=>`<i class="${n>j?'ok':''}"></i>`).join('')}${day(a).getDate()}/${day(a).getMonth()+1}</div>`}).join('')}</div><p class="sm dim">Trois séances par semaine, sur huit semaines.</p>
 <h2>Dos et coude</h2><ul class="lst">${[['Dos bloqué',x=>x.dos===2],['Dos raide',x=>x.dos===1],['Coude sensible',x=>x.coude===1]].map(([t,q])=>`<li><span>${t}</span><b class="num">${all('forme').filter(x=>x.date>=ymd(add(new Date(),-29))&&q(x)).length} j</b></li>`).join('')}</ul><p class="sm dim">Jours notés à l’accueil, sur les 30 derniers jours.</p>
 <h2>Compétences acquises</h2><ul class="lst">${CATS.map(c=>{const L=SKILLS.filter(s=>s.cat===c.id);return `<li><span>${c.n}</span><b class="num">${L.reduce((n,s)=>n+nOk(s),0)} sur ${L.reduce((n,s)=>n+s.steps.length,0)} étapes</b></li>`}).join('')}</ul></section></div>
 <h2>Records</h2>${R.length?`<ul class="lst">${R.map(x=>`<li><span>${esc(x.n)}${x.first!==x.best?`<br><span class="dim sm">Départ : ${fr(x.first)} ${esc(x.u)}</span>`:''}</span><b class="cu num">${fr(x.best)} ${esc(x.u)}</b></li>`).join('')}</ul>`:'<p class="dim">Tes meilleures charges et tes meilleurs temps apparaîtront après ta première séance.</p>'}
 ${S.length?`<h2>Séances</h2><ul class="lst">${S.map(s=>`<li><span><b>${esc(s.n)}</b><br><span class="dim sm">${fd(day(s.date),{weekday:'long',day:'numeric',month:'long'})}, ${esc(s.min)} min${s.feel?', '+esc(s.feel.toLowerCase()):''}</span>${s.note?`<br><span class="sm">${esc(s.note)}</span>`:''}</span><button class="txt" data-del="${esc(s.id)}">Supprimer</button></li>`).join('')}</ul>`:''}${SAUVE}`;
}
const vSalle=()=>{const h=ui.eq||0,g=gear(h);return `<h1>Matériel</h1><p class="dim">Coche ce qui est disponible. Les exercices de tes séances s’adaptent tout de suite.</p><div class="seg" style="margin:18px 0"><button id="eqS" data-eq="0" aria-pressed="${!h}">Ma salle</button><button id="eqM" data-eq="1" aria-pressed="${!!h}">Chez moi</button></div>${EQUIP.map(([n,L])=>`<h2 style="margin-top:26px">${n}</h2><div class="eq">${L.map(([k,t])=>`<button id="q-${k}" data-tool="${k}" aria-pressed="${g.includes(k)}">${t}</button>`).join('')}</div>`).join('')}
<h2>Jour de la séance maison</h2><div class="eq">${[1,2,4,6,0].map(d=>`<button id="j-${d}" data-jour="${d}" aria-pressed="${homeDay()===d}">${['Dimanche','Lundi','Mardi','','Jeudi','','Samedi'][d]}</button>`).join('')}</div>`};
function courbe(){
 const el=$('#courbe');if(!el)return;const W=poids(),r=docs.reglages||{};if(!W.length){el.style.display='none';return}
 const w=el.clientWidth,h=230,g=r.objectif,ks=W.map(p=>p.kg).concat(g||[]),lo=Math.min(...ks)-1,hi=Math.max(...ks)+1,t0=+day(W[0].date),t1=Math.max(+day(W.at(-1).date),t0+28*864e5);
 const X=t=>40+(t-t0)/(t1-t0)*(w-56),Y=k=>16+(hi-k)/(hi-lo)*(h-46),P=W.map(p=>[X(+day(p.date)),Y(p.kg)]),T=(x,y,s,c,a='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="13" text-anchor="${a}">${esc(s)}</text>`;
 el.setAttribute('viewBox',`0 0 ${w} ${h}`);
 el.innerHTML=(g?`<path d="M40 ${Y(g)}H${w}" stroke="#8a7a70" stroke-dasharray="4 5"/>`+T(34,Y(g)+4,fr(g),'#ab988b','end')+T(w-2,Y(g)-7,'Objectif','#ab988b','end'):'')+T(34,Y(W[0].kg)+4,fr(W[0].kg),'#ab988b','end')+`<path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#d98a5b" stroke-width="3" stroke-linejoin="round"/>`+P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===P.length-1?6:3.5}" fill="#f3b48a"/>`).join('')+T(40,h-4,fd(new Date(t0),{day:'numeric',month:'short'}),'#ab988b')+T(w-2,h-4,fd(new Date(t1),{day:'numeric',month:'short'}),'#ab988b','end');
}
function render(){
 if(vue.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){dirty=true;return}
 dirty=false;const h=location.hash.slice(1),s=h.startsWith('c-')&&skill(h.slice(2)),fid=vue.contains(document.activeElement)?document.activeElement.id:'',open=$('details')?.open&&$('details').id;
 vue.innerHTML=s?vSkill(s):h==='competences'?vComp():h==='progres'?vProg():h==='salle'?vSalle():vJour();
 const tab=s?'competences':['competences','progres','salle'].includes(h)?h:'aujourdhui';
 document.querySelectorAll('nav a').forEach(a=>a.hash.slice(1)===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(open&&$('details')?.id===open)$('details').open=true;if(fid)document.getElementById(fid)?.focus({preventScroll:true});courbe();
}
addEventListener('hashchange',()=>{document.activeElement?.blur();render();scrollTo(0,0)});
addEventListener('resize',courbe);
vue.addEventListener('focusout',()=>setTimeout(()=>dirty&&render(),150));
vue.addEventListener('input',e=>{if(e.target.id==='kg')ui.kg=e.target.value});
const acquis=async(id,f)=>{const was=got(id);if(await put('acquis-'+id,was?null:{type:'acquis',step:id,date:ymd()})){toast(was?'Remis à travailler':'Acquis. Bravo !');f?.()}};
vue.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.home){ui.home=+d.home;render()}
 else if(d.go)ouvrir(d.go,+d.h);
 else if(d.guide)put('reglages',{...docs.reglages,type:'reglages',guide:+d.guide});
 else if(d.ok)acquis(d.ok);
 else if(d.focus)put('reglages',{...docs.reglages,type:'reglages',focus:d.focus});
 else if(d.dos||d.coude)put('forme-'+ymd(),{type:'forme',date:ymd(),...{dos:forme().dos,coude:forme().coude},...(d.dos?{dos:+d.dos}:{coude:+d.coude})});
 else if(d.exp){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cuivre:1,docs})],{type:'application/json'}));a.download='cuivre-'+ymd()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Copie dans tes téléchargements')}
 else if(d.imp){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(j.cuivre!==1||!j.docs||typeof j.docs!=='object')throw 0;const m={...docs,...j.docs};localStorage.setItem('cuivre-docs',JSON.stringify(m));docs=m;render();toast('Copie reprise')}catch{toast('Ce fichier n’est pas une copie de Cuivre')}};f.click()}
 else if(d.eq){ui.eq=+d.eq;render()}
 else if(d.jour)put('reglages',{...docs.reglages,type:'reglages',jourMaison:+d.jour});
 else if(d.tool){const h=ui.eq||0,g=gear(h);put(h?'materiel-maison':'materiel-salle',{type:'materiel',items:g.includes(d.tool)?g.filter(x=>x!==d.tool):[...g,d.tool]})}
 else if(d.del){if(b.dataset.sure)put(d.del,null);else{b.dataset.sure=1;b.textContent='Confirmer ?'}}
});
vue.addEventListener('submit',async e=>{
 e.preventDefault();const ok=k=>k>=30&&k<=300;
 if(e.target.id==='fPoids'){const k=num($('#kg').value);if(!ok(k))return toast('Entre un poids en kg, par exemple 93,5');document.activeElement.blur();if(await put('poids-'+ymd(),{type:'poids',kg:k,date:ymd()})){ui.kg='';render();toast('Poids noté')}}
 else{const a=num($('#dep').value),b=num($('#obj').value),cp=num($('#cap').value);if(!ok(a)||!ok(b))return toast('Entre deux poids en kg');document.activeElement.blur();if(await put('poids-'+ymd(),{type:'poids',kg:a,date:ymd()}))put('reglages',{...docs.reglages,type:'reglages',objectif:b,...(ok(cp)?{cap:cp}:{})})}
});

// ---- Installation
let inst;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;$('#installer').hidden=false});
$('#installer').addEventListener('click',async()=>{if(!inst)return;inst.prompt();await inst.userChoice;inst=null;$('#installer').hidden=true});
addEventListener('appinstalled',()=>{$('#installer').hidden=true});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

// ---- Séance guidée
const lastOf=k=>{for(const s of seances()){const e=(s.items||[]).find(x=>x.k===k);if(e)return{...e,date:s.date}}};
function ouvrir(k,h){
 if(!cur){if(!ready)return toast('Tes données se chargent encore');
  cur={plan:k,n:k!=='R'&&forme().dos===2?'Séance douce':PLANS[k].n,home:h,t:Date.now(),i:0,feel:'',note:'',ex:build(k,h).map(e=>{const l=lastOf(e.k);return{...e,sets:Array.from({length:e.d[0]},(_,i)=>({r:String(e.d[1]),kg:l?.sets[i]?.kg!=null?fr(l.sets[i].kg):'',ok:false}))}})}}
 save();showS();
}
const save=()=>ls.set('cuivre-seance',cur);
const clock=s=>Math.floor(s/60)+':'+p2(s%60);
function showS(){
 sea.hidden=false;document.body.style.overflow='hidden';
 const c=cur,e=c.ex[c.i],bar=`<div class="row"><span class="dim">${c.n||PLANS[c.plan].n}</span><button class="txt" data-a="close">Mettre en pause</button></div><div class="rungs">${c.ex.map((x,i)=>`<i class="${x.sets.every(s=>s.ok)?'ok':i===c.i?'now':''}"></i>`).join('')}</div>`;
 if(!e){sea.innerHTML=`<div>${bar}<h1>Séance terminée</h1><p>${c.ex.reduce((n,x)=>n+x.sets.filter(s=>s.ok).length,0)} séries validées. Comment c’était ?</p><div class="pick">${['Facile','Juste bien','Difficile'].map(f=>`<button data-feel="${f}" aria-pressed="${c.feel===f}">${f}</button>`).join('')}</div><label>Une note pour la prochaine fois<textarea id="note" rows="3">${esc(c.note)}</textarea></label><div class="foot"><div class="row"><button data-a="prev">Retour</button><button class="go" data-a="fin">Enregistrer</button></div><button class="txt wide" data-a="drop">Abandonner sans enregistrer</button></div></div>`;return}
 const l=lastOf(e.k),u=e.d[2],timed=/^s|min/.test(u),ul=u.replace(/^s(?=\/|$)/,'secondes').replace('/',' par ');
 sea.innerHTML=`<div>${bar}${e.pose?`<div class="fg">${fig(e.pose,{label:e.n})}</div>`:''}<h1>${esc(e.n)}</h1><p class="cu">${dose(e.d)}</p><p>${esc(e.how)}</p>${l?`<p class="dim sm">Le ${fd(day(l.date))} : ${l.sets.map(s=>(s.kg!=null?fr(s.kg)+' kg × ':'')+fr(s.r||0)).join(', ')} ${esc(ul)}</p>`:''}
 <div style="margin:10px 0">${e.sets.map((s,i)=>`<div class="set ${e.kg?'':'nokg'}"><span>Série ${i+1}</span>${e.kg?`<label>kg<input id="kg-${i}" data-f="kg" data-i="${i}" inputmode="decimal" value="${esc(s.kg)}"></label>`:''}<label>${esc(ul)}<input id="r-${i}" data-f="r" data-i="${i}" inputmode="decimal" value="${esc(s.r)}"></label><button data-set="${i}" class="${s.ok?'on':''}" aria-pressed="${s.ok}" aria-label="Valider la série ${i+1}">✓</button></div>`).join('')}</div>
 ${timed?'<button data-a="chrono">Lancer le chrono</button>':''}${e.step?`<p class="dim sm" style="margin-top:14px">Acquis quand : ${esc(e.ok)}</p><button data-acq="${e.step}" aria-pressed="${got(e.step)}">${got(e.step)?'Étape acquise':'J’y arrive, étape acquise'}</button>`:''}
 <div class="foot"><div class="tm" id="tm" hidden><b></b><button data-a="plus">+15 s</button><button data-a="stop">Passer</button></div><div class="row">${c.i?'<button data-a="prev">Précédent</button>':''}<button class="go" data-a="next">${c.i===c.ex.length-1?'Terminer':'Suivant'}</button></div></div></div>`;
 tick();
}
function tick(){const t=$('#tm');if(!t)return;if(!timer){t.hidden=true;return}const s=Math.ceil((timer.end-Date.now())/1000);t.hidden=false;t.querySelector('b').textContent=s>0?`${timer.n} ${clock(s)}`:timer.n==='Repos'?'C’est reparti':'Terminé';if(s<=0&&!timer.fin){timer.fin=1;navigator.vibrate?.(300)}if(s<-5){timer=null;t.hidden=true}}
setInterval(tick,250);
sea.addEventListener('input',e=>{const d=e.target.dataset;if(d.f)cur.ex[cur.i].sets[d.i][d.f]=e.target.value;if(e.target.id==='note')cur.note=e.target.value;save()});
const closeS=()=>{sea.hidden=true;document.body.style.overflow='';render()};
sea.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset,e=cur.ex[cur.i],keep=()=>{const y=sea.scrollTop;showS();sea.scrollTop=y};
 if(d.set){const s=e.sets[d.set];s.ok=!s.ok;if(s.ok){const n=e.sets[+d.set+1];if(n&&e.kg&&!n.kg)n.kg=s.kg;timer=e.rest?{n:'Repos',end:Date.now()+e.rest*1000}:null}save();keep()}
 else if(d.acq)acquis(d.acq,keep);
 else if(d.feel){cur.feel=d.feel;save();keep()}
 else if(d.a==='chrono'){const s=e.sets.find(s=>!s.ok)||e.sets[0];timer={n:'Tiens',end:Date.now()+(num(s.r)||e.d[1])*(e.d[2]==='min'?60:1)*1000};if(e.d[2]==='min')timer.n='Reste';tick()}
 else if(d.a==='plus'){if(timer){timer.end=Math.max(timer.end,Date.now())+15000;timer.fin=0;tick()}}
 else if(d.a==='stop'){timer=null;tick()}
 else if(d.a==='close')closeS();
 else if(d.a==='next'||d.a==='prev'){cur.i+=d.a==='next'?1:-1;timer=null;save();showS();sea.scrollTop=0}
 else if(d.a==='drop'){if(!d.sure){b.dataset.sure=1;b.textContent='Confirmer l’abandon ?';return}cur=null;save();closeS()}
 else if(d.a==='fin'){
  const items=cur.ex.map(x=>({k:x.k,n:x.n,u:x.d[2],...(x.less?{less:1}:{}),sets:x.sets.filter(s=>s.ok).map(s=>{const k=x.kg?num(s.kg):null;return{r:num(s.r)||0,...(k!=null?{kg:k}:{})}})})).filter(x=>x.sets.length);
  if(!items.length)return toast('Valide au moins une série');
  b.disabled=true;const o={type:cur.plan==='R'?'routine':'seance',plan:cur.plan,n:cur.n||PLANS[cur.plan].n,home:cur.home?1:0,t:cur.t,date:ymd(new Date(cur.t)),min:Math.min(180,Math.max(1,Math.round((Date.now()-cur.t)/6e4))),feel:cur.feel,note:cur.note.trim(),items};
  if(await put('seance-'+cur.t,o)){cur=null;save();closeS();toast('Séance enregistrée')}else b.disabled=false}
});
window.claude?.hot?.snapshot?.(()=>({ui,open:!sea.hidden}));
const boot=d=>{ui=d?.ui||{};render();if(d?.open&&cur)showS();start()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
