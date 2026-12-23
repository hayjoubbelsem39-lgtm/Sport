{
const $=s=>document.querySelector(s),vue=$('#vue'),sea=$('#seance');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),ymd=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fd=(d,o={day:'numeric',month:'long'})=>d.toLocaleDateString('fr-FR',o),fr=n=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:1});
const num=v=>{const s=String(v??'').trim().replace(',','.');return s&&isFinite(s)?+s:null},cap=s=>s[0].toUpperCase()+s.slice(1);
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};

// ---- Données : un document par élément, dans l'espace privé de la personne
let docs={},ready=false,local=false,col=null,ui={},cur=ls.get('cuivre-seance'),dirty=false;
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
// Calisthénie : une seule figure active, la première non maîtrisée. Souplesse : toutes ouvertes, travaillées un soir sur deux.
const path=c=>SKILLS.filter(s=>s.cat===c),fini=s=>nOk(s)===s.steps.length,active=c=>path(c).find(s=>!fini(s))||path(c).at(-1),libre=s=>s.cat==='souplesse'||fini(s)||s===active(s.cat);
const restSk=(s,x)=>s.cat==='souplesse'?20:x.id==='tr-une'||s.id==='front'||s.id==='muscle'||s.id==='vingt'?120:s.id==='traction'||s.id==='atr'?90:60;
const duree=t=>t<60?t+' s':Math.floor(t/60)+' min'+(t%60?' '+t%60:'');
const reps=e=>!e.d[2].startsWith('reps')||e.d[1]===1?'':['tr-negative','at-libre'].includes(e.k||e.id)?'Entre deux reps : quelques secondes, le temps de te replacer.':'Entre deux reps : pas de pause, enchaîne calmement.';
const doseSk=(s,x)=>s.cat==='souplesse'?[Math.max(3,x.d[0]),x.d[1],x.d[2]]:x.d,pl=(n,m)=>n+' '+m+(n>1?'s':'');
function build(k){
 const vus=new Set();
 return PLANS[k].list.map(x=>{
  if(x[0]!=='@')return{k:x,...EXOS[x]};
  const s=x==='@cali'?active('cali'):skill(x.slice(1)),e=nowStep(s),d=doseSk(s,e);
  return{k:e.id,n:e.n,d,how:e.how,pose:e.pose,step:e.id,ok:e.ok,rest:restSk(s,e)};
 }).filter(e=>!vus.has(e.k)&&vus.add(e.k));
}
const dose=d=>d[2]==='min'?(d[0]>1?d[0]+' × ':'')+d[1]+' min':`${d[0]} × ${d[1]} ${d[2].replace('/',' par ')}`;
const mins=L=>Math.round(L.reduce((t,e)=>{const[s,r,u]=e.d,w=u==='min'?r*60:/^s/.test(u)?r*(u.includes('/')?2:1):45;return t+s*(w+(e.rest||0))+30},0)/60);
const semaine=()=>docs.reglages?.jours||(docs.reglages?.semaine||SEMAINE).map(k=>k==='A'||k==='B'?k:''),pjours=k=>[1,2,3,4,5,6,0].filter(d=>semaine()[d]===k),JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const seances=()=>all('seance').sort((a,b)=>b.t-a.t);
const monday=(d=new Date())=>add(d,-((d.getDay()+6)%7));
function next(K=['A','B','C']){const S=seances(),t=new Date();for(let i=0;i<14;i++){const d=add(t,i),k=K.find(k=>semaine()[d.getDay()]===k);if(k&&!S.some(s=>s.plan===k&&s.date===ymd(d)))return{k,d,i}}return{k:K[0],d:t,i:0}}
// Souplesse : on alterne avec la dernière série faite, même si un soir a sauté.
const soir=()=>{const t=seances().find(s=>/^S[12]$/.test(s.plan));return{fait:!!t&&t.date===ymd(),k:t?(t.date===ymd()?t.plan:t.plan==='S1'?'S2':'S1'):'S1'}};
const poids=()=>all('poids').sort((a,b)=>a.date<b.date?-1:1);
const rungs=s=>`<div class="rungs" aria-hidden="true">${s.steps.map(x=>`<i class="${got(x.id)?'ok':x===nowStep(s)?'now':''}"></i>`).join('')}</div>`;

