// Rôle : lectures et écriture de la fiche enseignant, des enseignants d'un cours et des annonces du cours (MOB-22).
import { planner } from './client';

export const chargerEnseignantsCours = async (idCours) => (await planner(`/etudiant/cours/${encodeURIComponent(idCours)}/enseignants`)) ?? [];

export const chargerAnnoncesCours = async (idCours, idGroupe) => {
  const filtre = idGroupe ? `?id_groupe=${encodeURIComponent(idGroupe)}` : '';
  const reponse = await planner(`/etudiant/cours/${encodeURIComponent(idCours)}/annonces${filtre}`);
  return { annonces: reponse?.annonces ?? [], non_lues: reponse?.non_lues ?? 0 };
};

export const lireMaFiche = () => planner('/moi/fiche-enseignant');

export const ecrireMaFiche = (corps) => planner('/moi/fiche-enseignant', { method: 'PUT', body: corps });
