import AsyncStorage from '@react-native-async-storage/async-storage';
import { configurerHorloge } from '../../shared/dates.js';
import { apiPlanner, origine } from './config';

/**
 * Identité de l'école (D-21, lots ME-1 et ME-11) : nom, nom court, nom du produit, couleurs,
 * logo, lus sur le serveur de l'école (GET /api/etablissement) au lancement de l'application.
 * Le téléphone en garde une copie : l'application s'ouvre tout de suite aux couleurs de l'école,
 * même sans réseau, et la copie se met à jour en arrière-plan pour le lancement suivant.
 * La copie n'est pas effacée à la déconnexion : elle ne contient rien de personnel.
 */

const CLE = 'planner.ecole';
// Premier lancement : l'application attend le serveur au plus ce temps, puis s'ouvre en Planner
const ATTENTE_MAX_MS = 2500;

export const IDENTITE_PLANNER = { nom: 'Planner', nom_court: 'Planner', produit: 'Planner', couleur_principale: null, couleur_accent: null, logo: null };

let courante = IDENTITE_PLANNER;

const lireCopie = async () => {
  try {
    const copie = JSON.parse((await AsyncStorage.getItem(CLE)) || 'null');
    return copie?.nom_court ? copie : null;
  } catch {
    return null;
  }
};

const lireServeur = async (lire = fetch) => {
  if (!origine()) return null;
  const controle = new AbortController();
  const minuterie = setTimeout(() => controle.abort(), ATTENTE_MAX_MS);
  try {
    const reponse = await lire(`${apiPlanner()}/etablissement`, { signal: controle.signal });
    return reponse.ok ? await reponse.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(minuterie);
  }
};

/** Identité de ce lancement : la copie du téléphone, sinon la réponse du serveur, sinon Planner. */
export const chargerIdentite = async (lire = fetch) => {
  const copie = await lireCopie();
  const relecture = lireServeur(lire).then(async (lue) => {
    if (lue) await AsyncStorage.setItem(CLE, JSON.stringify(lue)).catch(() => {});
    // L'horloge fraîche du serveur remplace celle de la copie dès qu'elle arrive (M-10)
    if (lue) configurerHorloge(lue.horloge);
    return lue;
  });
  courante = copie ?? (await relecture) ?? IDENTITE_PLANNER;
  // L'heure de l'école, rendue par le serveur avec l'identité : jamais le fuseau du téléphone (M-10).
  // Sans réseau, celle de la copie ; sans copie non plus, le décalage du téléphone (shared/dates.js)
  if (copie) configurerHorloge(copie.horloge);
  return courante;
};

/** Changement d'installation (MOB-07) : la copie de l'ancienne école est effacée. */
export const oublierIdentite = async () => {
  courante = IDENTITE_PLANNER;
  await AsyncStorage.removeItem(CLE).catch(() => {});
};

/**
 * Installation confirmée (MOB-07) : l'identité lue à la vérification devient celle de l'application
 * et sa copie, sans relire le serveur. Les couleurs suivent au lancement suivant (feuilles de styles
 * créées une fois par thème).
 */
export const adopterIdentite = async (identite) => {
  // Le nom court manque à une réponse ancienne : le nom le remplace (la copie l'exige)
  courante = { ...IDENTITE_PLANNER, nom_court: identite.nom, ...identite };
  configurerHorloge(courante.horloge);
  await AsyncStorage.setItem(CLE, JSON.stringify(courante)).catch(() => {});
  return courante;
};

/** Identité chargée au lancement. */
export const identiteEcole = () => courante;

/**
 * Ce que montre le badge de l'école en haut des onglets (§ 10, question 44) : son nom court et son logo,
 * tels que le serveur les donne. Sans identité reçue (Planner seul, serveur injoignable au premier
 * lancement), rien : le badge ne devine pas une école. Retourne `{ nom, logo }` ou null.
 */
export const badgeEcole = (identite = courante) => {
  const nom = String(identite?.nom_court ?? '').trim();
  const logo = adresseLogo(identite);
  if (!nom || (identite === IDENTITE_PLANNER && !logo)) return null;
  return { nom, logo };
};

/**
 * Nom que montre l'ouverture au lancement : le nom complet que le serveur donne, ou son nom court ; rien
 * tant qu'aucune école n'est connue (Planner seul).
 */
export const nomOuverture = (identite = courante) => {
  if (identite === IDENTITE_PLANNER) return null;
  return String(identite?.nom || identite?.nom_court || '').trim() || null;
};

/** Adresse du logo de l'école, ou null (l'application affiche alors le nom seul). */
export const adresseLogo = (identite = courante) => (identite.logo ? `${apiPlanner()}/etablissement/logo?v=${identite.logo.version}` : null);

/*
 * Taille du logo dans l'en-tête (chef, 9 déc. : « trop petit » dans un carré de 20 px) : hauteur fixe,
 * largeur selon les proportions de l'image, plafonnée pour un logo très allongé (32 px : « trop grand »).
 */
export const HAUTEUR_LOGO = 24;
export const LARGEUR_MAX_LOGO = 110;
export const largeurLogo = (largeur, hauteur) =>
  largeur > 0 && hauteur > 0 ? Math.min(LARGEUR_MAX_LOGO, Math.round((HAUTEUR_LOGO * largeur) / hauteur)) : HAUTEUR_LOGO;
