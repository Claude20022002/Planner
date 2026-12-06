/**
 * Interrupteur serveur des annonces qu'un enseignant écrit à ses groupes de cours (COU-12).
 * Seule la valeur « true » ouvre l'envoi. Une variable absente le laisse fermé.
 * À la mise en service, cette variable et ANNONCES_ENSEIGNANTS_ACTIVES dans shared/fonctions.js
 * sont vraies ensemble, puis le site est reconstruit. L'administration et les responsables de
 * filière ne passent pas par cet interrupteur. Tout le monde lit les annonces reçues.
 * Un interrupteur par école viendra avec D-04.
 */

/** Message rendu à un enseignant qui écrit à une classe alors que l'envoi est fermé. */
export const MESSAGE_CLASSES_FERMEES = "L'envoi d'annonces aux classes est indisponible pour le moment";

/**
 * Lu à chaque appel, et non au chargement du module, pour qu'un test puisse fermer puis rouvrir
 * l'envoi. Éteint par défaut : seule la valeur « true » l'ouvre.
 * @returns {boolean} vrai si les enseignants peuvent écrire à leurs classes
 */
export const annoncesEnseignantsActives = () => process.env.ANNONCES_ENSEIGNANTS_ACTIVES === "true";
