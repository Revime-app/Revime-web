import type { Guide } from './types';

const U = '2026-12-01';

export const HIGH_TECH_GUIDES: Guide[] = [
  {
    slug: 'ecran-pc-noir',
    category: 'Ordinateur',
    objectSlug: 'ordinateur',
    publishCategory: 'ordinateur',
    illustration: 'ordinateur',
    title: 'Écran de PC noir au démarrage : diagnostic pas à pas',
    description: 'L’ordinateur s’allume mais l’écran reste noir ? Câble, écran, mémoire, carte graphique, Windows : le diagnostic dans l’ordre pour PC fixe et portable.',
    answer:
      'Un écran noir n’est pas forcément une panne grave. Commencez par savoir si l’ordinateur démarre vraiment (voyants, ventilateur, bruit de Windows) puis si c’est l’écran ou l’ordinateur qui est en cause, en branchant un autre écran ou une télévision. Les causes les plus fréquentes sont un câble ou une source d’entrée, une barrette de mémoire mal enfoncée, une mise à jour de Windows ou une carte graphique.',
    table: [
      { symptom: 'Aucun voyant, aucun bruit', cause: 'Alimentation, chargeur, batterie', action: 'Tester une autre prise, un autre chargeur' },
      { symptom: 'Ventilateur qui tourne, écran noir, bips', cause: 'Mémoire vive ou carte graphique', action: 'Réenficher la mémoire (PC fixe), sinon réparateur' },
      { symptom: 'Écran noir mais le son de Windows se fait entendre', cause: 'Écran, câble, rétroéclairage, pilote graphique', action: 'Tester un écran externe' },
      { symptom: 'Logo du fabricant puis noir', cause: 'Windows ou mise à jour', action: 'Démarrage en mode sans échec, réparation de Windows' },
      { symptom: 'Image très sombre visible à la lampe (portable)', cause: 'Rétroéclairage de la dalle', action: 'Réparateur' },
    ],
    sections: [
      {
        h: '1. L’ordinateur démarre-t-il ?',
        list: [
          'Le voyant d’alimentation s’allume, les ventilateurs tournent, le clavier s’éclaire : l’ordinateur démarre, le problème est l’affichage.',
          'Rien ne s’allume : vérifiez la prise, l’interrupteur à l’arrière de l’alimentation (PC fixe), le chargeur (portable). Sur un portable, maintenez le bouton d’alimentation 30 secondes, chargeur débranché, puis rebranchez.',
        ],
      },
      {
        h: '2. Écran ou ordinateur ?',
        steps: [
          'PC fixe : vérifiez que l’écran est allumé et réglé sur la bonne entrée (HDMI, DisplayPort) avec son bouton « Source ».',
          'Si vous avez une carte graphique, branchez le câble sur elle, pas sur la sortie de la carte mère.',
          'Essayez un autre câble ou un autre écran, ou la télévision du salon.',
          'Portable : branchez un écran externe en HDMI et appuyez sur Windows + P. Si l’image apparaît sur l’écran externe, c’est la dalle, sa nappe ou son rétroéclairage.',
        ],
      },
      {
        h: '3. Les solutions côté Windows',
        list: [
          'Appuyez sur Windows + Ctrl + Maj + B : ce raccourci relance le pilote graphique.',
          'Si l’écran devient noir après le logo, forcez trois arrêts pendant le démarrage pour ouvrir l’environnement de récupération, puis choisissez Dépannage, Paramètres de démarrage, Mode sans échec. Désinstallez la dernière mise à jour ou le dernier pilote graphique.',
        ],
      },
      {
        h: '4. Le matériel (PC fixe)',
        p: ['Ordinateur débranché, touchez une partie métallique pour vous décharger de l’électricité statique, puis retirez et remettez les barrettes de mémoire en appuyant fermement jusqu’au clic. Une série de bips au démarrage indique aussi souvent un problème de mémoire.'],
        warn: 'N’ouvrez pas un ordinateur portable sous garantie, et ne touchez jamais l’intérieur d’une alimentation de PC.',
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: ['L’ordinateur ne démarre plus du tout.', 'L’écran du portable reste noir alors qu’un écran externe fonctionne (dalle, nappe, rétroéclairage).', 'Des bips ou un voyant clignotant persistent.'],
      },
    ],
    faq: [
      ['Mes données sont-elles perdues ?', 'Très rarement : un écran noir vient presque toujours de l’affichage ou de Windows, pas du disque. Un réparateur peut récupérer vos fichiers même si Windows ne redémarre plus.'],
      ['Changer l’écran d’un portable, est-ce rentable ?', 'Souvent oui, surtout sur un ordinateur de moins de cinq ans. Le prix dépend de la taille et du type de dalle (tactile, OLED).'],
    ],
    brief: ['Marque et modèle exact (étiquette sous le portable)', 'PC fixe ou portable', 'Ce qui s’allume, les bips, ce que donne l’écran externe'],
    minutes: 7,
    updated: U,
  },
  {
    slug: 'ordinateur-lent',
    category: 'Ordinateur',
    objectSlug: 'ordinateur',
    publishCategory: 'ordinateur',
    illustration: 'ordinateur',
    title: 'Ordinateur lent : les vraies causes et comment le rendre rapide',
    description: 'Démarrage interminable, programmes qui rament ? Disque plein, démarrage chargé, disque dur mécanique, surchauffe : comment rendre son PC ou son Mac plus rapide.',
    answer:
      'Un ordinateur lent manque le plus souvent de place sur son disque, lance trop de programmes au démarrage, ou fonctionne encore avec un disque dur mécanique. Libérez de la place, faites le tri dans le démarrage et vérifiez la température. Le remplacement d’un disque dur par un SSD est la réparation qui transforme le plus un ordinateur de plus de cinq ans.',
    table: [
      { symptom: 'Lent dès le démarrage, voyant de disque toujours allumé', cause: 'Disque dur mécanique, disque plein', action: 'Libérer de la place, passer à un SSD' },
      { symptom: 'Ralentit après quelques minutes, ventilateur bruyant', cause: 'Surchauffe, poussière, pâte thermique sèche', action: 'Nettoyage par un réparateur' },
      { symptom: 'Ralentit avec plusieurs onglets ou logiciels', cause: 'Mémoire vive insuffisante', action: 'Fermer des programmes, ajouter de la mémoire' },
      { symptom: 'Fenêtres publicitaires, navigateur modifié', cause: 'Logiciels indésirables', action: 'Analyse antivirus, désinstallation' },
    ],
    sections: [
      {
        h: 'Les gestes gratuits',
        steps: [
          'Gardez au moins 15 % du disque libre : videz la corbeille et les téléchargements, utilisez « Nettoyage de disque » (Windows) ou « Stockage » (Mac).',
          'Désactivez les programmes inutiles au démarrage : Gestionnaire des tâches, onglet Démarrage (Windows) ; Réglages, Général, Ouverture (Mac).',
          'Désinstallez les logiciels que vous n’utilisez plus, surtout les « optimiseurs » et barres d’outils.',
          'Faites les mises à jour du système et redémarrez complètement l’ordinateur au moins une fois par semaine.',
        ],
      },
      {
        h: 'Savoir si vous avez un disque dur ou un SSD',
        p: ['Sur Windows, ouvrez le Gestionnaire des tâches, onglet Performance : le disque indique « HDD » ou « SSD ». Si c’est un HDD, son remplacement par un SSD, avec copie de vos données et de Windows, accélère nettement le démarrage et l’ouverture des programmes.'],
      },
      {
        h: 'La surchauffe',
        p: ['Avec les années, la poussière bouche les ventilateurs et la pâte thermique sèche : le processeur ralentit pour ne pas chauffer. Un nettoyage intérieur et le remplacement de la pâte thermique demandent d’ouvrir l’ordinateur : c’est un travail de réparateur, surtout sur un portable.'],
      },
    ],
    faq: [
      ['Faut-il réinstaller Windows ?', 'C’est efficace mais radical : sauvegardez tout avant. Souvent, le tri du démarrage, la place disque et un SSD suffisent.'],
      ['Ajouter de la mémoire vive, ça marche ?', 'Oui si l’ordinateur en manque (moins de 8 Go aujourd’hui) et si elle n’est pas soudée, ce qui est le cas sur beaucoup de portables fins et sur les Mac récents.'],
    ],
    brief: ['Marque, modèle, âge', 'Type de disque (HDD ou SSD) et mémoire vive', 'Quand l’ordinateur ralentit'],
    minutes: 6,
    updated: U,
  },
  {
    slug: 'ordinateur-portable-ne-charge-plus',
    category: 'Ordinateur',
    objectSlug: 'ordinateur',
    publishCategory: 'ordinateur',
    illustration: 'ordinateur',
    title: 'Ordinateur portable qui ne charge plus : les vérifications à faire',
    description: 'Chargeur, prise, câble, connecteur, batterie : les vérifications simples avant de faire réparer un ordinateur portable qui ne charge plus.',
    answer:
      'Dans la plupart des cas, le problème vient du chargeur, du câble ou du connecteur de charge, pas de l’ordinateur lui-même. Testez une autre prise et, si possible, un autre chargeur compatible. Si l’ordinateur ne charge toujours pas, c’est souvent la batterie, le connecteur ou le circuit de charge de la carte mère qu’il faut réparer.',
    table: [
      { symptom: 'Voyant du chargeur éteint', cause: 'Chargeur ou câble', action: 'Tester une autre prise, un autre chargeur' },
      { symptom: '« Branché, ne charge pas »', cause: 'Batterie usée ou réglage de charge limitée', action: 'Vérifier l’état de la batterie, les réglages du fabricant' },
      { symptom: 'Charge seulement si on tient le câble', cause: 'Connecteur abîmé', action: 'Réparateur' },
      { symptom: 'Pavé tactile soulevé, boîtier déformé', cause: 'Batterie gonflée', action: 'Ne plus charger, réparateur' },
    ],
    sections: [
      {
        h: 'Les vérifications sans outil',
        list: [
          'Branchez le chargeur sur une autre prise murale, sans multiprise.',
          'Inspectez le câble sur toute sa longueur : pliure, gaine fendue, fils visibles.',
          'Soufflez délicatement dans le connecteur de l’ordinateur : la poussière empêche parfois le contact. N’y glissez jamais d’objet métallique.',
          'Pour l’USB-C, essayez l’autre port de l’ordinateur et un chargeur assez puissant (la puissance en watts est écrite dessus).',
          'Certains fabricants (Lenovo, Asus, Dell, HP) proposent un mode qui limite la charge à 60 ou 80 % pour préserver la batterie : vérifiez leur application.',
        ],
      },
      {
        h: 'Vérifier l’état de la batterie',
        p: ['Sur Windows, la commande powercfg /batteryreport (dans l’invite de commandes) produit un rapport avec la capacité restante. Sur Mac, Réglages, Batterie, État de la batterie. En dessous d’environ 70 % de la capacité d’origine, le remplacement améliore nettement l’autonomie.'],
        warn: 'Une batterie gonflée peut prendre feu : ne la chargez plus, ne la percez pas, et faites-la remplacer.',
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: ['L’ordinateur ne charge avec aucun chargeur.', 'Le connecteur bouge ou ne tient plus la prise.', 'La batterie est gonflée ou chauffe.'],
      },
    ],
    faq: [['Puis-je utiliser un chargeur générique ?', 'Oui s’il fournit la bonne tension et une puissance suffisante, avec un marquage CE et un connecteur adapté. Évitez les chargeurs très bon marché sans marque.']],
    brief: ['Marque et modèle exact', 'Ce qui a déjà été testé (autre prise, autre chargeur)', 'État du connecteur et de la batterie'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'iphone-ne-charge-plus',
    category: 'Téléphone',
    objectSlug: 'telephone',
    publishCategory: 'smartphone',
    illustration: 'telephone',
    title: 'iPhone qui ne charge plus : les solutions dans l’ordre',
    description: 'Votre iPhone ne charge plus ou seulement par à-coups ? Câble, adaptateur, port Lightning ou USB-C encrassé, batterie : les solutions dans l’ordre.',
    answer:
      'La cause la plus fréquente est un port de charge encrassé : de la poussière de poche se tasse au fond et empêche le câble de s’enfoncer complètement. Essayez un autre câble et un autre adaptateur certifiés, nettoyez délicatement le port, et redémarrez de force l’iPhone. Si la charge reste capricieuse, le connecteur ou la batterie doivent être remplacés.',
    table: [
      { symptom: 'Le câble ne s’enfonce plus jusqu’au bout', cause: 'Port encrassé', action: 'Nettoyage délicat du port' },
      { symptom: '« Accessoire non pris en charge »', cause: 'Câble non certifié ou abîmé, port humide', action: 'Câble certifié, laisser sécher' },
      { symptom: 'Charge bloquée à 80 %', cause: 'Recharge optimisée ou limite à 80 %', action: 'Réglages, Batterie, Recharge' },
      { symptom: 'Charge seulement sans fil', cause: 'Connecteur abîmé', action: 'Réparateur' },
      { symptom: 'Ne s’allume plus du tout', cause: 'Batterie profondément déchargée ou carte mère', action: 'Charger une heure, puis réparateur' },
    ],
    sections: [
      {
        h: 'Les solutions simples',
        steps: [
          'Testez un autre câble et un autre adaptateur, de préférence d’origine ou certifiés « MFi ».',
          'Éclairez le port avec une lampe : si des peluches tapissent le fond, retirez-les très délicatement avec un cure-dent en bois, sans gratter les contacts. Pas d’objet métallique, pas d’air comprimé à fond dans le port.',
          'Redémarrez de force : volume +, volume −, puis maintenez le bouton latéral jusqu’à la pomme.',
          'Laissez l’iPhone branché une heure s’il ne s’allume plus : une batterie à zéro peut mettre du temps à repartir.',
          'Vérifiez les réglages : Réglages, Batterie, Recharge (recharge optimisée ou limite à 80 % sur les modèles récents).',
        ],
      },
      {
        h: 'Vérifier la batterie',
        p: ['Réglages, Batterie, État de la batterie : en dessous de 80 % de capacité maximale, Apple recommande le remplacement. Une batterie usée peut aussi faire s’éteindre l’iPhone à 20 ou 30 %.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: ['Le câble bouge dans le port ou ne charge qu’à un certain angle.', 'L’iPhone a pris l’eau.', 'L’iPhone chauffe pendant la charge ou la batterie gonfle (écran qui se soulève).'],
        p: ['Le remplacement du connecteur de charge ou de la batterie sont des réparations courantes sur iPhone, faites en général dans la journée.'],
      },
    ],
    faq: [
      ['Mon iPhone est encore sous garantie, que faire ?', 'Contactez d’abord Apple ou votre vendeur : une réparation par un tiers peut compliquer une prise en charge sous garantie.'],
      ['La charge sans fil abîme-t-elle la batterie ?', 'Non, mais elle chauffe un peu plus. Évitez de laisser l’iPhone charger au soleil ou sous un oreiller.'],
    ],
    brief: ['Modèle exact (Réglages, Général, Informations)', 'État de la batterie en %', 'Ce qui a été testé (câble, adaptateur, nettoyage)'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'ecran-iphone-casse',
    category: 'Téléphone',
    objectSlug: 'telephone',
    publishCategory: 'smartphone',
    illustration: 'telephone',
    title: 'Écran d’iPhone cassé : que faire et quelle réparation choisir',
    description: 'Vitre fêlée, écran noir, tactile qui ne répond plus : les premiers gestes avec un écran d’iPhone cassé et les différences entre les écrans de remplacement.',
    answer:
      'Si l’écran est seulement fêlé et que le tactile fonctionne, protégez-le avec un verre trempé ou un film pour éviter les coupures et l’infiltration de poussière, sauvegardez l’iPhone et faites remplacer l’écran rapidement. Sur iPhone, la vitre et la dalle sont collées : on remplace l’écran complet. Demandez au réparateur s’il pose un écran d’origine Apple, un écran OLED compatible ou un écran LCD, la qualité n’est pas la même.',
    sections: [
      {
        h: 'Les premiers gestes',
        steps: [
          'Faites une sauvegarde iCloud ou sur ordinateur tant que l’iPhone fonctionne.',
          'Posez un film ou du ruban adhésif transparent sur les fissures pour ne pas vous couper.',
          'Évitez l’humidité (salle de bains, pluie) : un écran fêlé n’est plus étanche.',
          'Si des taches noires, des lignes vertes ou des zones tactiles mortes apparaissent, la dalle est touchée : faites réparer sans attendre.',
        ],
      },
      {
        h: 'Les types d’écrans de remplacement',
        list: [
          'Écran d’origine Apple : couleurs, luminosité et True Tone identiques. Apple le propose via ses réparateurs agréés et son programme de réparation en libre-service.',
          'Écran OLED compatible : proche de l’origine sur les modèles OLED (à partir de l’iPhone X, hors XR et 11).',
          'Écran LCD « incell » : moins cher, mais bords plus épais, couleurs moins fidèles et consommation plus élevée sur un iPhone OLED.',
        ],
        p: ['Après un changement d’écran, l’iPhone peut afficher « Pièce inconnue » dans les réglages : c’est une information, le téléphone fonctionne.'],
      },
      {
        h: 'Face ID et Touch ID',
        p: ['Un bon réparateur transfère les capteurs de l’écran d’origine (caméra avant, capteur de proximité, et sur iPhone 8 et SE le bouton Touch ID, lié à la carte mère). Demandez-le avant la réparation.'],
      },
    ],
    faq: [
      ['Combien de temps dure un changement d’écran ?', 'En atelier, en général moins d’une heure si la pièce est en stock.'],
      ['Ma vitre arrière est cassée aussi, est-ce grave ?', 'Elle protège l’intérieur et, sur les modèles récents, la charge sans fil. Sa réparation est plus longue que celle de l’écran ; certains réparateurs la font, d’autres remplacent le châssis.'],
    ],
    brief: ['Modèle exact', 'Vitre seule fêlée ou affichage touché', 'Type d’écran souhaité (origine, OLED, LCD)'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'batterie-iphone-se-decharge-vite',
    category: 'Téléphone',
    objectSlug: 'telephone',
    publishCategory: 'smartphone',
    illustration: 'telephone',
    title: 'Batterie d’iPhone qui se décharge vite : réglages ou remplacement ?',
    description: 'Votre iPhone ne tient plus la journée ? Comment savoir si la batterie est usée, les réglages qui consomment le plus, et quand la remplacer.',
    answer:
      'Une batterie d’iPhone perd de la capacité avec les cycles de charge : sous 80 % de capacité maximale, l’autonomie baisse nettement et l’iPhone peut s’éteindre tout seul. Vérifiez l’état de la batterie, regardez quelles apps consomment le plus, et faites remplacer la batterie si elle est usée : c’est l’une des réparations les plus rentables sur un smartphone.',
    sections: [
      {
        h: 'Vérifier l’état de la batterie',
        p: ['Réglages, Batterie, État de la batterie : la « capacité maximale » indique ce qui reste par rapport à une batterie neuve. Sur les modèles récents, le nombre de cycles s’affiche aussi dans Réglages, Général, Informations.'],
      },
      {
        h: 'Les réglages qui consomment le plus',
        list: [
          'Luminosité au maximum : activez la luminosité automatique.',
          'Apps en arrière-plan et localisation permanente : Réglages, Batterie montre les apps qui consomment le plus.',
          'Mauvaise réception réseau : le téléphone force pour capter. Le mode avion dans le métro ou à la campagne aide beaucoup.',
          'Écran toujours allumé et fonds d’écran animés sur les modèles qui les proposent.',
        ],
      },
      {
        h: 'Quand remplacer la batterie',
        list: ['Capacité sous 80 %.', 'Message « Service » dans l’état de la batterie.', 'Arrêts brusques à 20 ou 30 %.', 'Batterie gonflée (écran qui se soulève) : à faire immédiatement.'],
        warn: 'Ne continuez pas à charger un iPhone dont l’écran se soulève : la batterie gonflée peut prendre feu.',
      },
    ],
    faq: [['Une batterie non d’origine est-elle un problème ?', 'L’iPhone affichera « Pièce inconnue » et parfois ne montrera plus le pourcentage d’état, mais il fonctionne. Demandez au réparateur la qualité et la garantie de la batterie posée.']],
    brief: ['Modèle exact', 'Capacité maximale affichée', 'Symptômes (arrêts, chauffe, gonflement)'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'telephone-tombe-dans-l-eau',
    category: 'Téléphone',
    objectSlug: 'telephone',
    publishCategory: 'smartphone',
    illustration: 'telephone',
    title: 'Téléphone tombé dans l’eau : les bons réflexes (et le riz n’en fait pas partie)',
    description: 'Téléphone tombé dans l’eau, les toilettes ou la piscine : les gestes à faire tout de suite, les erreurs à éviter et quand le confier à un réparateur.',
    answer:
      'Sortez le téléphone, éteignez-le immédiatement, retirez la coque et la carte SIM, essuyez-le et laissez-le sécher à l’air, port de charge vers le bas. Ne le chargez pas et ne l’allumez pas pendant au moins 24 heures. Le riz ne sèche pas mieux qu’à l’air libre et laisse de l’amidon dans les ports. Après de l’eau salée, chlorée ou sale, confiez-le vite à un réparateur : la corrosion avance même téléphone éteint.',
    sections: [
      {
        h: 'Les gestes à faire tout de suite',
        steps: [
          'Sortez le téléphone de l’eau et éteignez-le.',
          'Retirez la coque, le tiroir de la carte SIM et la carte mémoire.',
          'Essuyez-le avec un chiffon sec et tapotez-le doucement, port de charge vers le bas, pour faire sortir l’eau.',
          'Laissez-le sécher à l’air, dans une pièce sèche, au moins 24 heures avant de le rallumer.',
        ],
      },
      {
        h: 'Ce qu’il ne faut pas faire',
        list: [
          'Le charger : c’est le court-circuit le plus fréquent.',
          'Le sécher au sèche-cheveux, au radiateur ou au four : la chaleur décolle l’écran et abîme la batterie.',
          'Le mettre dans du riz : Apple le déconseille, l’amidon et les poussières peuvent se loger dans les ports.',
          'Appuyer sur les boutons pour « tester » toutes les cinq minutes.',
        ],
      },
      {
        h: 'Étanche, vraiment ?',
        p: ['Les indices IP67 ou IP68 sont mesurés en laboratoire, en eau douce, sur un téléphone neuf. Les joints s’usent avec le temps et après une chute, et l’eau de mer ou de piscine est plus agressive. Un téléphone « étanche » peut donc prendre l’eau.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Après un bain dans de l’eau salée, chlorée, sucrée ou sale, ou si le téléphone ne se rallume pas après séchage, un réparateur peut l’ouvrir, nettoyer la carte mère à l’alcool isopropylique et remplacer les pièces oxydées. Plus il intervient tôt, plus les chances sont bonnes.'],
      },
    ],
    faq: [
      ['Mes photos sont-elles perdues ?', 'Pas forcément : même si l’écran ou la charge ne fonctionnent plus, la mémoire est souvent intacte et un réparateur peut récupérer les données.'],
      ['L’assurance couvre-t-elle l’oxydation ?', 'Cela dépend du contrat : beaucoup d’assurances de téléphone couvrent « l’oxydation accidentelle ». Vérifiez avant de faire ouvrir le téléphone.'],
    ],
    brief: ['Modèle', 'Type de liquide (eau douce, mer, piscine, boisson)', 'Depuis quand et ce qui fonctionne encore'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'manette-qui-derive',
    category: 'Console',
    objectSlug: 'console',
    publishCategory: 'console',
    illustration: 'console',
    title: 'Manette qui drift (PS5, Joy-Con, Xbox) : réparer ou changer le joystick ?',
    description: 'Le personnage bouge tout seul ? Le drift d’une manette PS5, Xbox ou des Joy-Con se répare souvent en changeant le joystick. Diagnostic et solutions.',
    answer:
      'Le « drift » (le personnage ou la caméra bouge sans que vous touchiez le joystick) vient d’un joystick usé ou encrassé. Un recalibrage et un nettoyage règlent parfois le problème ; sinon, un réparateur remplace le module du joystick, ce qui coûte en général bien moins qu’une manette neuve. Des joysticks à effet Hall, qui ne s’usent presque plus, existent pour la plupart des manettes.',
    table: [
      { symptom: 'Mouvement léger et constant dans une direction', cause: 'Usure des pistes du potentiomètre', action: 'Recalibrer, sinon remplacer le joystick' },
      { symptom: 'Drift intermittent, après une chute', cause: 'Poussière ou joystick déboîté', action: 'Nettoyage, sinon réparateur' },
      { symptom: 'Drift dans un seul jeu', cause: 'Zone morte du jeu trop basse', action: 'Régler la zone morte du jeu' },
    ],
    sections: [
      {
        h: 'Vérifier que c’est bien le drift',
        list: [
          'PS5 : Paramètres, Accessoires, Manettes, et testez dans un jeu ; ou testez la manette sur un ordinateur.',
          'Switch : Paramètres, Manettes et capteurs, Calibrer les sticks : le point doit rester au centre au repos.',
          'Xbox : l’application Accessoires Xbox affiche la position des joysticks.',
        ],
      },
      {
        h: 'Ce que vous pouvez essayer',
        steps: [
          'Mettez à jour la console et la manette.',
          'Recalibrez les joysticks (Switch, Xbox Elite) depuis les paramètres.',
          'Faites tourner le joystick en grands cercles dans les deux sens, puis soufflez de l’air sec autour de sa base.',
          'Augmentez la zone morte dans les jeux qui le permettent, en solution d’attente.',
        ],
        warn: 'N’ouvrez pas une manette encore sous garantie : la garantie légale de conformité (deux ans) couvre souvent le drift, adressez-vous au vendeur.',
      },
      {
        h: 'Réparer ou changer ?',
        p: [
          'Sur une DualSense ou une manette Xbox, le joystick est soudé sur la carte : le remplacer demande un fer à souder et de l’expérience, mais c’est une réparation courante. Sur les Joy-Con, le module se remplace sans soudure.',
          'Les joysticks à effet Hall fonctionnent sans contact électrique frottant : ils ne dérivent pratiquement plus. Demandez-les au réparateur si vous jouez beaucoup.',
        ],
      },
    ],
    faq: [
      ['La DualSense Edge drift-elle aussi ?', 'Ses modules de joystick sont remplaçables sans outil : il suffit d’acheter un module de rechange.'],
      ['Combien de temps dure la réparation ?', 'En atelier, souvent moins d’une heure par joystick.'],
    ],
    brief: ['Console et manette (DualSense, Edge, Xbox, Joy-Con gauche ou droit)', 'Joystick concerné', 'Joystick classique ou à effet Hall souhaité'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'trottinette-electrique-ne-demarre-plus',
    category: 'Trottinette',
    objectSlug: 'trottinette-electrique',
    publishCategory: 'trottinettes-electriques',
    illustration: 'trottinette',
    title: 'Trottinette électrique qui ne démarre plus : les pannes fréquentes',
    description: 'Batterie, code erreur, frein, connecteur : pourquoi une trottinette électrique ne démarre plus et ce que vous pouvez vérifier vous-même.',
    answer:
      'Une trottinette qui ne démarre plus a le plus souvent une batterie déchargée ou en sécurité, un frein qui bloque le démarrage, ou un connecteur desserré. Chargez-la complètement, relâchez bien les freins et notez le code erreur affiché : il oriente directement vers la panne.',
    table: [
      { symptom: 'Écran éteint même en charge', cause: 'Batterie en sécurité ou chargeur', action: 'Tester le chargeur (voyant), charger plusieurs heures' },
      { symptom: 'S’allume mais n’avance pas', cause: 'Capteur de frein enclenché, gâchette', action: 'Relâcher les freins, vérifier les câbles' },
      { symptom: 'Code erreur affiché', cause: 'Batterie, moteur, contrôleur, accélérateur', action: 'Noter le code, réparateur' },
      { symptom: 'Se coupe en montée', cause: 'Batterie usée', action: 'Remplacement de la batterie' },
    ],
    sections: [
      {
        h: 'Les vérifications sans outil',
        list: [
          'Chargez la trottinette plusieurs heures avec son chargeur d’origine et regardez le voyant du chargeur.',
          'Relâchez complètement les deux leviers de frein : sur beaucoup de modèles, le moteur ne démarre pas si le capteur de frein reste enclenché.',
          'Vérifiez qu’elle n’est pas verrouillée dans l’application du fabricant.',
          'Si elle a pris la pluie, laissez-la sécher plusieurs jours à l’intérieur avant de réessayer.',
        ],
      },
      {
        h: 'Les pannes les plus fréquentes',
        list: ['Batterie usée : elle ne tient plus la charge ou se coupe en montée.', 'Chargeur défectueux.', 'Capteur de frein ou gâchette abîmé.', 'Câble coupé au niveau de la colonne pliante.', 'Contrôleur grillé, souvent après une infiltration d’eau.'],
        warn: 'N’ouvrez pas la batterie : une batterie au lithium percée ou court-circuitée peut prendre feu. Si elle a gonflé ou chauffe sans charger, ne la rechargez plus.',
      },
    ],
    faq: [['Mon assurance couvre-t-elle la trottinette ?', 'Une trottinette électrique doit être assurée en responsabilité civile ; la casse dépend des contrats. Vérifiez avant la réparation.']],
    brief: ['Marque, modèle, kilométrage approximatif', 'Code erreur', 'Ce qui s’allume encore'],
    minutes: 4,
    updated: U,
  },
];
