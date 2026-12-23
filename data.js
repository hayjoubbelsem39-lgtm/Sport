// Trois parcours. Dans chacun, l'ordre de la liste est l'ordre de déblocage.
// d = [séries, quantité, unité] · ok = critère pour cocher « acquis ». Ne pas changer les id : l'historique s'y rattache.
const CATS=[{id:'cali',n:'Calisthénie'},{id:'souplesse',n:'Souplesse'}];
const SKILLS=[
{id:'traction',cat:'cali',n:'Première traction',why:"Ton objectif numéro un. Chaque étape construit une partie du mouvement : les mains, les épaules, puis la descente.",steps:[
 {id:'tr-suspension',n:'Suspension',pose:'suspension',d:[3,20,'s'],how:"Mains un peu plus larges que les épaules, bras tendus, ventre serré. Respire calmement.",ok:"30 secondes d'affilée"},
 {id:'tr-scapula',n:'Traction des omoplates',pose:'scapula',d:[3,6,'reps'],how:"Bras toujours tendus, descends les épaules loin des oreilles, comme pour allonger le cou. Le corps monte de quelques centimètres.",ok:"3 séries de 8, sans plier les coudes"},
 {id:'tr-rowing',n:'Tirage allongé sous une barre',pose:'rowing',d:[3,8,'reps'],how:"Sous une barre fixe à hauteur de taille, corps droit, tire la poitrine vers la barre. Plus tu es debout, plus c'est facile. Sans barre basse, tu fais ce mouvement à la salle.",ok:"3 séries de 10, corps à 45 degrés ou plus bas"},
 {id:'tr-haut',n:'Tenue menton au-dessus',pose:'mentonhaut',d:[3,5,'s'],how:"Monte avec une chaise stable, menton au-dessus de la barre, puis tiens. Coudes vers les côtes.",ok:"15 secondes d'affilée"},
 {id:'tr-negative',n:'Traction négative',pose:'negative',d:[3,2,'reps'],how:"Monte avec une chaise, puis descends le plus lentement possible jusqu'aux bras tendus. Remonte avec la chaise, sans sauter. Deux fois par semaine suffisent.",ok:"5 descentes de 5 secondes"},
 {id:'tr-assistee',n:'Traction assistée',pose:'elastique',d:[4,5,'reps'],how:"Avec un élastique solide ou la machine assistée. Tire les coudes vers le bas, sans élan. Réduis l'aide petit à petit.",ok:"3 séries de 6 avec une aide légère"},
 {id:'tr-une',n:'Première traction',pose:'traction',d:[5,1,'reps'],how:"Départ bras tendus, épaules basses, puis tire jusqu'à passer le menton. Repose-toi bien entre les essais.",ok:"1 traction complète, sans élan"}]},
{id:'lsit',cat:'cali',n:'L’équerre',why:"Des abdos forts empêchent le corps de balancer pendant la traction.",steps:[
 {id:'ga-genoux',n:'Planche sur les genoux',pose:'planchegenoux',d:[3,25,'s'],how:"Avant-bras au sol, fessiers serrés, dos plat.",ok:"40 secondes"},
 {id:'ga-planche',n:'Planche',pose:'planche',d:[3,25,'s'],how:"Corps droit, ventre rentré, respire.",ok:"45 secondes"},
 {id:'ga-creux',n:'Gainage creux',pose:'bateau',d:[3,15,'s'],how:"Sur le dos, bas du dos collé au sol, décolle épaules et jambes.",ok:"25 secondes, dos toujours collé"},
 {id:'ga-suspendu',n:'Genoux levés suspendu',pose:'genouxhaut',d:[3,6,'reps'],how:"Suspendu, monte les genoux à hauteur de hanches sans balancer.",ok:"3 séries de 10"},
 {id:'ga-lsit',n:'Équerre à la barre',pose:'lsit',d:[4,5,'s'],how:"Suspendu, jambes tendues à l'horizontale.",ok:"10 secondes"},
 {id:'ga-groupe',n:'Équerre genoux pliés',pose:'lsitgroupe',d:[4,8,'s'],how:"Mains sur deux supports bas et stables, bras tendus, épaules loin des oreilles. Décolle les pieds, genoux pliés.",ok:"15 secondes, bras tendus"},
 {id:'ga-lsol',n:'Équerre au sol',pose:'lsitsol',d:[5,5,'s'],how:"Même appui, jambes tendues devant toi, pointes de pieds vers le haut.",ok:"10 secondes, jambes tendues"}]},
{id:'pompe',cat:'cali',n:'10 pompes complètes',why:"La base des figures en appui sur les mains.",steps:[
 {id:'pu-mur',n:'Pompe au mur',pose:'pompemur',d:[3,12,'reps'],how:"Corps droit, approche la poitrine du mur, coudes à 45 degrés.",ok:"3 séries de 15"},
 {id:'pu-incline',n:'Pompe inclinée',pose:'pompeinclinee',d:[3,8,'reps'],how:"Mains sur un banc ou un support stable. Plus il est bas, plus c'est dur.",ok:"3 séries de 12"},
 {id:'pu-genoux',n:'Pompe sur les genoux',pose:'pompegenoux',d:[3,8,'reps'],how:"Alignement épaules, hanches, genoux. Descends jusqu'à frôler le sol.",ok:"3 séries de 10"},
 {id:'pu-une',n:'Pompe complète',pose:'pompe',d:[4,3,'reps'],how:"Corps gainé, poitrine proche du sol, puis pousse d'un bloc.",ok:"5 pompes propres"},
 {id:'pu-dix',n:'10 pompes complètes',pose:'pompe',d:[3,6,'reps'],how:"Même mouvement. Garde une ou deux répétitions en réserve à chaque série.",ok:"10 pompes d'affilée"}]},
{id:'corbeau',cat:'cali',n:'Le corbeau',why:"Ton premier équilibre sur les mains. Mets un coussin devant toi.",steps:[
 {id:'co-appui',n:'Appui accroupi',pose:'corbeauprep',d:[3,20,'s'],how:"Mains au sol, genoux contre l'arrière des bras, penche-toi vers l'avant en gardant les pieds au sol.",ok:"30 secondes, poids dans les mains"},
 {id:'co-un',n:'Un pied décollé',pose:'corbeauun',d:[4,8,'s/côté'],how:"Penche-toi et décolle un seul pied. Regarde le sol devant tes mains.",ok:"10 secondes de chaque côté"},
 {id:'co-corbeau',n:'Le corbeau',pose:'corbeau',d:[5,5,'s'],how:"Avance les épaules jusqu'à ce que les deux pieds se décollent tout seuls.",ok:"10 secondes"}]},
{id:'atr',cat:'cali',n:'Équilibre sur les mains',warn:"Apprends à redescendre avant de tenir longtemps.",why:"La figure reine de la calisthénie, construite contre un mur.",steps:[
 {id:'at-pike',n:'Hanches hautes',pose:'pike',d:[3,20,'s'],how:"Mains et pieds au sol, hanches vers le plafond, pousse dans les épaules. Plie les genoux si le dos s'arrondit.",ok:"40 secondes, bras tendus"},
 {id:'at-l',n:'Équerre contre le mur',pose:'lmur',d:[4,15,'s'],how:"Mains au sol, monte les pieds sur le mur jusqu'à hauteur de hanches. Bras tendus.",ok:"30 secondes"},
 {id:'at-mur',n:'Équilibre contre le mur',pose:'atrmur',d:[4,15,'s'],how:"Pieds contre le mur, corps droit, ventre rentré. Redescends en marchant.",ok:"40 secondes, corps droit"},
 {id:'at-libre',n:'Équilibre libre',pose:'atr',d:[6,3,'s'],how:"Près du mur, décolle un pied puis l'autre. Corrige avec les doigts.",ok:"5 secondes sans le mur"}]},
{id:'front',cat:'cali',n:'La planche suspendue',why:"Le corps à l'horizontale sous la barre.",steps:[
 {id:'fr-groupe',n:'Suspendu, genoux pliés',pose:'frontgroupe',d:[4,6,'s'],how:"Suspendu bras tendus, genoux contre la poitrine, dos à l'horizontale.",ok:"15 secondes"},
 {id:'fr-ouvert',n:'Suspendu, genoux ouverts',pose:'frontouvert',d:[4,6,'s'],how:"Éloigne les genoux jusqu'à avoir les cuisses à la verticale, dos plat.",ok:"12 secondes"},
 {id:'fr-une',n:'Une jambe tendue',pose:'frontune',d:[4,5,'s/côté'],how:"Tends une jambe, garde l'autre pliée. Hanches à hauteur d'épaules.",ok:"10 secondes de chaque côté"},
 {id:'fr-front',n:'La planche suspendue',pose:'front',d:[5,3,'s'],how:"Jambes tendues et serrées, corps droit, bras tendus.",ok:"5 secondes"}]},
{id:'muscle',cat:'cali',n:'Passer au-dessus de la barre',why:"Tirer, basculer, pousser : la traction qui passe au-dessus de la barre.",steps:[
 {id:'mu-cinq',n:'Série de tractions',pose:'traction',d:[4,4,'reps'],how:"Tractions complètes, départ bras tendus, sans élan.",ok:"8 tractions d'affilée"},
 {id:'mu-appui',n:'Appui sur la barre',pose:'appuibarre',d:[4,10,'s'],how:"Sur une barre basse et solide, bras tendus, épaules basses, corps droit.",ok:"30 secondes"},
 {id:'mu-dips',n:'Descente en appui sur la barre',pose:'dipbas',d:[4,4,'reps'],how:"Depuis l'appui, descends la poitrine vers la barre puis repousse.",ok:"8 descentes d'affilée"},
 {id:'mu-poitrine',n:'Traction poitrine à la barre',pose:'poitrine',d:[5,3,'reps'],how:"Tire vite et haut, jusqu'à toucher la barre avec la poitrine.",ok:"5 d'affilée"},
 {id:'mu-up',n:'Passer au-dessus de la barre',pose:'muscleup',d:[5,1,'reps'],how:"Tire très haut, bascule les épaules au-dessus de la barre, puis tends les bras.",ok:"1 passage propre"}]},
{id:'vingt',cat:'cali',n:'20 tractions',why:"Ton grand objectif : 20 tractions d'affilée.",steps:[
 {id:'tr-dix',n:'10 tractions',pose:'traction',d:[4,5,'reps'],how:"Bras tendus en bas, menton au-dessus de la barre. Garde une ou deux répétitions en réserve à chaque série.",ok:"10 tractions d'affilée, sans élan"},
 {id:'tr-quinze',n:'15 tractions',pose:'traction',d:[4,8,'reps'],how:"Descends en contrôlant à chaque répétition et monte le total de la séance petit à petit.",ok:"15 tractions d'affilée, sans élan"},
 {id:'tr-vingt',n:'20 tractions',pose:'traction',d:[4,10,'reps'],how:"Rythme régulier, respire à chaque descente. Tente les 20 un jour où tu te sens en forme, après un bon échauffement.",ok:"20 tractions d'affilée, sans élan"}]},
{id:'squat',cat:'souplesse',n:'Accroupi profond bras levés',why:"Ouvre les chevilles, les hanches et les épaules.",steps:[
 {id:'sq-poteau',n:'Accroupi, tenu à un appui',pose:'squatpoteau',d:[3,30,'s'],how:"Tiens un montant solide, descends bas et laisse les hanches s'ouvrir.",ok:"45 secondes, talons au sol"},
 {id:'sq-talons',n:'Accroupi, talons surélevés',pose:'squattalons',d:[3,30,'s'],how:"Une petite cale sous les talons, dos long, genoux dans l'axe des pieds.",ok:"30 secondes sans te tenir"},
 {id:'sq-bas',n:'Accroupi profond',pose:'squatcoudes',d:[3,30,'s'],how:"Talons au sol, coudes à l'intérieur des genoux pour ouvrir les hanches.",ok:"1 minute, talons au sol"},
 {id:'sq-bras',n:'Accroupi profond bras levés',pose:'squatbras',d:[3,15,'s'],how:"Reste en bas et lève les deux bras le long des oreilles, poitrine ouverte.",ok:"15 secondes, talons au sol"}]},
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
{id:'pont',cat:'souplesse',n:'Le pont',why:"Ouvre les épaules, utile pour ta traction, et réveille le dos.",steps:[
 {id:'po-fessier',n:'Pont fessier',pose:'pontfessier',d:[3,30,'s'],how:"Pousse dans les talons, serre les fessiers, sans cambrer le bas du dos.",ok:"45 secondes sans crampe"},
 {id:'po-cobra',n:'Cobra',pose:'cobra',d:[3,20,'s'],how:"Allongé sur le ventre, pousse doucement dans les mains, épaules basses.",ok:"30 secondes sans gêne dans le bas du dos"},
 {id:'po-chiot',n:'Étirement du chiot',pose:'chiot',d:[3,30,'s'],how:"Hanches au-dessus des genoux, bras loin devant, poitrine vers le sol.",ok:"Front et aisselles proches du sol"},
 {id:'po-banc',n:'Pont mains surélevées',pose:'pontbanc',d:[4,8,'s'],how:"Mains sur un support bas et très stable contre un mur, pousse pour décoller la tête.",ok:"10 secondes, bras presque tendus"},
 {id:'po-pont',n:'Le pont',pose:'pont',d:[4,8,'s'],how:"Mains près des oreilles, pousse bras et jambes ensemble. Redescends en rentrant le menton.",ok:"10 secondes, bras tendus"}]},
{id:'sol',cat:'souplesse',n:'Paumes au sol',why:"Assouplit l'arrière des cuisses et le dos.",steps:[
 {id:'so-sangle',n:'Jambe levée avec sangle',pose:'sangle',d:[2,30,'s/côté'],how:"Sur le dos, une serviette autour du pied. Approche la jambe tendue, l'autre reste au sol.",ok:"Jambe à la verticale, genou tendu"},
 {id:'so-flechi',n:'Flexion genoux pliés',pose:'plieflechi',d:[3,30,'s'],how:"Plie les genoux, ventre vers les cuisses, tête lourde. Tends un peu les jambes à chaque expiration.",ok:"30 secondes, ventre contre les cuisses"},
 {id:'so-tibias',n:'Mains aux tibias',pose:'tibias',d:[3,30,'s'],how:"Jambes tendues sans verrouiller, bascule le bassin vers l'avant avant d'arrondir le dos.",ok:"30 secondes, mains à mi-tibia"},
 {id:'so-doigts',n:'Bout des doigts au sol',pose:'doigts',d:[3,30,'s'],how:"Descends sans rebondir et laisse les mains toucher le sol.",ok:"30 secondes, genoux tendus"},
 {id:'so-paumes',n:'Paumes au sol',pose:'paumes',d:[3,30,'s'],how:"Poids au milieu des pieds, paumes à plat, tête relâchée.",ok:"10 secondes, paumes à plat et genoux tendus"}]},
{id:'dos',cat:'dos',n:'Dos solide',why:"Un dos qui se bloque a besoin de mobilité, mais aussi de muscles qui le tiennent. Ces étapes renforcent sans charger la colonne.",steps:[
 {id:'do-genoux',n:'Genoux à la poitrine',pose:'genouxpoitrine',d:[2,30,'s'],how:"Sur le dos, ramène doucement les genoux vers toi. Respire lentement, relâche la nuque et les épaules.",ok:"30 secondes, dos relâché et sans gêne"},
 {id:'do-oiseau',n:'Bras et jambe opposés',pose:'oiseau',d:[3,6,'reps/côté'],how:"À quatre pattes, tends un bras et la jambe opposée, tiens trois secondes. Le bas du dos ne bouge pas.",ok:"3 séries de 8 par côté, bassin immobile"},
 {id:'do-cotegenoux',n:'Planche latérale sur les genoux',pose:'cotegenoux',d:[3,15,'s/côté'],how:"Coude sous l'épaule, hanches décollées, corps droit des genoux à la tête. Pose un tapis plié sous le coude.",ok:"30 secondes de chaque côté"},
 {id:'do-cote',n:'Planche latérale',pose:'cote',d:[3,15,'s/côté'],how:"Même position, jambes tendues. Ne laisse pas les hanches descendre.",ok:"30 secondes de chaque côté, sans douleur"}]}
];
// Exercices de la salle. m : machine · pas : écart entre deux charges · less : poids d'aide (moins = mieux).
// Ne pas changer les clés : l'historique des charges s'y rattache.
// ou : repère court · de : dessins départ et arrivée · ph : photo gardée sur le téléphone · voir : à quoi elle ressemble · m : ce qui est écrit dessus · mu : muscles « principaux/secondaires » (voir MUSCLES).
const EXOS={
assist:{n:'Tractions assistées',ou:'Machine avec des marches',de:'assist0 assist1',mu:'do bi/mi av',voir:"La grande machine avec des marches. Tu montes, et une plateforme te pousse vers le haut.",m:'Easy Power Station',d:[4,6,'reps'],kg:1,less:1,pas:5,init:'55',pose:'assistee',how:"Tire les coudes vers le bas. Plus il y a de poids, plus la machine t'aide : baisse l'aide petit à petit."},
phaute:{n:'Tirer la grande barre',ou:'Siège sous la barre qui pend',de:'tirageassis phaute1',mu:'do/bi mi',voir:"Un siège avec deux boudins pour bloquer les cuisses, et une longue barre qui pend au-dessus.",m:'',d:[4,10,'reps'],kg:1,pas:5,pose:'tirageassis',how:"Mains écartées, tire la barre vers le haut de la poitrine, remonte lentement. L'exercice clé pour le dos en V."},
rowing:{n:'Tirer les poignées',ou:'Siège face au coussin, n° 26',de:'rowing0 rowing1',mu:'mi do/bi ep',voir:"Un petit siège face à un coussin étroit. Tu y poses la poitrine et tu tires les poignées.",m:'Vertical Row, n° 26',d:[3,10,'reps'],kg:1,pas:5,pose:'rowassis',how:"Poitrine contre le coussin, serre les omoplates une seconde."},
pbasse:{n:'Tirer le câble, assis',ou:'Banc bas, plaques pour les pieds',de:'pbasse0 rowpoulie',mu:'mi do/bi lo',voir:"Un long banc bas avec deux plaques pour les pieds et un câble devant toi.",m:'Pulley',d:[3,10,'reps'],kg:1,pas:5,pose:'rowpoulie',how:"Pieds sur les plaques, dos droit, tire vers le nombril sans te balancer."},
pullover:{n:'Pousser avec les coudes',ou:'Siège à ceinture, n° 14',de:'pullover pullover1',mu:'do/pec tri',voir:"Un siège incliné avec une ceinture et deux coussins en hauteur, un pour chaque coude.",m:'Pullover, n° 14',d:[3,12,'reps'],kg:1,pas:5,pose:'pullover',how:"Coudes sur les coussins, pousse avec les coudes du haut vers le bas."},
epaules:{n:'Pousser vers le plafond',ou:'Siège à poignées, n° 16',de:'epaules0 epauleassis',mu:'ep/tri tr',voir:"Un siège à grand dossier, avec des poignées à hauteur d'épaules qui montent.",m:'Shoulder Press, n° 16',d:[3,10,'reps'],kg:1,pas:5,pose:'epauleassis',how:"Dos contre le dossier, pousse vers le haut, redescends à hauteur d'oreilles."},
lateral:{n:'Lever les bras de côté',ou:'2 haltères légers',de:'lateral0 laterales',ph:'halteres',mu:'ep/tr',voir:"Deux haltères légers, sur le râtelier devant le miroir.",m:'',d:[3,15,'reps'],kg:1,pas:1,pose:'laterales',how:"Monte les bras sur les côtés jusqu'à hauteur d'épaules, sans élan. Élargit les épaules."},
pecs:{n:'Pousser devant toi',ou:'Grand dossier, n° 29',de:'pecs0 pousseassis',mu:'pec/tri ep',voir:"Un grand dossier droit, avec deux longs bras blancs et une poignée de chaque côté.",m:'Chest Press, n° 29',d:[3,10,'reps'],kg:1,pas:5,pose:'pousseassis',how:"Épaules basses contre le dossier, pousse, reviens lentement."},
gobelet:{n:'S’accroupir',ou:'1 haltère contre la poitrine',de:'gobelet0 gobelet',ph:'halteres',mu:'qu fe/is ab',voir:"Un seul haltère, sur le râtelier devant le miroir.",m:'',d:[3,10,'reps'],kg:1,pas:1,pose:'gobelet',how:"Tiens l'haltère à deux mains contre la poitrine. Descends comme pour t'asseoir, talons au sol, dos droit, puis remonte en poussant dans les talons."},
curl:{n:'Plier les bras',ou:'2 haltères, paumes vers le haut',de:'curl0 curl',ph:'halteres',mu:'bi/av',voir:"Deux haltères, sur le râtelier devant le miroir.",m:'',d:[3,12,'reps'],kg:1,pas:1,pose:'curl',how:"Paumes vers le haut, coudes fixes, descends lentement."},
marteau:{n:'Plier les bras, pouces en haut',ou:'2 haltères',de:'curl0 curl',ph:'halteres',mu:'bi av/',voir:"Deux haltères, sur le râtelier devant le miroir.",m:'',d:[3,12,'reps'],kg:1,pas:1,pose:'curl',how:"Tiens les haltères comme un marteau, pouces en haut, coudes fixes."},
triceps:{n:'Pousser la corde vers le bas',ou:'Câble avec la corde noire',de:'corde0 corde1',mu:'tri/av',voir:"La machine à câbles où pend une grosse corde noire à deux bouts.",m:'Cross Over Cables',d:[3,12,'reps'],kg:1,pas:5,pose:'corde',how:"Coudes collés au corps, pousse vers le bas et écarte la corde en fin de mouvement."},
abdos:{n:'Abdos assis',ou:'Siège avec un boudin en haut',de:'crunch0 crunch',mu:'ab/ob',voir:"Un siège avec un boudin et deux poignées en haut, et une plateforme pour les pieds.",m:'',d:[3,12,'reps'],kg:1,pas:5,pose:'crunch',how:"Enroule le buste avec les abdos, sans tirer avec les bras."},
planche:{n:'Planche',ou:'Au sol, sur les avant-bras',mu:'ab/ob fe',voir:"Au sol, sur le tapis.",m:'',d:[3,30,'s'],pose:'planche',how:"Avant-bras au sol, corps droit, ventre et fessiers serrés."},
epsouple:{n:'Ouverture des épaules',mu:'ep do/pec',et:1,d:[3,30,'s'],rest:20,pose:'chiot',how:"Hanches au-dessus des genoux, bras loin devant, laisse descendre la poitrine."}
};
const MUSCLES={do:'dos (dorsaux)',mi:'milieu du dos',tr:'trapèzes',lo:'bas du dos',ep:'épaules',pec:'poitrine',bi:'biceps',tri:'triceps',av:'avant-bras',ab:'abdos',ob:'côtés du ventre',fe:'fessiers',qu:'avant des cuisses',is:'arrière des cuisses',ad:'intérieur des cuisses',mo:'mollets'};
// Muscles des figures, avec les étapes qui diffèrent.
const MU={traction:'do bi/mi av','tr-suspension':'av do/ep','tr-scapula':'do tr/av','tr-rowing':'mi do/bi',lsit:'ab qu/av','ga-genoux':'ab/ob fe','ga-planche':'ab/ob fe',pompe:'pec tri/ep ab',corbeau:'ep av/ab tri',atr:'ep/tri tr ab',front:'do ab/av',muscle:'do tri/pec bi',vingt:'do bi/mi av',squat:'ad fe/mo',avant:'qu is/fe','av-fente':'qu/fe','av-demi':'is/mo',facial:'ad/is',pont:'ep ab/qu pec','po-fessier':'fe/is lo','po-cobra':'ab/pec','po-chiot':'ep do/pec',sol:'is/mo lo'};
// Salle : A et B. Maison : S1 et S2 un soir sur deux, C à la barre, deux jours par semaine. @x = étape en cours de la figure x.
const PLANS={
A:{n:'Dos, épaules, bras',h:'17 h à 18 h',pose:'assistee',list:['assist','rowing','epaules','lateral','curl','triceps','abdos']},
B:{n:'Dos, poitrine, jambes',h:'17 h à 18 h',pose:'tirageassis',list:['phaute','pbasse','gobelet','pullover','pecs','marteau','planche']},
S1:{n:'Souplesse 1',home:1,list:['@squat','@avant','@pont']},
S2:{n:'Souplesse 2',home:1,list:['@facial','@sol','epsouple']},
C:{n:'Barre de traction',home:1,list:['@cali','@lsit']}
};
// Semaine type, de dimanche (0) à samedi (6). La souplesse est tous les soirs.
const SEMAINE=['C','','C','A','','B',''];
