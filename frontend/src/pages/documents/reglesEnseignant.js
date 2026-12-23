// Rôle : règles de saisie et d’impression des demandes de l’enseignant (MOB-23, lot 7a).
// Constantes recopiées : à remplacer par shared/catalogueDemandes.js à la réunion des branches.

import { aujourdhui, dansJours } from '../../../../shared/dates.js';

export const CODES_ENSEIGNANT = Object.freeze(['attestation_travail', 'demande_libre']);
export const TEXTE_LIBRE_MAX = 300;
export const PERIODE_JOURS_MAX = 366;
export const PDF_MAX = 20 * 1024 * 1024;
export const DROIT_LIRE_ENSEIGNANT = 'documents.enseignants.demandes.lire';
export const DROIT_TRAITER_ENSEIGNANT = 'documents.enseignants.demandes.traiter';
export const LANGUES_DOCUMENT = Object.freeze(['fr', 'en']);

const FORME_DATE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const jourUtc = (valeur) => {
  if (!FORME_DATE.test(String(valeur ?? ''))) return null;
  const instant = Date.parse(`${valeur}T12:00:00Z`);
  return Number.isNaN(instant) ? null : instant;
};

/** Nombre de jours civils inclusifs, ou null si une date est illisible. */
export const joursInclusifs = (debut, fin) => {
  const a = jourUtc(debut);
  const b = jourUtc(fin);
  if (a == null || b == null) return null;
  return Math.round((b - a) / 86400000) + 1;
};

/** Dernier jour permis : la veille, dans le calendrier de l’école. */
export const veilleEcole = (maintenant) => dansJours(-1, maintenant);

/**
 * Contrôle local des deux dates. `code` vaut dates, ordre, veille ou duree.
 * Le serveur refuse encore selon son propre fuseau.
 */
export const periodeRefusee = (debut, fin, maintenant) => {
  if (!jourUtc(debut) || !jourUtc(fin)) return 'dates';
  if (debut > fin) return 'ordre';
  const veille = veilleEcole(maintenant);
  if (fin > veille || debut > veille) return 'veille';
  const jours = joursInclusifs(debut, fin);
  if (jours == null || jours > PERIODE_JOURS_MAX) return 'duree';
  return null;
};

export const texteLibreRefuse = (texte) => {
  const propre = String(texte ?? '').trim();
  if (!propre) return 'vide';
  if (propre.length > TEXTE_LIBRE_MAX) return 'tropLong';
  return null;
};

export const referenceCreation = () => crypto.randomUUID();

export const referenceValide = (valeur) => UUID_V4.test(String(valeur ?? ''));

/** Corps POST enseignant, ou null si la saisie est refusée. */
export const corpsDepotEnseignant = ({ code, debut, fin, texte, reference, maintenant } = {}) => {
  if (!referenceValide(reference)) return null;
  if (code === 'attestation_travail') {
    if (periodeRefusee(debut, fin, maintenant)) return null;
    return { code_catalogue: code, periode_debut: debut, periode_fin: fin, reference_creation: reference };
  }
  if (code === 'demande_libre') {
    if (texteLibreRefuse(texte)) return null;
    return { code_catalogue: code, texte: String(texte).trim(), reference_creation: reference };
  }
  return null;
};

export const depotOuvert = (catalogue) => catalogue?.creation_active !== false;

export const documentRevoque = (document) => document?.statut === 'revoque' || document?.statut_document === 'revoque';

export const impressionPermise = (document) => Boolean(document?.code) && !documentRevoque(document);

export const langueDocument = (valeur) => (valeur === 'en' ? 'en' : 'fr');

export const LIBELLES_IMPRESSION = Object.freeze({
  fr: {
    langue: 'fr',
    code: 'Code de vérification',
    delivreLe: 'Délivré le',
    signature: 'Signature et cachet de l’établissement',
    periode: 'Période du',
    periodeAu: 'au',
  },
  en: {
    langue: 'en',
    code: 'Verification code',
    delivreLe: 'Issued on',
    signature: 'Signature and school seal',
    periode: 'Period from',
    periodeAu: 'to',
  },
});

export const identiteTitulaire = (demande) => {
  const personne = demande?.enseignant ?? demande?.titulaire ?? demande?.demandeur ?? demande?.etudiant;
  if (!personne) return '';
  return [personne.prenom, personne.nom].filter(Boolean).join(' ');
};

export const aujourdhuiEcole = (maintenant) => aujourdhui(maintenant);
