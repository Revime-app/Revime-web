import type { Guide } from './types';

const U = '2026-12-01';

export const MAISON_MODE_MOBILITE_GUIDES: Guide[] = [
  {
    slug: 'detartrer-machine-a-cafe',
    category: 'Machine à café',
    objectSlug: 'petit-electromenager',
    publishCategory: 'petit-electromenager',
    illustration: 'electromenager',
    title: 'Détartrer sa machine à café : la bonne méthode selon le modèle',
    description: 'Senseo, Nespresso, Dolce Gusto, machine à grain, cafetière filtre : quand et comment détartrer, avec quel produit, et que faire si elle ne coule plus.',
    answer:
      'Détartrez votre machine à café environ tous les mois en eau dure, tous les deux à trois mois en eau douce, ou dès que le voyant de détartrage s’allume. Utilisez le détartrant recommandé par le fabricant (souvent à base d’acide lactique ou citrique) et suivez le programme de détartrage de la machine. Une machine qui coule lentement, fait du bruit ou donne un café tiède est souvent simplement entartrée.',
    table: [
      { symptom: 'Le café coule goutte à goutte', cause: 'Tartre dans le circuit, buse bouchée', action: 'Détartrage, nettoyage de la buse' },
      { symptom: 'Café tiède', cause: 'Tartre sur le thermobloc', action: 'Détartrage complet' },
      { symptom: 'Pompe bruyante, rien ne coule', cause: 'Réservoir mal posé, air dans le circuit, pompe bloquée', action: 'Remettre le réservoir, amorcer, puis réparateur' },
      { symptom: 'Fuite sous la machine', cause: 'Joint usé, réservoir fissuré', action: 'Réparateur' },
    ],
    sections: [
      {
        h: 'La méthode générale',
        steps: [
          'Videz le réservoir, le bac d’égouttage et retirez la capsule ou le café.',
          'Versez le détartrant dilué selon la notice dans le réservoir.',
          'Lancez le programme de détartrage (combinaison de boutons indiquée dans la notice) ou faites couler toute la solution par petites quantités, tasse sous la buse.',
          'Rincez en faisant couler deux réservoirs d’eau claire.',
        ],
      },
      {
        h: 'Les particularités par type de machine',
        list: [
          'Senseo : retirez le support de dosette et nettoyez le petit joint et la buse ; le détartrage se lance en maintenant les deux boutons de tasse sur la plupart des modèles.',
          'Nespresso et Dolce Gusto : chaque gamme a sa combinaison de boutons pour entrer en mode détartrage ; elle figure dans la notice et sur le site du fabricant.',
          'Machine à grain : suivez le programme guidé de la machine et nettoyez aussi le groupe café (amovible chez beaucoup de marques) à l’eau claire, sans produit.',
          'Cafetière filtre : faites couler une solution de détartrant, puis deux ou trois cycles d’eau claire.',
        ],
      },
      {
        h: 'Vinaigre blanc ou détartrant ?',
        p: ['Beaucoup de fabricants déconseillent le vinaigre blanc : il est moins efficace sur le tartre et peut abîmer certains joints. Le détartrant à l’acide citrique ou lactique est plus sûr. Ne mélangez jamais deux produits.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si la machine ne coule toujours pas après détartrage, si la pompe tourne sans pomper, ou en cas de fuite, la pompe, le thermobloc ou un joint sont à remplacer. Sur une machine à grain, un réparateur peut aussi réviser le broyeur et le groupe.'],
      },
    ],
    faq: [
      ['Le filtre à eau dispense-t-il de détartrer ?', 'Il espace les détartrages mais ne les supprime pas. Changez-le selon la durée indiquée.'],
      ['Pourquoi le voyant reste allumé après le détartrage ?', 'Le compteur se remet à zéro seulement si le programme est allé jusqu’au bout. Relancez-le en entier.'],
    ],
    brief: ['Marque et modèle (Senseo, Nespresso Vertuo, Magnifica…)', 'Symptôme et date du dernier détartrage', 'Fuite ou non'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'thermomix-ne-chauffe-plus',
    category: 'Robot cuiseur',
    objectSlug: 'petit-electromenager',
    publishCategory: 'petit-electromenager',
    illustration: 'electromenager',
    title: 'Thermomix qui ne chauffe plus : les vérifications avant réparation',
    description: 'Votre Thermomix TM5, TM6 ou TM31 ne chauffe plus ou affiche une erreur ? Le bol, son connecteur et les vérifications simples avant de le faire réparer.',
    answer:
      'Sur un Thermomix, la résistance est intégrée au fond du bol : quand il ne chauffe plus, c’est très souvent le bol (résistance ou connecteurs) qui est en cause, plus rarement l’appareil lui-même. Vérifiez que le bol est bien enclenché et que ses contacts sont propres et secs. Si vous avez un second bol, testez-le : s’il chauffe, il suffit de remplacer le premier.',
    sections: [
      {
        h: 'Les vérifications',
        steps: [
          'Vérifiez que le bol est bien enclenché et le couvercle verrouillé.',
          'Sous le bol, nettoyez et séchez les contacts (sans les gratter) : du calcaire ou des résidus empêchent le contact.',
          'Lisez le message ou le code affiché : il indique souvent si le problème vient de la température ou du bol.',
          'Testez avec un autre bol si possible.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si un bol neuf ne chauffe pas non plus, la carte de puissance ou les connecteurs de la base sont en cause. Un réparateur spécialisé en petit électroménager peut les tester. Si l’appareil est sous garantie, contactez d’abord le service client.'],
        warn: 'Ne plongez jamais le bas du bol ou la base dans l’eau.',
      },
    ],
    faq: [['Le bol du TM5 va-t-il sur le TM6 ?', 'Les bols TM5 et TM6 sont compatibles entre eux, celui du TM31 non. Vérifiez la compatibilité avant d’acheter un bol de rechange.']],
    brief: ['Modèle (TM31, TM5, TM6, TM7)', 'Message affiché', 'Résultat avec un autre bol'],
    minutes: 3,
    updated: U,
  },
  {
    slug: 'changer-pile-montre',
    category: 'Montre',
    objectSlug: 'montre',
    publishCategory: 'montres-bijoux',
    illustration: 'montre',
    title: 'Changer la pile d’une montre : le faire soi-même ou chez un horloger ?',
    description: 'Comment savoir quelle pile mettre, comment ouvrir le fond, et pourquoi une montre étanche ou de valeur doit passer chez un horloger après un changement de pile.',
    answer:
      'Une montre à quartz s’arrête ou fait des sauts de 4 secondes quand sa pile est presque vide. On peut changer la pile soi-même sur un fond à clipser ou à vis, avec les bons outils et la bonne référence de pile. Mais si la montre est étanche, de valeur ou ancienne, faites-le faire par un horloger : il remplace le joint et contrôle l’étanchéité, sinon la montre peut prendre l’eau.',
    table: [
      { symptom: 'La trotteuse avance par sauts de 4 secondes', cause: 'Indicateur de fin de vie de la pile', action: 'Changer la pile' },
      { symptom: 'La montre s’arrête avec une pile neuve', cause: 'Mouvement encrassé, contact oxydé', action: 'Horloger' },
      { symptom: 'Buée sous le verre', cause: 'Joint usé, étanchéité perdue', action: 'Horloger rapidement' },
    ],
    sections: [
      {
        h: 'Trouver la bonne pile',
        p: ['La référence est gravée sur l’ancienne pile (SR626SW ou 377, SR920SW ou 371, CR2032 pour certaines montres…). Les piles à l’oxyde d’argent (SR) conviennent aux montres ; évitez les piles alcalines équivalentes, qui durent moins.'],
      },
      {
        h: 'Ouvrir le fond',
        list: [
          'Fond à clipser : une petite encoche permet de l’ouvrir avec une lame de couteau à huîtres ou un ouvre-boîtier.',
          'Fond vissé : il faut une clé à fond de boîte réglable.',
          'Fond tenu par quatre petites vis : un tournevis d’horloger.',
        ],
        warn: 'Ne touchez pas le mouvement avec les doigts ni avec un objet métallique, et ne forcez pas : un fond rayé ou un mouvement abîmé coûte plus cher qu’une pile.',
      },
      {
        h: 'Pourquoi passer chez un horloger',
        p: ['Un horloger change la pile en quelques minutes, nettoie les contacts, remplace le joint du fond et peut tester l’étanchéité. Pour une plongée ou une baignade, c’est indispensable. Sur une montre de marque, il évite aussi les rayures et conserve la garantie.'],
      },
    ],
    faq: [
      ['Une montre automatique a-t-elle une pile ?', 'Non : elle se remonte avec les mouvements du poignet. Si elle s’arrête, portez-la ou remontez-la par la couronne ; si elle retarde, elle a besoin d’une révision.'],
      ['Combien de temps dure une pile de montre ?', 'En général deux à cinq ans selon la montre et les fonctions (chronographe, éclairage).'],
    ],
    brief: ['Marque et modèle', 'Montre étanche ou non', 'Si vous voulez un test d’étanchéité'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'montre-automatique-qui-retarde',
    category: 'Montre',
    objectSlug: 'montre',
    publishCategory: 'montres-bijoux',
    illustration: 'montre',
    title: 'Montre automatique qui retarde ou avance : normal ou révision ?',
    description: 'Combien une montre automatique peut-elle retarder par jour, comment la remonter, l’éloigner des aimants, et quand faire une révision chez un horloger.',
    answer:
      'Une montre automatique n’est jamais aussi précise qu’une montre à quartz : quelques secondes d’écart par jour sont normales, et les modèles certifiés chronomètres restent dans quelques secondes par jour. Si elle retarde de plusieurs minutes par jour, elle est sans doute mal remontée ; si elle avance soudain beaucoup, elle a probablement été aimantée. Au-delà, ou si elle n’a pas été révisée depuis plus de cinq à sept ans, une révision est nécessaire.',
    sections: [
      {
        h: 'Elle retarde',
        list: [
          'Remontez-la : si vous la portez peu, donnez 20 à 30 tours de couronne le matin (couronne dévissée si elle est vissée).',
          'Une montre posée à plat la nuit ne se comporte pas comme sur la tranche : essayez plusieurs positions et notez l’écart.',
          'Un retard important et constant indique des huiles sèches ou un mouvement encrassé : révision.',
        ],
      },
      {
        h: 'Elle avance beaucoup',
        p: ['C’est le signe classique d’une montre aimantée : sacs à fermoir aimanté, enceintes, téléphones, ordinateurs portables, coques à rabat. Un horloger la démagnétise en quelques secondes. Certaines montres modernes à spiral en silicium y sont presque insensibles.'],
      },
      {
        h: 'La révision',
        p: ['L’horloger démonte, nettoie, huile et règle le mouvement, change les joints et teste l’étanchéité. La fréquence recommandée dépend des marques, souvent tous les cinq à dix ans.'],
      },
    ],
    faq: [['Puis-je régler moi-même la marche ?', 'Non : le réglage se fait sur le balancier, mouvement ouvert, avec un appareil de mesure. C’est un travail d’horloger.']],
    brief: ['Marque, modèle et calibre si connu', 'Écart mesuré par jour', 'Date de la dernière révision'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'fermeture-eclair-cassee',
    category: 'Vêtements',
    objectSlug: 'vetements',
    publishCategory: 'vetements',
    illustration: 'chaussures',
    title: 'Fermeture éclair cassée : la réparer ou la faire changer',
    description: 'Curseur qui ne ferme plus, dents arrachées, tirette cassée : ce qu’on peut réparer soi-même sur une fermeture éclair et quand la faire remplacer.',
    answer:
      'Une fermeture éclair qui s’ouvre derrière le curseur a le plus souvent un curseur usé et écarté : le resserrer doucement avec une pince ou changer le curseur suffit souvent. Si des dents manquent ou si le ruban est déchiré, il faut remplacer toute la fermeture, un travail de retoucherie ou de cordonnier pour un sac, un blouson ou une bottine.',
    table: [
      { symptom: 'Les dents s’ouvrent derrière le curseur', cause: 'Curseur écarté ou usé', action: 'Resserrer ou changer le curseur' },
      { symptom: 'Le curseur coince', cause: 'Tissu pris, dents sèches', action: 'Dégager le tissu, frotter les dents avec du savon sec ou une mine de crayon' },
      { symptom: 'Tirette cassée', cause: 'Usure', action: 'Tirette de remplacement ou anneau' },
      { symptom: 'Dents arrachées, ruban déchiré, butée partie', cause: 'Usure ou arrachement', action: 'Remplacement complet par un professionnel' },
    ],
    sections: [
      {
        h: 'Débloquer une fermeture qui coince',
        steps: [
          'Repérez si un fil ou le tissu est pris dans le curseur et dégagez-le doucement en reculant le curseur.',
          'Frottez les dents avec un pain de savon sec, une bougie ou la mine d’un crayon à papier, puis faites glisser plusieurs fois.',
        ],
      },
      {
        h: 'Resserrer un curseur écarté',
        p: ['Fermeture ouverte, pincez très légèrement l’arrière du curseur avec une pince plate, un côté puis l’autre, et testez. Allez-y par petites pressions : un curseur en métal peut casser.'],
      },
      {
        h: 'Quand la faire remplacer',
        p: ['Dents manquantes, ruban déchiré, fermeture séparable (blouson) dont la butée est arrachée : la fermeture doit être remplacée. Une retoucherie le fait pour les vêtements ; un cordonnier ou un maroquinier pour les bottes, sacs et blousons en cuir.'],
      },
    ],
    faq: [['Combien de temps pour changer une fermeture ?', 'Souvent quelques jours en retoucherie, parfois en express pour un pantalon ou une jupe.']],
    brief: ['Type de vêtement ou d’objet', 'Longueur de la fermeture et type (séparable ou non)', 'Photo du défaut'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'ressemelage-chaussures',
    category: 'Chaussures',
    objectSlug: 'chaussures',
    publishCategory: 'chaussures',
    illustration: 'chaussures',
    title: 'Ressemelage de chaussures : quand le faire et quelles options',
    description: 'Patin, demi-semelle, semelle complète, talon : comment savoir s’il faut ressemeler ses chaussures et ce que propose un cordonnier.',
    answer:
      'Faites ressemeler vos chaussures avant que l’usure n’atteigne la première couche de la semelle ou le cuir du talon : un patin ou un talon refait coûte peu et prolonge beaucoup la vie de la chaussure. Les chaussures cousues (Goodyear, Blake) se ressemellent entièrement ; les chaussures collées aussi, avec une semelle collée, mais pas toujours les baskets à semelle moulée.',
    table: [
      { symptom: 'Talon usé en biais', cause: 'Usure normale', action: 'Refaire le bonbout ou le talon' },
      { symptom: 'Semelle fine à l’avant', cause: 'Usure de la marche', action: 'Pose d’un patin ou d’une demi-semelle' },
      { symptom: 'Trou dans la semelle', cause: 'Usure avancée', action: 'Semelle complète' },
      { symptom: 'Semelle qui se décolle', cause: 'Colle sèche', action: 'Recollage par un cordonnier' },
    ],
    sections: [
      {
        h: 'Les différentes interventions',
        list: [
          'Bonbout ou talon : la pièce qui touche le sol au talon, à refaire régulièrement.',
          'Patin : une fine couche de gomme collée sous l’avant d’une semelle en cuir, pour l’adhérence et la durée.',
          'Demi-semelle : remplacement de l’avant de la semelle.',
          'Ressemelage complet : nouvelle semelle, en cuir ou en gomme, cousue ou collée selon le montage d’origine.',
        ],
      },
      {
        h: 'Savoir si votre chaussure est ressemelable',
        p: ['Regardez la tranche de la semelle : une couture visible tout autour (cousu Goodyear) ou à l’intérieur (Blake) permet un ressemelage complet. Les baskets à semelle injectée d’un bloc se réparent plus difficilement, mais un cordonnier peut souvent recoller une semelle ou poser une pièce.'],
      },
      {
        h: 'Prolonger la vie des chaussures',
        list: ['Alternez deux paires : le cuir sèche entre deux ports.', 'Embauchoirs en bois après usage.', 'Nourrissez le cuir et posez un patin dès l’achat d’une semelle cuir.'],
      },
    ],
    faq: [['Combien de temps faut-il ?', 'Un talon se fait parfois pendant que vous attendez ; un ressemelage complet prend en général une à deux semaines.']],
    brief: ['Type de chaussures et marque', 'Montage (cousu, collé) si connu', 'Photos de la semelle et du talon'],
    minutes: 4,
    updated: U,
  },
  {
    slug: 'reparer-crevaison-velo',
    category: 'Vélo',
    objectSlug: 'velo',
    publishCategory: 'velos',
    illustration: 'velo',
    title: 'Réparer une crevaison de vélo : la méthode complète',
    description: 'Démonter la roue, trouver le trou, rustiner ou changer la chambre à air, éviter de recrever : la méthode pas à pas, et le cas des pneus tubeless.',
    answer:
      'Pour réparer une crevaison, il faut démonter la roue, sortir la chambre à air avec des démonte-pneus, trouver le trou (dans l’eau si besoin), poser une rustine ou une chambre neuve, et surtout retirer ce qui a percé le pneu (épine, éclat de verre), sinon il recrèvera aussitôt. Comptez une vingtaine de minutes la première fois.',
    sections: [
      {
        h: 'Le matériel',
        list: ['Deux ou trois démonte-pneus en plastique.', 'Un kit de rustines ou une chambre à air à la bonne taille (inscrite sur le flanc du pneu, par exemple 700x28C ou 26x2.0).', 'Une pompe adaptée à votre valve (Presta, Schrader ou Dunlop).'],
      },
      {
        h: 'Pas à pas',
        steps: [
          'Ouvrez le frein si c’est un frein sur jante, puis démontez la roue (blocage rapide, axe traversant ou écrous). Pour la roue arrière, passez sur le plus petit pignon avant.',
          'Dégonflez complètement, glissez un démonte-pneu sous le talon du pneu, accrochez-le à un rayon, puis un second dix centimètres plus loin et faites le tour.',
          'Sortez la chambre à air. Gonflez-la un peu et repérez le trou à l’oreille ou en la passant dans l’eau.',
          'Passez les doigts lentement à l’intérieur du pneu pour trouver et retirer l’objet coupant. Vérifiez aussi le fond de jante.',
          'Poncez autour du trou, appliquez la colle, attendez qu’elle sèche au toucher, posez la rustine et pressez fort.',
          'Gonflez légèrement la chambre, remettez-la valve en premier, puis remettez le pneu à la main, en finissant près de la valve.',
          'Gonflez à la pression indiquée sur le flanc du pneu et remontez la roue. Resserrez le frein.',
        ],
      },
      {
        h: 'Éviter les crevaisons',
        list: ['Gonflez au moins une fois par mois : un pneu sous-gonflé pince la chambre (deux petits trous parallèles).', 'Des pneus renforcés anti-crevaison et du liquide préventif réduisent nettement les crevaisons en ville.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Roue arrière avec moyeu à vitesses intégrées ou moteur de vélo électrique, pneu tubeless qui ne tient pas l’air, crevaisons à répétition : un réparateur vélo, en atelier ou à domicile, s’en charge rapidement.'],
      },
    ],
    faq: [['Rustine ou chambre neuve ?', 'Une rustine bien posée tient longtemps. Sur la route, une chambre de rechange est plus rapide ; réparez l’ancienne à la maison et gardez-la en secours.']],
    brief: ['Type de vélo (ville, route, VTT, électrique)', 'Roue concernée', 'Taille du pneu et type de valve'],
    minutes: 6,
    updated: U,
  },
  {
    slug: 'derailleur-qui-saute',
    category: 'Vélo',
    objectSlug: 'velo',
    publishCategory: 'velos',
    illustration: 'velo',
    title: 'Dérailleur qui saute ou vitesses qui passent mal : régler son vélo',
    description: 'La chaîne saute ou les vitesses passent mal ? Réglage de la tension du câble, patte de dérailleur tordue, chaîne usée : les causes et les réglages.',
    answer:
      'Quand les vitesses passent mal ou que la chaîne saute, c’est le plus souvent la tension du câble qui a bougé : un quart de tour de la molette de réglage suffit souvent. Si le dérailleur a pris un choc, la patte qui le tient est peut-être tordue. Une chaîne et une cassette usées font aussi sauter la chaîne sous l’effort, même bien réglées.',
    table: [
      { symptom: 'Monte mal vers les grands pignons', cause: 'Câble pas assez tendu', action: 'Dévisser la molette d’un quart de tour' },
      { symptom: 'Descend mal vers les petits pignons', cause: 'Câble trop tendu', action: 'Visser la molette d’un quart de tour' },
      { symptom: 'Bruit et saut après une chute', cause: 'Patte de dérailleur tordue', action: 'Redressage ou remplacement par un réparateur' },
      { symptom: 'La chaîne saute en appuyant fort', cause: 'Chaîne et cassette usées', action: 'Mesurer l’usure, remplacer' },
    ],
    sections: [
      {
        h: 'Régler la tension du câble',
        steps: [
          'Mettez le vélo sur un support ou retourné, et faites tourner le pédalier à la main.',
          'Placez la chaîne au milieu de la cassette.',
          'Tournez la molette de réglage (sur le dérailleur ou la manette) d’un quart de tour à la fois en passant les vitesses, jusqu’à ce que chaque passage soit net et silencieux.',
        ],
      },
      {
        h: 'Vérifier la chaîne',
        p: ['Un vérificateur d’usure de chaîne (quelques euros) indique quand la remplacer, en général après quelques milliers de kilomètres. Une chaîne changée à temps évite de changer la cassette et les plateaux.'],
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: ['Patte de dérailleur tordue ou dérailleur qui touche les rayons.', 'Vitesses électroniques (Di2, AXS) ou moyeu à vitesses intégrées.', 'Câble effiloché ou gaine abîmée.'],
      },
    ],
    faq: [['Que sont les vis de butée ?', 'Les deux petites vis marquées H et L limitent la course du dérailleur. Elles ne bougent pas seules : n’y touchez que si la chaîne tombe à l’extérieur ou dans les rayons.']],
    brief: ['Type de vélo et groupe (Shimano, SRAM…) si connu', 'Quand la chaîne saute', 'Choc ou chute récente'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'tondeuse-ne-demarre-plus',
    category: 'Tondeuse',
    objectSlug: 'motoculture',
    publishCategory: 'jardin-outillage',
    illustration: 'electromenager',
    title: 'Tondeuse thermique qui ne démarre plus : les vérifications de printemps',
    description: 'Après l’hiver, votre tondeuse ne démarre plus ? Essence vieillie, bougie, filtre à air, carburateur : les vérifications et l’entretien qui évitent la panne.',
    answer:
      'Une tondeuse thermique qui ne démarre plus après l’hiver a presque toujours une essence vieillie dans le réservoir et le carburateur. Vidangez l’essence, mettez du carburant frais, contrôlez la bougie et le filtre à air, puis réessayez. Si elle ne démarre toujours pas, le carburateur est probablement encrassé et doit être nettoyé.',
    table: [
      { symptom: 'Ne démarre pas après l’hiver', cause: 'Essence vieillie, carburateur encrassé', action: 'Essence neuve, nettoyage du carburateur' },
      { symptom: 'Démarre puis cale', cause: 'Filtre à air sale, carburateur', action: 'Nettoyer le filtre, réparateur' },
      { symptom: 'Le lanceur est dur ou bloqué', cause: 'Lame bloquée par l’herbe', action: 'Bougie débranchée, dégager sous le carter' },
      { symptom: 'Fumée blanche', cause: 'Tondeuse penchée du mauvais côté (huile dans le cylindre)', action: 'Laisser reposer, puis réparateur si ça persiste' },
    ],
    sections: [
      {
        h: 'Avant toute intervention',
        warn: 'Débranchez le capuchon de la bougie avant de toucher la lame ou le dessous du carter : la lame peut tourner et provoquer une blessure grave.',
        p: [],
      },
      {
        h: 'Les vérifications',
        steps: [
          'Videz l’ancienne essence et remplissez avec du carburant frais (l’essence se dégrade en quelques semaines dans un réservoir).',
          'Vérifiez le niveau d’huile avec la jauge.',
          'Démontez la bougie : si elle est noire ou humide, nettoyez-la ou remplacez-la.',
          'Nettoyez ou changez le filtre à air.',
          'Utilisez le starter ou la poire d’amorçage selon le modèle.',
        ],
      },
      {
        h: 'L’entretien qui évite la panne',
        list: ['En fin de saison, faites tourner la tondeuse jusqu’à ce qu’elle cale, réservoir vide.', 'Vidange d’huile une fois par an.', 'Affûtage de la lame : une lame émoussée arrache l’herbe et fatigue le moteur.'],
      },
    ],
    faq: [['Et pour une tondeuse électrique ou un robot ?', 'Vérifiez la batterie et son chargeur, le câble périphérique pour un robot (une coupure arrête tout) et que rien ne bloque la lame.']],
    brief: ['Marque, modèle et moteur (Briggs & Stratton, Honda…)', 'Thermique, électrique ou robot', 'Ce qui a été testé'],
    minutes: 5,
    updated: U,
  },
  {
    slug: 'airpods-un-seul-ecouteur-fonctionne',
    category: 'Écouteurs',
    objectSlug: 'casque-audio',
    publishCategory: 'casques-ecouteurs',
    illustration: 'telephone',
    title: 'Un seul AirPod fonctionne : comment le réparer',
    description: 'Un seul écouteur AirPods fonctionne, l’autre ne se connecte plus ou ne charge plus ? Balance audio, réinitialisation, nettoyage du boîtier : les solutions.',
    answer:
      'Quand un seul AirPod fonctionne, il suffit souvent de remettre les deux écouteurs dans le boîtier 30 secondes, de vérifier la balance audio, puis de réinitialiser les AirPods. Si l’écouteur ne charge pas, nettoyez les contacts au fond du boîtier et sous l’écouteur. Une batterie d’écouteur morte, elle, ne se change pas : Apple remplace l’écouteur.',
    sections: [
      {
        h: 'Les solutions dans l’ordre',
        steps: [
          'Remettez les deux AirPods dans le boîtier, fermez 30 secondes, rouvrez près de l’iPhone.',
          'Vérifiez le niveau de charge de chaque écouteur (widget Batteries ou en ouvrant le boîtier près de l’iPhone).',
          'Réglages, Accessibilité, Audio et visuel : la balance doit être au centre et « Audio mono » désactivé.',
          'Nettoyez les contacts dans le boîtier et sous les écouteurs avec un coton-tige sec (pas de liquide).',
          'Réinitialisez : dans Réglages, Bluetooth, « Oublier cet appareil », puis boîtier ouvert, maintenez le bouton à l’arrière jusqu’à ce que le voyant clignote orange puis blanc, et reconnectez.',
        ],
      },
      {
        h: 'Quand c’est une panne',
        p: ['Si l’écouteur ne charge plus du tout ou se vide en quelques minutes, sa batterie est en fin de vie. Les AirPods ne sont pas conçus pour qu’on change leur batterie : Apple propose le remplacement de l’écouteur, et certains réparateurs spécialisés proposent des réparations. Un son faible et grésillant vient souvent d’une grille encrassée qu’on peut nettoyer délicatement.'],
      },
    ],
    faq: [['Puis-je acheter un seul AirPod ?', 'Oui, Apple vend un écouteur de remplacement à l’unité, gauche ou droit, à associer ensuite à votre boîtier.']],
    brief: ['Modèle (AirPods 2, 3, 4, Pro, Pro 2)', 'Écouteur concerné', 'Charge ou connexion'],
    minutes: 4,
    updated: U,
  },
];
