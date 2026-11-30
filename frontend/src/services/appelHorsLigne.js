/** Cycle de vie web des préparations et des lots scellés, entre IndexedDB et l’API. */
import { request } from './api';
import { appareilLocal, ecrireAppelLocal, lireAppelsLocaux, MARQUEUR_APPELS, purgerCompteLocal } from './appelHorsLigneStockage';
import { chiffrerAppel, cleEncoreValide, creerHorloge, dechiffrerAppel, importerCleAppel, mesurerSaisie } from './appelHorsLigneChiffrement';

export const EVENEMENT_APPELS = 'planner:appels-hors-ligne';
const EVENEMENT_STOCKAGE = `${MARQUEUR_APPELS}.changement`;
const EVENEMENT_DECONNEXION = `${MARQUEUR_APPELS}.deconnexion`;
const cles = new Map();
const envois = new Map();
let generation = 0;
let sessionVerrouillee = false;

const route = (id, action) => `/presences/seances/${encodeURIComponent(id)}/hors-ligne/${action}`;
const poster = (id, action, body) => request(route(id, action), { method: 'POST', body });
export const disponibiliteAppelHorsLigne = () => request(route(0, 'disponible'));
export const stockageCompatible = () => Boolean(globalThis.crypto?.subtle && globalThis.indexedDB);
const erreurCode = (code) => Object.assign(new Error(code), { code });
export const codeAppel = (erreur) => erreur?.response?.data?.code ?? erreur?.code;

const informer = () => window.dispatchEvent(new Event(EVENEMENT_APPELS));
const diffuser = (nom, valeur) => {
  try { localStorage.setItem(nom, `${valeur}:${crypto.randomUUID()}`); } catch { /* Le stockage durable a déjà son propre résultat. */ }
};

const sauver = async (avant, suivante) => {
  const sauve = await ecrireAppelLocal(avant?.cleLocale ?? suivante.cleLocale, avant?.version, suivante);
  if (!sauve) throw erreurCode('AUTRE_ONGLET');
  informer();
  diffuser(EVENEMENT_STOCKAGE, 'maj');
};

const estChiffre = (ligne) => Boolean(ligne.chiffre);
const tempsValide = (ligne, mur) => mur >= ligne.creeMur && mur < ligne.expireMur;
const compteLocal = (compte, id) => `${compte}/${id}`;
const droitRetire = (erreur) => codeAppel(erreur) === 'DROIT_RETIRE' || (erreur.status === 403 && !codeAppel(erreur));

const oublierCle = (repere) => {
  clearTimeout(cles.get(repere)?.minuterie);
  cles.delete(repere);
};

export const appelsDuCompte = async (compte) => {
  const mur = Date.now();
  const lignes = await lireAppelsLocaux();
  const valides = [];
  for (const ligne of lignes) {
    if (tempsValide(ligne, mur)) valides.push(ligne);
    else {
      oublierCle(ligne.repere);
      if (await ecrireAppelLocal(ligne.cleLocale, ligne.version, null)) informer();
    }
  }
  return valides.filter((ligne) => ligne.compte === compte);
};

const garderCle = async (repere, reponse, debut) => {
  const cle = await importerCleAppel(reponse.cle);
  const horloge = creerHorloge(reponse.serveur_le, reponse.repere_le, reponse.session_expire_le, reponse.expire_le);
  if (generation !== debut || !cleEncoreValide(horloge)) throw erreurCode('SESSION');
  oublierCle(repere);
  const minuterie = setTimeout(() => {
    oublierCle(repere);
    informer();
  }, horloge.fin - horloge.serveur);
  const enMemoire = { cle, horloge, minuterie };
  cles.set(repere, enMemoire);
  return enMemoire;
};

const lireCle = (repere) => {
  const enMemoire = cles.get(repere);
  if (enMemoire && cleEncoreValide(enMemoire.horloge)) return enMemoire;
  oublierCle(repere);
  return null;
};

export const verrouillerAppels = () => {
  generation++;
  for (const repere of cles.keys()) oublierCle(repere);
  informer();
};

const signalerSession = () => {
  if (sessionVerrouillee) return;
  sessionVerrouillee = true;
  verrouillerAppels();
  window.dispatchEvent(new Event('auth:session-appel-expiree'));
};

