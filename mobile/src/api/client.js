import { ADRESSE_PROPOSEE, apiPlanner, configurationSure, origine } from '../config';
import { effacerJetons, enregistrerJetons, lireIdentifiantInstallation, lireJetons, oublierIdentifiantInstallation } from '../auth/stockage';
import { direFinDeSession } from './finSession';

/**
 * Client HTTP de l'application : jeton d'accès de Planner en Bearer, en-tête X-Client: mobile
 * (Planner renvoie alors ses jetons dans le corps), et X-Appareil, l'identifiant de l'installation
 * (appel par QR). Un jeton expiré est renouvelé une seule fois (une seule requête de renouvellement
 * même si plusieurs appels échouent en même temps) ; si le renouvellement échoue, la session est
 * perdue et l'application revient à la connexion. Les jetons ne partent que vers l'installation qui
 * les a émis (MOB-07) : venus d'une autre, ils sont effacés sans être envoyés.
 */

export class ErreurApi extends Error {
  constructor(statut, message, code) {
    super(message || `Erreur ${statut}`);
    this.statut = statut;
    this.code = code;
  }
}

const CODES_RENOUVELLEMENT = new Set(['TOKEN_EXPIRED', 'TOKEN_MISSING', 'TOKEN_INVALID']);
const DELAI_MS = 15_000;

let jetons = null;
let renouvellementEnCours = null;
let surSessionPerdue = () => {};
let installation = null;
// Avance à chaque fin de session : une réponse demandée avant n'est plus rendue à personne
let session = 0;

// Lu une fois ; sans trousseau disponible, l'en-tête est simplement absent
const identifiantInstallation = () => (installation ??= lireIdentifiantInstallation().catch(() => null));

/** Changement d'installation : l'identifiant suivant est tiré à nouveau (MOB-07, question 6). */
export const renouvelerIdentifiantInstallation = async () => {
  installation = null;
  await oublierIdentifiantInstallation();
};

// Les jetons, seulement s'ils viennent de l'installation courante
const jetonsSurs = () => (jetons && jetons.origine === origine() ? jetons : null);

export const definirSurSessionPerdue = (rappel) => {
  surSessionPerdue = rappel;
};

export const definirJetons = async (nouveaux) => {
  jetons = nouveaux ? { ...nouveaux, origine: nouveaux.origine ?? origine() } : null;
  if (!jetons) {
    session += 1;
    direFinDeSession();
  }
  if (jetons) await enregistrerJetons(jetons);
  else await effacerJetons();
};

export const chargerJetons = async () => {
  const lus = await lireJetons();
  // Session ouverte avant MOB-07 (jetons sans origine) : rattachée à l'adresse de la construction
  if (lus && !lus.origine && ADRESSE_PROPOSEE && origine() === ADRESSE_PROPOSEE) await definirJetons({ ...lus, origine: ADRESSE_PROPOSEE });
  // Jetons d'une autre installation : effacés sans être envoyés
  else if (lus && lus.origine !== origine()) await definirJetons(null);
  else jetons = lus;
  return jetons;
};

export const jetonsCourants = () => jetonsSurs();

/** Une session est-elle gardée sur le téléphone, quelle que soit son installation ? */
export const sessionOuverte = () => Boolean(jetons);

/** En-têtes d'une image ou d'un fichier lu hors de fetch (composant Image, téléchargement) */
export const entetesAuthentifies = () => ({ 'X-Client': 'mobile', ...(jetonsSurs()?.acces ? { Authorization: `Bearer ${jetonsSurs().acces}` } : {}) });

/** `signal` : l'appelant peut arrêter la requête, en plus du délai d'attente. */
const appeler = async (url, { method = 'GET', body, auth = true, signal } = {}) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  const surs = jetonsSurs();
  const appareil = url.startsWith(`${apiPlanner()}/`) ? await identifiantInstallation() : null;
  const controleur = new AbortController();
  const arreter = () => controleur.abort();
  const minuterie = setTimeout(arreter, DELAI_MS);
  signal?.addEventListener('abort', arreter);
  try {
    if (signal?.aborted) arreter();
    const reponse = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        'X-Client': 'mobile',
        ...(appareil ? { 'X-Appareil': appareil } : {}),
        // Formulaire avec fichier (photo) : le type multipart et sa limite sont posés par fetch
        ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && surs?.acces ? { Authorization: `Bearer ${surs.acces}` } : {}),
      },
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controleur.signal,
    });
    const texte = await reponse.text();
    let donnees = null;
    try {
      donnees = texte ? JSON.parse(texte) : null;
    } catch {
      donnees = null;
    }
    return { reponse, donnees };
  } catch {
    throw new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
  } finally {
    clearTimeout(minuterie);
    signal?.removeEventListener('abort', arreter);
  }
};

const sessionFermee = () => new ErreurApi(0, 'Session fermée', 'SESSION_FERMEE');

const renouveler = () => {
  renouvellementEnCours ??= (async () => {
    const demandee = session;
    try {
      const surs = jetonsSurs();
      if (!surs?.renouvellement) throw new Error('aucun jeton');
      const { reponse, donnees } = await appeler(`${apiPlanner()}/auth/refresh`, { method: 'POST', body: { refresh_token: surs.renouvellement }, auth: false });
      // Déconnexion entre-temps : ni ces jetons ni ce refus ne concernent la session suivante
      if (demandee !== session) throw sessionFermee();
      if (!reponse.ok || !donnees?.access_token) throw new Error('refus');
      await definirJetons({ acces: donnees.access_token, renouvellement: donnees.refresh_token });
      return true;
    } catch (erreur) {
      // Réseau coupé : on garde la session (le cache s'affiche) ; refus du serveur : session perdue
      if (erreur instanceof ErreurApi && ['RESEAU', 'SESSION_FERMEE'].includes(erreur.code)) throw erreur;
      await definirJetons(null);
      surSessionPerdue();
      return false;
    } finally {
      renouvellementEnCours = null;
    }
  })();
  return renouvellementEnCours;
};

/**
 * Pour les téléchargements hors `planner` (reprise d'un fichier d'événement, avenant 6, lot 13i) : vrai si
 * le jeton a été renouvelé. Le verrou garde un seul renouvellement à la fois.
 */
export const renouvelerJetons = () => renouveler().catch(() => false);

export const requete = async (base, chemin, options = {}) => {
  const demandee = session;
  let { reponse, donnees } = await appeler(`${base}${chemin}`, options);
  const aRenouveler = reponse.status === 401 && options.auth !== false && CODES_RENOUVELLEMENT.has(donnees?.code);
  if (aRenouveler && (await renouveler())) {
    if (demandee !== session) throw sessionFermee(); // jamais rejouée avec les jetons d'un autre compte
    ({ reponse, donnees } = await appeler(`${base}${chemin}`, options));
  }
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees?.message || donnees?.error, donnees?.code);
  if (options.auth !== false && demandee !== session) throw sessionFermee();
  return donnees;
};

export const planner = (chemin, options) => requete(apiPlanner(), chemin, options);
