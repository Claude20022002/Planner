/**
 * Jetons de la charte pour l'application web et le mobile (UIX-10a). Source : jetons.json, la même
 * que celle du CSS du site et du guide (shared/charte/README.md). Import simple du JSON, comme
 * shared/tokens.js : Vite, Metro et Jest l'acceptent. Le web le lit depuis
 * UIX-10b, le mobile le lira en UIX-10d.
 *
 *   charte       la source telle quelle (version, familles, paires, interdites)
 *   couleurs     « nom → #RRGGBB » du clair ; le fond du sombre est couleurs.ecran
 *   sombre       « nom → #RRGGBB » propres au sombre ; l'action du sombre est couleurs['bleu-clair']
 *   applications « nom → #RRGGBB » : teinte de chaque application (app-<id>) et son ton foncé
 *                (app-<id>-fonce), pour les logos de shared/icones/ (VIT-09a)
 *   typographie, espaces, rayons, ombres, mouvement : « nom → valeur » (mouvement['courbe-tableau']
 *                est un tableau, pour Motion et Reanimated)
 *   statuts      « statut-<clé> » (texte) et « statut-<clé>-fond » des séances, écrans clairs
 *   lignes       « ligne-1 » à « ligne-6 » et « ligne-inconnue » : couleurs de ligne des filières
 *   panneau      ce qui est propre au panneau des départs (charnière, joint, lampes, pas-volet) ; son
 *                fond, ses cases et ses lettres sont couleurs.ecran et les jetons du sombre
 *   scene        couleurs propres de la scène des jeux (collines, nuages, texte atténué) ; son ciel est
 *                couleurs['bleu-nuit'] et son texte couleurs.blanc (MOB-15b)
 */
import charte from './jetons.json';

const valeurs = (famille) => Object.freeze(
    Object.fromEntries(Object.entries(charte.familles[famille]).map(([nom, jeton]) => [nom, jeton.valeur])),
);

export { charte };
export const couleurs = valeurs('couleurs');
export const sombre = valeurs('sombre');
export const applications = valeurs('applications');
export const typographie = valeurs('typographie');
export const espaces = valeurs('espaces');
export const rayons = valeurs('rayons');
export const ombres = valeurs('ombres');
export const mouvement = valeurs('mouvement');
export const statuts = valeurs('statuts');
export const lignes = valeurs('lignes');
export const panneau = valeurs('panneau');
export const scene = valeurs('scene');
