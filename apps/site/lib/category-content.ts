/**
 * What each object page says beyond REVIME's own data: the breakdowns people bring most often for
 * that object and where it is usually repaired. Written per object (no city or object name swapped
 * into a shared template), with no price: prices on the page come only from real demandes.
 */
export type CategoryContent = {
  /** Frequent breakdowns, short, in the words people use. */
  pannes: string[];
  /** Where the repair usually happens: workshop, at home, or both. */
  where: string;
  /** One practical tip before publishing a demande. */
  tip: string;
};

export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  chaussures: {
    pannes: ['Semelle usée ou décollée', 'Talon à refaire', 'Couture qui lâche', 'Fermeture éclair de bottine cassée', 'Cuir à nourrir ou à reteindre'],
    where: 'En atelier : le cordonnier garde la paire quelques jours, ou la répare pendant que vous attendez pour un talon.',
    tip: 'Photographiez la semelle et le talon de profil : le cordonnier voit tout de suite s’il faut un patin ou une semelle complète.',
  },
  telephone: {
    pannes: ['Écran cassé ou tactile qui ne répond plus', 'Batterie qui se vide vite', 'Connecteur de charge qui ne charge plus', 'Caméra floue ou vitre arrière fêlée', 'Téléphone tombé dans l’eau'],
    where: 'En atelier le plus souvent, parfois en moins d’une heure pour un écran ou une batterie courants.',
    tip: 'Indiquez le modèle exact (Réglages, puis Informations) : le prix d’un écran change beaucoup d’un modèle à l’autre.',
  },
  velo: {
    pannes: ['Crevaison ou pneu usé', 'Freins qui frottent ou ne freinent plus', 'Dérailleur qui saute', 'Chaîne qui déraille ou rouillée', 'Révision complète avant la saison'],
    where: 'En atelier, ou à domicile avec un réparateur mobile pour les réglages et les crevaisons.',
    tip: 'Dites si le vélo est électrique ou non et la taille des roues : l’offre sera plus juste.',
  },
  electromenager: {
    pannes: ['Lave-linge qui ne vidange plus ou fuit', 'Réfrigérateur qui ne refroidit plus', 'Lave-vaisselle qui affiche un code erreur', 'Four qui ne chauffe plus', 'Sèche-linge qui tourne sans sécher'],
    where: 'À domicile pour le gros électroménager, que l’on déplace difficilement.',
    tip: 'Notez la marque, le modèle (sur l’étiquette dans la porte ou à l’arrière) et le code erreur affiché.',
  },
  ordinateur: {
    pannes: ['Ordinateur lent ou qui chauffe', 'Écran cassé ou qui scintille', 'Ne s’allume plus ou ne charge plus', 'Clavier ou pavé tactile en panne', 'Données à récupérer'],
    where: 'En atelier, ou à domicile pour une installation ou un nettoyage logiciel.',
    tip: 'Sauvegardez vos fichiers si l’ordinateur démarre encore, et dites si c’est un Mac ou un PC.',
  },
  'trottinette-electrique': {
    pannes: ['Batterie qui ne tient plus la charge', 'Pneu crevé ou chambre à air', 'Frein ou levier cassé', 'Ne démarre plus ou code erreur', 'Jeu dans la colonne de direction'],
    where: 'En atelier ; certains réparateurs se déplacent pour une crevaison.',
    tip: 'Donnez la marque et le modèle (Xiaomi, Ninebot…) et une photo du message d’erreur sur l’écran.',
  },
  'instrument-musique': {
    pannes: ['Réglage de manche et de cordes', 'Frette ou chevalet à reprendre', 'Fissure dans la caisse', 'Électronique qui grésille', 'Touche ou mécanique bloquée'],
    where: 'En atelier chez un luthier ou un réparateur d’instruments.',
    tip: 'Une photo de l’ensemble et une du défaut de près suffisent pour un premier avis.',
  },
  vetements: {
    pannes: ['Ourlet à faire ou à reprendre', 'Fermeture éclair à changer', 'Accroc ou trou à repriser', 'Retouche à la taille', 'Doublure décousue'],
    where: 'En atelier de retouche, souvent en quelques jours.',
    tip: 'Pour un ourlet, épinglez la bonne longueur avant de déposer le vêtement.',
  },
  television: {
    pannes: ['Image noire mais son présent', 'Ne s’allume plus, voyant qui clignote', 'Lignes ou taches sur l’écran', 'Ports HDMI qui ne répondent plus', 'Problème de son'],
    where: 'À domicile pour les grands écrans, ou en atelier.',
    tip: 'Indiquez la marque, la taille et le modèle (étiquette au dos) : une dalle cassée se remplace rarement à bon prix.',
  },
  montre: {
    pannes: ['Pile à changer', 'Verre rayé ou cassé', 'Bracelet ou maillons à ajuster', 'Montre automatique qui retarde', 'Étanchéité à refaire'],
    where: 'En atelier chez un horloger, parfois pendant que vous attendez pour une pile.',
    tip: 'Dites si la montre est à quartz ou automatique, et la marque.',
  },
  'appareil-photo': {
    pannes: ['Objectif bloqué ou qui ne fait plus la mise au point', 'Capteur sale (taches sur les photos)', 'Écran ou viseur en panne', 'Déclencheur qui ne répond plus', 'Appareil tombé ou mouillé'],
    where: 'En atelier spécialisé.',
    tip: 'Joignez une photo prise avec l’appareil si le défaut se voit dessus.',
  },
  motoculture: {
    pannes: ['Tondeuse qui ne démarre plus', 'Lame à affûter ou à changer', 'Révision avant la saison', 'Débroussailleuse qui cale', 'Courroie ou câble à remplacer'],
    where: 'En atelier, ou à domicile pour les gros engins.',
    tip: 'Précisez thermique ou électrique, et la marque du moteur.',
  },
  moto: {
    pannes: ['Révision et vidange', 'Freins et plaquettes', 'Batterie ou démarrage', 'Chaîne et kit transmission', 'Pneus à changer'],
    where: 'En atelier.',
    tip: 'Indiquez le modèle, l’année et le kilométrage.',
  },
  'velo-electrique': {
    pannes: ['Batterie qui perd en autonomie', 'Moteur qui n’assiste plus', 'Écran ou capteur en erreur', 'Freins à disque à purger', 'Crevaison'],
    where: 'En atelier ; certains réparateurs mobiles se déplacent.',
    tip: 'Donnez la marque du moteur (Bosch, Shimano, Bafang…) et le code erreur s’il y en a un.',
  },
  voiture: {
    pannes: ['Révision et vidange', 'Freins', 'Batterie', 'Voyant moteur allumé', 'Climatisation'],
    where: 'En garage, ou à domicile pour un dépannage simple.',
    tip: 'Indiquez la marque, le modèle, l’année et le voyant affiché.',
  },
  console: {
    pannes: ['Manette qui dérive (joystick)', 'Console qui surchauffe ou fait du bruit', 'Port HDMI cassé', 'Lecteur de disque qui ne lit plus', 'Écran de Switch cassé'],
    where: 'En atelier.',
    tip: 'Dites quelle console et quel modèle (PS5, Xbox Series, Switch OLED…).',
  },
  'petit-electromenager': {
    pannes: ['Machine à café qui fuit ou ne chauffe plus', 'Aspirateur qui n’aspire plus', 'Robot de cuisine en panne', 'Grille-pain ou bouilloire HS', 'Fer à repasser qui goutte'],
    where: 'En atelier : l’appareil se dépose facilement.',
    tip: 'Une photo de l’étiquette sous l’appareil aide à trouver la bonne pièce.',
  },
  tablette: {
    pannes: ['Écran cassé', 'Batterie usée', 'Connecteur de charge', 'Bouton cassé', 'Tablette lente'],
    where: 'En atelier.',
    tip: 'Indiquez le modèle exact et si la vitre seule ou l’écran entier est touché.',
  },
  hifi: {
    pannes: ['Ampli sans son sur une voie', 'Platine vinyle qui ne tourne plus à la bonne vitesse', 'Enceinte qui grésille', 'Lecteur CD qui ne lit plus', 'Potentiomètre qui crache'],
    where: 'En atelier.',
    tip: 'Précisez la marque et l’année si vous la connaissez : le matériel ancien se répare souvent très bien.',
  },
  'casque-audio': {
    pannes: ['Un côté qui ne marche plus', 'Câble ou prise à changer', 'Coussinets usés', 'Arceau cassé', 'Bluetooth qui ne se connecte plus'],
    where: 'En atelier.',
    tip: 'Dites la marque et le modèle, filaire ou sans fil.',
  },
  meuble: {
    pannes: ['Chaise bancale ou pied cassé', 'Placage décollé', 'Tiroir qui coince', 'Rayures et taches à reprendre', 'Assise à regarnir'],
    where: 'En atelier, ou à domicile pour un gros meuble.',
    tip: 'Donnez les dimensions et une photo du défaut de près.',
  },
  'montre-connectee': {
    pannes: ['Écran cassé', 'Batterie qui ne tient plus', 'Bracelet à changer', 'Ne charge plus', 'Boutons qui ne répondent plus'],
    where: 'En atelier.',
    tip: 'Indiquez le modèle exact et la taille du boîtier.',
  },
  maroquinerie: {
    pannes: ['Anse ou lanière cassée', 'Fermeture éclair à changer', 'Coutures à reprendre', 'Coins usés', 'Doublure déchirée'],
    where: 'En atelier.',
    tip: 'Photographiez le défaut et l’intérieur du sac.',
  },
  lampe: {
    pannes: ['Lampe qui ne s’allume plus', 'Câble ou interrupteur à changer', 'Douille à remplacer', 'Lampe ancienne à remettre aux normes', 'Abat-jour abîmé'],
    where: 'En atelier.',
    tip: 'Une photo de la prise et de la douille aide à préparer la pièce.',
  },
  poussette: {
    pannes: ['Roue ou pneu à changer', 'Pliage qui coince', 'Frein qui ne bloque plus', 'Tissu déchiré', 'Harnais abîmé'],
    where: 'En atelier.',
    tip: 'Indiquez la marque et le modèle, souvent écrits sous l’assise.',
  },
};
