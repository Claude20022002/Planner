// Rôle : lectures et écriture de la fiche enseignant, des enseignants d'un cours, des annonces du cours et du CV (MOB-22).
import { File } from 'expo-file-system';
import { fetch as demanderFlux } from 'expo/fetch';
import * as Sharing from 'expo-sharing';
import { dossierApercu } from '../apercu/dossier';
import { apiPlanner, configurationSure } from '../config';
import { entetesAuthentifies, ErreurApi, planner, renouvelerJetons } from './client';

export const chargerEnseignantsCours = async (idCours) => (await planner(`/etudiant/cours/${encodeURIComponent(idCours)}/enseignants`)) ?? [];

export const chargerAnnoncesCours = async (idCours, idGroupe) => {
  const filtre = idGroupe ? `?id_groupe=${encodeURIComponent(idGroupe)}` : '';
  const reponse = await planner(`/etudiant/cours/${encodeURIComponent(idCours)}/annonces${filtre}`);
  return { annonces: reponse?.annonces ?? [], non_lues: reponse?.non_lues ?? 0 };
};

export const lireMaFiche = () => planner('/moi/fiche-enseignant');

export const ecrireMaFiche = (corps) => planner('/moi/fiche-enseignant', { method: 'PUT', body: corps });

export const retirerMonCv = () => planner('/moi/fiche-enseignant/cv', { method: 'DELETE' });

const lireJsonErreur = async (reponse) => {
  let donnees = null;
  try {
    donnees = JSON.parse(await reponse.text());
  } catch {
    donnees = null;
  }
  return new ErreurApi(reponse.status, donnees?.message, donnees?.code);
};

/** Dépose le PDF en octets bruts, comme le contrat du serveur. */
export const deposerMonCv = async ({ uri }) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  const contenu = new Uint8Array(await new File(uri).bytes());
  const partir = () => fetch(`${apiPlanner()}/moi/fiche-enseignant/cv`, {
    method: 'PUT',
    headers: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': 'application/pdf' },
    body: contenu,
  });
  let reponse = await partir();
  if (reponse.status === 401 && (await renouvelerJetons())) reponse = await partir();
  if (!reponse.ok) throw await lireJsonErreur(reponse);
  return JSON.parse(await reponse.text());
};

/**
 * Télécharge le CV avec la session, comme les PDF des demandes.
 * `telecharger` des documents exige une taille connue : la liste des enseignants ne la donne pas.
 */
export const telechargerCvCours = async (idCours, idUser) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  const origineApi = apiPlanner();
  const chemin = `/etudiant/cours/${encodeURIComponent(idCours)}/enseignants/${encodeURIComponent(idUser)}/cv`;
  const partir = () => demanderFlux(`${origineApi}${chemin}`, {
    headers: apiPlanner() === origineApi ? { ...entetesAuthentifies(), Accept: 'application/pdf' } : {},
  });
  let reponse = await partir();
  if (reponse.status === 401 && apiPlanner() === origineApi && (await renouvelerJetons())) reponse = await partir();
  if (reponse.status === 404) throw new ErreurApi(404, 'Ce CV n\'est plus disponible.', 'CV_INTROUVABLE');
  if (!reponse.ok) throw new ErreurApi(reponse.status, '', '');
  const octets = new Uint8Array(await reponse.arrayBuffer());
  const fichier = new File(dossierApercu(), `cv-${idCours}-${idUser}.pdf`);
  if (fichier.exists) fichier.delete();
  await fichier.write(octets);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(fichier.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  return fichier;
};