const terminerLocalement = async (ligne, etat, info = {}) => {
  const { cleLocale, compte, id, creeMur, expireMur } = ligne;
  oublierCle(ligne.repere);
  await sauver(ligne, { cleLocale, compte, id, creeMur, expireMur, version: crypto.randomUUID(), etat, ...info });
};

export const ouvrirBrouillon = async (ligne, enLigne = false) => {
  if (!estChiffre(ligne) || sessionVerrouillee) return null;
  const debut = generation;
  let enMemoire = lireCle(ligne.repere);
  if (!enMemoire || enLigne) {
    if (!navigator.onLine) return null;
    try {
      const { compte, appareil, repere } = ligne;
      const reponse = await poster(ligne.id, 'deverrouiller', { compte, appareil, repere });
      enMemoire = await garderCle(ligne.repere, reponse, debut);
    } catch (erreur) {
      if (generation !== debut) return null;
      const code = codeAppel(erreur);
      if (droitRetire(erreur)) await terminerLocalement(ligne, 'refuse', { code: 'DROIT_RETIRE' });
      else if (code === 'REPERE_INDISPONIBLE') await terminerLocalement(ligne, 'refuse', { code });
      if (erreur.status === 401) signalerSession();
      return erreur.isConnectionError && lireCle(ligne.repere) ? ouvrirBrouillon(ligne) : null;
    }
  }
  const donnees = await dechiffrerAppel(enMemoire.cle, ligne);
  return generation === debut && lireCle(ligne.repere) ? donnees : null;
};

export const preparerAppel = async (compte, id) => {
  if (sessionVerrouillee) throw erreurCode('SESSION');
  const debut = generation;
  localStorage.setItem(MARQUEUR_APPELS, '1');
  const precedent = (await appelsDuCompte(compte)).find((ligne) => ligne.id === id);
  if (precedent && estChiffre(precedent)) throw erreurCode('AUTRE_ONGLET');
  const appareil = await appareilLocal();
  const reponse = await poster(id, 'preparer', { compte, appareil });
  const { cle, horloge } = await garderCle(reponse.repere, reponse, debut);
  const { repere, expire_le, seance, attendus, fuseau } = reponse;
  const ligne = {
    cleLocale: compteLocal(compte, id), compte, id, appareil, repere, creeMur: horloge.mur,
    expireMur: horloge.mur + expire_le - horloge.serveur, version: crypto.randomUUID(), etat: 'brouillon',
  };
  const secret = await chiffrerAppel(cle, ligne, { seance, attendus, fuseau, choix: {} });
  if (generation !== debut || !lireCle(repere)) throw erreurCode('SESSION');
  await sauver(precedent, { ...ligne, ...secret });
};

export const abandonnerAppel = async (ligne) => {
  oublierCle(ligne.repere);
  await sauver(ligne, null);
};

/** La coche ou le scellement n’est visible qu’après validation de la transaction locale. */
export const enregistrerChoix = async (ligne, donnees, etudiant, statut) => {
  const enMemoire = lireCle(ligne.repere);
  if (!enMemoire) throw erreurCode('SESSION');
  const mesure = mesurerSaisie(enMemoire.horloge, donnees.seance.date, donnees.fuseau);
  if (!mesure) throw erreurCode('HEURE_INCOHERENTE');
  const suivante = { ...ligne, version: crypto.randomUUID() };
  const choix = { ...donnees.choix };
  let lot;
  if (etudiant !== undefined) {
    choix[etudiant] = { id: etudiant, statut, ...mesure };
  } else {
    const valeurs = Object.values(choix);
    if (valeurs.length !== donnees.attendus.length) throw erreurCode('LOT_INCOMPLET');
    if (valeurs.some((c) => c.declare > mesure.declare || c.ecoule > mesure.ecoule)) throw erreurCode('HEURE_INCOHERENTE');
    lot = { lot: crypto.randomUUID(), fin: mesure, choix: valeurs };
    suivante.etat = 'attente';
  }
  const secret = await chiffrerAppel(enMemoire.cle, suivante, { ...donnees, choix, lot });
  if (!lireCle(ligne.repere)) throw erreurCode('SESSION');
  await sauver(ligne, { ...suivante, ...secret });
};

