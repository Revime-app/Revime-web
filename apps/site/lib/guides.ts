import type { IllustrationName } from '../components/v3/ObjectIllustration';

/**
 * Breakdown guides (« avant d'appeler »). Written by the REVIME team and signed as such: a guide is
 * never attributed to a réparateur who did not write it (Google treats invented authors as very
 * low quality, and it would mislead the reader). When a réparateur writes or reviews one, add his
 * name and his fiche in `reviewedBy`.
 *
 * Each guide answers first, lists checks anyone can do safely, then says when to stop and call a pro.
 */
export type GuideSection = { h: string; p?: string[]; list?: string[] };

export type Guide = {
  slug: string;
  category: string;
  /** Object page under /reparation/ the guide sends to. */
  objectSlug: string;
  /** Category slug for « Publier une demande ». */
  publishCategory: string;
  illustration: IllustrationName;
  title: string;
  description: string;
  /** Two or three sentences that answer the question before the detail. */
  answer: string;
  sections: GuideSection[];
  minutes: number;
  updated: string;
  reviewedBy?: { name: string; repairerId: string };
};

export const GUIDES: Guide[] = [
  {
    slug: 'ordinateur-portable-ne-charge-plus',
    category: 'Ordinateur',
    objectSlug: 'ordinateur',
    publishCategory: 'ordinateur',
    illustration: 'ordinateur',
    title: 'Ordinateur portable qui ne charge plus : les vérifications à faire',
    description: 'Chargeur, prise, câble, batterie : les vérifications simples avant de faire réparer un ordinateur portable qui ne charge plus.',
    answer:
      'Dans la plupart des cas, le problème vient du chargeur, du câble ou de la prise de charge, pas de l’ordinateur lui-même. Testez d’abord une autre prise et, si possible, un autre chargeur compatible. Si l’ordinateur ne charge toujours pas, c’est souvent la batterie ou le connecteur de charge qu’il faut remplacer.',
    minutes: 4,
    updated: '2026-12-01',
    sections: [
      {
        h: 'Les vérifications sans outil',
        list: [
          'Branchez le chargeur sur une autre prise murale, sans multiprise.',
          'Regardez le voyant du chargeur ou de l’ordinateur : s’il ne s’allume pas, le chargeur est probablement en cause.',
          'Inspectez le câble sur toute sa longueur : pliure, gaine fendue, fils visibles. Un câble abîmé ne se répare pas au scotch.',
          'Soufflez délicatement dans le connecteur de l’ordinateur : la poussière empêche parfois le contact. N’y glissez jamais d’objet métallique.',
          'Pour un connecteur USB-C, essayez l’autre port USB-C de l’ordinateur s’il en a deux.',
        ],
      },
      {
        h: 'Tester avec un autre chargeur',
        p: [
          'Empruntez un chargeur de la même marque et de la même puissance (elle est écrite sur l’étiquette, en watts). Si l’ordinateur charge avec, il suffit de remplacer le vôtre. Évitez les chargeurs très bon marché sans marquage CE.',
        ],
      },
      {
        h: 'Quand c’est la batterie',
        p: [
          'Une batterie usée charge mal, se vide en quelques minutes ou affiche « Branché, ne charge pas ». Sur Windows, le rapport de batterie (commande powercfg /batteryreport) indique sa capacité restante ; sur Mac, la page Batterie des Réglages indique son état.',
          'Une batterie gonflée soulève le pavé tactile ou déforme le boîtier : arrêtez d’utiliser l’ordinateur, ne le chargez plus et ne percez rien. Une batterie au lithium abîmée peut prendre feu.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        list: [
          'L’ordinateur ne charge avec aucun chargeur : le connecteur ou la carte de charge est en cause.',
          'La batterie est gonflée, chauffe ou sent le brûlé.',
          'Le connecteur bouge ou ne tient plus la prise.',
        ],
        p: ['Indiquez la marque, le modèle exact (sous l’ordinateur) et ce que vous avez déjà testé : les offres seront plus justes.'],
      },
    ],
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
    minutes: 4,
    updated: '2026-12-01',
    sections: [
      {
        h: 'Les vérifications sans outil',
        list: [
          'Chargez la trottinette plusieurs heures avec son chargeur d’origine et regardez le voyant du chargeur (rouge en charge, vert une fois plein, sur la plupart des modèles).',
          'Relâchez complètement les deux leviers de frein : sur beaucoup de modèles, le moteur ne démarre pas si le capteur de frein reste enclenché.',
          'Notez le code erreur affiché sur l’écran : il désigne en général la batterie, le moteur, le contrôleur ou l’accélérateur.',
          'Vérifiez que la trottinette n’est pas verrouillée dans l’application.',
          'Si elle a pris la pluie, laissez-la sécher plusieurs jours à l’intérieur avant de réessayer.',
        ],
      },
      {
        h: 'Les pannes les plus fréquentes',
        list: [
          'Batterie trop déchargée ou usée : elle ne tient plus la charge ou se coupe en montée.',
          'Chargeur défectueux : le voyant ne change jamais de couleur.',
          'Capteur de frein ou gâchette d’accélérateur abîmé.',
          'Connecteur ou câble coupé, souvent au niveau de la colonne de direction pliante.',
          'Contrôleur grillé, parfois après une infiltration d’eau.',
        ],
      },
      {
        h: 'Sécurité',
        p: [
          'N’ouvrez pas la batterie : une batterie au lithium percée ou court-circuitée peut prendre feu. Si elle a gonflé, sent le brûlé ou chauffe sans charger, ne la rechargez plus et stockez la trottinette à l’écart.',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: [
          'Si la trottinette reste éteinte après une charge complète, ou si un code erreur revient, un réparateur peut tester la batterie, le contrôleur et les câbles. Indiquez la marque, le modèle, le kilométrage approximatif et le code erreur.',
        ],
      },
    ],
  },
  {
    slug: 'manette-qui-derive',
    category: 'Console',
    objectSlug: 'console',
    publishCategory: 'console',
    illustration: 'console',
    title: 'Manette qui dérive : réparer ou changer le joystick ?',
    description: 'Le personnage bouge tout seul ? Le « drift » d’une manette PS5, Xbox ou Switch se répare souvent en changeant le joystick. Ce qu’il faut savoir.',
    answer:
      'Une manette qui dérive (le personnage ou la caméra bouge sans que vous touchiez le joystick) a un joystick usé ou encrassé. Un nettoyage et un recalibrage règlent parfois le problème ; sinon, un réparateur remplace le module du joystick, ce qui coûte en général bien moins qu’une manette neuve.',
    minutes: 4,
    updated: '2026-12-01',
    sections: [
      {
        h: 'Vérifier que c’est bien la dérive',
        list: [
          'Ouvrez le test des manettes de la console (Paramètres) et regardez si le point bouge sans toucher au joystick.',
          'Testez dans plusieurs jeux : une zone morte réglée trop bas dans un seul jeu donne la même impression.',
          'Mettez à jour la manette et la console : certaines mises à jour corrigent le calibrage.',
        ],
      },
      {
        h: 'Ce que vous pouvez essayer',
        list: [
          'Recalibrer le joystick depuis les paramètres de la console (Switch : Paramètres, Manettes et capteurs, Calibrer les sticks).',
          'Faire tourner le joystick en grands cercles, puis souffler de l’air sec autour de sa base.',
          'Augmenter la zone morte dans les jeux qui le permettent, en solution d’attente.',
        ],
        p: ['N’ouvrez pas la manette si elle est encore sous garantie : le constructeur ou le vendeur doit la réparer ou l’échanger.'],
      },
      {
        h: 'Réparer ou changer ?',
        p: [
          'Le joystick est une pièce soudée sur la carte de la manette. Le remplacer demande un fer à souder et de l’expérience, mais c’est une réparation courante. Certains réparateurs posent des joysticks à effet Hall, qui ne s’usent presque plus.',
          'Changer la manette entière n’est utile que si elle a d’autres pannes (batterie, gâchettes, boutons).',
        ],
      },
      {
        h: 'Quand faire appel à un réparateur',
        p: ['Si la dérive revient après le recalibrage, publiez une demande en précisant la console, la manette (DualSense, DualSense Edge, Xbox, Joy-Con…) et le joystick concerné (gauche ou droit).'],
      },
    ],
  },
];

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
