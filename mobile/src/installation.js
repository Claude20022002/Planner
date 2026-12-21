import * as SecureStore from 'expo-secure-store';
import { renouvelerIdentifiantInstallation, sessionOuverte } from './api/client';
import { viderCache } from './cache';
import { ADRESSE_PROPOSEE, definirOrigine, origine } from './config';
import { oublierIdentite } from './ecole';

/**
 * Installation choisie par l'utilisateur (MOB-07) : un serveur Planner, c'est-à-dire une origine
 * HTTPS (https://planner.exemple.org). L'adresse saisie est réduite à son origine, puis vérifiée
 * sur GET /api/etablissement (public : rien d'autre ne part, ni jeton ni identifiant) avant que
 * l'utilisateur la confirme. L'origine choisie est gardée dans le trousseau ; sans elle, c'est
 * l'adresse proposée par la construction qui sert (config.js). On ne change d'installation que
 * déconnecté (question 5 du plan).
 */

const CLE = 'iplanner.origine';
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export const DELAI_VERIFICATION_MS = 10_000;

const SCHEMA = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)/i;
const NOM_HOTE = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
const PORT_PAR_DEFAUT = { https: '443', http: '80' };

/**
 * Adresse saisie → { origine } ou { erreur: 'vide' | 'http' | 'invalide' }. Saisie tolérante :
 * sans schéma, https:// est ajouté ; le chemin, la requête, le fragment et tout « nom@ » sont
 * retirés. http:// n'est accepté qu'en développement.
 */
export const normaliserAdresse = (texte, { developpement = __DEV__ } = {}) => {
  const saisie = typeof texte === 'string' ? texte.trim() : '';
  if (!saisie) return { erreur: 'vide' };
  const morceaux = SCHEMA.exec(/^[a-z][a-z0-9+.-]*:\/\//i.test(saisie) ? saisie : `https://${saisie}`);
  if (!morceaux) return { erreur: 'invalide' };
  const schema = morceaux[1].toLowerCase();
  if (schema !== 'https' && schema !== 'http') return { erreur: 'invalide' };
  const hotePort = morceaux[2].slice(morceaux[2].lastIndexOf('@') + 1).toLowerCase();
  const [, hote, port] = /^([^:]+)(?::(\d{1,5}))?$/.exec(hotePort) ?? [];
  if (!hote || !NOM_HOTE.test(hote) || (port !== undefined && (Number(port) < 1 || Number(port) > 65535))) return { erreur: 'invalide' };
  if (schema === 'http' && !developpement) return { erreur: 'http' };
  const suffixe = port === undefined || port === PORT_PAR_DEFAUT[schema] ? '' : `:${Number(port)}`;
  return { origine: `${schema}://${hote}${suffixe}` };
};

/**
 * Vérifie qu'une origine est une installation Planner : { nom, logo, identite }, ou
 * { erreur: 'pas-planner' | 'injoignable' }. Aucun jeton, aucun cookie, aucun identifiant d'appareil.
 * Une réponse venue d'une autre origine (redirection) est refusée : l'écran de confirmation
 * montrerait le nom d'une école alors que c'est l'origine saisie qui serait enregistrée.
 */
export const verifierInstallation = async (origineSaisie, lire = fetch, delaiMs = DELAI_VERIFICATION_MS) => {
  const controle = new AbortController();
  const minuterie = setTimeout(() => controle.abort(), delaiMs);
  try {
    const reponse = await lire(`${origineSaisie}/api/etablissement`, { headers: { Accept: 'application/json' }, credentials: 'omit', signal: controle.signal });
    // URL finale : origine comparée par normaliserAdresse (URL.origin manque dans React Native)
    if (reponse.url && normaliserAdresse(reponse.url, { developpement: true }).origine !== origineSaisie) return { erreur: 'pas-planner' };
    if (reponse.status >= 500) return { erreur: 'injoignable' };
    let identite = null;
    try {
      identite = reponse.ok ? await reponse.json() : null;
    } catch (erreur) {
      if (controle.signal.aborted) throw erreur;
    }
    if (typeof identite?.nom !== 'string' || !identite.nom.trim()) return { erreur: 'pas-planner' };
    const version = identite.logo?.version;
    const logo = version !== undefined && version !== null ? `${origineSaisie}/api/etablissement/logo?v=${encodeURIComponent(version)}` : null;
    return { nom: identite.nom, logo, identite };
  } catch {
    return { erreur: 'injoignable' };
  } finally {
    clearTimeout(minuterie);
  }
};

/** Au démarrage : l'installation choisie, sinon l'adresse proposée ; rend l'origine, ou null. */
export const lireInstallation = async () => {
  let enregistree = null;
  try {
    enregistree = await SecureStore.getItemAsync(CLE, OPTIONS);
  } catch {
    enregistree = null;
  }
  // Une valeur abîmée, ou http:// hors développement, est ignorée
  const courante = (enregistree && normaliserAdresse(enregistree).origine) || ADRESSE_PROPOSEE;
  definirOrigine(courante);
  return courante;
};

const exigerDeconnexion = () => {
  if (sessionOuverte()) throw new Error("Session ouverte : déconnectez-vous avant de changer d'installation");
};

/**
 * Enregistre l'installation confirmée par l'utilisateur, déconnecté. Si elle change, le cache,
 * l'identité de l'ancienne école et l'identifiant d'appareil sont effacés avant que la nouvelle
 * origine serve.
 */
export const choisirInstallation = async (adresse) => {
  exigerDeconnexion();
  const { origine: choisie, erreur } = normaliserAdresse(adresse);
  if (erreur) throw new Error(`Adresse refusée : ${erreur}`);
  if (choisie !== origine()) await Promise.all([viderCache(), oublierIdentite(), renouvelerIdentifiantInstallation()]);
  await SecureStore.setItemAsync(CLE, choisie, OPTIONS);
  definirOrigine(choisie);
  return choisie;
};

/** Domaine montré à l'écran : l'origine sans https:// (http://, en développement, reste visible). */
export const domaineDe = (adresse) => (adresse ? adresse.replace(/^https:\/\//, '') : '');

/**
 * Écran de l'adresse ouvert avec une session (lien iplanner://installation, question 8) : 'retour'
 * si le lien ne demande rien de nouveau (même installation, aucune adresse, adresse invalide),
 * 'refus' s'il désigne une autre installation. Jamais de bascule.
 */
export const issueEnSession = (lien, courante) => {
  const demandee = normaliserAdresse(lien).origine;
  return !demandee || demandee === courante ? 'retour' : 'refus';
};

/** Oublie l'installation choisie : plus aucune origine jusqu'au prochain choix. */
export const oublierInstallation = async () => {
  exigerDeconnexion();
  await SecureStore.deleteItemAsync(CLE, OPTIONS);
  definirOrigine(null);
};
