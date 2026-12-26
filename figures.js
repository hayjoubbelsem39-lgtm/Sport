// Mannequin articulé. Angles en degrés : 0 = droite, 90 = haut.
// t: torse [bas, haut] · h: tête · a/b: bras proche/loin · l/m: jambe proche/loin · f: vue de face · p: accessoires
const POSES={
debout:{t:90,a:[-80,-70],l:[-90,-90]},
balance:{f:1,t:90,a:[-78,-86],b:[258,266],l:[-88,-90],m:[-92,-90],p:['plateforme']},
marche:{t:86,a:[-60,-10],b:[-125,-80],l:[-65,-95],m:[-115,-130]},
suspension:{f:1,t:90,a:[82,90],b:[98,90],l:[-88,-90],m:[-92,-90],p:['bar']},
scapula:{f:1,t:90,a:[62,86],b:[118,94],l:[-88,-90],m:[-92,-90],p:['bar','up']},
rowing:{t:155,h:155,a:[88,88],l:[-25,-25,60],p:['rail','floor']},
mentonhaut:{f:1,t:90,a:[-62,82],b:[242,98],l:[-86,-94],m:[-94,-86],p:['bar']},
negative:{f:1,t:90,a:[-5,86],b:[185,94],l:[-86,-94],m:[-94,-86],p:['bar','down']},
elastique:{f:1,t:90,a:[8,86],b:[172,94],l:[-80,-105],m:[-100,-75],p:['bar','band']},
traction:{f:1,t:90,a:[-50,86],b:[230,94],l:[-84,-98],m:[-96,-82],p:['bar','up']},
genouxhaut:{t:92,a:[90,90],l:[5,-90],p:['bar']},
lsit:{t:92,a:[90,90],l:[0,0,40],p:['bar']},
sangle:{t:180,h:178,a:[48,48],l:[92,92,150],m:[0,0,80],p:['strap','floor']},
plieflechi:{t:[5,-25],h:-50,a:[-95,-125],l:[-70,-112],p:['floor']},
tibias:{t:[5,-25],h:-45,a:[-125,-145],l:[-90,-90],p:['floor']},
doigts:{t:[-15,-52],h:-75,a:[-92,-92],l:[-90,-90],p:['floor']},
paumes:{t:[-45,-78],h:-100,a:[-110,-165],l:[-90,-90],p:['floor']},
squatpoteau:{t:78,a:[12,12],l:[8,-112],p:['pole','floor']},
squattalons:{t:68,a:[-5,20],l:[14,-108,-12],p:['heel','floor']},
squatbas:{t:66,a:[-40,40],l:[18,-114],p:['floor']},
squatcoudes:{t:74,a:[-58,58],l:[22,-114],p:['floor']},
squatbras:{t:74,a:[84,86],l:[20,-114],p:['floor']},
squat:{t:62,a:[5,5],l:[0,-108],p:['floor']},
pontfessier:{t:204,h:182,a:[0,0],l:[25,-90],p:['floor']},
cobra:{t:[36,82],h:95,a:[-120,-45],l:[180,180,190],p:['floor']},
chiot:{t:[-28,-46],h:-20,a:[-3,-3],l:[-90,180,190],p:['floor']},
pontbanc:{t:[162,192],h:240,a:[-95,-92],l:[-42,-88],p:['block','floor']},
pont:{t:[158,218],h:262,a:[-96,-92],l:[-34,-92],p:['floor']},
fentebasse:{t:88,a:[-62,-15],l:[8,-90],m:[-128,180,190],p:['floor']},
demiecart:{t:[25,12],a:[-86,-86],l:[-31,-31,55],m:[-90,180,190],p:['floor']},
ecartmur:{t:75,a:[-70,-85],l:[-20,-20,50],m:[205,196,200],p:['blocks','floor']},
ecartblocs:{t:90,a:[-80,-88],b:[-100,-92],l:[-11,-11,60],m:[191,191,190],p:['blocks','floor']},
ecart:{t:90,a:[62,72],b:[118,108],l:[0,0,55],m:[180,180,190],p:['floor']},
papillon:{f:1,t:90,a:[-62,-122],b:[242,302],l:[4,196,-20],m:[176,-16,200],p:['floor']},
cosaque:{f:1,t:80,a:[-10,150],b:[190,30],l:[2,-96,0],m:[209,209,150],p:['floor']},
large:{f:1,t:90,a:[-50,-120],b:[230,300],l:[-52,-52,0],m:[232,232,180],p:['floor']},
facialblocs:{f:1,t:90,a:[-72,-88],b:[252,268],l:[-19,-19,40],m:[199,199,140],p:['blocks','floor']},
facial:{f:1,t:90,a:[38,48],b:[142,132],l:[0,0,60],m:[180,180,120],p:['floor']},
pompemur:{t:72,a:[-6,0],l:[-108,-108],p:['wall','floor']},
pompeinclinee:{t:38,a:[-90,-90],l:[218,218,-60],p:['block','floor']},
pompegenoux:{t:35,a:[-90,-90],l:[215,168,190],p:['floor']},
pompe:{t:10,h:12,a:[168,-90],l:[190,190,-70],p:['floor']},
planchegenoux:{t:17,a:[-90,0],l:[197,170,190],p:['floor']},
planche:{t:12,a:[-90,0],l:[192,192,-75],p:['floor']},
bateau:{t:162,h:155,a:[8,8],l:[24,24,60],p:['floor']},
charniere:{t:22,a:[-90,-90],l:[-78,-102],p:['db','floor']},
chatvache:{t:[48,-22],h:-55,a:[-90,-90],l:[-90,180,190],p:['floor']},
oiseau:{t:14,h:8,a:[4,4],b:[-90,-90],l:[184,184,260],m:[-90,180,190],p:['floor']},
genouxpoitrine:{t:180,h:176,a:[52,8],l:[118,-12,20],p:['floor']},
cotegenoux:{t:28,h:28,a:[-90,0],b:[88,88],l:[206,176,190],p:['floor']},
cote:{t:14,h:14,a:[-90,0],b:[88,88],l:[194,194,-75],p:['floor']},
superman:{t:[4,14],h:8,a:[168,-5],l:[181,181,185],p:['floor']},
yposte:{t:[4,12],h:6,a:[22,22],l:[181,181,185],p:['floor']},
lsitgroupe:{t:92,a:[-88,-92],l:[25,-65],p:['blocks','floor','haut']},
lsitsol:{t:94,a:[-88,-92],l:[2,2,45],p:['blocks','floor','haut']},
corbeauprep:{t:-8,h:12,a:[-82,-98],l:[-46,-124],p:['floor']},
corbeauun:{t:-8,h:12,a:[-82,-98],l:[-46,163,170],m:[-50,-124],p:['floor']},
corbeau:{t:-8,h:14,a:[-82,-98],l:[-42,163,170],p:['floor']},
pike:{t:-52,h:-75,a:[-52,-52],l:[-112,-112],p:['floor']},
lmur:{t:-90,h:-75,a:[-90,-90],l:[0,0,90],p:['murpieds','floor']},
atrmur:{t:-88,h:-70,a:[-92,-92],l:[84,84,60],p:['murpieds','floor']},
atr:{t:-90,h:-72,a:[-90,-90],l:[90,90,70],p:['floor']},
frontgroupe:{t:180,h:172,a:[82,82],l:[128,-8,20],p:['bar']},
frontouvert:{t:180,h:172,a:[80,80],l:[92,0,20],p:['bar']},
frontune:{t:180,h:172,a:[78,78],l:[0,0,20],m:[122,-5,20],p:['bar']},
front:{t:180,h:172,a:[76,76],l:[0,0,20],p:['bar']},
poitrine:{f:1,t:90,a:[-72,58],b:[252,122],l:[-84,-98],m:[-96,-82],p:['bar','up']},
dipbas:{f:1,t:90,a:[28,-98],b:[152,278],l:[-86,-94],m:[-94,-86],p:['bar','up']},
appuibarre:{f:1,t:90,a:[-80,-92],b:[260,272],l:[-87,-91],m:[-93,-89],p:['bar']},
muscleup:{f:1,t:90,a:[-80,-92],b:[260,272],l:[-87,-91],m:[-93,-89],p:['bar','up']},
tirageassis:{t:94,h:90,a:[62,78],l:[2,-90],p:['siege','cable','floor']},
rowassis:{t:86,a:[212,14],l:[-12,-90],p:['siege','appui','floor']},
pousseassis:{t:96,h:92,a:[-14,4],l:[-2,-88],p:['siege','dossier','poignee','floor']},
rowpoulie:{t:92,a:[222,6],l:[8,-14,70],p:['siege','cableav','floor']},
assistee:{f:1,t:90,a:[-5,86],b:[185,94],l:[-88,-92],m:[-92,-88],p:['bar','plateforme','up']},
montestep:{t:84,a:[-85,-80],l:[-28,-96],m:[-92,-94],p:['marche','floor']},
epauleassis:{t:95,h:92,a:[66,88],l:[-2,-88],p:['siege','dossier','floor','up']},
laterales:{f:1,t:90,a:[-4,-4],b:[184,184],l:[-87,-90],m:[-93,-90],p:['db2','floor','up']},
curl:{t:90,a:[-86,48],l:[-88,-92],p:['db','floor']},
corde:{t:80,a:[-84,-42],l:[-84,-96],p:['cable','floor']},
pullover:{t:98,h:95,a:[70,100],l:[-2,-88],p:['siege','dossier','floor','down']},
crunch:{t:[80,48],h:30,a:[-10,95],l:[0,-88],p:['siege','floor']},
gobelet:{t:70,a:[-72,62],l:[14,-110],p:['dbv','floor']},
assist0:{f:1,t:90,a:[82,90],b:[98,90],l:[-88,-92],m:[-92,-88],p:['bar','plateforme']},
assist1:{f:1,t:90,a:[-50,86],b:[230,94],l:[-88,-92],m:[-92,-88],p:['bar','plateforme']},
phaute1:{t:98,h:90,a:[-70,72],l:[2,-90],p:['siege','cable','floor']},
rowing0:{t:86,a:[-8,2],l:[-12,-90],p:['siege','appui','poignee','floor']},
rowing1:{t:86,a:[212,14],l:[-12,-90],p:['siege','appui','poignee','floor']},
pbasse0:{t:84,a:[-14,-6],l:[8,-14,70],p:['siege','cableav','floor']},
pullover1:{t:98,h:95,a:[-55,25],l:[-2,-88],p:['siege','dossier','floor']},
epaules0:{t:95,h:92,a:[-50,88],l:[-2,-88],p:['siege','dossier','floor']},
lateral0:{f:1,t:90,a:[-78,-86],b:[258,266],l:[-87,-90],m:[-93,-90],p:['db2','floor']},
curl0:{t:90,a:[-88,-80],l:[-88,-92],p:['db','floor']},
corde0:{t:80,a:[-84,38],l:[-84,-96],p:['cable','floor']},
corde1:{t:80,a:[-88,-76],l:[-84,-96],p:['cable','floor']},
pecs0:{t:96,h:92,a:[220,8],l:[-2,-88],p:['siege','dossier','poignee','floor']},
crunch0:{t:[90,92],h:90,a:[-5,95],l:[0,-88],p:['siege','floor']},
gobelet0:{t:90,a:[-78,58],l:[-88,-92],p:['dbv','floor']},
rowhaltere:{t:22,a:[165,-90],l:[-75,-105],p:['db','floor']}
};
let figN=0;
function fig(name,o={}){
 const q=POSES[name];if(!q)return '';
 const id='g'+(++figN),go=(p,a,d)=>[p[0]+Math.cos(a*Math.PI/180)*d,p[1]-Math.sin(a*Math.PI/180)*d];
 const [t0,t1]=Array.isArray(q.t)?q.t:[q.t,q.t],H=[0,0],M=go(H,t0,26),S=go(M,t1,26),hd=go(S,q.h??t1,q.f?22:20);
 const sx=q.f?11:0,hx=q.f?7:0,limb=(s,x,A)=>{const p=[s[0]+x,s[1]],k=go(p,A[0],x===hx&&s===H||s===H?42:28),e=go(k,A[1],s===H?40:27);return[p,k,e]};
 const near=A=>A.map((v,i)=>i<2?v-3:v);
 const a=limb(S,sx,q.a),b=limb(S,-sx,q.b||(q.f?q.a:near(q.a))),l=limb(H,hx,q.l),m=limb(H,-hx,q.m||near(q.l));
 const fa=q.l[2]??(q.f?-60:0),fm=(q.m||q.l)[2]??(q.f?240:0),fl=go(l[2],fa,11),fm2=go(m[2],fm,11);
 const P=q.p||[],pts=[M,S,...a,...b,...l,...m,fl,fm2];
 let x0=Math.min(...pts.map(p=>p[0]),hd[0]-11)-12,x1=Math.max(...pts.map(p=>p[0]),hd[0]+11)+12,y0=Math.min(...pts.map(p=>p[1]),hd[1]-11)-12,y1=Math.max(...pts.map(p=>p[1]),hd[1]+11)+6;
 if(P.includes('haut'))y1+=24;
 const g=y1,ln=(p,w,c)=>`<path d="M${p.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const prop='#4a3a32';let back='',front='';
 const h1=a[2],h2=b[2];
 if(P.includes('blocks'))for(const h of[h1,h2])back+=`<rect x="${h[0]-10}" y="${h[1]+4}" width="20" height="${Math.max(3,g-h[1]-4)}" rx="2" fill="${prop}"/>`;
 if(P.includes('block')){back+=`<rect x="${h1[0]-20}" y="${h1[1]+4}" width="40" height="${Math.max(3,g-h1[1]-4)}" rx="3" fill="${prop}"/>`;x0=Math.min(x0,h1[0]-24);x1=Math.max(x1,h1[0]+24)}
 if(P.includes('wall')){back+=`<rect x="${h1[0]+3}" y="${y0-10}" width="12" height="${g-y0+10}" fill="${prop}"/>`;x1=h1[0]+22}
 if(P.includes('murpieds')){const X=Math.max(l[2][0],fl[0])+6;back+=`<rect x="${X}" y="${y0-10}" width="12" height="${g-y0+10}" fill="${prop}"/>`;x1=Math.max(x1,X+20)}
 const R=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${Math.max(3,h)}" rx="3" fill="${prop}"/>`;
 if(P.includes('siege'))back+=R(-20,10,40,8)+R(-4,16,8,g-16);
 if(P.includes('dossier')){back+=`<path d="M-15 8L${S[0]-17} ${S[1]-8}" stroke="${prop}" stroke-width="9" stroke-linecap="round"/>`;x0=Math.min(x0,S[0]-26)}
 if(P.includes('appui'))back+=R(S[0]+13,S[1]+2,9,32)+R(S[0]+15,S[1]+30,5,g-S[1]-30);
 if(P.includes('poignee'))front+=ln([[h1[0]+2,h1[1]-9],[h1[0]+2,h1[1]+9]],5,'#8a7a70');
 if(P.includes('cable')){back+=ln([h1,[h1[0],y0-14]],2,'#8a7a70');front+=ln([[h1[0]-10,h1[1]-4],[h1[0]+10,h1[1]-4]],6,'#8a7a70');y0-=14}
 if(P.includes('cableav')){back+=ln([h1,[x1+14,h1[1]]],2,'#8a7a70')+R(x1+12,y0,8,g-y0);front+=ln([[h1[0]+2,h1[1]-7],[h1[0]+2,h1[1]+7]],5,'#8a7a70');x1+=22}
 if(P.includes('plateforme'))back+=R(-26,Math.max(l[2][1],m[2][1])+13,52,7);
 if(P.includes('marche'))back+=R(l[2][0]-16,l[2][1]+6,40,g-l[2][1]-6);
 if(P.includes('pole')){back+=`<rect x="${h1[0]-3}" y="${y0-20}" width="7" height="${g-y0+20}" rx="3" fill="${prop}"/>`;x1=Math.max(x1,h1[0]+12);y0-=20}
 if(P.includes('heel'))back+=`<rect x="${l[2][0]-10}" y="${l[2][1]+5}" width="18" height="${Math.max(3,g-l[2][1]-5)}" rx="1" fill="${prop}"/>`;
 if(P.includes('strap'))back+=ln([h1,l[2]],3,'#8a7a70');
 if(P.includes('band'))back+=ln([[0,h1[1]],[l[2][0]-2,l[2][1]+4],[m[2][0]+2,m[2][1]+4],[0,h1[1]]],3,'#8a7a70');
 if(P.includes('db'))front+=ln([[h1[0]-9,h1[1]+2],[h1[0]+9,h1[1]+2]],9,'#6b5a50');
 if(P.includes('dbv')){const x=h1[0]+3,y=h1[1];front+=ln([[x,y-10],[x,y+10]],4,'#8a7a70')+ln([[x-5,y-11],[x+5,y-11]],8,'#6b5a50')+ln([[x-5,y+11],[x+5,y+11]],8,'#6b5a50')}
 if(P.includes('db2'))for(const h of[h1,h2])front+=ln([[h[0],h[1]-8],[h[0],h[1]+8]],9,'#6b5a50');
 if(P.includes('rail'))back+=`<circle cx="${h1[0]}" cy="${h1[1]-4}" r="6" fill="#8a7a70"/>`;
 // cadrage
 const W=Math.max(o.min||150,x1-x0),HH=Math.max(o.min||150,y1-y0+8),cx=(x0+x1)/2,isBar=P.includes('bar');
 const vx=cx-W/2,vy=isBar?y0-8:y1+8-HH;
 if(isBar)back+=`<rect x="${vx-300}" y="${h1[1]-4}" width="${W+600}" height="7" fill="url(#${id}b)"/>`;
 else back+=`<rect x="${vx-300}" y="${g}" width="${W+600}" height="1.6" fill="#5b463b"/>`;
 const ar=P.includes('up')?-1:P.includes('down')?1:0;
 if(ar){const X=x1+10,Y=20;front+=ln([[X,Y-22*ar],[X,Y+22*ar]],2.5,'#f0c3a0')+ln([[X-7,Y+14*ar],[X,Y+22*ar],[X+7,Y+14*ar]],2.5,'#f0c3a0')}
 const c=o.dull?['#7a5747','#4d372d','#36271f','#a07a66']:['#f3b48a','#b4602f','#6d3a20','#ffe0c8'],G=`url(#${id})`;
 const lit=(p,w)=>`<g transform="translate(-1.3 -1.6)" opacity=".55">${ln(p,w,c[3])}</g>`;
 const arm=(p,z)=>ln(p,z?9:10,z?c[2]:G)+(z?'':lit(p,1.8)),leg=(p,f,z)=>ln([p[0],p[1]],z?14:16,z?c[2]:G)+ln([p[1],p[2]],z?10:11.5,z?c[2]:G)+ln([p[2],f],8,z?c[2]:G)+(z?'':lit(p,2.2));
 const fr=q.f;
 return `<svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${W.toFixed(1)} ${HH.toFixed(1)}" role="img" aria-label="${o.label||'Position illustrée'}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b9aaa0"/><stop offset="1" stop-color="#4b403a"/></linearGradient></defs>${back}${leg(m,fm2,!fr)}${arm(b,!fr)}${leg(l,fl)}${fr?ln([[-7,0],[7,0]],15,G)+`<path d="M-8 2L-14 ${S[1]+1}Q0 ${S[1]-7} 14 ${S[1]+1}L8 2Z" transform="translate(${S[0]*.5} 0)" fill="${G}" stroke="${G}" stroke-width="7" stroke-linejoin="round"/>`:`<path d="M0 0Q${(2*M[0]-S[0]/2).toFixed(1)} ${(2*M[1]-S[1]/2).toFixed(1)} ${S[0].toFixed(1)} ${S[1].toFixed(1)}" fill="none" stroke="${G}" stroke-width="20" stroke-linecap="round"/>`}${ln([S,hd],8,G)}<circle cx="${hd[0]}" cy="${hd[1]}" r="10.5" fill="${G}"/><circle cx="${hd[0]-3}" cy="${hd[1]-3.5}" r="3" fill="${c[3]}" opacity=".5"/>${arm(a)}${front}</svg>`;
}

