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
const forme=()=>docs['forme-'+ymd()]||{dos:0,coude:0};
// Une seule figure active par parcours : la première qui n'est pas maîtrisée.
const path=c=>SKILLS.filter(s=>s.cat===c),fini=s=>nOk(s)===s.steps.length,active=c=>path(c).find(s=>!fini(s))||path(c).at(-1),libre=s=>fini(s)||s===active(s.cat);
const barre=x=>(POSES[x.pose].p||[]).some(p=>p==='bar'||p==='rail');
const gear=h=>docs[h?'materiel-maison':'materiel-salle']?.items||(h?['barre']:[]);
const rest=(x,u)=>u==='min'?(x.d[0]>1?60:0):/^s/.test(u)?30:x?.kg?90:60;
const restSk=(s,x)=>s.cat==='souplesse'?20:x.id==='tr-une'||s.id==='front'||s.id==='muscle'||s.id==='vingt'?120:s.id==='traction'||s.id==='atr'?90:60;
const duree=t=>t<60?t+' s':Math.floor(t/60)+' min'+(t%60?' '+t%60:'');
const reps=e=>!e.d[2].startsWith('reps')||e.d[1]===1?'':['tr-negative','at-libre'].includes(e.k||e.id)?'Entre deux reps : quelques secondes, le temps de te replacer.':'Entre deux reps : pas de pause, enchaîne calmement.';
const pause=e=>e.rest&&e.d[0]>1?`Repos : ${duree(e.rest)} entre les séries`:'';
const exSkill=s=>{const x=nowStep(s);return{k:x.id,n:x.n,d:x.d,how:x.how,pose:x.pose,step:x.id,ok:x.ok,rest:restSk(s,x)}};
function build(key,home){
 const g=gear(home),used=new Set(),out=[],F=key==='R'?{}:forme();
 let list=PLANS[key].list;
 if(F.dos===2)list=['marchedouce','mobdos','genoux','pontdoux'];
 else{if(F.dos===1)list=list.map(s=>s==='jambes'?'pontdoux':s).filter(s=>s!=='arriere'&&s!=='@lsit');if(F.coude)list=list.filter(s=>!['tirage','pousse','@pompe'].includes(s))}
 for(const s of list){
  let e;
  if(s[0]==='@'){
   let sk=s==='@focus'?active('souplesse'):s==='@cali'?active('cali'):skill(s.slice(1));
   // Gainage : l'étape de renfort du parcours Dos, même si l'étirement de départ n'est pas encore coché.
   if(s==='@gainage'){const d=skill('dos'),i=Math.max(1,d.steps.indexOf(nowStep(d))),x=d.steps[i];e={...exSkill(d),k:x.id,n:x.n,d:x.d,how:x.how,pose:x.pose,ok:x.ok,step:got(d.steps[0].id)?x.id:null};if(!used.has(e.k)){used.add(e.k);out.push(e)}continue}
   if(s==='@focus'&&F.dos&&sk.warn)sk=skill('squat');
   if(barre(nowStep(sk))&&!g.includes('barre'))continue;
   if(s==='@cali'&&!['traction','lsit'].includes(sk.id)&&(F.coude||F.dos))continue;
   if(s==='@cali'&&sk.id==='lsit'&&F.dos)continue;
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
function next(K=['A','B','C']){const S=seances(),t=new Date();for(let i=0;i<14;i++){const d=add(t,i),k=K.find(k=>pday(k)===d.getDay());if(k&&!S.some(s=>s.plan===k&&s.date===ymd(d)))return{k,d,i}}return{k:K[0],d:t,i:0}}
const lieuDuJour=()=>next().k==='C'?'maison':'salle';
const poids=()=>all('poids').sort((a,b)=>a.date<b.date?-1:1);
const rungs=s=>`<div class="rungs" aria-hidden="true">${s.steps.map(x=>`<i class="${got(x.id)?'ok':x===nowStep(s)?'now':''}"></i>`).join('')}</div>`;

// ---- Vues
const bilan=F=>`<div><p>Ton dos aujourd’hui</p><div class="pick p0">${['Bien','Raide','Bloqué'].map((t,i)=>`<button id="d-${i}" data-dos="${i}" aria-pressed="${F.dos===i}">${t}</button>`).join('')}</div><p>Ton coude</p><div class="pick p0 two">${['Bien','Sensible'].map((t,i)=>`<button id="e-${i}" data-coude="${i}" aria-pressed="${F.coude===i}">${t}</button>`).join('')}</div>${F.dos===2?'<p class="sm">Ne fais que ce qui ne réveille pas la douleur. Appelle le 15 ou le 112 si tu as une perte de force dans une jambe, un engourdissement entre les jambes ou du mal à uriner. Consulte vite en cas de fièvre ou après une chute.</p>':F.dos?'<p class="sm dim">Séance allégée : pas de charge pour les jambes, et des étirements doux.</p>':''}${F.coude&&F.dos!==2?'<p class="sm dim">Coude ménagé : suspension avec appui, pas de tirage lourd ni de poussée.</p>':''}</div>`;
const etapes=s=>`${nOk(s)} sur ${s.steps.length} étapes`;
function vLieu(m){
 const s=active('cali'),x=nowStep(s),f=active('souplesse'),n=next(m?['C']:['A','B']),P=PLANS[n.k],w0=monday(),nb=gear(m).length,rd=all('routine').some(r=>r.date===ymd());
 const when=n.i===0?'aujourd’hui':n.i===1?'demain':fd(n.d,{weekday:'long',day:'numeric',month:'long'}),jour=k=>cap(fd(add(w0,(pday(k)+6)%7),{weekday:'long',day:'numeric'}));
 const li=(id,a,h,p,fin='')=>`<li><${a} id="${id}"><span><b>${h}</b><br><span class="dim sm">${p}</span></span>${fin}</${a.split(' ')[0]}></li>`;
 const seance=(k,p)=>{const c=seances().filter(s=>s.plan===k&&s.date>=ymd(w0)).length,ok=c?`<span class="cu fin">${c>1?'Faite '+c+' fois':'Faite'}</span>`:'';return li('w-'+k,cur?'div':`button data-pre="${k}" data-h="${m}"`,PLANS[k].n,p,ok)};
 const go=cur?`<button class="go wide" id="go" data-rep="1">Reprendre la séance en cours</button><p class="dim sm c">${esc(cur.n||PLANS[cur.plan].n)}, ${cur.home?'à la maison':'à la salle'}</p>`:`<button class="go wide" id="go" data-pre="${n.k}" data-h="${m}">Commencer ma séance</button><p class="dim sm c">${m?P.n+', prévue '+when:'Prévue '+when+', '+P.h}</p>`;
 if(!m)return `<h1 class="lieu">À la salle</h1><div class="hero">${fig(P.pose,{label:P.n,min:175})}<span class="dim">Ta prochaine séance</span><h2>${P.n}</h2><span>Machines, charges et gainage</span></div>${go}
 <h2>Séances de la semaine</h2><ul class="lst menu">${['A','B'].map(k=>seance(k,jour(k)+', '+PLANS[k].h)).join('')}</ul>
 <h2>Matériel</h2><ul class="lst menu">${li('mat','a href="#materiel-salle"','Les machines de ma salle',nb?nb+(nb>1?' éléments cochés':' élément coché'):'Coche ce que tu vois sur place')}</ul>`;
 return `<h1 class="lieu">À la maison</h1><a class="hero" href="#f-${s.id}">${fig(x.pose,{label:x.n,min:175})}<span class="dim">Ta figure en cours</span><h2>${esc(s.n)}</h2><span>${fini(s)?'Maîtrisée':'Étape '+(s.steps.indexOf(x)+1)+' : '+esc(x.n.toLowerCase())}</span>${rungs(s)}</a>${go}
 <h2>Mes séances maison</h2><ul class="lst menu">${seance('C',jour('C')+', et un autre jour si tu peux')}${seance('S','En cours : '+esc(f.n.toLowerCase()))}${li('rdos',cur?'div':'button data-go="R" data-h="1"','Réveil du dos','Le matin, avant de porter du lourd',rd?'<span class="cu fin">Fait</span>':'')}</ul>
 <h2>Si tu ne peux pas aller à la salle</h2><ul class="lst menu">${seance('A','Version maison')+seance('B','Version maison')}</ul>
 <h2>Matériel</h2><ul class="lst menu">${li('mat','a href="#materiel-maison"','Ce que j’ai chez moi',nb?nb+(nb>1?' éléments cochés':' élément coché'):'Rien de coché')}</ul>`;
}
function vComp(){
 const c=ui.cat||'cali',L=path(c),a=active(c);
 return `<h1>Figures</h1><div class="seg tri">${CATS.map(x=>`<button id="t-${x.id}" data-cat="${x.id}" aria-pressed="${x.id===c}">${x.n}</button>`).join('')}</div><p class="dim">Une figure à la fois. La suivante se débloque quand tu maîtrises celle-ci.</p>
 <ol class="path">${L.map((s,i)=>{const f=fini(s),on=s===a&&!f;return `<li class="${f?'ok':on?'on':'non'}"><a href="#f-${s.id}">${fig((on?nowStep(s):s.steps.at(-1)).pose,{dull:!f&&!on,label:s.n})}<span><b>${esc(s.n)}</b><br><span class="sm ${on?'cu':'dim'}">${f?'Maîtrisée':on?'En cours, '+etapes(s):nOk(s)?'Verrouillée, déjà '+etapes(s):'Verrouillée'}</span>${on?rungs(s):''}</span></a></li>`}).join('')}</ol>`;
}
function vSkill(s){
 const n=s.steps.indexOf(nowStep(s)),i=Math.min(s.steps.length-1,Math.max(0,ui.fig===s.id&&ui.pas!=null?ui.pas:n)),x=s.steps[i],ok=docs['acquis-'+x.id],L=path(s.cat),av=L[L.indexOf(s)-1],op=libre(s),suiv=L[L.indexOf(s)+1];
 return `<div class="fighead"><h1>${esc(s.n)}</h1><p class="dim">Étape ${i+1} sur ${s.steps.length}</p></div>
 <div class="stage" id="stage"><button class="ar" id="prec" data-pas="${i-1}" ${i?'':'disabled'} aria-label="Étape précédente">${FL(1)}</button>${fig(x.pose,{dull:!ok&&(!op||i>n),label:x.n,min:165})}<button class="ar" id="suiv" data-pas="${i+1}" ${i<s.steps.length-1?'':'disabled'} aria-label="Étape suivante">${FL(0)}</button></div>${rungs(s)}
 <h2>${esc(x.n)}</h2><p>${esc(x.how)}</p><dl><div><dt>Entraînement</dt><dd>${dose(x.d)}</dd></div><div><dt>Repos</dt><dd>${duree(restSk(s,x))} entre les séries${reps(x)?`<br><span class="sm dim">${reps(x)}</span>`:''}</dd></div><div><dt>Maîtrisée quand</dt><dd>${esc(x.ok)}</dd></div></dl>
 ${ok?`<p class="cu">Maîtrisée le ${fd(day(ok.date))}</p>${fini(s)&&suiv&&!fini(suiv)?`<a class="btn go wide" href="#f-${suiv.id}">Figure suivante : ${esc(suiv.n)}</a>`:i<s.steps.length-1?`<button class="go wide" id="cont" data-pas="${i+1}">Étape suivante</button>`:''}<button class="txt" id="ann" data-ok="${x.id}">Annuler cette étape</button>`
 :!op?`<p class="warn">Débloquée quand tu maîtrises « ${esc(av.n)} ».</p>`:i>n?`<p class="warn">D’abord : ${esc(s.steps[n].n.toLowerCase())}.</p><button class="wide" id="cont" data-pas="${n}">Revenir à mon étape</button>`:`<button class="go wide" id="yes" data-ok="${x.id}">J’y arrive</button>`}
 ${s.warn?`<p class="sm warn">${esc(s.warn)}</p>`:''}${s.id==='traction'?'<p class="sm dim">Avant de te suspendre chez toi, vérifie que ta barre est bien fixée et prévue pour ton poids.</p>':''}${s.cat==='souplesse'?'<p class="sm dim">Échauffe-toi 5 minutes avant. Tu dois sentir un étirement, jamais une douleur vive.</p>':''}`;
}
const FL=g=>`<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="${g?'M15 4l-8 8 8 8':'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
 <section><h2>Régularité</h2><div class="wk">${[7,6,5,4,3,2,1,0].map(i=>{const a=ymd(add(w0,-7*i)),b=ymd(add(w0,-7*i+7)),n=S.filter(s=>s.plan!=='S'&&s.date>=a&&s.date<b).length;return `<div role="img" aria-label="Semaine du ${fd(day(a))} : ${n} sur 3">${[2,1,0].map(j=>`<i class="${n>j?'ok':''}"></i>`).join('')}${day(a).getDate()}/${day(a).getMonth()+1}</div>`}).join('')}</div><p class="sm dim">Trois séances par semaine, sur huit semaines.</p>
 <h2>Dos et coude</h2><ul class="lst">${[['Dos bloqué',x=>x.dos===2],['Dos raide',x=>x.dos===1],['Coude sensible',x=>x.coude===1]].map(([t,q])=>`<li><span>${t}</span><b class="num">${all('forme').filter(x=>x.date>=ymd(add(new Date(),-29))&&q(x)).length} j</b></li>`).join('')}</ul><p class="sm dim">Jours notés à l’accueil, sur les 30 derniers jours.</p>
 <h2>Étapes maîtrisées</h2><ul class="lst">${CATS.map(c=>{const L=path(c.id);return `<li><span>${c.n}</span><b class="num">${L.reduce((n,s)=>n+nOk(s),0)} sur ${L.reduce((n,s)=>n+s.steps.length,0)} étapes</b></li>`}).join('')}</ul></section></div>
 <h2>Records</h2>${R.length?`<ul class="lst">${R.map(x=>`<li><span>${esc(x.n)}${x.first!==x.best?`<br><span class="dim sm">Départ : ${fr(x.first)} ${esc(x.u)}</span>`:''}</span><b class="cu num">${fr(x.best)} ${esc(x.u)}</b></li>`).join('')}</ul>`:'<p class="dim">Tes meilleures charges et tes meilleurs temps apparaîtront après ta première séance.</p>'}
 ${S.length?`<h2>Séances</h2><ul class="lst">${S.map(s=>`<li><span><b>${esc(s.n)}</b><br><span class="dim sm">${fd(day(s.date),{weekday:'long',day:'numeric',month:'long'})}, ${s.home?'maison':'salle'}, ${esc(s.min)} min${s.feel?', '+esc(s.feel.toLowerCase()):''}</span>${s.note?`<br><span class="sm">${esc(s.note)}</span>`:''}</span><button class="txt" data-del="${esc(s.id)}">Supprimer</button></li>`).join('')}</ul>`:''}${SAUVE}`;
}
const matH=()=>location.hash==='#materiel-maison'?1:0;
const vMat=()=>{const h=matH(),g=gear(h);return `<h1>${h?'Mon matériel à la maison':'Les machines de ma salle'}</h1><p class="dim">Coche ce qui est disponible. Tes séances ${h?'à la maison':'à la salle'} s’adaptent tout de suite.</p>${EQUIP.map(([n,L])=>`<h2 style="margin-top:26px">${n}</h2><div class="eq">${L.map(([k,t])=>`<button id="q-${k}" data-tool="${k}" aria-pressed="${g.includes(k)}">${t}</button>`).join('')}</div>`).join('')}
${h?`<h2>Jour de la séance maison</h2><div class="eq">${[1,2,4,6,0].map(d=>`<button id="j-${d}" data-jour="${d}" aria-pressed="${homeDay()===d}">${['Dimanche','Lundi','Mardi','','Jeudi','','Samedi'][d]}</button>`).join('')}</div>`:''}`};
function courbe(){
 const el=$('#courbe');if(!el)return;const W=poids(),r=docs.reglages||{};if(!W.length){el.style.display='none';return}
 const w=el.clientWidth,h=230,g=r.objectif,ks=W.map(p=>p.kg).concat(g||[]),lo=Math.min(...ks)-1,hi=Math.max(...ks)+1,t0=+day(W[0].date),t1=Math.max(+day(W.at(-1).date),t0+28*864e5);
 const X=t=>40+(t-t0)/(t1-t0)*(w-56),Y=k=>16+(hi-k)/(hi-lo)*(h-46),P=W.map(p=>[X(+day(p.date)),Y(p.kg)]),T=(x,y,s,c,a='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="13" text-anchor="${a}">${esc(s)}</text>`;
 el.setAttribute('viewBox',`0 0 ${w} ${h}`);
 el.innerHTML=(g?`<path d="M40 ${Y(g)}H${w}" stroke="#8a7a70" stroke-dasharray="4 5"/>`+T(34,Y(g)+4,fr(g),'#ab988b','end')+T(w-2,Y(g)-7,'Objectif','#ab988b','end'):'')+T(34,Y(W[0].kg)+4,fr(W[0].kg),'#ab988b','end')+`<path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#d98a5b" stroke-width="3" stroke-linejoin="round"/>`+P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===P.length-1?6:3.5}" fill="#f3b48a"/>`).join('')+T(40,h-4,fd(new Date(t0),{day:'numeric',month:'short'}),'#ab988b')+T(w-2,h-4,fd(new Date(t1),{day:'numeric',month:'short'}),'#ab988b','end');
}
let avant=null,ici=location.hash;
function render(){
 if(vue.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){dirty=true;return}
 dirty=false;const h=location.hash.slice(1),s=/^[fc]-/.test(h)&&skill(h.slice(2)),fid=vue.contains(document.activeElement)?document.activeElement.id:'',open=$('details')?.open&&$('details').id;
 if(h==='seance'){if(cur||ui.pre)return showS();history.replaceState(null,'','#'+lieuDuJour());return render()}
 const lieu=h==='maison'||h==='salle'?h:/^materiel-/.test(h)?h.slice(9):lieuDuJour(),mat=/^materiel-(salle|maison)$/.test(h);ici=location.hash;
 if(!sea.hidden){sea.hidden=true;document.body.style.overflow=''}
 vue.innerHTML=s?vSkill(s):h==='competences'?vComp():h==='progres'?vProg():mat?vMat():vLieu(lieu==='maison'?1:0);
 const tab=s?'competences':['competences','progres'].includes(h)?h:lieu;
 document.querySelectorAll('nav a').forEach(a=>a.hash.slice(1)===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#retour').hidden=!(s||mat);
 if(open&&$('details')?.id===open)$('details').open=true;if(fid)document.getElementById(fid)?.focus({preventScroll:true});courbe();
}
// Retour : revient à l'écran précédent, ou à l'écran parent si l'appli s'est ouverte ici.
const retour=()=>{if(avant!=null)history.back();else{location.replace(/^#[fc]-/.test(location.hash)?'#competences':'#'+location.hash.slice(10))}};
$('#retour').innerHTML=FL(1);$('#retour').addEventListener('click',retour);
addEventListener('hashchange',()=>{avant=ici;ici=location.hash;document.activeElement?.blur();ui.fig=null;const s=/^#[fc]-/.test(ici)&&skill(ici.slice(3));if(s)ui.cat=s.cat;render();if(ici!=='#competences')scrollTo(0,0)});
let tx=null;vue.addEventListener('touchstart',e=>{tx=e.target.closest('#stage')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
vue.addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(y))$(x<0?'#suiv':'#prec')?.click()},{passive:true});
addEventListener('resize',courbe);
vue.addEventListener('focusout',()=>setTimeout(()=>dirty&&render(),150));
vue.addEventListener('input',e=>{if(e.target.id==='kg')ui.kg=e.target.value});
const acquis=async(id,f)=>{const was=got(id);if(await put('acquis-'+id,was?null:{type:'acquis',step:id,date:ymd()})){const sk=SKILLS.find(s=>s.steps.some(x=>x.id===id));toast(was?'Remis à travailler':fini(sk)?`Figure maîtrisée : ${sk.n} !`:'Étape maîtrisée. Bravo !');f?.()}};
vue.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go)ouvrir(d.go,+d.h);
 else if(d.pre){ui.pre=d.pre;ui.home=+d.h;location.hash='seance'}
 else if(d.rep)location.hash='seance';
 else if(d.cat){ui.cat=d.cat;render()}
 else if(d.pas!=null){ui.fig=location.hash.slice(3);ui.pas=+d.pas;render()}
 else if(d.ok){const i=skill(location.hash.slice(3)).steps.findIndex(x=>x.id===d.ok);ui.fig=location.hash.slice(3);ui.pas=i;acquis(d.ok)}
 else if(d.exp){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cuivre:1,docs})],{type:'application/json'}));a.download='cuivre-'+ymd()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Copie dans tes téléchargements')}
 else if(d.imp){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(j.cuivre!==1||!j.docs||typeof j.docs!=='object')throw 0;const m={...docs,...j.docs};localStorage.setItem('cuivre-docs',JSON.stringify(m));docs=m;render();toast('Copie reprise')}catch{toast('Ce fichier n’est pas une copie de Cuivre')}};f.click()}
 else if(d.jour)put('reglages',{...docs.reglages,type:'reglages',jourMaison:+d.jour});
 else if(d.tool){const h=matH(),g=gear(h);put(h?'materiel-maison':'materiel-salle',{type:'materiel',items:g.includes(d.tool)?g.filter(x=>x!==d.tool):[...g,d.tool]})}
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
 ui.pre=null;save();if(location.hash==='#seance')showS();else location.hash='seance';
}
const save=()=>ls.set('cuivre-seance',cur);
function vPre(){
 const k=ui.pre,h=PLANS[k].home||ui.home,F=forme(),L=build(k,h);
 sea.innerHTML=`<div><div class="top"><button class="ic" data-a="back" aria-label="Retour">${FL(1)}</button><b>${h?'À la maison':'À la salle'}</b><span></span></div><h1>${F.dos===2?'Séance douce':PLANS[k].n}</h1><p class="dim">${L.length} exercices, environ ${mins(L)} min</p>${bilan(F)}
 ${!h&&!gear(0).length?'<p class="sm dim"><a class="cu" href="#materiel-salle">Coche les machines de ta salle</a> pour les utiliser. En attendant, voici une séance sans machine.</p>':''}
 <details id="exos" ${ui.ex?'open':''}><summary>Voir les exercices</summary><ul class="exo">${L.map(e=>`<li>${e.pose?fig(e.pose,{label:e.n}):''}<div><h3>${esc(e.n)}</h3><p class="cu sm">${dose(e.d)}${pause(e)?'<br>'+pause(e):''}</p><p class="sm dim">${esc(e.how)}</p></div></li>`).join('')}</ul></details>
 <div class="foot"><button class="go wide" id="go2" data-start="${k}" data-h="${h?1:0}">C’est parti</button></div></div>`;
}
const clock=s=>Math.floor(s/60)+':'+p2(s%60);
function showS(){
 sea.hidden=false;document.body.style.overflow='hidden';
 if(!cur)return vPre();
 const c=cur,e=c.ex[c.i],bar=`<div class="top"><button class="ic" data-a="back" aria-label="Retour">${FL(1)}</button><b>${c.n||PLANS[c.plan].n}</b><button class="txt" data-a="toc" aria-expanded="${!!ui.toc}">${Math.min(c.i+1,c.ex.length)} sur ${c.ex.length}</button></div><div class="rungs">${c.ex.map((x,i)=>`<i class="${x.sets.every(s=>s.ok)?'ok':i===c.i?'now':''}"></i>`).join('')}</div>`;
 if(ui.toc){sea.innerHTML=`<div>${bar}<h1>Exercices</h1><p class="dim">Touche un exercice pour y aller.</p><ul class="exo jump">${c.ex.map((x,i)=>`<li><button data-goto="${i}">${x.pose?fig(x.pose,{label:x.n,dull:!x.sets.every(s=>s.ok)&&i!==c.i}):''}<span><b>${esc(x.n)}</b><br><span class="sm dim">${x.sets.every(s=>s.ok)?'Fait':dose(x.d)}</span></span></button></li>`).join('')}</ul></div>`;return}
 if(!e){sea.innerHTML=`<div>${bar}<h1>Séance terminée</h1><p>${c.ex.reduce((n,x)=>n+x.sets.filter(s=>s.ok).length,0)} séries validées. Comment c’était ?</p><div class="pick">${['Facile','Juste bien','Difficile'].map(f=>`<button data-feel="${f}" aria-pressed="${c.feel===f}">${f}</button>`).join('')}</div><label>Une note pour la prochaine fois<textarea id="note" rows="3">${esc(c.note)}</textarea></label><div class="foot"><div class="row"><button data-a="prev">Retour</button><button class="go" data-a="fin">Enregistrer</button></div><button class="txt wide" data-a="drop">Abandonner sans enregistrer</button></div></div>`;return}
 const l=lastOf(e.k),u=e.d[2],timed=/^s|min/.test(u),ul=u.replace(/^s(?=\/|$)/,'secondes').replace('/',' par ');
 sea.innerHTML=`<div>${bar}${e.pose?`<div class="fg">${fig(e.pose,{label:e.n})}</div>`:''}<h1>${esc(e.n)}</h1><p class="cu"><b>${dose(e.d)}</b>${pause(e)?'<br>'+pause(e):''}</p><p>${esc(e.how)}</p>${reps(e)?`<p class="sm dim">${reps(e)}</p>`:''}${l?`<p class="dim sm">Le ${fd(day(l.date))} : ${l.sets.map(s=>(s.kg!=null?fr(s.kg)+' kg × ':'')+fr(s.r||0)).join(', ')} ${esc(ul)}</p>`:''}
 <div style="margin:10px 0">${e.sets.map((s,i)=>`<div class="set ${e.kg?'':'nokg'}"><span>Série ${i+1}</span>${e.kg?`<label>kg<input id="kg-${i}" data-f="kg" data-i="${i}" inputmode="decimal" value="${esc(s.kg)}"></label>`:''}<label>${esc(ul)}<input id="r-${i}" data-f="r" data-i="${i}" inputmode="decimal" value="${esc(s.r)}"></label><button data-set="${i}" class="${s.ok?'on':''}" aria-pressed="${s.ok}" aria-label="Valider la série ${i+1}">✓</button></div>`).join('')}</div>
 ${timed?'<button data-a="chrono">Lancer le chrono</button>':''}${e.step?`<p class="dim sm" style="margin-top:14px">Maîtrisée quand : ${esc(e.ok)}</p><button data-acq="${e.step}" aria-pressed="${got(e.step)}">${got(e.step)?'Étape maîtrisée':'J’y arrive'}</button>`:''}
 <div class="foot"><div class="tm" id="tm" hidden><b></b><button data-a="plus">+15 s</button><button data-a="stop">Passer</button></div><div class="row">${c.i?'<button data-a="prev">Précédent</button>':''}<button class="go" data-a="next">${c.i===c.ex.length-1?'Terminer':'Suivant'}</button></div></div></div>`;
 tick();
}
function tick(){const t=$('#tm');if(!t)return;if(!timer){t.hidden=true;return}const s=Math.ceil((timer.end-Date.now())/1000);t.hidden=false;t.querySelector('b').textContent=s>0?`${timer.n} ${clock(s)}`:timer.n==='Repos'?'C’est reparti':'Terminé';if(s<=0&&!timer.fin){timer.fin=1;navigator.vibrate?.(300)}if(s<-5){timer=null;t.hidden=true}}
setInterval(tick,250);
sea.addEventListener('input',e=>{const d=e.target.dataset;if(d.f)cur.ex[cur.i].sets[d.i][d.f]=e.target.value;if(e.target.id==='note')cur.note=e.target.value;save()});
const closeS=()=>{const l=(cur?cur.home:ui.home)?'maison':'salle';ui.toc=0;ui.pre=null;timer=null;if(avant!=null&&avant!=='#seance')history.back();else location.replace('#'+l)};
sea.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset,keep=()=>{const y=sea.scrollTop;showS();sea.scrollTop=y};
 if(!cur){ui.ex=$('#exos')?.open;
  if(d.a==='back')closeS();else if(d.start)ouvrir(d.start,+d.h);
  else if(d.dos||d.coude)put('forme-'+ymd(),{type:'forme',date:ymd(),...{dos:forme().dos,coude:forme().coude},...(d.dos?{dos:+d.dos}:{coude:+d.coude})});return}
 const e=cur.ex[cur.i];
 if(d.set){const s=e.sets[d.set];s.ok=!s.ok;if(s.ok){const n=e.sets[+d.set+1];if(n&&e.kg&&!n.kg)n.kg=s.kg;timer=e.rest?{n:'Repos',end:Date.now()+e.rest*1000}:null}save();keep()}
 else if(d.acq)acquis(d.acq,keep);
 else if(d.feel){cur.feel=d.feel;save();keep()}
 else if(d.a==='chrono'){const s=e.sets.find(s=>!s.ok)||e.sets[0];timer={n:'Tiens',end:Date.now()+(num(s.r)||e.d[1])*(e.d[2]==='min'?60:1)*1000};if(e.d[2]==='min')timer.n='Reste';tick()}
 else if(d.a==='plus'){if(timer){timer.end=Math.max(timer.end,Date.now())+15000;timer.fin=0;tick()}}
 else if(d.a==='stop'){timer=null;tick()}
 else if(d.a==='toc'){ui.toc=!ui.toc;showS();sea.scrollTop=0}
 else if(d.goto){cur.i=+d.goto;ui.toc=0;timer=null;save();showS();sea.scrollTop=0}
 else if(d.a==='back'){if(ui.toc){ui.toc=0;showS()}else closeS()}
 else if(d.a==='next'||d.a==='prev'){cur.i+=d.a==='next'?1:-1;timer=null;save();showS();sea.scrollTop=0}
 else if(d.a==='drop'){if(!d.sure){b.dataset.sure=1;b.textContent='Confirmer l’abandon ?';return}cur=null;save();closeS()}
 else if(d.a==='fin'){
  const items=cur.ex.map(x=>({k:x.k,n:x.n,u:x.d[2],...(x.less?{less:1}:{}),sets:x.sets.filter(s=>s.ok).map(s=>{const k=x.kg?num(s.kg):null;return{r:num(s.r)||0,...(k!=null?{kg:k}:{})}})})).filter(x=>x.sets.length);
  if(!items.length)return toast('Valide au moins une série');
  b.disabled=true;const o={type:cur.plan==='R'?'routine':'seance',plan:cur.plan,n:cur.n||PLANS[cur.plan].n,home:cur.home?1:0,t:cur.t,date:ymd(new Date(cur.t)),min:Math.min(180,Math.max(1,Math.round((Date.now()-cur.t)/6e4))),feel:cur.feel,note:cur.note.trim(),items};
  if(await put('seance-'+cur.t,o)){cur=null;save();closeS();toast('Séance enregistrée')}else b.disabled=false}
});
window.claude?.hot?.snapshot?.(()=>({ui}));
const boot=d=>{ui=d?.ui||{};render();start()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
