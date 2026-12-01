import type { Guide } from './types';

const U = '2026-12-01';

export const ELECTROMENAGER_GUIDES: Guide[] = [
  {
    slug: 'machine-a-laver-fuit',
    category: 'Lave-linge',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Machine à laver qui fuit : trouver d’où vient l’eau et que faire',
    description: 'Fuite sous le lave-linge, par la porte ou à l’arrière : comment localiser la fuite, les causes les plus fréquentes et quand appeler un réparateur.',
    answer:
      'Une machine à laver qui fuit a le plus souvent un joint de hublot abîmé ou encrassé, un filtre de vidange mal revissé, ou un tuyau (arrivée ou vidange) desserré ou fendu. Coupez l’arrivée d’eau, épongez, puis lancez un rinçage court en observant d’où l’eau sort : l’endroit de la fuite donne presque toujours la cause.',
    table: [
      { symptom: 'L’eau coule par l’avant, sous la porte', cause: 'Joint de hublot fendu, déformé ou encrassé ; filtre de vidange mal fermé', action: 'Nettoyer et inspecter le joint, revisser le filtre à fond' },
      { symptom: 'Flaque à l’arrière ou sur le côté', cause: 'Tuyau d’arrivée ou de vidange desserré, joint de raccord usé, tuyau fendu', action: 'Resserrer à la main, changer le joint du raccord ou le tuyau' },
      { symptom: 'Fuite seulement pendant le lavage', cause: 'Trop de lessive (mousse qui déborde), bac à produits bouché', action: 'Doser moins, nettoyer le bac à lessive' },
      { symptom: 'Fuite seulement pendant la vidange', cause: 'Tuyau de vidange mal placé ou évacuation bouchée', action: 'Vérifier la crosse du tuyau et l’évacuation' },
      { symptom: 'Eau sous la machine sans origine visible', cause: 'Durite interne, pompe ou cuve percée', action: 'Faire intervenir un réparateur' },
    ],
    sections: [
      {
        h: 'D’abord, mettre en sécurité',
        steps: [
          'Débranchez la machine : de l’eau près d’une prise électrique est dangereuse.',
          'Fermez le robinet d’arrivée d’eau, derrière ou à côté de la machine.',
          'Épongez et mettez une serpillière sèche ou du papier journal sous la machine : vous verrez mieux d’où l’eau tombe au prochain essai.',
        ],
      },
      {
        h: 'Vérifier le joint de hublot',
        p: [
          'C’est la cause la plus fréquente d’une fuite par l’avant. Ouvrez la porte et écartez les plis du joint en caoutchouc : pièces, épingles, boutons ou dépôts de lessive peuvent le percer ou l’empêcher d’être étanche.',
          'Nettoyez-le avec un chiffon et du vinaigre blanc dilué. Si vous voyez une déchirure, même petite, le joint doit être remplacé : c’est une pièce courante, mais son montage demande de démonter la façade sur beaucoup de modèles.',
        ],
      },
      {
        h: 'Contrôler le filtre de vidange',
        p: [
          'Le filtre se trouve en bas à droite, derrière une petite trappe. Placez une bassine plate dessous (il reste toujours de l’eau), dévissez-le, retirez les peluches et objets, puis revissez-le bien droit et jusqu’au bout. Un filtre de travers fuit à chaque vidange.',
        ],
      },
      {
        h: 'Inspecter les tuyaux',
        list: [
          'Tuyau d’arrivée : resserrez à la main les deux raccords (robinet et machine). Un joint plat usé à l’intérieur du raccord suffit à provoquer un goutte-à-goutte.',
          'Tuyau de vidange : il doit être fixé solidement dans l’évacuation, avec sa crosse, sans être enfoncé trop profondément.',
          'Cherchez les fissures, surtout aux pliures. Un tuyau fendu se remplace, il ne se répare pas.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: [
          'La fuite vient de l’intérieur de la machine (sous la cuve).',
          'Le joint de hublot est déchiré et doit être remplacé.',
          'Le disjoncteur saute ou la machine affiche un code erreur lié à l’eau (aquastop, fuite).',
        ],
        warn: 'Ne faites pas tourner une machine qui fuit sous elle : l’eau peut atteindre la carte électronique ou le moteur.',
      },
    ],
    faq: [
      ['Est-ce que la lessive peut faire fuir une machine ?', 'Oui. Trop de lessive, ou une lessive non adaptée aux machines à chargement frontal, crée une mousse qui déborde par le bac à produits ou par la porte. Diminuez la dose et faites un cycle à vide à 60 °C pour rincer.'],
      ['Faut-il changer la machine si la cuve fuit ?', 'Pas forcément. Une durite ou une pompe se remplacent facilement. Une cuve percée est plus lourde à réparer : le réparateur vous dira si la réparation vaut le coup selon l’âge et l’état de la machine.'],
      ['Combien de temps peut durer une réparation ?', 'Un joint ou un tuyau se changent en général lors d’une seule intervention à domicile. Si une pièce doit être commandée, comptez quelques jours de plus.'],
    ],
    brief: ['Marque et modèle (étiquette dans le hublot ou à l’arrière)', 'Âge approximatif de la machine', 'D’où sort l’eau et à quel moment du cycle', 'Le code erreur affiché, s’il y en a un'],
    minutes: 6,
    updated: U,
  },
  {
    slug: 'lave-linge-ne-vidange-plus',
    category: 'Lave-linge',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Lave-linge qui ne vidange plus : les 5 vérifications à faire',
    description: 'L’eau reste dans le tambour à la fin du cycle ? Filtre, tuyau, pompe : comment vidanger le lave-linge et trouver la cause sans danger.',
    answer:
      'Dans la grande majorité des cas, un lave-linge qui ne vidange plus a un filtre de vidange bouché (chaussette, pièce, peluches). Vidangez l’eau par la trappe du filtre, nettoyez-le, puis vérifiez que le tuyau de vidange n’est ni pincé ni bouché. Si l’eau ne s’évacue toujours pas et que la pompe ne fait aucun bruit, la pompe de vidange est probablement en panne.',
    table: [
      { symptom: 'Eau dans le tambour, la machine bourdonne', cause: 'Filtre de vidange ou pompe bloqués par un objet', action: 'Nettoyer le filtre, vérifier l’hélice de la pompe' },
      { symptom: 'Eau dans le tambour, aucun bruit de pompe', cause: 'Pompe de vidange grillée ou carte électronique', action: 'Réparateur' },
      { symptom: 'Le linge ressort trempé mais l’eau part', cause: 'Essorage désactivé, linge mal réparti, charbons du moteur usés', action: 'Vérifier le programme, rééquilibrer la charge' },
      { symptom: 'L’eau remonte dans l’évier', cause: 'Évacuation commune bouchée', action: 'Déboucher le siphon ou l’évacuation' },
    ],
    sections: [
      {
        h: 'Vidanger l’eau restante',
        steps: [
          'Débranchez la machine.',
          'Ouvrez la petite trappe en bas en façade. Sous le filtre, beaucoup de modèles ont un petit tuyau de vidange d’urgence : sortez-le et videz-le dans une bassine plate, en plusieurs fois.',
          'Sans ce tuyau, dévissez le filtre très lentement, d’un quart de tour à la fois, avec des serpillières autour : il peut sortir plusieurs litres.',
        ],
      },
      {
        h: 'Nettoyer le filtre et la pompe',
        p: [
          'Retirez tout ce qui bloque le filtre : chaussettes, pièces, barrettes, élastiques. Rincez-le sous le robinet. Avec une lampe, regardez dans le logement : l’hélice de la pompe doit tourner librement quand vous la faites bouger du doigt (machine débranchée). Si elle est bloquée par un objet, retirez-le.',
          'Revissez le filtre bien droit et jusqu’au bout, puis lancez un programme « Vidange » ou « Essorage » pour tester.',
        ],
      },
      {
        h: 'Vérifier le tuyau et l’évacuation',
        list: [
          'Le tuyau de vidange ne doit pas être écrasé derrière la machine ni plié.',
          'Débranchez-le de l’évacuation et soufflez dedans ou passez de l’eau : un bouchon de peluches peut s’y former.',
          'Si l’évacuation est partagée avec l’évier, débouchez le siphon.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: [
          'Si la pompe ne fait aucun bruit pendant la vidange, ou si l’hélice tourne mais l’eau ne part pas, la pompe ou son alimentation sont en cause. Le remplacement d’une pompe de vidange est une réparation courante et rapide pour un réparateur.',
        ],
      },
    ],
    faq: [
      ['Puis-je ouvrir la porte avec de l’eau dans le tambour ?', 'Non : la porte reste verrouillée tant que le niveau d’eau est trop haut, et l’eau se répandrait. Vidangez d’abord par le filtre.'],
      ['Mon lave-linge affiche un code erreur de vidange, que faire ?', 'Ces codes (par exemple E18 chez Bosch et Siemens, 5E ou 5C chez Samsung, OE chez LG) signalent un problème de vidange : commencez par le filtre et le tuyau. Notez le code dans votre demande.'],
    ],
    brief: ['Marque, modèle et code erreur', 'Ce que vous avez déjà nettoyé (filtre, tuyau)', 'Si la pompe fait du bruit ou non'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'lave-vaisselle-ne-vidange-plus',
    category: 'Lave-vaisselle',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Lave-vaisselle qui ne vidange plus : que faire quand il reste de l’eau',
    description: 'Il reste de l’eau au fond du lave-vaisselle ? Filtre, tuyau, siphon, pompe : les vérifications dans l’ordre, et quand appeler un réparateur.',
    answer:
      'Un lave-vaisselle qui garde de l’eau au fond a presque toujours un filtre encrassé (au fond de la cuve) ou un tuyau de vidange bouché ou plié. Nettoyez le filtre, vérifiez le tuyau et le siphon de l’évier, puis lancez un programme court. Si l’eau reste et que la pompe ne fait aucun bruit, c’est la pompe de vidange.',
    table: [
      { symptom: 'Un peu d’eau sale au fond', cause: 'Filtre encrassé', action: 'Démonter et rincer le filtre' },
      { symptom: 'Beaucoup d’eau, bourdonnement', cause: 'Pompe bloquée (débris de verre, noyau)', action: 'Vérifier le logement de la pompe sous le filtre' },
      { symptom: 'Évier qui se remplit à la vidange', cause: 'Siphon ou évacuation bouchés', action: 'Nettoyer le siphon' },
      { symptom: 'Code erreur E24 ou E25 (Bosch, Siemens)', cause: 'Problème de vidange, filtre ou pompe', action: 'Filtre et tuyau, puis réparateur' },
    ],
    sections: [
      {
        h: 'Nettoyer le filtre',
        steps: [
          'Éteignez et débranchez l’appareil.',
          'Retirez le panier du bas. Au fond, tournez le filtre cylindrique dans le sens inverse des aiguilles d’une montre et soulevez-le avec la grille plate.',
          'Épongez l’eau restante avec une éponge et un bol.',
          'Rincez le filtre sous l’eau chaude avec une brosse à dents. Retirez les débris dans le logement (attention aux éclats de verre).',
          'Remettez la grille bien à plat et revissez le filtre jusqu’à la butée.',
        ],
      },
      {
        h: 'Vérifier le tuyau et le siphon',
        list: [
          'Le tuyau ne doit pas être plié derrière le meuble, surtout après un déménagement de l’appareil.',
          'S’il est raccordé au siphon de l’évier, le raccord peut se boucher : démontez-le et nettoyez-le.',
          'Après la pose d’un nouveau siphon, l’opercule en plastique du raccord est parfois resté en place : il faut le percer.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si le filtre et le tuyau sont propres et que l’eau reste, la pompe de vidange ou le clapet anti-retour sont en cause. Le réparateur pourra aussi vérifier l’électronique si la pompe ne reçoit pas de courant.'],
      },
    ],
    faq: [
      ['À quelle fréquence nettoyer le filtre ?', 'Une fois par mois environ, plus souvent si vous ne rincez pas la vaisselle. Un filtre encrassé fait aussi mal laver et sentir mauvais.'],
      ['Le sel ou le liquide de rinçage peuvent-ils bloquer la vidange ?', 'Non, ils n’ont pas d’effet sur la vidange. En revanche, des pastilles mal dissoutes peuvent laisser des résidus dans le filtre.'],
    ],
    brief: ['Marque, modèle et code erreur', 'Quantité d’eau restante', 'Ce que vous avez déjà nettoyé'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'lave-vaisselle-ne-lave-plus',
    category: 'Lave-vaisselle',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Lave-vaisselle qui lave mal : vaisselle sale, traces ou dépôts',
    description: 'Vaisselle encore sale, traces blanches, verres ternes : les causes d’un lave-vaisselle qui lave mal et les réglages à vérifier avant de le faire réparer.',
    answer:
      'Un lave-vaisselle qui lave mal a le plus souvent un filtre encrassé, des bras de lavage bouchés, ou un manque de sel régénérant et de liquide de rinçage en eau calcaire. Nettoyez filtre et bras, réglez l’adoucisseur selon la dureté de votre eau, et vérifiez que l’eau chauffe. Si l’eau reste froide, la résistance ou la sonde sont en cause.',
    table: [
      { symptom: 'Restes alimentaires sur la vaisselle', cause: 'Filtre sale, bras de lavage bouchés, panier trop chargé', action: 'Nettoyer filtre et bras, mieux répartir' },
      { symptom: 'Traces blanches, verres ternes', cause: 'Eau calcaire, manque de sel ou de liquide de rinçage', action: 'Remplir sel et rinçage, régler l’adoucisseur' },
      { symptom: 'Vaisselle froide en fin de cycle', cause: 'Résistance ou sonde de température', action: 'Réparateur' },
      { symptom: 'Pastille non dissoute', cause: 'Trappe bloquée par un ustensile, eau trop froide', action: 'Dégager la trappe, vérifier le chauffage' },
    ],
    sections: [
      {
        h: 'Nettoyer les bras de lavage',
        steps: [
          'Retirez les paniers. Les bras se déclipsent ou se dévissent (le bras du haut est souvent tenu par un écrou sous le panier).',
          'Passez les trous sous l’eau et débouchez-les avec un cure-dent.',
          'Remontez-les et vérifiez qu’ils tournent librement à la main.',
        ],
      },
      {
        h: 'Régler l’adoucisseur',
        p: [
          'La dureté de l’eau de votre commune figure sur votre facture d’eau ou sur le site de votre distributeur. Réglez l’adoucisseur du lave-vaisselle à cette valeur (menu ou molette, voir la notice) et gardez toujours du sel régénérant et du liquide de rinçage, même avec des pastilles « tout en un » si votre eau est très calcaire.',
        ],
      },
      {
        h: 'Lancer un entretien',
        p: ['Une fois par mois, faites tourner l’appareil vide sur un programme chaud avec un produit d’entretien pour lave-vaisselle : il dissout graisses et calcaire dans les circuits.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: ['L’eau ne chauffe plus (vaisselle froide en fin de cycle).', 'Les bras ne tournent pas alors qu’ils sont propres (pompe de cyclage).', 'Un code erreur revient.'],
      },
    ],
    faq: [
      ['Faut-il rincer la vaisselle avant ?', 'Non, il suffit de racler les restes. Une vaisselle trop rincée peut même faire moins bien agir certains détergents enzymatiques.'],
      ['Les programmes Éco lavent-ils moins bien ?', 'Ils lavent aussi bien mais plus longtemps, à plus basse température. Pour une vaisselle très grasse, utilisez un programme intensif.'],
    ],
    brief: ['Marque et modèle', 'Type de problème (restes, traces, vaisselle froide)', 'Ce que vous avez déjà nettoyé et réglé'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'seche-linge-ne-chauffe-plus',
    category: 'Sèche-linge',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Sèche-linge qui ne chauffe plus : causes et solutions',
    description: 'Le linge ressort humide et froid ? Filtres, condenseur, pompe à chaleur, résistance : comment trouver pourquoi le sèche-linge ne chauffe plus.',
    answer:
      'Un sèche-linge qui ne chauffe plus est très souvent un sèche-linge qui étouffe : filtre à peluches, filtre de socle ou condenseur encrassés font monter la température et déclenchent une sécurité. Nettoyez-les tous, laissez refroidir une heure et relancez. Si l’air reste froid, la résistance, le thermostat de sécurité ou, sur un modèle à pompe à chaleur, le compresseur sont à vérifier par un réparateur.',
    table: [
      { symptom: 'Le linge sèche très lentement', cause: 'Filtres ou condenseur encrassés', action: 'Nettoyer filtre de porte, filtre de socle, condenseur' },
      { symptom: 'Air froid dès le début', cause: 'Résistance coupée, thermostat de sécurité', action: 'Réparateur' },
      { symptom: 'S’arrête en cours de cycle', cause: 'Surchauffe, bac à eau plein', action: 'Vider le bac, nettoyer les filtres' },
      { symptom: 'Pompe à chaleur : séchage interminable', cause: 'Échangeur encrassé, gaz frigorigène', action: 'Nettoyer l’échangeur, puis réparateur' },
    ],
    sections: [
      {
        h: 'Identifier votre type de sèche-linge',
        list: [
          'À évacuation : un tuyau sort l’air chaud par une fenêtre ou une bouche. Vérifiez qu’il n’est ni écrasé ni bouché.',
          'À condensation : l’eau va dans un bac à vider. Un condenseur amovible se trouve derrière une trappe en bas.',
          'À pompe à chaleur : il sèche à plus basse température, donc plus longtemps. Un échangeur et un filtre de socle sont à nettoyer souvent.',
        ],
      },
      {
        h: 'Le nettoyage complet',
        steps: [
          'Filtre de porte : videz-le à chaque cycle et rincez-le à l’eau tiède une fois par mois (les assouplissants laissent un film invisible).',
          'Filtre de socle ou mousse (condensation et pompe à chaleur) : rincez-le et laissez-le sécher.',
          'Condenseur : retirez-le et rincez-le à la douche jusqu’à ce que l’eau ressorte claire.',
          'Bac à eau : videz-le ; un bac plein arrête le chauffage.',
          'Laissez l’appareil refroidir une heure avant de relancer : une sécurité thermique a pu se déclencher.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si l’air reste froid malgré des filtres propres, la résistance, la sonde ou le thermostat de sécurité sont en cause. Sur un modèle à pompe à chaleur, une fuite de gaz frigorigène ne se répare que par un professionnel habilité.'],
        warn: 'Ne faites jamais tourner un sèche-linge sans filtre : les peluches s’accumulent près des parties chaudes et peuvent prendre feu.',
      },
    ],
    faq: [
      ['Mon sèche-linge à pompe à chaleur met 3 heures, est-ce normal ?', 'Il est normal qu’il soit plus long qu’un modèle à condensation classique. Au-delà de la durée indiquée dans la notice, les filtres ou l’échangeur sont probablement encrassés.'],
      ['Faut-il un professionnel pour la résistance ?', 'Oui, il faut ouvrir l’appareil et manipuler des pièces sous tension. Un réparateur vérifie aussi la cause (souvent une surchauffe) pour que la panne ne revienne pas.'],
    ],
    brief: ['Marque, modèle et type (évacuation, condensation, pompe à chaleur)', 'Depuis quand il ne chauffe plus', 'Ce que vous avez déjà nettoyé'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'frigo-fait-du-bruit',
    category: 'Réfrigérateur',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Frigo qui fait du bruit : bruits normaux et bruits à surveiller',
    description: 'Ronronnement, claquements, gargouillis, grésillement : quels bruits de réfrigérateur sont normaux et lesquels annoncent une panne.',
    answer:
      'Un réfrigérateur fait toujours un peu de bruit : ronronnement du compresseur, gargouillis du gaz, petits craquements quand le plastique se dilate. Un bruit nouveau et fort (vibration, cliquetis répétés, sifflement aigu) vient souvent d’un appareil mal calé, d’un ventilateur gêné par du givre, ou d’un compresseur qui force. Calez l’appareil, dégagez l’arrière et dégivrez si besoin.',
    table: [
      { symptom: 'Ronronnement régulier', cause: 'Compresseur en marche', action: 'Normal' },
      { symptom: 'Gargouillis, bruits d’eau', cause: 'Circulation du gaz frigorigène', action: 'Normal' },
      { symptom: 'Craquements légers', cause: 'Dilatation des parois', action: 'Normal' },
      { symptom: 'Vibration forte', cause: 'Appareil mal calé, objet contre la grille arrière', action: 'Régler les pieds, écarter du mur' },
      { symptom: 'Frottement ou cliquetis dans le congélateur', cause: 'Ventilateur gêné par du givre', action: 'Dégivrer' },
      { symptom: 'Clic toutes les quelques minutes, ne refroidit pas', cause: 'Relais ou compresseur qui n’arrive pas à démarrer', action: 'Réparateur' },
    ],
    sections: [
      {
        h: 'Les gestes qui suppriment la plupart des bruits',
        steps: [
          'Vérifiez à l’aide d’un niveau que l’appareil est droit et que ses quatre pieds touchent le sol ; réglez les pieds vissables.',
          'Laissez quelques centimètres entre l’arrière et le mur, et rien posé sur le dessus.',
          'Retirez ce qui touche la grille noire à l’arrière et le bac de récupération au-dessus du compresseur.',
          'Ouvrez le congélateur : une épaisse couche de givre peut bloquer le ventilateur. Dégivrez complètement (appareil débranché, porte ouverte, serpillières).',
        ],
      },
      {
        h: 'Quand s’inquiéter',
        list: ['Le bruit s’accompagne d’une perte de froid.', 'Un claquement revient toutes les quelques minutes sans que le compresseur démarre.', 'Une odeur de brûlé ou de chaud.'],
        p: ['Dans ces cas, débranchez l’appareil et faites intervenir un réparateur : relais de démarrage, ventilateur ou compresseur.'],
      },
    ],
    faq: [
      ['Un frigo neuf est-il plus bruyant ?', 'Pendant les premières heures, le compresseur tourne en continu pour descendre en température : c’est normal. Le bruit doit ensuite devenir intermittent.'],
      ['Les réfrigérateurs américains font-ils plus de bruit ?', 'Ils ont souvent un ventilateur et une machine à glaçons, qui ajoutent des bruits (chute de glaçons, ventilation). Ces bruits sont normaux s’ils sont réguliers.'],
    ],
    brief: ['Marque et modèle', 'Description du bruit et quand il se produit', 'Si le frigo refroidit toujours bien'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'frigo-ne-refroidit-plus',
    category: 'Réfrigérateur',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Frigo qui ne refroidit plus : les vérifications avant de tout jeter',
    description: 'Le réfrigérateur ne fait plus de froid mais le congélateur marche ? Thermostat, joints, grille, dégivrage : les causes et ce que vous pouvez vérifier.',
    answer:
      'Un réfrigérateur qui ne refroidit plus a souvent un thermostat mal réglé, une porte qui ferme mal, une grille arrière encrassée, ou, sur un modèle « No Frost », un conduit d’air bouché par le givre. Vérifiez ces points et laissez 24 heures. Si le congélateur reste froid mais pas le réfrigérateur, c’est généralement la ventilation ou le dégivrage ; si rien ne refroidit, le compresseur ou le gaz.',
    table: [
      { symptom: 'Frigo tiède, congélateur froid', cause: 'Conduit d’air givré, ventilateur, dégivrage automatique', action: 'Dégivrer 24 h, puis réparateur' },
      { symptom: 'Tout est tiède, compresseur silencieux', cause: 'Thermostat, relais, carte électronique', action: 'Réparateur' },
      { symptom: 'Tout est tiède, compresseur qui tourne sans arrêt', cause: 'Grille encrassée, fuite de gaz', action: 'Dépoussiérer la grille, puis réparateur' },
      { symptom: 'Givre sur la paroi du fond, eau au fond', cause: 'Évacuation de dégivrage bouchée', action: 'Déboucher l’orifice au fond' },
    ],
    sections: [
      {
        h: 'Les vérifications simples',
        steps: [
          'Réglez le thermostat sur une position moyenne (environ 4 °C pour le réfrigérateur) et mettez un thermomètre dans un verre d’eau au milieu de l’appareil.',
          'Testez les joints de porte : une feuille de papier coincée dans la porte fermée doit résister quand on la tire.',
          'Dépoussiérez la grille noire à l’arrière (ou sous l’appareil) avec un aspirateur, appareil débranché.',
          'Ne surchargez pas l’appareil et ne collez pas les aliments contre la paroi du fond : l’air doit circuler.',
        ],
      },
      {
        h: 'Le cas des réfrigérateurs No Frost',
        p: ['Le froid y est produit dans le congélateur puis soufflé vers le réfrigérateur. Si le conduit givre, le réfrigérateur se réchauffe alors que le congélateur reste froid. Débranchez l’appareil 24 heures porte ouverte (videz-le et mettez les aliments au frais ailleurs) : si tout refonctionne puis recommence, le système de dégivrage automatique doit être réparé.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si l’appareil reste tiède après ces vérifications. Une recharge de gaz ou une intervention sur le circuit frigorifique ne peut être faite que par un professionnel habilité.'],
        warn: 'Au-delà de 4 heures sans froid, jetez les produits frais sensibles (viande, poisson, plats préparés, laitages).',
      },
    ],
    faq: [
      ['Un frigo peut-il tomber en panne à cause de la chaleur ?', 'Oui : en pleine chaleur, un appareil collé au mur ou dans une pièce très chaude peine à évacuer sa chaleur. Laissez de l’espace autour et évitez la proximité d’un four.'],
      ['Faut-il réparer ou remplacer ?', 'Un thermostat, un ventilateur ou une sonde se réparent bien. Un compresseur est une réparation plus lourde : le réparateur vous dira si elle vaut le coup selon l’âge de l’appareil.'],
    ],
    brief: ['Marque, modèle, No Frost ou non', 'Température mesurée', 'Si le congélateur fonctionne'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'congelateur-ne-congele-plus',
    category: 'Congélateur',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Congélateur qui ne congèle plus : que vérifier et que faire des aliments',
    description: 'Congélateur qui ne descend plus en température : givre, joints, thermostat, grille. Les vérifications et les règles pour les aliments décongelés.',
    answer:
      'Un congélateur qui ne congèle plus a souvent trop de givre, une porte mal fermée, un thermostat déréglé ou une grille encrassée. Mettez les aliments à l’abri, dégivrez complètement, vérifiez le joint et relancez à vide pendant quelques heures. Si la température ne descend pas vers −18 °C, le circuit de froid ou l’électronique doivent être contrôlés par un réparateur.',
    sections: [
      {
        h: 'Mettre les aliments à l’abri',
        list: [
          'Gardez la porte fermée : un congélateur plein et fermé garde le froid de nombreuses heures.',
          'Un aliment encore dur et pris en glace peut être recongelé.',
          'Un aliment entièrement décongelé ne doit pas être recongelé cru : cuisinez-le rapidement, ou jetez-le s’il a dépassé quelques heures à température ambiante (viande, poisson, plats préparés).',
        ],
      },
      {
        h: 'Les vérifications',
        steps: [
          'Mesurez la température avec un thermomètre : elle doit être d’environ −18 °C.',
          'Dégivrez si la couche de givre dépasse quelques millimètres.',
          'Testez le joint avec une feuille de papier coincée dans la porte.',
          'Dépoussiérez la grille et laissez de l’espace autour de l’appareil, surtout s’il est dans un garage chaud ou très froid.',
        ],
      },
      {
        h: 'Congélateur dans un garage',
        p: ['Beaucoup de congélateurs ne fonctionnent bien qu’entre certaines températures ambiantes (indiquées par la classe climatique sur la plaque signalétique). En hiver, un garage trop froid peut empêcher le compresseur de démarrer.'],
      },
    ],
    faq: [['Combien de temps un congélateur garde-t-il le froid ?', 'Un congélateur coffre plein, porte fermée, peut garder les aliments congelés une journée environ ; un modèle armoire moins longtemps. Évitez de l’ouvrir.']],
    brief: ['Marque, modèle, coffre ou armoire', 'Température mesurée', 'Emplacement (cuisine, garage)'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'four-ne-chauffe-plus',
    category: 'Four',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Four qui ne chauffe plus : résistance, thermostat ou sécurité ?',
    description: 'Le four s’allume mais ne chauffe plus, ou seulement par le haut ? Les causes fréquentes, ce que vous pouvez vérifier et quand appeler un réparateur.',
    answer:
      'Un four électrique qui s’allume mais ne chauffe plus a le plus souvent une résistance coupée (celle du bas, de la voûte ou la circulaire derrière le ventilateur). Si le four ne chauffe que d’un côté, c’est presque sûrement la résistance de l’autre côté. Après un nettoyage par pyrolyse, un fusible thermique de sécurité peut aussi avoir coupé.',
    table: [
      { symptom: 'Ne chauffe plus que par le haut', cause: 'Résistance de sole (bas) coupée', action: 'Réparateur ou remplacement de la résistance' },
      { symptom: 'Chaleur tournante froide, le reste chauffe', cause: 'Résistance circulaire ou ventilateur', action: 'Réparateur' },
      { symptom: 'Plus rien ne chauffe après une pyrolyse', cause: 'Fusible ou thermostat de sécurité', action: 'Réparateur' },
      { symptom: 'L’horloge clignote, rien ne démarre', cause: 'Heure non réglée, mode démo, sécurité enfant', action: 'Régler l’heure, voir la notice' },
    ],
    sections: [
      {
        h: 'Les vérifications sans démonter',
        steps: [
          'Réglez l’heure si elle clignote : beaucoup de fours ne chauffent pas tant que l’horloge n’est pas réglée.',
          'Vérifiez que la sécurité enfant ou le mode démonstration ne sont pas activés (voir la notice).',
          'Testez chaque mode de cuisson séparément (voûte, sole, chaleur tournante, gril) : celui qui ne chauffe pas désigne la résistance en cause.',
          'Regardez la résistance du gril sous la voûte : une coupure ou une boursouflure se voit souvent à l’œil nu.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Le changement d’une résistance demande de débrancher le four et souvent de le sortir de sa niche. Un réparateur contrôle aussi le thermostat et la sonde pour que la nouvelle résistance ne grille pas.'],
        warn: 'Coupez toujours le disjoncteur du four avant d’ouvrir un panneau : il est alimenté en 230 V, parfois en 400 V.',
      },
    ],
    faq: [['Un four à gaz qui ne chauffe plus, même cause ?', 'Non : sur un four à gaz, le thermocouple ou l’allumeur sont souvent en cause. N’intervenez pas vous-même sur un appareil à gaz.']],
    brief: ['Marque, modèle (étiquette sur le bord de la porte)', 'Modes de cuisson qui ne chauffent plus', 'Si la panne a suivi une pyrolyse'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'micro-ondes-ne-chauffe-plus',
    category: 'Micro-ondes',
    objectSlug: 'electromenager',
    publishCategory: 'electromenager',
    illustration: 'electromenager',
    title: 'Micro-ondes qui ne chauffe plus : ce que vous pouvez vérifier sans danger',
    description: 'Le plateau tourne, la lumière s’allume, mais rien ne chauffe ? Pourquoi un micro-ondes ne chauffe plus et pourquoi il ne faut jamais l’ouvrir soi-même.',
    answer:
      'Un micro-ondes qui tourne et s’allume mais ne chauffe plus a généralement un problème de magnétron, de diode, de condensateur haute tension ou de sécurité de porte. Vous pouvez vérifier la porte, le réglage de puissance et la prise, mais pas l’intérieur : le condensateur garde une charge mortelle même débranché.',
    sections: [
      {
        h: 'Ce que vous pouvez vérifier',
        steps: [
          'Faites chauffer un verre d’eau une minute à pleine puissance : l’eau doit être nettement chaude.',
          'Vérifiez que la puissance n’est pas réglée au minimum ou en mode décongélation.',
          'Fermez la porte fermement : si un loquet est cassé ou usé, les sécurités coupent le chauffage.',
          'Branchez l’appareil directement sur une prise murale, sans rallonge.',
        ],
      },
      {
        h: 'Ce qu’il ne faut pas faire',
        warn: 'N’ouvrez jamais le capot d’un micro-ondes : le condensateur haute tension peut rester chargé plusieurs jours après le débranchement et provoquer une électrocution mortelle.',
        p: ['Ne faites pas fonctionner le micro-ondes à vide et ne réutilisez pas un appareil dont la porte ou la vitre sont abîmées.'],
      },
      {
        h: 'Réparer ou remplacer ?',
        p: ['Un loquet, un interrupteur de porte ou un fusible se changent facilement. Un magnétron est une pièce plus chère : sur un petit micro-ondes d’entrée de gamme, le réparateur vous dira si le remplacement vaut le coup. Sur un modèle combiné ou encastrable, la réparation est souvent intéressante.'],
      },
    ],
    faq: [['Le micro-ondes fait des étincelles, que faire ?', 'Arrêtez-le. Retirez tout objet métallique. Si les étincelles viennent de la paroi, la plaque de mica (le petit carré sur le côté) est souvent brûlée ou sale : elle se remplace facilement.']],
    brief: ['Marque, modèle, posable ou encastrable', 'Ce qui fonctionne encore (lumière, plateau, ventilation)', 'Bruits ou odeur anormaux'],
    minutes: 4,
    updated: U,
  },
];
