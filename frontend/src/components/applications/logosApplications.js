/**
 * Dessins partagés de Planner (shared/icones/modules) des douze applications de la grille (ADM-01 lot d) :
 * le plus proche du métier de chaque application, en attendant un dessin à elle.
 */
import personnes from '../../../../shared/icones/modules/personnes.svg';
import pilotage from '../../../../shared/icones/modules/pilotage.svg';
import inscriptions from '../../../../shared/icones/modules/inscriptions.svg';
import pedagogie from '../../../../shared/icones/modules/pedagogie.svg';
import planning from '../../../../shared/icones/modules/planning.svg';
import etablissement from '../../../../shared/icones/modules/etablissement.svg';
import vacataires from '../../../../shared/icones/modules/vacataires.svg';
import cours from '../../../../shared/icones/modules/cours.svg';
import bibliotheque from '../../../../shared/icones/modules/bibliotheque.svg';
import formation from '../../../../shared/icones/modules/formation.svg';
import presences from '../../../../shared/icones/modules/presences.svg';
import evaluations from '../../../../shared/icones/modules/evaluations.svg';

export const logosApplications = {
  systeme: personnes,
  direction: pilotage,
  scolarite: inscriptions,
  pedagogie,
  planification: planning,
  salles: etablissement,
  comptabilite: vacataires,
  enseignant: cours,
  bibliotheque,
  etudiant: formation,
  vie_scolaire: presences,
  observation: evaluations,
};
