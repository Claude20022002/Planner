// Rôle : liste partagée des notifications non lues (cloche, tuiles, icône). Relue au premier plan ; un module ouvert en marque les identifiants.
import { identifiantsDuModule, lotsIdentifiants, moduleDuChemin, totalNonLues } from './pastilles';

let liste = [];
let horsReseau = false;
let idCompte = null;
let cheminCourant = '/';
let moduleOuvert = null;
let marquePour = null;
let lecture = 0;
// Une réponse de non lues partie avant ce numéro est ignorée : elle écraserait un marquage déjà fait.
let serieMarquage = 0;
const abonnes = new Set();

const prevenir = () => { abonnes.forEach((abonne) => abonne()); };

/** Les modules lourds ne se chargent que lors d'une lecture : les tuiles n'importent pas le push. */
const charger = (idUser) => require('../api/donnees').chargerAlertes(idUser, { nonLues: true });
const marquerLot = (ids) => require('../api/donnees').marquerNotificationsLues(ids);
const lireCopie = () => require('../cache').lireCache('tableau');
const poserIcone = async (nombre) => {
  try {
    await require('../push').poserNombreIcone(nombre);
  } catch {
    // L'icône dépend du lanceur : les pastilles à l'écran restent.
  }
};

const poser = (alertes, coupe) => {
  liste = (Array.isArray(alertes) ? alertes : []).filter((a) => a && !a.lue);
  horsReseau = Boolean(coupe);
  prevenir();
};

const nonLuesDeLaCopie = async () => {
  const cache = await lireCopie();
  return (cache?.donnees?.alertes ?? []).filter((a) => a && !a.lue);
};

export const nonLuesCourantes = () => liste;
export const compteHorsReseau = () => horsReseau;

export const suivreNonLues = (abonne) => {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
};

/** Déconnexion : plus aucun nombre de l'ancien compte. */
export const viderNonLues = () => {
  lecture += 1;
  idCompte = null;
  cheminCourant = '/';
  moduleOuvert = null;
  marquePour = null;
  poser([], false);
};

const retirer = (ids) => {
  const ensemble = new Set(ids);
  const retirees = [];
  const reste = [];
  for (const alerte of liste) {
    if (ensemble.has(Number(alerte.id_notification))) retirees.push(alerte);
    else reste.push(alerte);
  }
  liste = reste;
  prevenir();
  return retirees;
};

const remettre = (alertes) => {
  const presents = new Set(liste.map((a) => Number(a.id_notification)));
  const ajoutees = alertes.filter((a) => !presents.has(Number(a.id_notification)));
  if (!ajoutees.length) return;
  liste = [...liste, ...ajoutees];
  prevenir();
};

/**
 * Marque les non lues de ce module. Hors réseau : rien n'est envoyé, la pastille reste.
 * Un échec, 404 compris, remet ces alertes et ne sort pas.
 * @returns {Promise<boolean>} vrai seulement si tous les lots sont passés
 */
export const marquerModule = async (module, { enLigne = true, envoyer = marquerLot } = {}) => {
  if (!module || !enLigne) return false;
  const ids = identifiantsDuModule(liste, module);
  if (!ids.length) return false;
  serieMarquage += 1;
  const retirees = retirer(ids);
  const parId = new Map(retirees.map((a) => [Number(a.id_notification), a]));
  const partis = [];
  try {
    for (const lot of lotsIdentifiants(ids)) {
      // Le lot parti reste retiré : un échec du suivant ne le remet pas.
      await envoyer(lot);
      partis.push(...lot);
    }
    await poserIcone(totalNonLues(liste));
    return true;
  } catch {
    const reussis = new Set(partis);
    remettre(ids.filter((id) => !reussis.has(id)).map((id) => parId.get(id)).filter(Boolean));
    await poserIcone(totalNonLues(liste));
    return false;
  }
};

/**
 * Une arrivée sur un module envoie ses identifiants, une fois.
 * Liste encore vide ou hors réseau : l'envoi attend la prochaine lecture, sans être consommé.
 */
export const arriverSurModule = async (chemin, { enLigne = true, envoyer } = {}) => {
  const module = moduleDuChemin(chemin);
  if (module !== moduleOuvert) {
    moduleOuvert = module;
    marquePour = null;
  }
  if (!module || marquePour === module || !enLigne) return;
  if (!identifiantsDuModule(liste, module).length) return;
  marquePour = module;
  await marquerModule(module, { enLigne: true, envoyer });
};

/** Chemin ouvert, retenu pour la lecture qui suit (la liste arrive souvent après l'écran). */
export const poserChemin = (chemin, options) => {
  cheminCourant = String(chemin ?? '');
  return arriverSurModule(cheminCourant, options);
};

/**
 * Relit `GET /non-lues`. La copie du tableau s'affiche tout de suite.
 * Hors réseau, elle reste et l'icône ne bouge pas. Une autre erreur laisse la liste telle quelle.
 */
export const relireNonLues = async (idUser) => {
  if (!idUser) {
    viderNonLues();
    await poserIcone(0);
    return;
  }
  const tour = ++lecture;
  const serie = serieMarquage;
  idCompte = idUser;
  const locales = await nonLuesDeLaCopie();
  if (tour !== lecture || serie !== serieMarquage) return;
  if (locales.length && liste.length === 0) poser(locales, false);
  try {
    const alertes = await charger(idUser);
    if (tour !== lecture || serie !== serieMarquage) return;
    poser(alertes, false);
    if (moduleDuChemin(cheminCourant)) await poserChemin(cheminCourant, { enLigne: true });
    if (tour !== lecture || serie !== serieMarquage) return;
    await poserIcone(totalNonLues(liste));
  } catch (erreur) {
    if (tour !== lecture || serie !== serieMarquage) return;
    const coupe = erreur?.code === 'RESEAU' || Number(erreur?.statut) === 0;
    if (coupe) poser(locales, true);
  }
};

/** Après un marquage réussi du fil ou d'une annonce. */
export const recalibrer = () => (idCompte ? relireNonLues(idCompte) : Promise.resolve());

/** Retire du compte les identifiants déjà marqués, et pose le nouveau total sur l'icône. */
export const retirerMarquees = (ids) => {
  retirer((Array.isArray(ids) ? ids : []).map(Number).filter((id) => Number.isInteger(id) && id > 0));
  return poserIcone(totalNonLues(liste));
};
