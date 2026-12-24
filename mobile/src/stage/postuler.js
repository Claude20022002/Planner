// Rôle : décider comment postuler à une offre, ouvrir le lien https ou le courriel, et effacer les anciennes offres gardées. Aucun écran.
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lienAutorise } from '../../../shared/offresStage.js';
import { PREFIXE } from '../cache';

export const CLE_GARDEES = `${PREFIXE}offres.gardees`;

const texte = (valeur) => (typeof valeur === 'string' ? valeur.trim() : '');

/** Le lien de candidature n'est proposé que s'il est en https. */
export const lienHttps = (offre) => {
  const lien = texte(offre?.lien_candidature);
  if (!lien || !lienAutorise(lien)) return null;
  try {
    return new URL(lien).protocol === 'https:' ? lien : null;
  } catch {
    return null;
  }
};

/** Objet du courriel : poste et entreprise, tels que l'offre les donne. */
export const sujetCandidature = (offre) => {
  const poste = texte(offre?.titre);
  const entreprise = texte(offre?.entreprise);
  if (poste && entreprise) return `Candidature : ${poste}, ${entreprise}`;
  if (poste) return `Candidature : ${poste}`;
  if (entreprise) return `Candidature : ${entreprise}`;
  return 'Candidature';
};

const adresseCourriel = (courriel, offre) =>
  `mailto:${courriel}?subject=${encodeURIComponent(sujetCandidature(offre))}`;

/**
 * Postuler : le lien https d'abord, sinon le courriel.
 * Rend { type, valeur, adresse } ou null s'il n'y a ni l'un ni l'autre.
 */
export const actionPostuler = (offre) => {
  const lien = lienHttps(offre);
  if (lien) return { type: 'lien', valeur: lien, adresse: lien };
  const courriel = texte(offre?.contact_email);
  return courriel ? { type: 'courriel', valeur: courriel, adresse: adresseCourriel(courriel, offre) } : null;
};

/** Ouvre le navigateur ou le courriel du téléphone. Une adresse hors https et mailto n'est pas ouverte. */
export const ouvrirPostulation = async (offre) => {
  const action = actionPostuler(offre);
  if (!action) return false;
  const https = action.type === 'lien' && action.adresse.startsWith('https://');
  const courriel = action.type === 'courriel' && action.adresse.startsWith('mailto:');
  if (!https && !courriel) return false;
  await Linking.openURL(action.adresse).catch(() => {});
  return true;
};

/** Efface la clé locale des offres gardées, au premier lancement après leur retrait. */
export const effacerOffresGardees = async () => {
  try {
    await AsyncStorage.removeItem(CLE_GARDEES);
  } catch {
    // Stockage indisponible : la clé ne sert plus, l'écran continue
  }
};
