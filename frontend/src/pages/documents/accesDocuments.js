// Rôle : qui entre dans le portail des documents, et qui lit la file des demandes de l'enseignant (MOB-23, lot 7a).
import { aDroit } from '../../utils/droits';
import { DROIT_LIRE_ENSEIGNANT, DROIT_TRAITER_ENSEIGNANT } from './reglesEnseignant';

export const peutLireFileEnseignant = (user) =>
  aDroit(user, DROIT_LIRE_ENSEIGNANT) || aDroit(user, DROIT_TRAITER_ENSEIGNANT);

export const peutEntrerDocuments = (user) =>
  ['admin', 'etudiant', 'enseignant'].includes(user?.role)
  || aDroit(user, 'documents.demandes.delivrer')
  || peutLireFileEnseignant(user);
