// Trois parcours. Dans chacun, l'ordre de la liste est l'ordre de déblocage.
// d = [séries, quantité, unité] · ok = critère pour cocher « acquis ». Ne pas changer les id : l'historique s'y rattache.
const CATS=[{id:'cali',n:'Calisthénie'},{id:'souplesse',n:'Souplesse'}];
const SKILLS=[
{id:'traction',cat:'cali',n:'Première traction',why:"Ton objectif numéro un. Chaque étape construit une partie du mouvement : les mains, les épaules, puis la descente.",steps:[
 {id:'tr-suspension',n:'Suspension',pose:'suspension',d:[3,20,'s'],how:"Mains un peu plus larges que les épaules, bras tendus, ventre serré. Respire calmement.",ok:"30 secondes d'affilée"},
 {id:'tr-scapula',n:'Traction des omoplates',pose:'scapula',d:[3,6,'reps'],how:"Bras toujours tendus, descends les épaules loin des oreilles, comme pour allonger le cou. Le corps monte de quelques centimètres.",ok:"3 séries de 8, sans plier les coudes"},
 {id:'tr-rowing',n:'Rowing incliné',pose:'rowing',d:[3,8,'reps'],how:"Sous une barre fixe à hauteur de taille, corps droit, tire la poitrine vers la barre. Plus tu es debout, plus c'est facile. Sans barre basse, fais un rowing à la salle.",ok:"3 séries de 10, corps à 45 degrés ou plus bas"},
 {id:'tr-haut',n:'Tenue menton au-dessus',pose:'mentonhaut',d:[3,5,'s'],how:"Monte avec une chaise stable, menton au-dessus de la barre, puis tiens. Coudes vers les côtes.",ok:"15 secondes d'affilée"},
 {id:'tr-negative',n:'Traction négative',pose:'negative',d:[3,2,'reps'],how:"Monte avec une chaise, puis descends le plus lentement possible jusqu'aux bras tendus. Remonte avec la chaise, sans sauter. C'est l'étape la plus dure pour les coudes : bien échauffé, deux fois par semaine au plus.",ok:"5 descentes de 5 secondes"},
 {id:'tr-assistee',n:'Traction assistée',pose:'elastique',d:[4,5,'reps'],how:"Avec un élastique solide ou la machine assistée. Tire les coudes vers le bas, sans élan. Réduis l'aide petit à petit.",ok:"3 séries de 6 avec une aide légère"},
 {id:'tr-une',n:'Première traction',pose:'traction',d:[5,1,'reps'],how:"Départ bras tendus, épaules basses, puis tire jusqu'à passer le menton. Repose-toi bien entre les essais.",ok:"1 traction complète, sans élan"}]},
{id:'lsit',cat:'cali',n:'L-sit',why:"Des abdos forts empêchent le corps de balancer pendant la traction.",steps:[
 {id:'ga-genoux',n:'Planche sur les genoux',pose:'planchegenoux',d:[3,25,'s'],how:"Avant-bras au sol, fessiers serrés, dos plat.",ok:"40 secondes"},
 {id:'ga-planche',n:'Planche',pose:'planche',d:[3,25,'s'],how:"Corps droit, ventre rentré, respire.",ok:"45 secondes"},
 {id:'ga-creux',n:'Gainage creux',pose:'bateau',d:[3,15,'s'],how:"Sur le dos, bas du dos collé au sol, décolle épaules et jambes.",ok:"25 secondes, dos toujours collé"},
 {id:'ga-suspendu',n:'Genoux levés suspendu',pose:'genouxhaut',d:[3,6,'reps'],how:"Suspendu, monte les genoux à hauteur de hanches sans balancer.",ok:"3 séries de 10"},
 {id:'ga-lsit',n:'Équerre à la barre',pose:'lsit',d:[4,5,'s'],how:"Suspendu, jambes tendues à l'horizontale.",ok:"10 secondes"},
 {id:'ga-groupe',n:'L-sit genoux pliés',pose:'lsitgroupe',d:[4,8,'s'],how:"Mains sur deux supports bas et stables, bras tendus, épaules loin des oreilles. Décolle les pieds, genoux pliés.",ok:"15 secondes, bras tendus"},
 {id:'ga-lsol',n:'L-sit',pose:'lsitsol',d:[5,5,'s'],how:"Même appui, jambes tendues devant toi, pointes de pieds vers le haut.",ok:"10 secondes, jambes tendues"}]},
{id:'pompe',cat:'cali',n:'10 pompes complètes',why:"La base des figures en appui sur les mains.",steps:[
 {id:'pu-mur',n:'Pompe au mur',pose:'pompemur',d:[3,12,'reps'],how:"Corps droit, approche la poitrine du mur, coudes à 45 degrés.",ok:"3 séries de 15"},
 {id:'pu-incline',n:'Pompe inclinée',pose:'pompeinclinee',d:[3,8,'reps'],how:"Mains sur un banc ou un support stable. Plus il est bas, plus c'est dur.",ok:"3 séries de 12"},
 {id:'pu-genoux',n:'Pompe sur les genoux',pose:'pompegenoux',d:[3,8,'reps'],how:"Alignement épaules, hanches, genoux. Descends jusqu'à frôler le sol.",ok:"3 séries de 10"},
 {id:'pu-une',n:'Pompe complète',pose:'pompe',d:[4,3,'reps'],how:"Corps gainé, poitrine proche du sol, puis pousse d'un bloc.",ok:"5 pompes propres"},
 {id:'pu-dix',n:'10 pompes complètes',pose:'pompe',d:[3,6,'reps'],how:"Même mouvement. Garde une ou deux répétitions en réserve à chaque série.",ok:"10 pompes d'affilée"}]},
{id:'corbeau',cat:'cali',n:'Le corbeau',warn:"Échauffe bien poignets et coudes. Arrête si un coude fait mal.",why:"Ton premier équilibre sur les mains. Mets un coussin devant toi.",steps:[
 {id:'co-appui',n:'Appui accroupi',pose:'corbeauprep',d:[3,20,'s'],how:"Mains au sol, genoux contre l'arrière des bras, penche-toi vers l'avant en gardant les pieds au sol.",ok:"30 secondes, poids dans les mains"},
 {id:'co-un',n:'Un pied décollé',pose:'corbeauun',d:[4,8,'s/côté'],how:"Penche-toi et décolle un seul pied. Regarde le sol devant tes mains.",ok:"10 secondes de chaque côté"},
 {id:'co-corbeau',n:'Le corbeau',pose:'corbeau',d:[5,5,'s'],how:"Avance les épaules jusqu'à ce que les deux pieds se décollent tout seuls.",ok:"10 secondes"}]},
{id:'atr',cat:'cali',n:'Équilibre sur les mains',warn:"Dos bien gainé, sans cambrer. Apprends à redescendre avant de tenir longtemps, et ne le fais pas un jour où ton dos est raide.",why:"La figure reine de la calisthénie, construite contre un mur.",steps:[
 {id:'at-pike',n:'Hanches hautes',pose:'pike',d:[3,20,'s'],how:"Mains et pieds au sol, hanches vers le plafond, pousse dans les épaules. Plie les genoux si le dos s'arrondit.",ok:"40 secondes, bras tendus"},
 {id:'at-l',n:'Équerre contre le mur',pose:'lmur',d:[4,15,'s'],how:"Mains au sol, monte les pieds sur le mur jusqu'à hauteur de hanches. Bras tendus.",ok:"30 secondes"},
 {id:'at-mur',n:'Équilibre contre le mur',pose:'atrmur',d:[4,15,'s'],how:"Pieds contre le mur, corps droit, ventre rentré. Redescends en marchant.",ok:"40 secondes, corps droit"},
 {id:'at-libre',n:'Équilibre libre',pose:'atr',d:[6,3,'s'],how:"Près du mur, décolle un pied puis l'autre. Corrige avec les doigts.",ok:"5 secondes sans le mur"}]},
{id:'front',cat:'cali',n:'Front lever',warn:"Très exigeant pour les coudes et le dos. Monte d'étape seulement sans aucune douleur.",why:"Le corps à l'horizontale sous la barre.",steps:[
 {id:'fr-groupe',n:'Front lever groupé',pose:'frontgroupe',d:[4,6,'s'],how:"Suspendu bras tendus, genoux contre la poitrine, dos à l'horizontale.",ok:"15 secondes"},
 {id:'fr-ouvert',n:'Groupé ouvert',pose:'frontouvert',d:[4,6,'s'],how:"Éloigne les genoux jusqu'à avoir les cuisses à la verticale, dos plat.",ok:"12 secondes"},
 {id:'fr-une',n:'Une jambe tendue',pose:'frontune',d:[4,5,'s/côté'],how:"Tends une jambe, garde l'autre pliée. Hanches à hauteur d'épaules.",ok:"10 secondes de chaque côté"},
 {id:'fr-front',n:'Front lever',pose:'front',d:[5,3,'s'],how:"Jambes tendues et serrées, corps droit, bras tendus.",ok:"5 secondes"}]},
{id:'muscle',cat:'cali',n:'Muscle-up',warn:"La figure la plus dure pour les coudes. Prends ton temps à chaque étape.",why:"Tirer, basculer, pousser : la traction qui passe au-dessus de la barre.",steps:[
 {id:'mu-cinq',n:'Série de tractions',pose:'traction',d:[4,4,'reps'],how:"Tractions complètes, départ bras tendus, sans élan.",ok:"8 tractions d'affilée"},
 {id:'mu-appui',n:'Appui sur la barre',pose:'appuibarre',d:[4,10,'s'],how:"Sur une barre basse et solide, bras tendus, épaules basses, corps droit.",ok:"30 secondes"},
 {id:'mu-dips',n:'Dips à la barre',pose:'dipbas',d:[4,4,'reps'],how:"Depuis l'appui, descends la poitrine vers la barre puis repousse.",ok:"8 dips d'affilée"},
 {id:'mu-poitrine',n:'Traction poitrine à la barre',pose:'poitrine',d:[5,3,'reps'],how:"Tire vite et haut, jusqu'à toucher la barre avec la poitrine.",ok:"5 d'affilée"},
 {id:'mu-up',n:'Muscle-up',pose:'muscleup',d:[5,1,'reps'],how:"Tire très haut, bascule les épaules au-dessus de la barre, puis tends les bras.",ok:"1 muscle-up propre"}]},
{id:'vingt',cat:'cali',n:'20 tractions',warn:"Beaucoup de répétitions fatiguent les coudes. Si l'un d'eux tire, réduis les séries.",why:"Ton grand objectif : 20 tractions d'affilée.",steps:[
 {id:'tr-dix',n:'10 tractions',pose:'traction',d:[4,5,'reps'],how:"Bras tendus en bas, menton au-dessus de la barre. Garde une ou deux répétitions en réserve à chaque série.",ok:"10 tractions d'affilée, sans élan"},
 {id:'tr-quinze',n:'15 tractions',pose:'traction',d:[4,8,'reps'],how:"Descends en contrôlant à chaque répétition et monte le total de la séance petit à petit.",ok:"15 tractions d'affilée, sans élan"},
 {id:'tr-vingt',n:'20 tractions',pose:'traction',d:[4,10,'reps'],how:"Rythme régulier, respire à chaque descente. Tente les 20 un jour où tu te sens en forme, après un bon échauffement.",ok:"20 tractions d'affilée, sans élan"}]},
{id:'squat',cat:'souplesse',n:'Squat profond bras levés',why:"Ouvre les chevilles, les hanches et les épaules.",steps:[
 {id:'sq-poteau',n:'Squat tenu à un appui',pose:'squatpoteau',d:[3,30,'s'],how:"Tiens un montant solide, descends bas et laisse les hanches s'ouvrir.",ok:"45 secondes, talons au sol"},
 {id:'sq-talons',n:'Squat talons surélevés',pose:'squattalons',d:[3,30,'s'],how:"Une petite cale sous les talons, dos long, genoux dans l'axe des pieds.",ok:"30 secondes sans te tenir"},
 {id:'sq-bas',n:'Squat profond',pose:'squatcoudes',d:[3,30,'s'],how:"Talons au sol, coudes à l'intérieur des genoux pour ouvrir les hanches.",ok:"1 minute, talons au sol"},
 {id:'sq-bras',n:'Squat profond bras levés',pose:'squatbras',d:[3,15,'s'],how:"Reste en bas et lève les deux bras le long des oreilles, poitrine ouverte.",ok:"15 secondes, talons au sol"}]},
{id:'avant',cat:'souplesse',n:'Grand écart avant',why:"Hanches et cuisses, un côté après l'autre.",steps:[
 {id:'av-fente',n:'Fente basse',pose:'fentebasse',d:[2,30,'s/côté'],how:"Genou arrière au sol, serre le fessier arrière et avance doucement le bassin.",ok:"45 secondes de chaque côté"},
 {id:'av-demi',n:'Demi grand écart',pose:'demiecart',d:[2,30,'s/côté'],how:"Hanches au-dessus du genou arrière, jambe avant tendue, dos long.",ok:"Jambe avant tendue et mains au sol"},
 {id:'av-haut',n:'Écart haut sur supports',pose:'ecartmur',d:[2,30,'s/côté'],how:"Mains sur deux supports stables, laisse glisser le talon avant sans forcer.",ok:"30 secondes, bassin de face"},
 {id:'av-blocs',n:'Écart à une main du sol',pose:'ecartblocs',d:[2,30,'s/côté'],how:"Même position, plus basse. Garde du poids dans les mains.",ok:"30 secondes à environ 10 cm du sol"},
 {id:'av-ecart',n:'Grand écart avant',pose:'ecart',d:[2,15,'s/côté'],how:"Descends progressivement, bassin de face, puis redresse le buste.",ok:"10 secondes au sol"}]},
{id:'facial',cat:'souplesse',n:'Grand écart facial',why:"La figure la plus longue à obtenir. Avance sans jamais forcer sur les genoux.",steps:[
 {id:'fa-papillon',n:'Papillon',pose:'papillon',d:[3,40,'s'],how:"Assis, plantes de pieds jointes, dos droit. Les genoux descendent tout seuls.",ok:"1 minute, dos droit"},
 {id:'fa-cosaque',n:'Fente latérale',pose:'cosaque',d:[3,6,'reps/côté'],how:"Descends sur une jambe, l'autre reste tendue. Talon au sol, mouvement lent.",ok:"8 par côté, talon au sol"},
 {id:'fa-large',n:'Écart debout',pose:'large',d:[3,30,'s'],how:"Pieds très écartés, mains sur les cuisses, bassin légèrement en avant.",ok:"45 secondes, sans douleur aux genoux"},
 {id:'fa-blocs',n:'Écart sur supports',pose:'facialblocs',d:[3,30,'s'],how:"Mains sur des supports stables, laisse glisser les pieds petit à petit.",ok:"30 secondes à environ 20 cm du sol"},
 {id:'fa-facial',n:'Grand écart facial',pose:'facial',d:[3,15,'s'],how:"Bassin basculé vers l'avant, genoux et orteils vers le haut.",ok:"10 secondes au sol"}]},
{id:'pont',cat:'souplesse',n:'Le pont',warn:"Dos sensible : le pont fessier et le chiot te conviennent. Attends plusieurs semaines sans blocage avant les étapes 4 et 5.",why:"Ouvre les épaules, utile pour ta traction, et réveille le dos.",steps:[
 {id:'po-fessier',n:'Pont fessier',pose:'pontfessier',d:[3,30,'s'],how:"Pousse dans les talons, serre les fessiers, sans cambrer le bas du dos.",ok:"45 secondes sans crampe"},
 {id:'po-cobra',n:'Cobra',pose:'cobra',d:[3,20,'s'],how:"Allongé sur le ventre, pousse doucement dans les mains, épaules basses.",ok:"30 secondes sans gêne dans le bas du dos"},
 {id:'po-chiot',n:'Étirement du chiot',pose:'chiot',d:[3,30,'s'],how:"Hanches au-dessus des genoux, bras loin devant, poitrine vers le sol.",ok:"Front et aisselles proches du sol"},
 {id:'po-banc',n:'Pont mains surélevées',pose:'pontbanc',d:[4,8,'s'],how:"Mains sur un support bas et très stable contre un mur, pousse pour décoller la tête.",ok:"10 secondes, bras presque tendus"},
 {id:'po-pont',n:'Le pont',pose:'pont',d:[4,8,'s'],how:"Mains près des oreilles, pousse bras et jambes ensemble. Redescends en rentrant le menton.",ok:"10 secondes, bras tendus"}]},
{id:'sol',cat:'souplesse',n:'Paumes au sol',warn:"Dos sensible : garde cette figure pour les jours où ton dos va bien, jamais au réveil. Reste sur la jambe levée avec sangle tant que tu te bloques souvent.",why:"Assouplit l'arrière des cuisses et le dos.",steps:[
 {id:'so-sangle',n:'Jambe levée avec sangle',pose:'sangle',d:[2,30,'s/côté'],how:"Sur le dos, une serviette autour du pied. Approche la jambe tendue, l'autre reste au sol.",ok:"Jambe à la verticale, genou tendu"},
 {id:'so-flechi',n:'Flexion genoux pliés',pose:'plieflechi',d:[3,30,'s'],how:"Plie les genoux, ventre vers les cuisses, tête lourde. Tends un peu les jambes à chaque expiration.",ok:"30 secondes, ventre contre les cuisses"},
 {id:'so-tibias',n:'Mains aux tibias',pose:'tibias',d:[3,30,'s'],how:"Jambes tendues sans verrouiller, bascule le bassin vers l'avant avant d'arrondir le dos.",ok:"30 secondes, mains à mi-tibia"},
 {id:'so-doigts',n:'Bout des doigts au sol',pose:'doigts',d:[3,30,'s'],how:"Descends sans rebondir et laisse les mains toucher le sol.",ok:"30 secondes, genoux tendus"},
 {id:'so-paumes',n:'Paumes au sol',pose:'paumes',d:[3,30,'s'],how:"Poids au milieu des pieds, paumes à plat, tête relâchée.",ok:"10 secondes, paumes à plat et genoux tendus"}]},
{id:'dos',cat:'dos',n:'Dos solide',warn:"Pour porter du lourd : approche-toi, plie les genoux et les hanches, serre la charge contre toi, puis monte en soufflant. Tourne avec les pieds, jamais avec le dos.",why:"Un dos qui se bloque a besoin de mobilité, mais aussi de muscles qui le tiennent. Ces étapes renforcent sans charger la colonne.",steps:[
 {id:'do-genoux',n:'Genoux à la poitrine',pose:'genouxpoitrine',d:[2,30,'s'],how:"Sur le dos, ramène doucement les genoux vers toi. Respire lentement, relâche la nuque et les épaules.",ok:"30 secondes, dos relâché et sans gêne"},
 {id:'do-oiseau',n:'Bras et jambe opposés',pose:'oiseau',d:[3,6,'reps/côté'],how:"À quatre pattes, tends un bras et la jambe opposée, tiens trois secondes. Le bas du dos ne bouge pas.",ok:"3 séries de 8 par côté, bassin immobile"},
 {id:'do-cotegenoux',n:'Planche latérale sur les genoux',pose:'cotegenoux',d:[3,15,'s/côté'],how:"Coude sous l'épaule, hanches décollées, corps droit des genoux à la tête. Pose un tapis plié sous le coude.",ok:"30 secondes de chaque côté"},
 {id:'do-cote',n:'Planche latérale',pose:'cote',d:[3,15,'s/côté'],how:"Même position, jambes tendues. Ne laisse pas les hanches descendre.",ok:"30 secondes de chaque côté, sans douleur"}]}
];
const EQUIP=[['Cardio',[['tapis','Tapis de course'],['velo','Vélo'],['ellip','Vélo elliptique'],['rameur','Rameur']]],
['Dos et bras',[['barre','Barre de traction'],['assist','Tractions assistées (Easy Power Station)'],['phaute','Poulie haute (tirage)'],['pbasse','Poulie basse'],['vtraction','Machine Vertical Traction'],['rowing','Machine à rowing (Vertical Row)'],['pullover','Machine Pullover'],['lombaires','Machine Lower Back']]],
['Jambes et poitrine',[['presse','Presse à cuisses'],['legcurl','Machine ischios'],['pecs','Chest Press'],['pecdeck','Machine Pectoral'],['epaules','Shoulder Press'],['abdos','Machine à abdos']]],
['Poids libres et accessoires',[['halteres','Haltères'],['banc','Banc'],['rack','Barre et poids'],['kettle','Kettlebell'],['step','Steps'],['baton','Bâtons'],['croise','Poulies croisées'],['elastiques','Élastiques'],['sol','Tapis de sol']]]];
// Matériel vu sur les photos de la salle : coché d'office tant que la liste n'a pas été modifiée.
const SALLE=['assist','phaute','pbasse','vtraction','rowing','pullover','lombaires','pecs','pecdeck','epaules','abdos','halteres','banc','rack','step','baton','croise','sol'];
// m : nom écrit sur la machine · pas : écart entre deux charges.
// Pour chaque besoin, la première option dont le matériel est disponible est choisie. La dernière n'exige rien.
const SLOTS={
planche:[{k:'planche',n:'Planche',d:[3,20,'s'],pose:'planche',how:"Avant-bras au sol, corps droit, ventre et fessiers serrés. Pose les genoux si le bas du dos se creuse."}],
hanches:[{k:'e-hanches',n:'Ouverture des hanches',d:[2,30,'s/côté'],pose:'fentebasse',how:"Genou arrière sur un tapis, serre le fessier et avance doucement le bassin, sans cambrer."}],
epaules:[{k:'e-epaules',n:'Ouverture des épaules',d:[2,30,'s'],pose:'chiot',how:"Hanches au-dessus des genoux, bras loin devant, laisse descendre la poitrine. Utile aussi pour ta traction."}],
mobdos:[{k:'m-chat',n:'Dos rond, dos creux',d:[1,8,'reps'],pose:'chatvache',how:"À quatre pattes, arrondis puis creuse le dos très lentement, au rythme de ta respiration. Reste dans une amplitude confortable."}],
coude:[{k:'m-coude',n:'Réveil du coude',d:[2,15,'reps'],pose:'debout',how:"Plie et tends les coudes sans charge, puis tourne les paumes vers le haut et vers le bas. Continue jusqu'à ce que le coude soit bien chaud."}],
marchedouce:[{k:'c-douce',n:'Marche tranquille',d:[1,8,'min'],pose:'marche',how:"À ton rythme. Arrête si la douleur augmente."}],
genoux:[{k:'do-genoux',n:'Genoux à la poitrine',d:[2,30,'s'],pose:'genouxpoitrine',how:"Sur le dos, ramène doucement les genoux vers toi. Arrête si ça augmente la douleur."}],
pontdoux:[{k:'pontf',n:'Pont fessier',d:[2,8,'reps'],pose:'pontfessier',how:"Petite amplitude, sans cambrer. Pousse dans les talons."}],
echauf:[{k:'c-ellip',q:'ellip',n:'Elliptique tranquille',d:[1,5,'min'],how:"Rythme où tu peux encore parler, bras actifs."},{k:'c-velo',q:'velo',n:'Vélo tranquille',d:[1,5,'min'],how:"Rythme où tu peux encore parler."},{k:'c-tapis',q:'tapis',n:'Marche rapide',d:[1,5,'min'],how:"Marche dynamique, puis quelques cercles d'épaules.",pose:'marche'},{k:'c-rameur',q:'rameur',n:'Rameur tranquille',d:[1,5,'min'],how:"Rythme où tu peux encore parler. Pousse avec les jambes et garde le dos long, sans l'arrondir."},{k:'c-step',q:'step',n:'Montées de step',d:[1,5,'min'],pose:'montestep',how:"Un seul step, bas. Monte et descends tranquillement en changeant de pied, avec quelques cercles d'épaules. Tu dois pouvoir parler."},{k:'c-place',n:'Échauffement sur place',d:[1,5,'min'],how:"Marche sur place, cercles d'épaules, rotations de hanches, puis 10 squats lents.",pose:'marche'}],
assiste:[{k:'assist',q:'assist',m:'Easy Power Station',pas:5,init:'55',less:1,n:'Tractions assistées',d:[3,6,'reps'],kg:1,pose:'assistee',how:"Plus il y a de poids, plus la machine t'aide. Reprends appui sur la marche avant de lâcher la plateforme."},{k:'phaute',q:'phaute',pas:5,pose:'tirageassis',n:'Tirage vertical à la poulie',d:[3,10,'reps'],kg:1,how:"Tire la barre vers le haut de la poitrine, coudes vers le bas."},{k:'superman',pose:'superman',n:'Tirage allongé au sol',d:[3,12,'reps'],how:"Sur le ventre, poitrine légèrement décollée, ramène les coudes vers les côtes."}],
jambes2:[{k:'presse',q:'presse',pas:5,n:'Presse à cuisses',d:[3,12,'reps'],kg:1,how:"Descends sans décoller le bas du dos, pousse dans les talons."},{k:'montestep',q:'step',n:'Montée sur step',d:[3,8,'reps/côté'],pose:'montestep',how:"Deux steps empilés, bien stables. Monte en poussant dans le talon, redescends lentement. Ajoute de petits haltères quand c'est facile."},{k:'squat',n:'Squat',d:[3,12,'reps'],pose:'squat',how:"Descends en trois secondes, remonte normalement. Talons au sol."}],
tirage:[{k:'phaute',q:'phaute',pas:5,pose:'tirageassis',m:'Poulie haute, avec la grande barre',n:'Tirage vertical à la poulie',d:[3,8,'reps'],kg:1,how:"Tire la barre vers le haut de la poitrine, coudes vers le bas. C'est le mouvement le plus proche de ta traction."},{k:'vtraction',q:'vtraction',pas:5,pose:'tirageassis',m:'Vertical Traction',n:'Tirage vertical à la machine',d:[3,8,'reps'],kg:1,how:"Épaules à hauteur de l'axe des bras de la machine. Tire vers le bas, reviens lentement."},{k:'assist',q:'assist',n:'Tractions à la machine assistée',d:[4,6,'reps'],kg:1,how:"Note le poids d'aide : ici, moins il y en a, plus tu progresses.",less:1},{k:'rowh',q:'halteres',n:'Rowing haltère',d:[4,10,'reps/côté'],kg:1,pose:'rowhaltere',how:"Une main en appui sur un banc pour soulager le dos. Dos plat, tire le coude vers la hanche."},{k:'superman',pose:'superman',n:'Tirage allongé au sol',d:[3,12,'reps'],how:"Sur le ventre, poitrine légèrement décollée, ramène les coudes vers les côtes en serrant les omoplates."}],
rowing:[{k:'rowing',q:'rowing',pas:5,pose:'rowassis',m:'Vertical Row, n° 26',n:'Rowing à la machine',d:[3,10,'reps'],kg:1,how:"Poitrine contre l'appui, serre les omoplates une seconde."},{k:'pbasse',q:'pbasse',pas:5,pose:'rowpoulie',m:'Pulley',n:'Rowing à la poulie basse',d:[3,10,'reps'],kg:1,how:"Dos droit, tire vers le nombril sans te balancer."},{k:'rowh',q:'halteres',n:'Rowing haltère',d:[3,10,'reps/côté'],kg:1,pose:'rowhaltere',how:"Une main en appui sur un banc pour soulager le dos. Dos plat, tire le coude vers la hanche."},{k:'rowe',q:'elastiques',n:'Rowing à l’élastique',d:[3,15,'reps'],how:"Élastique fixé devant toi, tire vers le nombril."},{k:'ypost',pose:'yposte',n:'Élévations en Y au sol',d:[3,10,'reps'],how:"Sur le ventre, bras en Y, pouces vers le haut, lève les bras lentement."}],
jambes:[{k:'presse',q:'presse',n:'Presse à cuisses',d:[3,12,'reps'],kg:1,how:"Descends sans décoller le bas du dos, pousse dans les talons."},{k:'goblet',q:'halteres',n:'Squat avec haltère',d:[3,10,'reps'],kg:1,pose:'squat',how:"Haltère contre la poitrine, dos droit, talons au sol."},{k:'gobletk',q:'kettle',n:'Squat avec kettlebell',d:[3,10,'reps'],kg:1,pose:'squat',how:"Kettlebell contre la poitrine, dos droit, talons au sol."},{k:'squat',n:'Squat',d:[3,12,'reps'],pose:'squat',how:"Descends en trois secondes, remonte normalement. Talons au sol."}],
pousse:[{k:'pecs',q:'pecs',pas:5,pose:'pousseassis',m:'Chest Press, n° 29',n:'Développé à la machine',d:[3,10,'reps'],kg:1,how:"Épaules basses contre le dossier, pousse sans verrouiller les coudes."},{k:'dc',q:'halteres',q2:'banc',n:'Développé couché haltères',d:[3,10,'reps'],kg:1,how:"Coudes à 45 degrés du buste, descends lentement."},{skill:'pompe'}],
arriere:[{k:'legcurl',q:'legcurl',n:'Machine ischios',d:[3,12,'reps'],kg:1,how:"Reviens lentement, sans lâcher la charge."},{k:'pontf',n:'Pont fessier',d:[3,15,'reps'],pose:'pontfessier',how:"Pousse dans les talons, marque une seconde en haut."}]
};
// Salle : machines et musculation (A, B). Maison : calisthénie (C) et souplesse (S).
const PLANS={
A:{n:'Dos et jambes',h:'17 h à 18 h',pose:'tirageassis',list:['echauf','mobdos','coude','tirage','rowing','jambes','arriere','planche','@gainage']},
B:{n:'Corps entier',h:'17 h à 18 h',pose:'assistee',list:['echauf','mobdos','coude','assiste','pousse','jambes2','arriere','planche','@gainage']},
C:{n:'Traction et calisthénie',home:1,list:['echauf','coude','@cali','@pompe','@lsit']},
S:{n:'Souplesse',home:1,pose:'squatbras',list:['echauf','mobdos','hanches','epaules','@focus']}
};
// Semaine type, de dimanche (0) à samedi (6). '' = repos. Modifiable dans l'appli.
const SEMAINE=['C','S','C','A','S','B',''];
