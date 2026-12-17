// Rôle : transition de chaque écran de la pile (avenant 2, § 10) : poussée native pour une page de détail, fondu pour ce qui se pose par-dessus ou remplace un parcours.

/**
 * Poussée native par défaut (« default » : glissé de la plateforme, retour au geste) : détail d'un cours,
 * d'une séance, d'une question, d'une offre. Fondu court (200 ms, charte) pour les écrans qui ne sont
 * pas une page de plus : les onglets (racine), le scanner qui se pose par-dessus eux, et les parcours
 * de connexion qui se remplacent l'un l'autre.
 */
export const ECRANS_EN_FONDU = ['(onglets)', 'scanner', 'connexion', 'installation', 'changer-mot-de-passe', 'mot-de-passe-oublie', 'reinitialiser-mot-de-passe'];

export const OPTIONS_PILE = { headerShown: false, animation: 'default', gestureEnabled: true };
export const OPTIONS_FONDU = { animation: 'fade', gestureEnabled: false };
