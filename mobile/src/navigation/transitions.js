// Rôle : transition de chaque écran de la pile (avenant 2, § 10) : poussée native pour une page de détail, fondu pour ce qui se pose par-dessus ou remplace un parcours.

/**
 * Poussée native par défaut (« default » : glissé de la plateforme, retour au geste) : détail d'un cours,
 * d'une séance, d'une question, d'une offre. Fondu court (200 ms, charte) pour les écrans qui ne sont
 * pas une page de plus : les onglets (racine), le scanner qui se pose par-dessus eux, et les parcours
 * de connexion qui se remplacent l'un l'autre.
 */
export const ECRANS_EN_FONDU = ['(onglets)', 'scanner', 'connexion', 'installation', 'changer-mot-de-passe', 'mot-de-passe-oublie', 'reinitialiser-mot-de-passe'];

/**
 * Écrans empilés : retour en glissant (essai MOB-01, correctif 4).
 * iOS : le geste natif part du bord quand gestureEnabled est vrai. Il ne quitte pas
 * l'application : la pile ne dépile pas son premier écran, et les onglets sont en fondu.
 * Android : expo-router 58 force ce drapeau à false dans NativeStackView (react-native-screens
 * 4.31 le marque iOS seul, et rien ne lit le drapeau côté Android). Le geste de l'appareil
 * et son bouton retour restent, eux, ceux du système.
 */
export const OPTIONS_PILE = { headerShown: false, animation: 'default', gestureEnabled: true };
export const OPTIONS_FONDU = { animation: 'fade', gestureEnabled: false };
