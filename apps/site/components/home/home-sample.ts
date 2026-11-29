import { DEMO, PREPROD } from '../../lib/client/config';

/**
 * Example content for the home, shown ONLY on the pre-production site and in demo mode, so the
 * page can be judged with its final look while the real figures, reviews and réparateurs are not
 * there yet. On the live site every section that needs these falls back to real data or hides.
 *
 * 🛑 Never ship these as real: invented figures and reviews are misleading commercial practices
 * (Code de la consommation, L121-2 and L111-7-2). Replace each with real data before launch.
 */
export const SHOW_SAMPLE = PREPROD || DEMO;

export const SAMPLE_STATS = [
  { icon: 'Star', value: '4,8/5', label: '2 340 avis vérifiés' },
  { icon: 'CheckmarkBadge01', value: '1 250', label: 'réparateurs vérifiés' },
  { icon: 'Wrench01', value: '18 000', label: 'réparations réalisées' },
  { icon: 'Notification03', value: '2 h', label: 'pour la 1re offre en moyenne' },
];

export const SAMPLE_TICKER = [
  { when: 'il y a 2 min', what: 'Écran d’iPhone 12', where: 'Lyon 3e', offers: '3 offres' },
  { when: 'il y a 6 min', what: 'Vélo, dérailleur', where: 'Villeurbanne', offers: '2 offres' },
  { when: 'il y a 11 min', what: 'Montre, pile et joint', where: 'Lyon 6e', offers: '4 offres' },
];

export const SAMPLE_REPAIRERS = [
  { img: '/demo/rep-karim.webp', name: 'Mickael R.', specialty: 'Téléphones et tablettes', city: 'Lyon 3e', reply: 'répond en ~1 h', rating: '4,9', reviews: 212, badge: 'Professionnel vérifié' },
  { img: '/demo/rep-sofia.webp', name: 'Sofia M.', specialty: 'Montres et bijoux', city: 'Lyon 6e', reply: 'répond en ~2 h', rating: '5,0', reviews: 87, badge: 'Professionnelle vérifiée' },
  { img: '/demo/rep-cycles.webp', name: 'Claire D.', specialty: 'Vélos et trottinettes', city: 'Villeurbanne', reply: 'répond en ~30 min', rating: '4,8', reviews: 154, badge: 'Professionnelle vérifiée' },
  { img: '/demo/rep-cordonnier.webp', name: 'Henri B.', specialty: 'Chaussures et maroquinerie', city: 'Lyon 2e', reply: 'répond en ~3 h', rating: '4,9', reviews: 341, badge: 'Professionnel vérifié' },
];

export const SAMPLE_DEMANDES = [
  { img: '/demo/velo.webp', category: 'Vélo', where: 'Lyon 7e', title: 'Frein à disque qui frotte', offers: '4 offres reçues' },
  { img: '/demo/cafetiere.webp', category: 'Électroménager', where: 'Villeurbanne', title: 'Cafetière qui ne chauffe plus', offers: '3 offres reçues' },
  { img: '/demo/chaise.webp', category: 'Meuble', where: 'Lyon 4e', title: 'Chaise en bois bancale', offers: '2 offres reçues' },
];

export const SAMPLE_REVIEWS = [
  { name: 'Camille', object: 'Écran d’iPhone 13', text: 'J’ai reçu 3 offres en une matinée. Mickael a changé l’écran le jour même, nickel.' },
  { name: 'Thomas', object: 'Vélo électrique', text: 'Super pratique de comparer les prix. Le paiement bloqué m’a rassuré.' },
  { name: 'Inès', object: 'Montre automatique', text: 'Sofia a ressuscité la montre de mon grand-père. Merci !' },
  { name: 'Julien', object: 'Manette PS5', text: 'Envoi par colis, étiquette fournie, réparée en 4 jours.' },
  { name: 'Sarah', object: 'Bottines', text: 'Henri a refait les semelles, elles sont comme neuves.' },
  { name: 'Mehdi', object: 'Lave-linge', text: 'Le réparateur est venu chez moi le lendemain. Moins cher que prévu.' },
];

export const SAMPLE_GUIDES = [
  { img: '/demo/ordinateur.webp', category: 'Ordinateur', title: 'Ordinateur portable qui ne charge plus : les vérifications à faire', author: 'Mickael R., réparateur à Lyon' },
  { img: '/demo/trottinette.webp', category: 'Trottinette', title: 'Trottinette électrique qui ne démarre plus : les pannes fréquentes', author: 'Claire D., réparatrice à Villeurbanne' },
  { img: '/demo/manette.webp', category: 'Console', title: 'Manette qui dérive : réparer ou changer le joystick ?', author: 'Mickael R., réparateur à Lyon' },
];
