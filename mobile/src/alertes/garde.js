// Rôle : garder le dernier fil des alertes sur le téléphone (lot 13q) pour le lire hors réseau, avec la phrase « Hors connexion. Mis à jour … » ; effacé avec le reste du cache à la déconnexion.
import { ecrireCache, lireCache } from '../cache';
import { heure, jour } from '../quand';
import { ecartJours } from './dates';
import { textesAlertes } from './liste';

/** Ce que la copie garde au plus : une copie reste petite pour AsyncStorage */
export const ALERTES_GARDEES = 100;
export const SIGNES_ANNONCE = 280;

/** Une copie par compte */
export const cleFil = (idUser) => `alertes-${idUser}`;

const dateDe = (a) => {
  const d = new Date(a.date_envoi ?? a.createdAt ?? a.date_creation ?? NaN);
  return Number.isNaN(d.getTime()) ? -Infinity : d.getTime();
};

/** Les seuls champs que lit `fil.js`, les plus récentes d'abord */
const reduireAlertes = (alertes) =>
  (Array.isArray(alertes) ? alertes : [])
    .filter((a) => a && a.id_notification != null)
    .sort((a, b) => dateDe(b) - dateDe(a))
    .slice(0, ALERTES_GARDEES)
    .map(({ id_notification, titre, message, lien, lue, type_notification, date_envoi, createdAt, date_creation }) => (
      { id_notification, titre, message, lien, lue, type_notification, date_envoi, createdAt, date_creation }
    ));

const reduireAnnonces = (annonces) =>
  (Array.isArray(annonces) ? annonces : [])
    .filter((a) => a && a.id != null)
    .map(({ id, titre, corps, date, lu_le }) => ({ id, titre, corps: String(corps ?? '').slice(0, SIGNES_ANNONCE), date, lu_le }));

/**
 * Garde le fil qui vient d'être lu. `annonces` est la réponse `{ annonces }`, ou null si leur lecture a échoué :
 * la copie garde alors les annonces d'avant, plutôt que de les perdre. Ne lève jamais.
 */
export const garderFil = async (idUser, { alertes, annonces }) => {
  const anciennes = annonces ? null : (await lireCache(cleFil(idUser)))?.donnees?.annonces;
  await ecrireCache(cleFil(idUser), {
    alertes: reduireAlertes(alertes),
    annonces: annonces ? reduireAnnonces(annonces.annonces) : Array.isArray(anciennes) ? anciennes : [],
  });
};

/** `{ alertes, annonces: { annonces }, le }` (`le` : date ISO de la copie), ou null : rien de gardé, ou copie illisible */
export const lireFilGarde = async (idUser) => {
  const copie = await lireCache(cleFil(idUser));
  const donnees = copie?.donnees;
  if (!donnees || !Array.isArray(donnees.alertes) || !Array.isArray(donnees.annonces)) return null;
  return { alertes: donnees.alertes, annonces: { annonces: donnees.annonces }, le: copie.le };
};

/** « Hors connexion. Mis à jour à 18 h 40. » ; avec « hier » ou le jour quand la copie n'est pas d'aujourd'hui. */
export const phraseCopie = (le, maintenant, langue) => {
  const tx = textesAlertes(langue).copie;
  const date = new Date(le);
  const ecart = ecartJours(date, maintenant);
  const modele = ecart <= 0 ? tx.aujourdhui : ecart === 1 ? tx.hier : tx.jour;
  return modele.replace('{{heure}}', heure(date, langue)).replace('{{jour}}', jour(date, langue, { day: 'numeric', month: 'long' }));
};