// Silhouette de face et de dos. mu : « principaux/secondaires ».
function corps(mu){
 const[P,Q]=mu.split('/').map(x=>x.split(' ')),c=k=>P.includes(k)?'#f0a26f':Q.includes(k)?'#8f5434':'#352822';
 const E=(k,x,y,a,b,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c(k)}" transform="rotate(${t} ${x} ${y})"/>`,D=(k,d)=>`<path d="${d}" fill="${c(k)}"/>`;
 const bras=k=>E('ep',20.5,38,7,7.5)+E(k,25.5,55,4.6,10.5,-12)+E('av',30.5,77,4,11.5,-12)+E('',34,93,3.2,4.5,-12);
 const face=bras('bi')+D('pec','M.8 33Q11 29 16 34Q18 46 9 48.500Q3 49 .8 46Z')+D('ab','M.8 51L8 51.500L8 78Q5 85 .8 87Z')+D('ob','M9.800 51L16 46L14.500 66L16 83L9.800 79Z')+D('','M.8 90L16 86L16 93L5 96L.8 97Z')+E('qu',11,115,5.800,20,3)+E('ad',3.700,108,2.400,13)+E('',9.500,153,4.600,16)+E('',11,173,5,3);
 const dos=bras('tri')+D('tr','M0 23L3 25L15 31L6 39L.6 53L0 53Z')+D('mi','M7.500 40L15 37L14.500 49L1.400 57Z')+D('do','M16.500 44L16 57L11 72L1 77L1 60L14 52Z')+D('lo','M1 79L10 75L12 84L1 88Z')+E('fe',8,96,7.400,8.500)+E('is',9.500,121,6,15.500,2)+E('mo',9.500,151,5,14)+E('',10,173,4.500,3);
 const F=(x,g,t)=>`<g transform="translate(${x} 0)"><circle cy="12" r="8.500" fill="#352822"/><g>${g}</g><g transform="scale(-1 1)">${g}</g><text y="190" text-anchor="middle" font-size="10" fill="#ab988b">${t}</text></g>`;
 return `<svg class="corps" viewBox="0 0 170 194" role="img" aria-label="Silhouette de face et de dos, muscles en couleur">${F(43,face,'Face')}${F(127,dos,'Dos')}</svg>`;
}
