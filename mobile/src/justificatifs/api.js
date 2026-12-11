// Rôle : les quatre routes de l'étudiant. Le dépôt part en corps brut, sans nom et sans file d'envoi.
import { File } from 'expo-file-system';
import { ErreurApi, entetesAuthentifies, planner } from '../api/client';
import { apiPlanner } from '../config';
import { PLAFOND, fonctionEteinte, idsDe } from './regles';

const DELAI_MS = 60_000;
const TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

const listeDe = (reponse) => (Array.isArray(reponse) ? reponse : reponse?.data ?? []);

/** Absences et leur état. `du` et `au` vides : la période par défaut du serveur. */
export const lireAbsences = async () => listeDe(await planner('/justificatifs/absences?du=&au='));

export const lireDepots = async () => listeDe(await planner('/justificatifs/mes'));

/**
 * Une seule lecture pour la tuile. 404 sans code : la tuile disparaît.
 * Tout autre résultat la laisse. Aucun second essai.
 */
export const sonderAbsences = async () => {
  try {
    await lireAbsences();
    return true;
  } catch (erreur) {
    return !fonctionEteinte(erreur);
  }
};

const refuserAvantEnvoi = (ids, fichier) => {
  if (ids.length > PLAFOND) {
    throw new ErreurApi(400, 'Un justificatif couvre 30 absences au plus', 'SEANCES_TROP_NOMBREUSES');
  }
  if (!ids.length || !fichier?.uri || !TYPES.has(fichier.mime)) {
    throw new ErreurApi(400, 'Choisissez les absences que ce justificatif couvre', 'SEANCES_INVALIDES');
  }
};

/** Corps brut, Content-Type du fichier. L'adresse ne porte que les numéros de séance. */
export const deposer = async (seances, fichier) => {
  const ids = idsDe(seances);
  refuserAvantEnvoi(ids, fichier);
  const contenu = new Uint8Array(await new File(fichier.uri).bytes());
  const url = `${apiPlanner()}/justificatifs?seances=${ids.join(',')}`;
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), DELAI_MS);
  try {
    const reponse = await fetch(url, {
      method: 'POST',
      headers: {
        ...entetesAuthentifies(),
        Accept: 'application/json',
        'Content-Type': fichier.mime,
      },
      body: contenu,
      signal: controleur.signal,
    });
    const texte = await reponse.text();
    let donnees = null;
    try {
      donnees = texte ? JSON.parse(texte) : null;
    } catch {
      donnees = null;
    }
    if (!reponse.ok) throw new ErreurApi(reponse.status, donnees?.message, donnees?.code);
    return donnees;
  } catch (erreur) {
    if (erreur instanceof ErreurApi) throw erreur;
    throw new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
  } finally {
    clearTimeout(minuterie);
  }
};

export const retirer = (id) => {
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErreurApi(404, 'Justificatif introuvable', 'JUSTIFICATIF_INTROUVABLE');
  }
  return planner(`/justificatifs/${numero}`, { method: 'DELETE' });
};