export const envoyerAppel = (ligne) => {
  if (ligne.etat !== 'attente' || !navigator.onLine) return;
  if (envois.has(ligne.cleLocale)) return envois.get(ligne.cleLocale);
  const debut = generation;
  const envoi = (async () => {
    const donnees = await ouvrirBrouillon(ligne);
    if (!donnees || generation !== debut) return;
    let resultat;
    try {
      const { compte, appareil, repere } = ligne;
      resultat = await poster(ligne.id, 'envoyer', { compte, appareil, repere, ...donnees.lot });
    } catch (erreur) {
      if (generation !== debut) return;
      const code = codeAppel(erreur);
      if (droitRetire(erreur)) await terminerLocalement(ligne, 'refuse', { code: 'DROIT_RETIRE' });
      else if (code === 'REPERE_INDISPONIBLE' || code === 'DELAI_DEPASSE') await terminerLocalement(ligne, 'refuse', { code });
      else if (erreur.status === 401) signalerSession();
      else if (['APPEL_MODIFIE', 'HEURE_INCOHERENTE', 'LOT_INCOMPLET', 'LOT_INVALIDE', 'LOT_REUTILISE'].includes(code)) {
        const refuse = { ...ligne, etat: 'refuse', code, version: crypto.randomUUID() };
        const cle = lireCle(ligne.repere)?.cle;
        if (cle) await sauver(ligne, { ...refuse, ...await chiffrerAppel(cle, refuse, donnees) });
      }
      return;
    }
    if (generation === debut) {
      const { recu_le, termine_declare_le, provenance } = resultat;
      await terminerLocalement(ligne, 'envoye', { recu_le, termine_declare_le, provenance, fuseau: donnees.fuseau });
    }
  })().finally(() => envois.delete(ligne.cleLocale));
  envois.set(ligne.cleLocale, envoi);
  return envoi;
};

export async function quitterAppels(compte, confirmer) {
  const lignes = await appelsDuCompte(compte);
  if (lignes.some(estChiffre) && !confirmer()) return false;
  sessionVerrouillee = true;
  verrouillerAppels();
  diffuser(EVENEMENT_DECONNEXION, compte);
  await purgerCompteLocal(compte);
  return true;
}

export function suivreAppels(compte) {
  sessionVerrouillee = false;
  let actif = true;
  let travail;
  const reveiller = (verifierDroits = false) => {
    if (travail || !actif) return;
    const nombreCles = cles.size;
    for (const repere of cles.keys()) lireCle(repere);
    travail = (async () => {
      for (const ligne of await appelsDuCompte(compte)) {
        if (!actif || !navigator.onLine) break;
        try {
          if (verifierDroits && estChiffre(ligne) && !await ouvrirBrouillon(ligne, true)) continue;
          if (ligne.etat === 'attente') await envoyerAppel(ligne);
        } catch { /* Une écriture concurrente sera relue au prochain passage. */ }
      }
    })().catch(() => {}).finally(() => { travail = null; });
    if (cles.size !== nombreCles) informer();
  };
  const contact = () => reveiller(true);
  const modification = () => reveiller();
  const reprise = () => { if (!document.hidden) contact(); };
  const autreOnglet = (evenement) => {
    if (evenement.key === EVENEMENT_DECONNEXION && evenement.newValue?.startsWith(`${compte}:`)) {
      actif = false;
      verrouillerAppels();
      window.dispatchEvent(new Event('auth:deconnexion-distante'));
    }
    if (evenement.key === EVENEMENT_STOCKAGE) informer();
  };
  window.addEventListener('storage', autreOnglet);
  window.addEventListener('online', contact);
  window.addEventListener('pageshow', contact);
  window.addEventListener(EVENEMENT_APPELS, modification);
  document.addEventListener('visibilitychange', reprise);
  const minuterie = setInterval(reveiller, 15_000);
  contact();
  return () => {
    actif = false;
    clearInterval(minuterie);
    window.removeEventListener('storage', autreOnglet);
    window.removeEventListener('online', contact);
    window.removeEventListener('pageshow', contact);
    window.removeEventListener(EVENEMENT_APPELS, modification);
    document.removeEventListener('visibilitychange', reprise);
    verrouillerAppels();
  };
}