// ---- Vues
const etapes=s=>`${nOk(s)} sur ${s.steps.length} étapes`;
const repriseBtn=()=>`<button class="go wide" id="go" data-rep="1">Reprendre la séance en cours</button><p class="dim sm c">${esc(cur.n)}</p>`;
const faite=(k,d)=>seances().some(s=>s.plan===k&&s.date===ymd(d)),lancerBtn=(k,t)=>`<button class="go wide" id="go" data-go="${k}">${t}</button>`;
const li=(id,a,h,p,fin='')=>`<li><${a} id="${id}"><span><b>${h}</b><br><span class="dim sm">${p}</span></span>${fin}</${a.split(' ')[0]}></li>`,okS='<span class="cu fin">Fait</span>',noms=k=>build(k).map(e=>e.n).join(', ');
function vJour(){
 const t=new Date(),g=semaine()[t.getDay()],gf=g&&faite(g,t),S=soir(),w0=monday(),m=!!docs['marche-'+ymd()],main=g&&!gf?g:S.k,P=PLANS[main],tout=(!g||gf)&&S.fait;
 return `<h1 class="lieu date">${cap(fd(t,{weekday:'long',day:'numeric',month:'long'}))}</h1><div class="hero bas">${fig(P.pose||build(main)[0].pose,{label:P.n,min:175})}<span class="cu">${P.home?'Ce soir, à la maison':'À la salle, '+P.h}</span><h2>${P.n}</h2><span>${tout?'C’est fait, bravo.':P.home?`3 exercices, environ ${mins(build(main))} min`:`${P.list.length} exercices`}</span></div>
 ${cur?repriseBtn():tout?'':lancerBtn(main,P.home?'Lancer':'Voir ma séance')}
 <h2>Ma journée</h2><ul class="lst menu">${li('marche','button data-marche="1" aria-pressed="'+m+'" class="coche"','Marche','Le matin, à ton rythme',`<i class="case ${m?'on':''}">${m?'✓':''}</i>`)}
 ${g?li('j-salle',cur?'div':`button data-go="${g}"`,'Salle : '+PLANS[g].n.toLowerCase(),PLANS[g].h,gf?okS:''):''}${li('j-soir',cur?'div':`button data-go="${S.k}"`,PLANS[S.k].n,noms(S.k),S.fait?okS:'')}</ul>
 <h2>Ma semaine</h2><ul class="lst menu sem">${[0,1,2,3,4,5,6].map(i=>{const d=add(w0,i),q=semaine()[d.getDay()],sf=faite('S1',d)||faite('S2',d),qf=q&&faite(q,d);return `<li class="${ymd(d)===ymd(t)?'auj':''}"><div><b class="jr">${cap(JOURS[d.getDay()].slice(0,3))}</b><span>${q?`<b class="${qf?'cu':''}">Salle${qf?' ✓':''}</b> et `:''}<span class="${sf?'cu':'dim'}">${q?'souplesse':'Souplesse'}${sf?' ✓':''}</span></span></div></li>`}).join('')}</ul>
 <a class="btn" href="#semaine">Changer mes jours de salle</a>`;
}
const vSemaine=()=>`<h1>Mes jours de salle</h1><p class="dim">La souplesse reste tous les soirs. Tu pourras ajouter une troisième séance ici.</p>${[1,2,3,4,5,6,0].map(d=>`<label class="sel"><b>${cap(JOURS[d])}</b><select id="sem-${d}" data-sem="${d}">${['','A','B'].map(k=>`<option value="${k}" ${semaine()[d]===k?'selected':''}>${k?PLANS[k].n:'Pas de salle'}</option>`).join('')}</select></label>`).join('')}`;
function vLieu(m){
 const w0=monday(),compte=k=>{const c=seances().filter(s=>s.plan===k&&s.date>=ymd(w0)).length;return c?`<span class="cu fin">${c>1?'Fait '+c+' fois':'Fait'}</span>`:''},ligne=(k,p)=>li('w-'+k,cur?'div':`button data-go="${k}"`,PLANS[k].n,p,compte(k));
 if(!m){const n=next(['A','B']),P=PLANS[n.k],jour=k=>pjours(k).map(d=>cap(JOURS[d])).join(' et ')||'Pas de jour prévu';
  return `<h1 class="lieu">À la salle</h1><div class="hero bas">${fig(P.pose,{label:P.n,min:175})}<span class="dim">Ta prochaine séance</span><h2>${P.n}</h2><span>${P.list.length} exercices</span></div>${cur?repriseBtn():lancerBtn(n.k,'Voir ma séance')}
  <h2>Mes deux séances</h2><ul class="lst menu">${['A','B'].map(k=>ligne(k,'<span class="cu">'+jour(k)+'</span><br>'+noms(k))).join('')}</ul>`}
 const S=soir(),s=active('cali');
 return `<h1 class="lieu">À la maison</h1><div class="hero bas">${fig(build(S.k)[0].pose,{label:PLANS[S.k].n,min:175})}<span class="dim">${S.fait?'Fait ce soir':'Ce soir'}</span><h2>${PLANS[S.k].n}</h2><span>3 exercices, environ ${mins(build(S.k))} min</span></div>${cur?repriseBtn():S.fait?'':lancerBtn(S.k,'Lancer')}
 <h2>Un soir sur deux</h2><ul class="lst menu">${ligne('S1',noms('S1'))}${ligne('S2',noms('S2'))}</ul>
 <h2>En plus, si tu as envie</h2><ul class="lst menu">${ligne('C',noms('C'))}${li('fig-'+s.id,`a href="#f-${s.id}"`,'Ma figure : '+esc(s.n.toLowerCase()),etapes(s))}</ul>`;
}
function vComp(){
 const c=ui.cat||'cali',L=path(c),a=active(c);
 return `<h1>Figures</h1><div class="seg tri">${CATS.map(x=>`<button id="t-${x.id}" data-cat="${x.id}" aria-pressed="${x.id===c}">${x.n}</button>`).join('')}</div><p class="dim">${c==='souplesse'?'Tu travailles chaque figure un soir sur deux, étape par étape.':'Une figure à la fois. La suivante se débloque quand tu maîtrises celle-ci.'}</p>
 <ol class="path">${L.map((s,i)=>{const f=fini(s),on=!f&&(c==='souplesse'||s===a);return `<li class="${f?'ok':on?'on':'non'}"><a href="#f-${s.id}">${fig((on?nowStep(s):s.steps.at(-1)).pose,{dull:!f&&!on,label:s.n})}<span><b>${esc(s.n)}</b><br><span class="sm ${on?'cu':'dim'}">${f?'Maîtrisée':on?'En cours, '+etapes(s):nOk(s)?'Verrouillée, déjà '+etapes(s):'Verrouillée'}</span>${on?rungs(s):''}</span></a></li>`}).join('')}</ol>`;
}
function vSkill(s){
 const n=s.steps.indexOf(nowStep(s)),i=Math.min(s.steps.length-1,Math.max(0,ui.fig===s.id&&ui.pas!=null?ui.pas:n)),x=s.steps[i],ok=docs['acquis-'+x.id],L=path(s.cat),av=L[L.indexOf(s)-1],op=libre(s),suiv=L[L.indexOf(s)+1];
 return `<div class="fighead"><h1>${esc(s.n)}</h1><p class="dim">Étape ${i+1} sur ${s.steps.length}</p></div>
 <div class="stage" id="stage"><button class="ar" id="prec" data-pas="${i-1}" ${i?'':'disabled'} aria-label="Étape précédente">${FL(1)}</button>${fig(x.pose,{dull:!ok&&(!op||i>n),label:x.n,min:165})}<button class="ar" id="suiv" data-pas="${i+1}" ${i<s.steps.length-1?'':'disabled'} aria-label="Étape suivante">${FL(0)}</button></div>${rungs(s)}
 <h2>${esc(x.n)}</h2><p>${esc(x.how)}</p><dl><div><dt>Entraînement</dt><dd>${dose(doseSk(s,x))}</dd></div><div><dt>Repos</dt><dd>${duree(restSk(s,x))} entre les séries${reps(x)?`<br><span class="sm dim">${reps(x)}</span>`:''}</dd></div><div><dt>Maîtrisée quand</dt><dd>${esc(x.ok)}</dd></div></dl>
 ${ok?`<p class="cu">Maîtrisée le ${fd(day(ok.date))}</p>${fini(s)&&suiv&&!fini(suiv)&&s.cat==='cali'?`<a class="btn go wide" href="#f-${suiv.id}">Figure suivante : ${esc(suiv.n)}</a>`:i<s.steps.length-1?`<button class="go wide" id="cont" data-pas="${i+1}">Étape suivante</button>`:''}<button class="txt" id="ann" data-ok="${x.id}">Annuler cette étape</button>`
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
 <section><h2>Régularité</h2><div class="wk">${[7,6,5,4,3,2,1,0].map(i=>{const a=ymd(add(w0,-7*i)),b=ymd(add(w0,-7*i+7)),n=S.filter(s=>/^[AB]$/.test(s.plan)&&s.date>=a&&s.date<b).length;return `<div role="img" aria-label="Semaine du ${fd(day(a))} : ${n} sur 2">${[1,0].map(j=>`<i class="${n>j?'ok':''}"></i>`).join('')}${day(a).getDate()}/${day(a).getMonth()+1}</div>`}).join('')}</div><p class="sm dim">Deux séances de salle par semaine, sur huit semaines.</p><p><b>Souplesse cette semaine : ${pl(new Set(S.filter(s=>/^S/.test(s.plan)&&s.date>=ymd(w0)).map(s=>s.date)).size,'soir')} sur 7</b></p><p><b>Marche cette semaine : ${pl(all('marche').filter(x=>x.date>=ymd(w0)).length,'jour')} sur 7</b></p>
 <h2>Étapes maîtrisées</h2><ul class="lst">${CATS.map(c=>{const L=path(c.id);return `<li><span>${c.n}</span><b class="num">${L.reduce((n,s)=>n+nOk(s),0)} sur ${L.reduce((n,s)=>n+s.steps.length,0)} étapes</b></li>`}).join('')}</ul></section></div>
 <h2>Records</h2>${R.length?`<ul class="lst">${R.map(x=>`<li><span>${esc(x.n)}${x.first!==x.best?`<br><span class="dim sm">Départ : ${fr(x.first)} ${esc(x.u)}</span>`:''}</span><b class="cu num">${fr(x.best)} ${esc(x.u)}</b></li>`).join('')}</ul>`:'<p class="dim">Tes meilleures charges et tes meilleurs temps apparaîtront après ta première séance.</p>'}
 ${S.length?`<h2>Séances</h2><ul class="lst">${S.map(s=>`<li><span><b>${esc(s.n)}</b><br><span class="dim sm">${fd(day(s.date),{weekday:'long',day:'numeric',month:'long'})}, ${s.home?'maison':'salle'}${s.min?', '+esc(s.min)+' min':''}${s.feel?', '+esc(s.feel.toLowerCase()):''}</span>${s.note?`<br><span class="sm">${esc(s.note)}</span>`:''}</span><button class="txt" data-del="${esc(s.id)}">Supprimer</button></li>`).join('')}</ul>`:''}${SAUVE}`;
}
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
 if(h==='seance'){if(cur)return showS();history.replaceState(null,'','#jour');return render()}
 const lieu=h==='maison'||h==='salle'?h:'jour';ici=location.hash;
 if(!sea.hidden){sea.hidden=true;document.body.style.overflow=''}
 vue.innerHTML=s?vSkill(s):h==='competences'?vComp():h==='progres'?vProg():h==='semaine'?vSemaine():lieu==='jour'?vJour():vLieu(lieu==='maison'?1:0);
 const tab=s?'competences':['competences','progres'].includes(h)?h:lieu;
 document.querySelectorAll('nav a').forEach(a=>a.hash.slice(1)===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#retour').hidden=!(s||h==='semaine');
 if(open&&$('details')?.id===open)$('details').open=true;if(fid)document.getElementById(fid)?.focus({preventScroll:true});courbe();
}
// Retour : revient à l'écran précédent, ou à l'écran parent si l'appli s'est ouverte ici.
const retour=()=>{if(avant!=null)history.back();else{location.replace(/^#[fc]-/.test(location.hash)?'#competences':'#jour')}};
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
 if(d.go)ouvrir(d.go);
 else if(d.marche)put('marche-'+ymd(),docs['marche-'+ymd()]?null:{type:'marche',date:ymd()});
 else if(d.rep)location.hash='seance';
 else if(d.cat){ui.cat=d.cat;render()}
 else if(d.pas!=null){ui.fig=location.hash.slice(3);ui.pas=+d.pas;render()}
 else if(d.ok){const i=skill(location.hash.slice(3)).steps.findIndex(x=>x.id===d.ok);ui.fig=location.hash.slice(3);ui.pas=i;acquis(d.ok)}
 else if(d.exp){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cuivre:1,docs})],{type:'application/json'}));a.download='cuivre-'+ymd()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Copie dans tes téléchargements')}
 else if(d.imp){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(j.cuivre!==1||!j.docs||typeof j.docs!=='object')throw 0;const m={...docs,...j.docs};localStorage.setItem('cuivre-docs',JSON.stringify(m));docs=m;render();toast('Copie reprise')}catch{toast('Ce fichier n’est pas une copie de Cuivre')}};f.click()}
 else if(d.del){if(b.dataset.sure)put(d.del,null);else{b.dataset.sure=1;b.textContent='Confirmer ?'}}
});
vue.addEventListener('change',e=>{const d=e.target.dataset.sem;if(d!=null){const w=[...semaine()];w[d]=e.target.value;put('reglages',{...docs.reglages,type:'reglages',jours:w})}});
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
let son=null,ecran=null,dernier=null;
const bip=(f=880,d=.12)=>{if(!son)return;try{const o=son.createOscillator(),g=son.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,son.currentTime);g.gain.exponentialRampToValueAtTime(.001,son.currentTime+d);o.connect(g).connect(son.destination);o.start();o.stop(son.currentTime+d)}catch{}};
const reveil=()=>{try{son??=new (window.AudioContext||window.webkitAudioContext)();son.resume()}catch{}allume()};
const allume=()=>{if(!ecran&&!document.hidden)navigator.wakeLock?.request('screen').then(l=>{ecran=l;l.addEventListener('release',()=>ecran=null)}).catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cur&&!sea.hidden)allume()});
// À la salle : une simple liste à cocher. À la maison : le lecteur avec compteur.
function ouvrir(k){
 if(!cur){if(!ready)return toast('Tes données se chargent encore');
  const salle=!PLANS[k].home;
  cur={plan:k,n:PLANS[k].n,home:salle?0:1,suivi:salle?1:0,t:Date.now(),i:0,feel:'',note:'',ex:build(k).map(e=>{const l=lastOf(e.k),kg=l?.sets.at(-1)?.kg;return{...e,kgv:kg!=null?fr(kg):e.init||'',sets:Array.from({length:e.d[0]},()=>({r:String(e.d[1]),kg:'',ok:false}))}})};
  if(!salle)lancer(10)}
 save();if(location.hash==='#seance')showS();else location.hash='seance';
}
// Deux séances réussies à la même charge : on propose le cran suivant.
function conseil(e){
 if(!e.kg)return '';const H=seances().map(s=>(s.items||[]).find(x=>x.k===e.k)).filter(x=>x?.sets.some(s=>s.kg!=null)).slice(0,2);if(!H.length)return '';
 const kg=H[0].sets.at(-1).kg,plein=x=>x.sets.length>=e.d[0]&&x.sets.every(s=>s.kg===kg&&s.r>=e.d[1]),u=e.less?' kg d’aide':' kg';
 if(H.length>1&&H.every(plein)){const v=e.less?kg-e.pas:kg+e.pas;if(v>=0)return `<span class="cu">Essaie ${fr(v)}${u}</span>`}
 return `La dernière fois : ${fr(kg)}${u}`;
}
function vSuivi(){
 const c=cur,n=c.ex.filter(e=>e.sets[0].ok).length;sea.className='';
 sea.innerHTML=`<div><div class="top"><button class="ic" data-a="back" aria-label="Retour">${FL(1)}</button><b>${esc(c.n)}</b><span class="dim num" style="padding-right:4px">${n} sur ${c.ex.length}</span></div><p class="dim sm">Quelques cercles d’épaules, puis une série légère pour commencer.</p>
 <ul class="suivi">${c.ex.map((e,i)=>{const ok=e.sets[0].ok,o=ui.vu===i,h=conseil(e);return `<li class="${ok?'ok':''}"><div class="lg"><button class="qui" data-vu="${i}" aria-expanded="${o}">${fig(e.pose,{label:e.n})}<span><b>${esc(e.n)}</b><br><span class="sm dim">${esc(e.m||'')}</span><br><span class="cu">${dose(e.d)}</span></span></button><button class="case ${ok?'on':''}" id="f-${i}" data-fait="${i}" aria-pressed="${ok}" aria-label="${esc(e.n)} fait">${ok?'✓':''}</button></div>${o?`<p class="sm">${esc(e.how)}</p>`:''}
 ${e.kg?`<div class="pas"><span class="sm dim">${h||(e.less?'Aide (kg)':'Charge (kg)')}</span><button data-kg="-${e.pas}" data-i="${i}" aria-label="Moins">−</button><input id="k-${i}" data-i="${i}" inputmode="decimal" value="${esc(e.kgv)}" placeholder="kg" aria-label="Charge en kg, ${esc(e.n)}"><button data-kg="${e.pas}" data-i="${i}" aria-label="Plus">+</button></div>`:''}</li>`}).join('')}</ul>
 <label style="margin:18px 0">Une note, si tu veux<textarea id="note" rows="2">${esc(c.note)}</textarea></label><div class="foot"><button class="go wide" data-a="fin">Enregistrer ma séance</button></div></div>`;
}
const save=()=>ls.set('cuivre-seance',cur);
const clock=s=>s<60?String(s):Math.floor(s/60)+':'+p2(s%60);
// Étapes du lecteur (cur.ph.t) : pret, prep, work, cote, reps, rest. La fin de l'une lance la suivante.
const chrono=e=>/^(s|min)/.test(e.d[2]),cotes=e=>/^s\//.test(e.d[2]),secs=(e,s)=>Math.max(1,(num(s.r)||e.d[1])*(e.d[2]==='min'?60:1));
const serie=e=>e.sets.findIndex(s=>!s.ok),phase=(t,sec,o={})=>{cur.ph={t,...o,...(sec?{end:Date.now()+sec*1000,dur:sec}:{})};dernier=null;save()};
const travail=(cote=1)=>{const e=cur.ex[cur.i],s=e.sets[serie(e)];chrono(e)?phase('work',secs(e,s),{cote}):phase('reps')};
function lancer(p=5){const e=cur.ex[cur.i];if(serie(e)<0)e.sets.forEach(s=>s.ok=false);chrono(e)?phase('prep',p):phase('reps')}
function serieFaite(){
 const e=cur.ex[cur.i],k=serie(e);e.sets[k].ok=true;const n=e.sets[k+1];if(n&&e.kg&&e.sets[k].kg)n.kg=e.sets[k].kg;
 if(serie(e)>=0)phase('rest',e.rest||10,{fait:k});
 else if(cur.i<cur.ex.length-1)phase('rest',Math.max(30,e.rest||0),{fait:k,nx:1});
 else{cur.i=cur.ex.length;cur.ph=null;save()}
}
function avance(){
 const p=cur.ph;navigator.vibrate?.(p.t==='rest'||p.t==='prep'?[120,80,120]:300);bip(1320,.4);
 if(p.t==='prep')travail();
 else if(p.t==='work')cotes(cur.ex[cur.i])&&p.cote===1?phase('cote',5):serieFaite();
 else if(p.t==='cote')travail(2);
 else if(p.t==='rest'){if(p.nx)cur.i++;travail()}
 showS();sea.scrollTop=0;
}
const gele=()=>{const p=cur?.ph;if(p?.end){p.reste=Math.max(1,Math.ceil((p.end-Date.now())/1000));delete p.end;save()}};
const pas=(f,v,t,q)=>`<div class="pas"><span>${t}</span><button data-pm="-${q}" data-f="${f}" aria-label="Moins">−</button><input id="p-${f}" data-f="${f}" inputmode="decimal" value="${esc(v)}" placeholder="0" aria-label="${t}"><button data-pm="${q}" data-f="${f}" aria-label="Plus">+</button></div>`;
function showS(){
 sea.hidden=false;document.body.style.overflow='hidden';
 if(cur.suivi)return vSuivi();
 const c=cur,e=c.ex[c.i];
 if(e&&!c.ph)c.ph={t:'pret'};
 const bar=`<div class="top"><button class="ic" data-a="back" aria-label="Retour">${FL(1)}</button><b>${esc(c.n||PLANS[c.plan]?.n)}</b><button class="txt" data-a="toc" aria-expanded="${!!ui.toc}">${Math.min(c.i+1,c.ex.length)} sur ${c.ex.length}</button></div><div class="rungs">${c.ex.map((x,i)=>`<i class="${x.sets.every(s=>s.ok)?'ok':i===c.i?'now':''}"></i>`).join('')}</div>`;
 sea.className='';
 if(ui.toc){sea.innerHTML=`<div>${bar}<h1>Exercices</h1><p class="dim">Touche un exercice pour y aller.</p><ul class="exo jump">${c.ex.map((x,i)=>`<li><button data-goto="${i}">${x.pose?fig(x.pose,{label:x.n,dull:!x.sets.every(s=>s.ok)&&i!==c.i}):''}<span><b>${esc(x.n)}</b><br><span class="sm dim">${x.sets.every(s=>s.ok)?'Fait':dose(x.d)}</span></span></button></li>`).join('')}</ul></div>`;return}
 if(!e){
  const V=c.ex.filter(x=>x.step&&x.sets.some(s=>s.ok));
  sea.innerHTML=`<div>${bar}<h1>Séance terminée</h1><p>${c.ex.reduce((n,x)=>n+x.sets.filter(s=>s.ok).length,0)} séries faites. Comment c’était ?</p><div class="pick">${['Facile','Juste bien','Difficile'].map(f=>`<button data-feel="${f}" aria-pressed="${c.feel===f}">${f}</button>`).join('')}</div>
  ${V.length?`<h2>As-tu réussi ?</h2><ul class="lst">${V.map(x=>`<li><span><b>${esc(x.n)}</b><br><span class="sm dim">${esc(x.ok)}</span></span><button data-acq="${x.step}" class="${got(x.step)?'go':''}" aria-pressed="${got(x.step)}">${got(x.step)?'Réussi':'Oui'}</button></li>`).join('')}</ul>`:''}
  <label style="margin:20px 0">Une note, si tu veux<textarea id="note" rows="2">${esc(c.note)}</textarea></label><div class="foot"><button class="go wide" data-a="fin">Enregistrer</button><button class="txt wide" data-a="drop">Abandonner sans enregistrer</button></div></div>`;return}
 const p=c.ph,nx=p.t==='rest'&&p.nx,v=nx?c.ex[c.i+1]:e,k=nx?0:Math.max(0,serie(e)),st=v.sets[k],l=lastOf(v.k),repos=p.t==='rest',u=v.d[2].replace('/',' par ');
 const titre={pret:'Prêt ?',prep:'Prépare-toi',work:cotes(e)?(p.cote===2?'Deuxième côté':'Premier côté'):'C’est parti',cote:'Change de côté',reps:v.d[2].includes('/')?'Répétitions par côté':'Répétitions',rest:nx?'Repos, puis :':'Repos'}[p.t];
 const gros=p.t==='reps'?esc(st.r):p.t==='pret'?(chrono(v)?clock(secs(v,st)):esc(st.r)):clock(p.reste||p.dur);
 const fini=repos?e.sets[p.fait]:null;
 sea.className=repos||p.t==='cote'?'repos':'';
 sea.innerHTML=`<div class="lect${(p.t==='reps'&&v.kg)||(repos&&e.kg)?' serre':''}">${bar}<div class="fg">${v.pose?fig(v.pose,{label:v.n}):''}</div><h1>${esc(v.n)}</h1>${v.m?`<p class="mach">${esc(v.m)}</p>`:''}<p class="ser">Série ${k+1} sur ${v.sets.length}${st.kg&&v.kg?', '+esc(st.kg)+' kg'+(v.less?' d’aide':''):''}</p>
 <p class="tit" role="status">${titre}</p><div class="gros" id="gros">${gros}</div>${p.dur?'<div class="jauge"><i id="jauge"></i></div>':''}
 ${p.t==='reps'&&v.kg?pas('kg',st.kg,v.less?'Aide (kg)':'Charge (kg)',v.pas||2.5):''}${repos&&!chrono(e)?pas('r',fini.r,'Réps faites',1)+(e.kg?pas('kg',fini.kg,e.less?'Aide (kg)':'Charge (kg)',e.pas||2.5):''):''}
 ${p.t==='work'||p.t==='cote'||(repos&&!nx)?'':`<p class="how">${esc(v.how)}</p>${l&&v.kg?`<p class="sm dim c">La dernière fois : ${l.sets.map(s=>(s.kg!=null?fr(s.kg)+' kg × ':'')+fr(s.r||0)).join(', ')}</p>`:''}`}
 <div class="foot">${p.t==='pret'?'<button class="go wide geant" data-a="lancer">Lancer</button>':p.t==='reps'?'<button class="go wide geant" data-a="serie">Série finie</button>':`<div class="row"><button class="${p.end?'':'go'}" data-a="pause">${p.end?'Pause':'Reprendre'}</button>${repos?'<button data-a="plus">+15 s</button>':''}<button class="${p.end&&repos?'go':''}" data-a="passer">${repos?'Prêt':'Passer'}</button></div>`}
 <div class="row nav2"><button class="txt" data-a="prev" ${c.i?'':'disabled'}>Exercice précédent</button><button class="txt" data-a="next">${c.i===c.ex.length-1?'Terminer':'Exercice suivant'}</button></div></div></div>`;
 affiche();
}
function affiche(){const p=cur?.ph,g=$('#gros');if(!p?.dur||!g)return;const ms=p.end?p.end-Date.now():p.reste*1000,s=Math.max(0,Math.ceil(ms/1000));if(g.textContent!==clock(s))g.textContent=clock(s);const j=$('#jauge');if(j)j.style.width=Math.max(0,Math.min(100,ms/p.dur/10))+'%';return s}
setInterval(()=>{if(sea.hidden||!cur?.ph?.end||ui.toc)return;const s=affiche();if(s==null)return;if(s<=0)return avance();if(s<=3&&s!==dernier){dernier=s;bip(660)}},200);
sea.addEventListener('input',e=>{if(!cur)return;if(cur.suivi&&e.target.dataset.i){cur.ex[e.target.dataset.i].kgv=e.target.value;cur.touche=1}const f=e.target.dataset.f;if(f)poser(f,e.target.value);if(e.target.id==='note')cur.note=e.target.value;save()});
// La saisie concerne la série qui vient d'être faite pendant le repos, sinon la série en cours.
const cible=()=>{const e=cur.ex[cur.i];return cur.ph?.t==='rest'?cur.ph.fait:Math.max(0,serie(e))};
function poser(f,v){const e=cur.ex[cur.i],k=cible();e.sets[k][f]=v;if(f==='kg')e.sets.forEach((s,i)=>{if(i>k&&!s.ok)s.kg=v})}
// Une séance ouverte sans rien faire n'est pas gardée.
const vide=()=>{if(cur&&!cur.touche&&!cur.note&&!cur.ex.some(e=>e.sets.some(s=>s.ok))){cur=null;save()}};
const closeS=()=>{gele();ui.toc=0;ui.vu=null;ecran?.release?.();vide();if(avant!=null&&avant!=='#seance')history.back();else location.replace('#jour')};
async function enregistrer(b){
 const c=cur;if(c.suivi)c.ex.forEach(e=>e.sets.forEach(s=>s.kg=e.kgv));
 const items=c.ex.map(x=>({k:x.k,n:x.n,u:x.d[2],...(x.less?{less:1}:{}),sets:x.sets.filter(s=>s.ok).map(s=>{const k=x.kg?num(s.kg):null;return{r:num(s.r)||0,...(k!=null&&(k||x.less)?{kg:k}:{})}})})).filter(x=>x.sets.length);
 if(!items.length)return toast(c.suivi?'Coche au moins un exercice':'Fais au moins une série');
 b.disabled=true;const o={type:'seance',plan:c.plan,n:c.n,home:c.home?1:0,t:c.t,date:ymd(new Date(c.t)),min:c.suivi?0:Math.min(180,Math.max(1,Math.round((Date.now()-c.t)/6e4))),feel:c.feel,note:c.note.trim(),items};
 if(await put('seance-'+c.t,o)){cur=null;save();closeS();toast('Séance enregistrée')}else b.disabled=false;
}
sea.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset,keep=()=>{const y=sea.scrollTop;showS();sea.scrollTop=y};
 if(!cur)return;
 if(cur.suivi){
  if(d.fait){const e=cur.ex[d.fait],v=!e.sets[0].ok;if(v&&!cur.ex.some(x=>x.sets[0].ok))cur.t=Date.now();e.sets.forEach(s=>s.ok=v);save();keep();$('#f-'+d.fait)?.focus({preventScroll:true})}
  else if(d.vu){ui.vu=ui.vu===+d.vu?null:+d.vu;keep()}
  else if(d.kg){const e=cur.ex[d.i],v=Math.max(0,(num(e.kgv)||0)+ +d.kg);e.kgv=fr(v);cur.touche=1;$('#k-'+d.i).value=e.kgv;save()}
  else if(d.a==='back')closeS();
  else if(d.a==='fin')enregistrer(b);
  return}
 const e=cur.ex[cur.i],p=cur.ph,haut=()=>{showS();sea.scrollTop=0};
 if(d.pm){const k=cible(),v=Math.max(0,(num(e.sets[k][d.f])||0)+ +d.pm);poser(d.f,fr(v));$('#p-'+d.f).value=fr(v);save()}
 else if(d.acq)acquis(d.acq,keep);
 else if(d.feel){cur.feel=d.feel;save();keep()}
 else if(d.a==='lancer'){reveil();lancer();haut()}
 else if(d.a==='serie'){reveil();serieFaite();haut()}
 else if(d.a==='pause'){reveil();if(p.end)gele();else{p.end=Date.now()+p.reste*1000;delete p.reste;save()}keep()}
 else if(d.a==='plus'){if(p.end)p.end+=15000;else p.reste+=15;p.dur+=15;save();affiche()}
 else if(d.a==='passer'){
  reveil();if(p.t==='work'&&e.d[2]==='s'){const fait=Math.round(p.dur-(p.end?(p.end-Date.now())/1000:p.reste));e.sets[serie(e)].r=String(Math.max(1,fait))}
  avance()}
 else if(d.a==='toc'){ui.toc?0:gele();ui.toc=!ui.toc;haut()}
 else if(d.goto){cur.i=+d.goto;ui.toc=0;cur.ph={t:'pret'};save();haut()}
 else if(d.a==='back'){if(ui.toc){ui.toc=0;showS()}else closeS()}
 else if(d.a==='next'||d.a==='prev'){cur.i+=d.a==='next'?1:-1;cur.ph=cur.i<cur.ex.length?{t:'pret'}:null;save();haut()}
 else if(d.a==='drop'){if(!d.sure){b.dataset.sure=1;b.textContent='Confirmer l’abandon ?';return}cur=null;save();closeS()}
 else if(d.a==='fin')enregistrer(b);
});
// Quitter l'écran avec le bouton retour du téléphone, ou recharger, met le compteur en pause.
addEventListener('hashchange',()=>{if(location.hash!=='#seance'){gele();ui.vu=null;ecran?.release?.();const c=cur;vide();if(c&&!cur)render()}});
gele();
window.claude?.hot?.snapshot?.(()=>({ui}));
const boot=d=>{ui=d?.ui||{};render();start()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
