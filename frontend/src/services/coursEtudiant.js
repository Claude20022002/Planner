/** Appels du cours de l'étudiant (COU-16, lot 3) : réunit ceux de l'espace de cours, des devoirs, des questionnaires et des projets, avec les profs et les annonces d'un cours. */
import { projetsFiliere, request, telecharger } from './api';
import { devoirsFichierAPI } from './devoirsFichier';
import { espaceCoursAPI } from './espaceCours';
import { questionnaireAPI } from './studioApi';

export const coursEtudiantAPI = {
  mesCours: espaceCoursAPI.mesCours,
  espace: espaceCoursAPI.lire,
  sondages: espaceCoursAPI.sondages,
  questionnaires: questionnaireAPI.aRemplir,
  devoirs: devoirsFichierAPI.lister,
  projets: (limite) => projetsFiliere.liste({ limite }),
  enseignants: (idCours) => request(`/etudiant/cours/${idCours}/enseignants`),
  annonces: (idCours) => request(`/etudiant/cours/${idCours}/annonces`),
  telechargerCv: (idCours, idUser) => telecharger(`/etudiant/cours/${idCours}/enseignants/${idUser}/cv`, 'cv.pdf'),
};
