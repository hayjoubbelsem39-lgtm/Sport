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
 const goLocal=()=>{clearTimeout(slow);local=ready=true;docs=ls.get('cuivre-docs')||{};menage();navigator.storage?.persist?.().catch(()=>{});render()};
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
const reps=e=>!e.d[2].startsWith('reps')||e.d[1]===1?'':['tr-negative','at-libre'].includes(e.k||e.id)?'Entre deux répétitions : quelques secondes, le temps de te replacer.':'Entre deux répétitions : pas de pause, enchaîne calmement.';
const doseSk=(s,x)=>s.cat==='souplesse'?[Math.max(3,x.d[0]),x.d[1],x.d[2]]:x.d,pl=(n,m)=>n+' '+m+(n>1?'s':'');
const titreMu=(s,x)=>s.cat==='souplesse'&&x.id!=='po-fessier'?'Étire':'Travaille';
const nomsMu=(mu,tout)=>{const[a,b]=mu.split('/').map(t=>t.split(' ').filter(Boolean).map(k=>tout?MUSCLES[k]:MUSCLES[k].replace(/ \(.*/,'')));return cap([...new Set(tout?a:a.map(x=>x==='milieu du dos'?'dos':x))].join(', '))+(tout&&b.length?', et un peu : '+b.join(', '):'')};
const musc=(mu,ti)=>`<div class="mus">${corps(mu)}<p><b>${ti}</b><br>${nomsMu(mu,1)}</p></div>`;
function build(k){
 const vus=new Set();
 return PLANS[k].list.map(x=>{
  if(x[0]!=='@')return{k:x,ti:EXOS[x].et?'Étire':'Travaille',...EXOS[x]};
  const s=x==='@cali'?active('cali'):skill(x.slice(1)),e=nowStep(s),d=doseSk(s,e);
  return{k:e.id,n:e.n,d,how:e.how,pose:e.pose,step:e.id,ok:e.ok,rest:restSk(s,e),mu:MU[e.id]||MU[s.id],ti:titreMu(s,e)};
 }).filter(e=>!vus.has(e.k)&&vus.add(e.k));
}
const dose=d=>d[2]==='min'?(d[0]>1?d[0]+' × ':'')+d[1]+' min':`${d[0]} × ${d[1]} ${d[2].replace('reps','répétitions').replace('/',' par ')}`;
const mins=L=>Math.round(L.reduce((t,e)=>{const[s,r,u]=e.d,w=u==='min'?r*60:/^s/.test(u)?r*(u.includes('/')?2:1):45;return t+s*(w+(e.rest||0))+30},0)/60);
const semaine=()=>docs.reglages?.sem||(docs.reglages?.jours||docs.reglages?.semaine||SEMAINE).map((k,i)=>k==='A'||k==='B'?k:SEMAINE[i]==='C'?'C':''),salleLe=d=>/^[AB]$/.test(semaine()[d.getDay()]),JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const seances=()=>all('seance').sort((a,b)=>b.t-a.t);
const monday=(d=new Date())=>add(d,-((d.getDay()+6)%7));
// Souplesse : on alterne avec la dernière série faite, même si un soir a sauté.
const soir=()=>{const t=seances().find(s=>/^S[12]$/.test(s.plan));return{fait:!!t&&t.date===ymd(),k:t?(t.date===ymd()?t.plan:t.plan==='S1'?'S2':'S1'):'S1'}};
const poids=()=>all('poids').sort((a,b)=>a.date<b.date?-1:1);
const rungs=s=>`<div class="rungs" aria-hidden="true">${s.steps.map(x=>`<i class="${got(x.id)?'ok':x===nowStep(s)?'now':''}"></i>`).join('')}</div>`;

// ---- Vues
const etapes=s=>`${nOk(s)} sur ${s.steps.length} étapes`;
// Écran unique : ce qu'il y a à faire aujourd'hui, rien d'autre.
const li=(a,h,p)=>`<li><${a}><span><b>${h}</b><br><span class="dim sm">${p}</span></span></${a.split(' ')[0]}></li>`;
const coche=(on,attr,h,p,f='')=>`<button class="lig" ${attr} aria-pressed="${on}"><i class="case ${on?'on':''}"></i>${f}<span><b>${h}</b><br><span class="dim sm">${p}</span></span></button>`;
const duJour=k=>seances().find(s=>s.plan===k&&s.date===ymd());
// Charge affichée : celle réglée à la main, sinon la dernière notée, sinon le point de départ.
const charge=e=>docs.charges?.v?.[e.k]??lastOf(e.k)?.sets.at(-1)?.kg??num(e.init);
const photo=e=>docs['photo-'+(e.ph||e.k)]?.img;
// Ce qui est prévu à n jours d'ici, exercice par exercice. La souplesse alterne à partir de ce soir.
const soirDans=n=>{const k=soir().k;return n%2?(k==='S1'?'S2':'S1'):k};
function etapesJour(lieu,n=0){
 const g=semaine()[add(new Date(),n).getDay()],de=k=>build(k).map(e=>({...e,plan:k,fait:!n&&(PLANS[k].home?!!duJour(k):!!duJour(k)?.items?.some(x=>x.k===e.k))}));
 if(lieu==='maison')return[...(g==='C'?de('C'):[]),...de(soirDans(n))];
 const k=lieu==='salle'?g:lieu;return k==='A'||k==='B'?de(k):[];
}
// Jour passé : ce qui a été noté, rien d'autre.
function vPasse(t){
 const L=seances().filter(s=>s.date===ymd(t)).reverse(),m=docs['marche-'+ymd(t)],k=docs['poids-'+ymd(t)];
 return '<h1 class="lieu">Ce que tu as fait</h1>'+(L.length||m||k?'':'<p class="dim c">Rien de noté ce jour-là.</p>')+L.map(s=>`<h2 class="soir">${esc(s.n)}</h2><ul class="lst">${(s.items||[]).map(e=>{const x=e.sets.at(-1),kg=x?.kg;return `<li><span>${esc(EXOS[e.k]?.n||e.n)}</span><span class="cu num">${kg!=null?fr(kg)+(e.less?' kg d’aide':' kg'):pl(e.sets.length,'série')}</span></li>`}).join('')}</ul>`).join('')+(k?`<p class="cu c bravo">Poids : ${fr(k.kg)} kg</p>`:'')+(m?`<p class="cu c bravo">Marche faite${m.min?' : '+duMin(m.min):''}</p>`:'');
}
// Une grande carte par lieu : on touche, puis on avance exercice par exercice.
function carte(lieu,n){
 const L=etapesJour(lieu,n);if(!L.length)return '';
 const f=L.filter(e=>e.fait).length,salle=lieu==='salle',noms=[...new Set(L.map(e=>e.plan))].map(k=>PLANS[k].home?(k==='C'?'Barre de traction':'souplesse'):PLANS[k].n).join(' et ');
 return `<a class="carte ${f===L.length?'ok':''}" id="c-${lieu}" href="#faire-${lieu}">${fig(L[0].pose,{label:''})}<span><b>${salle?'Sport à la salle':'Sport à la maison'}</b><span>${cap(noms)}</span><span class="${f?'cu':'dim'}">${f===L.length?'C’est fait, bravo !':f?f+' sur '+L.length+' faits':L.length+' exercices'+(salle?'':', '+[...new Set(L.map(e=>e.plan))].reduce((t,k)=>t+mins(build(k)),0)+' min')}</span></span>${FL(0)}</a>`;
}
// Position du compteur en cours, pour que l'écran et lui montrent le même exercice.
const enCours=L=>{const d=cur&&!cur.saved?L.findIndex(e=>e.plan===cur.plan&&!e.fait):-1;return d<0?undefined:d+Math.min(cur.i,cur.ex.length-1)};
// Un exercice par écran : image en grand, charge, puis les explications.
function vFaire(lieu){
 const n=/^[AB]$/.test(lieu)?0:ui.jour||0,L=etapesJour(lieu,n);if(!L.length)return '';
 if(ui.lieu!==lieu||ui.pos==null){ui.lieu=lieu;ui.pos=Math.max(0,enCours(L)??L.findIndex(e=>!e.fait))}
 const i=ui.pos=Math.min(ui.pos,L.length-1),e=L[i],kg=charge(e),c=conseil(e),home=PLANS[e.plan].home,im=photo(e);
 const ar=(id,j,t,g)=>`<button class="ar" id="${id}" data-pos="${j}" ${L[j]?'':'disabled'} aria-label="${t}">${FL(g)}</button>`;
 return `<div class="rungs">${L.map((x,j)=>`<i class="${x.fait?'ok':''}${j===i?' now':''}"></i>`).join('')}</div><p class="dim c compte" role="status">Exercice ${i+1} sur ${L.length}${home?', '+(e.plan==='C'?'barre':'souplesse'):''}</p>
 <div class="stage grand" id="stage">${ar('prec',i-1,'Exercice précédent',1)}${im?`<img class="${e.ph?'large':''}" src="${esc(im)}" alt="La machine dans ta salle">`:fig(e.pose,{label:e.n})}${ar('suiv',i+1,'Exercice suivant',0)}</div>
 <h1 class="nomex">${esc(e.n)}</h1><p class="cu c dosex">${dose(e.d)}${c!=null?`, essaie ${fr(c)} kg`:''}</p>
 ${e.kg?`<div class="pas"><span>${e.less?'Aide (kg)':'Charge (kg)'}</span><button id="kgm" data-kg="-${e.pas}" data-k="${e.k}" aria-label="Moins">−</button><input id="kgv" data-k="${e.k}" inputmode="decimal" value="${kg!=null?fr(kg):''}" placeholder="0" aria-label="Charge en kg"><button id="kgp" data-kg="${e.pas}" data-k="${e.k}" aria-label="Plus">+</button></div>`:''}
 ${e.de?`<div class="mvt">${e.de.split(' ').map((p,i)=>`<div>${fig(p,{label:i?'Arrivée':'Départ'})}<span>${i?'Arrivée':'Départ'}</span></div>`).join('')}</div>`:''}
 ${e.g?`<dl class="geste">${['Départ','Arrivée','Ta position','À éviter','Tu dois sentir'].map((t,j)=>`<div><dt>${e.k==='planche'&&j===1?'Tenue':t}</dt><dd>${esc(e.g[j])}</dd></div>`).join('')}</dl><p class="dim sm">${e.k==='planche'?'Arrête quand le bassin commence à descendre.':e.k==='gobelet'?'Descends lentement en 2 à 3 secondes, remonte en 1 à 2 secondes.':'Aller en 1 à 2 secondes, retour lent en 2 à 3 secondes.'}</p>`:`<p>${esc(e.how)}</p>`}
 ${e.voir?`<p class="voir"><b>${e.m||/câble|siège|banc/i.test(e.voir)?'La machine':'Le matériel'}</b><br>${esc(e.voir)}${e.m?`<br><span class="dim">Écrit dessus : ${esc(e.m)}</span>`:''}</p>`:''}${musc(e.mu,e.ti)}
 ${!home&&e.k!=='planche'?`<button class="txt wide" data-photo="${e.ph||e.k}">${im?'Changer la photo':'Ajouter ma photo de la machine'}</button>`:''}
 ${n?'':`<div class="foot">${home?(e.fait?`<p class="cu c bravo">${e.plan==='C'?'Barre faite':'Souplesse faite'}, bravo !</p>`:`<button class="go wide geant" id="go-${e.plan[0]}" data-go="${e.plan}" data-de="${L.filter(x=>x.plan===e.plan).indexOf(e)}">${cur?.plan===e.plan?'Reprendre le compteur':'Lancer le compteur'}</button>`):`<button class="${e.fait?'':'go'} wide geant" id="fait" data-fait="${e.k}" data-plan="${e.plan}" aria-pressed="${e.fait}">${e.fait?'Fait ✓ (toucher pour annuler)':'C’est fait'}</button>`}</div>`}`;
}
function vJour(){
 if(ui.base!==ymd()){ui.base=ymd();ui.jour=0}
 const n=ui.jour||0,t=add(new Date(),n),nom={'-1':'Hier',0:'Aujourd’hui',1:'Demain'}[n];
 return `<div class="jours"><button id="j-av" data-jour="${n-1}" aria-label="Jour précédent" ${n<=-30?'disabled':''}>${FL(1)}</button><p role="status">${nom?`<b>${nom}</b><br>`:''}${cap(fd(t,{weekday:'long',day:'numeric',month:'long'}))}</p><button id="j-ap" data-jour="${n+1}" aria-label="Jour suivant" ${n>=14?'disabled':''}>${FL(0)}</button></div>${n<0?vPasse(t):`<div class="cartes">${carte('salle',n)}${carte('maison',n)}${cartePeser(n)}</div>`+(n?'':vAuj())}${n?'<button class="wide" id="auj" data-jour="0">Revenir à aujourd’hui</button>':''}`;
}
// ---- Pesée : un jour par semaine (lundi par défaut), rappelée deux jours de plus si elle a été oubliée.
const jourPesee=()=>docs.reglages?.pesee??1;
function cartePeser(n){
 const t=add(new Date(),n),j=(t.getDay()-jourPesee()+7)%7,W=poids(),fait=!n&&W.find(p=>p.date>=ymd(add(t,-j)));
 if(j&&(n||j>2||fait))return '';
 const x=`${fig('balance',{label:''})}<span><b>Me peser</b><span>Le matin, avant de manger</span><span class="${fait?'cu':'dim'}">${fait?fr(fait.kg)+' kg, c’est noté':j?'Pas encore fait cette semaine':'Une fois par semaine'}</span></span>`;
 return n?`<div class="carte">${x}</div>`:`<a class="carte ${fait?'ok':''}" id="c-peser" href="#peser">${x}${FL(0)}</a>`;
}
function vPeser(){
 const W=poids(),d=W.at(-1),fait=d?.date===ymd(),av=fait?W.at(-2):d,o=docs.reglages?.objectif,e=fait&&av?Math.round((d.kg-av.kg)*10)/10:0,v=ui.kg||(d?fr(d.kg):'');
 return `<h1 class="lieu">Me peser</h1><div class="hero bas">${fig('balance',{label:'Pesée',min:175})}</div>${fait?`<p class="tit c">C’est noté</p><div class="gros c chro">${fr(d.kg)}</div><p class="c">${av?(e?(e<0?'−':'+')+fr(Math.abs(e))+' kg':'Comme')+(e?' depuis':'')+' le '+fd(day(av.date))+'. ':''}${o?(d.kg>o?'Encore '+fr(d.kg-o)+' kg avant ton objectif.':'Objectif atteint, bravo !'):''}</p>`:`<p class="dim c">${d?'La dernière fois : '+fr(d.kg)+' kg, le '+fd(day(d.date)):'Note ton poids du jour.'}</p>`}
 <form id="fPoids" class="peser"><div class="pas"><span>${fait?'Corriger (kg)':'Poids (kg)'}</span><button type="button" data-pd="-0.1" aria-label="Moins">−</button><input id="kg" inputmode="decimal" value="${esc(v)}" placeholder="0" aria-label="Poids en kg" required><button type="button" data-pd="0.1" aria-label="Plus">+</button></div><button class="${fait?'':'go'} wide geant">${fait?'Enregistrer la correction':'Noter mon poids'}</button></form><p class="dim sm c">Même balance, le matin, après les toilettes. Un écart de 1 kg d’une semaine à l’autre peut venir de l’eau : regarde la tendance sur un mois.</p>`;
}
// ---- Marche. Le chrono retient l'heure de départ : il reste juste même écran éteint ou appli fermée.
let mar=ls.get('cuivre-marche');
const marSec=()=>mar?Math.floor(mar.acc+(mar.t0?Math.max(0,Date.now()-mar.t0)/1000:0)):0;
const hms=s=>(s>=3600?Math.floor(s/3600)+':'+p2(Math.floor(s%3600/60)):Math.floor(s/60))+':'+p2(s%60);
const duMin=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+p2(m%60):'');
const marGarde=()=>ls.set('cuivre-marche',mar);
async function marFin(){
 const m=mar,d=docs['marche-'+m.date],min=Math.max(1,Math.round(marSec()/60));
 if(await put('marche-'+m.date,{type:'marche',date:m.date,min:(d?.min||0)+min})){mar=null;marGarde();render();toast('Marche enregistrée : '+duMin(min))}
}
const marMin=v=>{if(v>=1&&v<=900)put('marche-'+ymd(),{type:'marche',date:ymd(),min:Math.round(v)})};
function vMarche(){
 const d=docs['marche-'+ymd()];
 if(mar)return `<h1 class="lieu">Marche</h1><div class="hero bas">${fig('marche',{label:'Marche',min:175})}</div><p class="tit c" role="status">${mar.t0?'C’est parti':'En pause'}</p><div class="gros c chro" id="chro">${hms(marSec())}</div><p class="dim sm c">${mar.t0?'Tu peux verrouiller ton téléphone, le temps continue.':'Le temps est arrêté.'}</p><div class="foot"><div class="row"><button class="wide geant" data-marche="${mar.t0?'pause':'go'}">${mar.t0?'Pause':'Reprendre'}</button><button class="go wide geant" data-marche="fin">Terminer</button></div></div>`;
 return `<h1 class="lieu">Marche</h1><div class="hero bas">${fig('marche',{label:'Marche',min:175})}</div>${d?`<p class="tit c">${d.min?'Aujourd’hui':'C’est fait, bravo !'}</p>${d.min?`<div class="gros c chro">${duMin(d.min)}</div>`:''}<div class="pas"><span>Corriger (min)</span><button id="mm" data-min="-1" aria-label="Moins">−</button><input id="marmin" inputmode="numeric" value="${d.min||''}" placeholder="0" aria-label="Minutes de marche"><button id="mp" data-min="1" aria-label="Plus">+</button></div>`:'<div class="gros c chro">0:00</div><p class="dim c">Marche à ton rythme. Tu dois pouvoir parler.</p>'}<div class="foot"><button class="go wide geant" data-marche="go">${d?'Marcher encore':'Démarrer'}</button><button class="txt wide" data-marche="${d?'annuler':'sans'}">${d?'Effacer la marche du jour':'Je l’ai faite sans chrono'}</button></div>`;
}
setInterval(()=>{const c=$('#chro')||$('#chro2');if(c&&mar?.t0)c.textContent=hms(marSec())},500);
function vAuj(){
 const t=new Date(),m=docs['marche-'+ymd()];let d=1;while(d<8&&!salleLe(add(t,d)))d++;
 return `<div class="cartes"><a class="carte ${m&&!mar?'ok':''}" id="c-marche" href="#marche">${fig('marche',{label:''})}<span><b>Marche</b><span>Le matin, à ton rythme</span><span class="${m||mar?'cu':'dim'}">${mar?`${mar.t0?'En cours':'En pause'} : <span id="chro2" class="num">${hms(marSec())}</span>`:m?(m.min?duMin(m.min)+', bravo !':'C’est fait, bravo !'):'Avec un chrono'}</span></span>${FL(0)}</a></div>${!salleLe(t)&&d<8?`<p class="dim sm c">Prochaine séance à la salle : ${d===1?'demain':JOURS[add(t,d).getDay()]}</p>`:''}`;
}
const vPlus=()=>`<h1>Plus</h1><p class="dim">Tout ce qui est ici est facultatif.</p><ul class="lst menu">${all('photo').length?'':li('a href="#photos"','Ajouter les photos de mes machines','Avec le code donné par Claude')}${li('a href="#progres"','Mon poids et mes progrès','Pesées, records, séances passées')}${li('a href="#competences"','Mes figures','Traction, équerre, grand écart, étape par étape')}${li('button data-go="C"','Barre de traction',build('C').map(e=>e.n).join(', '))}${['A','B'].map(k=>li(`a href="#faire-${k}"`,'Salle : '+PLANS[k].n.toLowerCase(),'Pour la faire un autre jour')).join('')}${li('a href="#semaine"','Mes jours','Choisir les jours de salle, de barre et de pesée')}</ul>`;
const vPhotos=()=>`<h1>Mes photos</h1>${all('photo').length?'<p>Tes photos sont dans l’appli.</p>':`<p>Tape le code. Les espaces et les majuscules ne comptent pas.</p><form id="fCode"><label>Code<input id="code" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><button class="go">Ajouter</button></form>`}`;
// photos.bin est chiffré (sel 16, iv 12, puis AES-GCM) : illisible sans le code.
async function dechiffrer(code){
 const r=await fetch('photos.bin');if(!r.ok)throw Error('reseau');
 const b=new Uint8Array(await r.arrayBuffer()),c=crypto.subtle,k=await c.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']),key=await c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(0,16),iterations:300000},k,{name:'AES-GCM',length:256},false,['decrypt']);
 return JSON.parse(new TextDecoder().decode(await c.decrypt({name:'AES-GCM',iv:b.slice(16,28)},key,b.slice(28))));
}
const vSemaine=()=>`<h1>Mes jours</h1><p class="dim">La souplesse reste tous les soirs.</p>${[1,2,3,4,5,6,0].map(d=>`<label class="sel"><b>${cap(JOURS[d])}</b><select id="sem-${d}" data-sem="${d}">${['','A','B','C'].map(k=>`<option value="${k}" ${semaine()[d]===k?'selected':''}>${k?(PLANS[k].home?'':'Salle : ')+PLANS[k].n.replace(/^D/,PLANS[k].home?'D':'d'):'Souplesse seulement'}</option>`).join('')}</select></label>`).join('')}<h2>Ma pesée</h2><label class="sel"><b>Jour</b><select id="jpesee">${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${jourPesee()===d?'selected':''}>${cap(JOURS[d])}</option>`).join('')}</select></label>`;
function vComp(){
 const c=ui.cat||'cali',L=path(c),a=active(c);
 return `<h1>Figures</h1><div class="seg tri">${CATS.map(x=>`<button id="t-${x.id}" data-cat="${x.id}" aria-pressed="${x.id===c}">${x.n}</button>`).join('')}</div><p class="dim">${c==='souplesse'?'Tu travailles chaque figure un soir sur deux, étape par étape.':'Une figure à la fois. La suivante se débloque quand tu maîtrises celle-ci.'}</p>
 <ol class="path">${L.map((s,i)=>{const f=fini(s),on=!f&&(c==='souplesse'||s===a);return `<li class="${f?'ok':on?'on':'non'}"><a href="#f-${s.id}">${fig((on?nowStep(s):s.steps.at(-1)).pose,{dull:!f&&!on,label:s.n})}<span><b>${esc(s.n)}</b><br><span class="sm ${on?'cu':'dim'}">${f?'Maîtrisée':on?'En cours, '+etapes(s):nOk(s)?'Verrouillée, déjà '+etapes(s):'Verrouillée'}</span>${on?rungs(s):''}</span></a></li>`}).join('')}</ol>`;
}
function vSkill(s){
 const n=s.steps.indexOf(nowStep(s)),i=Math.min(s.steps.length-1,Math.max(0,ui.fig===s.id&&ui.pas!=null?ui.pas:n)),x=s.steps[i],ok=docs['acquis-'+x.id],L=path(s.cat),av=L[L.indexOf(s)-1],op=libre(s),suiv=L[L.indexOf(s)+1];
 return `<div class="fighead"><h1>${esc(s.n)}</h1><p class="dim">Étape ${i+1} sur ${s.steps.length}</p></div>
 <div class="stage" id="stage"><button class="ar" id="prec" data-pas="${i-1}" ${i?'':'disabled'} aria-label="Étape précédente">${FL(1)}</button>${fig(x.pose,{dull:!ok&&(!op||i>n),label:x.n,min:165})}<button class="ar" id="suiv" data-pas="${i+1}" ${i<s.steps.length-1?'':'disabled'} aria-label="Étape suivante">${FL(0)}</button></div>${rungs(s)}
 <h2>${esc(x.n)}</h2><p>${esc(x.how)}</p><dl><div><dt>Entraînement</dt><dd>${dose(doseSk(s,x))}</dd></div><div><dt>${titreMu(s,x)}</dt><dd>${nomsMu(MU[x.id]||MU[s.id],1)}</dd></div><div><dt>Repos</dt><dd>${duree(restSk(s,x))} entre les séries${reps(x)?`<br><span class="sm dim">${reps(x)}</span>`:''}</dd></div><div><dt>Maîtrisée quand</dt><dd>${esc(x.ok)}</dd></div></dl>
 ${ok?`<p class="cu">Maîtrisée le ${fd(day(ok.date))}</p>${fini(s)&&suiv&&!fini(suiv)&&s.cat==='cali'?`<a class="btn go wide" href="#f-${suiv.id}">Figure suivante : ${esc(suiv.n)}</a>`:i<s.steps.length-1?`<button class="go wide" id="cont" data-pas="${i+1}">Étape suivante</button>`:''}<button class="txt" id="ann" data-ok="${x.id}">Annuler cette étape</button>`
 :!op?`<p class="warn">Débloquée quand tu maîtrises « ${esc(av.n)} ».</p>`:i>n?`<p class="warn">D’abord : ${esc(s.steps[n].n.toLowerCase())}.</p><button class="wide" id="cont" data-pas="${n}">Revenir à mon étape</button>`:`<button class="go wide" id="yes" data-ok="${x.id}">J’y arrive</button>`}
 ${s.warn?`<p class="sm warn">${esc(s.warn)}</p>`:''}${s.id==='traction'?'<p class="sm dim">Avant de te suspendre chez toi, vérifie que ta barre est bien fixée et prévue pour ton poids.</p>':''}${s.cat==='souplesse'?'<p class="sm dim">Échauffe-toi 5 minutes avant. Tu dois sentir un étirement, jamais une douleur vive.</p>':''}`;
}
const FL=g=>`<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="${g?'M15 4l-8 8 8 8':'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function records(){
 const R={};for(const s of[...seances()].reverse())for(const e of s.items||[]){const kg=e.sets.map(x=>x.kg).filter(x=>x>0),v=kg.length?(e.less?Math.min(...kg):Math.max(...kg)):Math.max(...e.sets.map(x=>x.r||0)),u=kg.length?(e.less?'kg d’aide':'kg'):e.u.replace('reps','répétitions');if(!v||e.u==='min')continue;const k=e.k+(kg.length?'k':'r'),r=R[k]??={n:EXOS[e.k]?.n||e.n,u,first:v,best:v};r.best=e.less&&kg.length?Math.min(r.best,v):Math.max(r.best,v)}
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
 <section><h2>Régularité</h2><div class="wk">${[7,6,5,4,3,2,1,0].map(i=>{const a=ymd(add(w0,-7*i)),b=ymd(add(w0,-7*i+7)),n=S.filter(s=>/^[AB]$/.test(s.plan)&&s.date>=a&&s.date<b).length;return `<div role="img" aria-label="Semaine du ${fd(day(a))} : ${n} sur 2">${[1,0].map(j=>`<i class="${n>j?'ok':''}"></i>`).join('')}${day(a).getDate()}/${day(a).getMonth()+1}</div>`}).join('')}</div><p class="sm dim">Deux séances de salle par semaine, sur huit semaines.</p><p><b>Souplesse cette semaine : ${pl(new Set(S.filter(s=>/^S/.test(s.plan)&&s.date>=ymd(w0)).map(s=>s.date)).size,'soir')} sur 7</b></p><p><b>Marche cette semaine : ${pl(all('marche').filter(x=>x.date>=ymd(w0)).length,'jour')} sur 7${(t=>t?', '+duMin(t):'')(all('marche').filter(x=>x.date>=ymd(w0)).reduce((t,x)=>t+(x.min||0),0))}</b></p>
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
 const fa=/^faire-(salle|maison|A|B)$/.exec(h),v=s?vSkill(s):fa?vFaire(fa[1]):{competences:vComp,progres:vProg,semaine:vSemaine,plus:vPlus,photos:vPhotos,marche:vMarche,peser:vPeser}[h]?.();ici=location.hash;
 if(!sea.hidden){sea.hidden=true;document.body.style.overflow=''}
 vue.innerHTML=v||vJour();$('#retour').hidden=!v;$('#plus').hidden=!!v;
 if(open&&$('details')?.id===open)$('details').open=true;if(fid)document.getElementById(fid)?.focus({preventScroll:true});courbe();
}
// Retour : revient à l'écran précédent, ou à l'écran parent si l'appli s'est ouverte ici.
const retour=()=>{if(avant!=null)history.back();else{location.replace(/^#[fc]-/.test(location.hash)?'#competences':/^#(plus|marche|peser|faire-(salle|maison))$/.test(location.hash)?'#jour':'#plus')}};
$('#retour').innerHTML=FL(1);$('#retour').addEventListener('click',retour);
addEventListener('hashchange',()=>{avant=ici;ici=location.hash;if(!/^#(faire|seance)/.test(avant+ici)&&!/^#faire/.test(ici))ui.jour=0;if(!/^#(faire|seance)/.test(avant))ui.pos=null;else if(avant==='#seance'&&ui.lieu)ui.pos=enCours(etapesJour(ui.lieu))??ui.pos;document.activeElement?.blur();ui.fig=null;const s=/^#[fc]-/.test(ici)&&skill(ici.slice(3));if(s)ui.cat=s.cat;render();if(ici!=='#competences')scrollTo(0,0)});
let tx=null;vue.addEventListener('touchstart',e=>{tx=e.target.closest('#stage')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
vue.addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(y))$(x<0?'#suiv':'#prec')?.click()},{passive:true});
addEventListener('resize',courbe);
vue.addEventListener('focusout',()=>setTimeout(()=>dirty&&render(),150));
vue.addEventListener('input',e=>{if(e.target.id==='kg')ui.kg=e.target.value});
const acquis=async(id,f)=>{const was=got(id);if(await put('acquis-'+id,was?null:{type:'acquis',step:id,date:ymd()})){const sk=SKILLS.find(s=>s.steps.some(x=>x.id===id));toast(was?'Remis à travailler':fini(sk)?`Figure maîtrisée : ${sk.n} !`:'Étape maîtrisée. Bravo !');f?.()}};
vue.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go)ouvrir(d.go,+d.de||0);
 else if(d.pos!=null){ui.pos=+d.pos;render();scrollTo(0,0)}
 else if(d.jour!=null){ui.jour=+d.jour;render();scrollTo(0,0)}
 else if(d.marche==='go'){if(!ready)return;mar={acc:0,date:ymd(),...mar,t0:Date.now()};marGarde();render()}
 else if(d.marche==='pause'){mar={...mar,acc:marSec(),t0:null};marGarde();render()}
 else if(d.marche==='fin'){if(mar)marFin()}
 else if(d.marche==='sans')put('marche-'+ymd(),{type:'marche',date:ymd()});
 else if(d.marche==='annuler'){if(b.dataset.sure)put('marche-'+ymd(),null);else{b.dataset.sure=1;b.textContent='Confirmer ?'}}
 else if(d.pd){const i=$('#kg');i.value=ui.kg=fr(Math.max(0,Math.round(((num(i.value)||0)+ +d.pd)*10)/10))}
 else if(d.min)marMin((num($('#marmin').value)||0)+ +d.min);
 else if(d.photo)prendre(d.photo);
 else if(d.kg)regler(d.k,Math.max(0,(num($('#kgv').value)||0)+ +d.kg));
 else if(d.fait){
  const L=etapesJour(ui.lieu),j=ui.pos;if(!L[j].fait){L[j].fait=true;const reste=L.findIndex((x,i)=>i>j&&!x.fait),x=reste<0?L.findIndex(x=>!x.fait):reste;if(x>=0)ui.pos=x;cocher(d.plan,d.fait);if(x<0){toast('Séance finie, bravo !');retour()}else scrollTo(0,0)}else cocher(d.plan,d.fait)}
 else if(d.cat){ui.cat=d.cat;render()}
 else if(d.pas!=null){ui.fig=location.hash.slice(3);ui.pas=+d.pas;render()}
 else if(d.ok){const i=skill(location.hash.slice(3)).steps.findIndex(x=>x.id===d.ok);ui.fig=location.hash.slice(3);ui.pas=i;acquis(d.ok)}
 else if(d.exp){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cuivre:1,docs})],{type:'application/json'}));a.download='cuivre-'+ymd()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Copie dans tes téléchargements')}
 else if(d.imp){const f=document.createElement('input');f.type='file';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(j.cuivre!==1||!j.docs||typeof j.docs!=='object')throw 0;const m={...docs,...j.docs};localStorage.setItem('cuivre-docs',JSON.stringify(m));docs=m;render();toast(Object.keys(j.docs).every(k=>k.startsWith('photo-'))?'Photos ajoutées':'Copie reprise')}catch{toast('Ce fichier n’est pas une copie de Cuivre')}};f.click()}
 else if(d.del){if(b.dataset.sure)put(d.del,null);else{b.dataset.sure=1;b.textContent='Confirmer ?'}}
});
vue.addEventListener('change',e=>{if(e.target.id==='jpesee')return put('reglages',{...docs.reglages,type:'reglages',pesee:+e.target.value});if(e.target.id==='marmin')return marMin(num(e.target.value));if(e.target.id==='kgv'){const v=num(e.target.value);if(v!=null&&v>=0)regler(e.target.dataset.k,v);return}const d=e.target.dataset.sem;if(d!=null){const w=[...semaine()];w[d]=e.target.value;put('reglages',{...docs.reglages,type:'reglages',sem:w})}});
vue.addEventListener('submit',async e=>{
 e.preventDefault();const ok=k=>k>=30&&k<=300;
 if(e.target.id==='fCode'){
  const code=$('#code').value.toLowerCase().replace(/[^a-z0-9]/g,'');document.activeElement.blur();let j;toast('Un instant…');
  try{j=await dechiffrer(code)}catch(x){return toast(x.name==='OperationError'?'Ce n’est pas le bon code, vérifie-le':'Pas de connexion, réessaie')}
  try{const m={...docs,...j.docs};localStorage.setItem('cuivre-docs',JSON.stringify(m));docs=m;location.hash='jour';toast('Photos ajoutées')}catch{toast('Mémoire du téléphone pleine')}
  return}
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
document.addEventListener('visibilitychange',()=>{if(document.hidden||!ready)return;if(cur&&!sea.hidden)allume();else{menage();render()}});

// ---- Salle : un exercice touché est enregistré tout de suite.
function cocher(k,x){
 const e=build(k).find(e=>e.k===x),s=duJour(k),avant=s?.items||[],kg=e.kg?charge(e):null,t=s?.t||Date.now();
 const items=avant.some(i=>i.k===x)?avant.filter(i=>i.k!==x):[...avant,{k:x,n:e.n,u:e.d[2],...(e.less?{less:1}:{}),sets:Array.from({length:e.d[0]},()=>({r:e.d[1],...(kg!=null?{kg}:{})}))}];
 navigator.vibrate?.(30);
 put(s?.id||'seance-'+t,items.length?{...(s?.note?{note:s.note}:{}),type:'seance',plan:k,n:PLANS[k].n,home:0,t,date:ymd(new Date(t)),min:0,items}:null);
}
// Deux séances réussies à la même charge : on propose le cran suivant.
function conseil(e){
 if(!e.kg)return null;const H=seances().filter(s=>s.date<ymd()).map(s=>(s.items||[]).find(x=>x.k===e.k)).filter(x=>x?.sets.some(s=>s.kg!=null)).slice(0,2);
 const kg=H[0]?.sets.at(-1).kg,plein=x=>x.sets.length>=e.d[0]&&x.sets.every(s=>s.kg===kg&&s.r>=e.d[1]),v=e.less?kg-e.pas:kg+e.pas;
 return H.length>1&&H.every(plein)&&charge(e)===kg&&v>=0?v:null;
}
// Charge gardée tout de suite, y compris pour l'exercice déjà coché aujourd'hui.
async function regler(k,v){
 await put('charges',{type:'charges',v:{...docs.charges?.v,[k]:v}});
 for(const s of seances().filter(s=>!s.home&&s.date===ymd()&&s.items?.some(x=>x.k===k))){const{id,...o}=s;put(id,{...o,items:o.items.map(x=>x.k===k?{...x,sets:x.sets.map(y=>({...y,kg:v}))}:x)})}
}
// Photo d'une machine : réduite puis gardée sur ce téléphone seulement.
function prendre(id){
 const f=document.createElement('input');f.type='file';f.accept='image/*';
 f.onchange=async()=>{try{const b=await createImageBitmap(f.files[0]),r=Math.min(1,520/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);if(await put('photo-'+id,{type:'photo',img:c.toDataURL('image/jpeg',.72)}))toast('Photo ajoutée')}catch{toast('Impossible de lire cette photo')}};f.click();
}

// ---- Maison : le lecteur avec compteur, enregistré tout seul à la fin.
const garder=async c=>{
 const items=c.ex.map(x=>({k:x.k,n:x.n,u:x.d[2],...(x.less?{less:1}:{}),sets:x.sets.filter(s=>s.ok).map(s=>{const k=x.kg?num(c.suivi?x.kgv:s.kg):null;return{r:num(s.r)||0,...(k!=null&&(k||x.less)?{kg:k}:{})}})})).filter(x=>x.sets.length);
 return !items.length||put('seance-'+c.t,{type:'seance',plan:c.plan,n:c.n,home:c.home?1:0,t:c.t,date:ymd(new Date(c.t)),min:c.suivi?0:Math.min(180,Math.max(1,Math.round(((c.fin||Date.now())-c.t)/6e4))),items});
};
// Séance déjà enregistrée, d'un autre jour ou d'une ancienne version : on la range.
function menage(){if(!cur)return;const c=cur;if(c.saved||c.suivi||!PLANS[c.plan]?.home||ymd(new Date(c.t))!==ymd()){cur=null;save();if(!c.saved)garder(c)}}
function ouvrir(k,de=0){
 if(!ready)return toast('Tes données se chargent encore');
 reveil();
 if(cur?.plan===k&&!cur.saved&&cur.i!==de){cur.i=de;lancer(10)}
 else if(cur?.plan!==k){
  if(cur&&!cur.saved)garder(cur);
  cur={plan:k,n:PLANS[k].n,home:1,t:Date.now(),i:de,ex:build(k).map(e=>({...e,sets:Array.from({length:e.d[0]},()=>({r:String(e.d[1]),kg:'',ok:false}))}))};
  lancer(10);
 }else if(cur.ph?.reste){cur.ph.end=Date.now()+cur.ph.reste*1000;delete cur.ph.reste}
 save();location.hash='seance';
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
 const c=cur,e=c.ex[c.i];
 if(e&&!c.ph)c.ph={t:'pret'};
 const bar=`<div class="top"><button class="ic" data-a="back" aria-label="Retour">${FL(1)}</button><b>${esc(c.n||PLANS[c.plan]?.n)}</b><button class="txt" data-a="toc" aria-expanded="${!!ui.toc}">${Math.min(c.i+1,c.ex.length)} sur ${c.ex.length}</button></div><div class="rungs">${c.ex.map((x,i)=>`<i class="${x.sets.every(s=>s.ok)?'ok':i===c.i?'now':''}"></i>`).join('')}</div>`;
 sea.className='';
 if(ui.toc){sea.innerHTML=`<div>${bar}<h1>Exercices</h1><p class="dim">Touche un exercice pour y aller.</p><ul class="exo jump">${c.ex.map((x,i)=>`<li><button data-goto="${i}">${x.pose?fig(x.pose,{label:x.n,dull:!x.sets.every(s=>s.ok)&&i!==c.i}):''}<span><b>${esc(x.n)}</b><br><span class="sm dim">${x.sets.every(s=>s.ok)?'Fait':dose(x.d)}</span></span></button></li>`).join('')}</ul></div>`;return}
 if(!e){
  const V=c.ex.filter(x=>x.step&&x.sets.some(s=>s.ok));
  if(!c.saved){c.saved=1;c.fin=Date.now();ui.pos=null;save();garder(c).then(ok=>{if(!ok){c.saved=0;if(cur===c)save()}})}
  sea.innerHTML=`<div>${bar}<h1>Bravo !</h1><p>C’est terminé et enregistré.</p>
  ${V.length?`<h2>Tu as réussi à tenir ?</h2><p class="dim sm">Touche seulement ceux que tu maîtrises. Tu passeras à l’étape suivante.</p><div class="reussi">${V.map(x=>coche(got(x.step),`data-acq="${x.step}"`,esc(x.n),esc(x.ok))).join('')}</div>`:''}<div class="foot"><button class="go wide geant" data-a="fin">Fermer</button></div></div>`;return}
 const p=c.ph,nx=p.t==='rest'&&p.nx,v=nx?c.ex[c.i+1]:e,k=nx?0:Math.max(0,serie(e)),st=v.sets[k],l=lastOf(v.k),repos=p.t==='rest',u=v.d[2].replace('/',' par ');
 const titre={pret:'Prêt ?',prep:'Prépare-toi',work:cotes(e)?(p.cote===2?'Deuxième côté':'Premier côté'):'C’est parti',cote:'Change de côté',reps:v.d[2].includes('/')?'Répétitions par côté':'Répétitions',rest:nx?'Repos, puis :':'Repos'}[p.t];
 const gros=p.t==='reps'?esc(st.r):p.t==='pret'?(chrono(v)?clock(secs(v,st)):esc(st.r)):clock(p.reste||p.dur);
 const fini=repos?e.sets[p.fait]:null;
 sea.className=repos||p.t==='cote'?'repos':'';
 sea.innerHTML=`<div class="lect${(p.t==='reps'&&v.kg)||(repos&&e.kg)?' serre':''}">${bar}<div class="fg">${v.pose?fig(v.pose,{label:v.n}):''}</div><h1>${esc(v.n)}</h1>${v.m?`<p class="mach">${esc(v.m)}</p>`:''}<p class="ser">Série ${k+1} sur ${v.sets.length}${st.kg&&v.kg?', '+esc(st.kg)+' kg'+(v.less?' d’aide':''):''}</p>
 <p class="tit" role="status">${titre}</p><div class="gros" id="gros">${gros}</div>${p.dur?'<div class="jauge"><i id="jauge"></i></div>':''}
 ${p.t==='reps'&&v.kg?pas('kg',st.kg,v.less?'Aide (kg)':'Charge (kg)',v.pas||2.5):''}${repos&&!chrono(e)?pas('r',fini.r,'Répétitions faites',1)+(e.kg?pas('kg',fini.kg,e.less?'Aide (kg)':'Charge (kg)',e.pas||2.5):''):''}
 ${p.t==='work'||p.t==='cote'||(repos&&!nx)?'':`<p class="how">${esc(v.how)}</p>${v.mu?`<p class="sm cu">${v.ti} : ${nomsMu(v.mu).toLowerCase()}</p>`:''}${l&&v.kg?`<p class="sm dim c">La dernière fois : ${l.sets.map(s=>(s.kg!=null?fr(s.kg)+' kg × ':'')+fr(s.r||0)).join(', ')}</p>`:''}`}
 <div class="foot">${p.t==='pret'?'<button class="go wide geant" data-a="lancer">Commencer</button>':p.t==='reps'?'<button class="go wide geant" data-a="serie">Série finie</button>':`<div class="row"><button class="${p.end?'':'go'}" data-a="pause">${p.end?'Pause':'Reprendre'}</button><button class="${p.end&&repos?'go':''}" data-a="passer">Passer</button></div>`}</div></div>`;
 affiche();
}
function affiche(){const p=cur?.ph,g=$('#gros');if(!p?.dur||!g)return;const ms=p.end?p.end-Date.now():p.reste*1000,s=Math.max(0,Math.ceil(ms/1000));if(g.textContent!==clock(s))g.textContent=clock(s);const j=$('#jauge');if(j)j.style.width=Math.max(0,Math.min(100,ms/p.dur/10))+'%';return s}
setInterval(()=>{if(sea.hidden||!cur?.ph?.end||ui.toc)return;const s=affiche();if(s==null)return;if(s<=0)return avance();if(s<=3&&s!==dernier){dernier=s;bip(660)}},200);
sea.addEventListener('input',e=>{if(!cur)return;const f=e.target.dataset.f;if(f)poser(f,e.target.value);save()});
// La saisie concerne la série qui vient d'être faite pendant le repos, sinon la série en cours.
const cible=()=>{const e=cur.ex[cur.i];return cur.ph?.t==='rest'?cur.ph.fait:Math.max(0,serie(e))};
function poser(f,v){const e=cur.ex[cur.i],k=cible();e.sets[k][f]=v;if(f==='kg')e.sets.forEach((s,i)=>{if(i>k&&!s.ok)s.kg=v})}
// Une séance ouverte sans rien faire n'est pas gardée.
const vide=()=>{if(cur&&(cur.saved||!cur.ex.some(e=>e.sets.some(s=>s.ok)))){cur=null;save()}};
const closeS=()=>{gele();ui.toc=0;ecran?.release?.();vide();if(avant!=null&&avant!=='#seance')history.back();else location.replace('#jour')};
sea.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset,keep=()=>{const y=sea.scrollTop;showS();sea.scrollTop=y};
 if(!cur)return;
 const e=cur.ex[cur.i],p=cur.ph,haut=()=>{showS();sea.scrollTop=0};
 if(d.pm){const k=cible(),v=Math.max(0,(num(e.sets[k][d.f])||0)+ +d.pm);poser(d.f,fr(v));$('#p-'+d.f).value=fr(v);save()}
 else if(d.acq)acquis(d.acq,keep);
 else if(d.a==='lancer'){reveil();lancer();haut()}
 else if(d.a==='serie'){reveil();serieFaite();haut()}
 else if(d.a==='pause'){reveil();if(p.end)gele();else{p.end=Date.now()+p.reste*1000;delete p.reste;save()}keep()}
 else if(d.a==='passer'){
  reveil();if(p.t==='work'&&e.d[2]==='s'){const fait=Math.round(p.dur-(p.end?(p.end-Date.now())/1000:p.reste));e.sets[serie(e)].r=String(Math.max(1,fait))}
  avance()}
 else if(d.a==='toc'){ui.toc?0:gele();ui.toc=!ui.toc;haut()}
 else if(d.goto){cur.i=+d.goto;ui.toc=0;cur.ph={t:'pret'};save();haut()}
 else if(d.a==='back'){if(ui.toc){ui.toc=0;showS()}else closeS()}
 else if(d.a==='fin')closeS();
});
// Quitter l'écran avec le bouton retour du téléphone, ou recharger, met le compteur en pause.
addEventListener('hashchange',()=>{if(location.hash!=='#seance'){gele();ecran?.release?.();const c=cur;vide();if(c&&!cur)render()}});
gele();
window.claude?.hot?.snapshot?.(()=>({ui}));
const boot=d=>{ui=d?.ui||{};render();start()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
