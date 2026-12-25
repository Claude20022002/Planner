// Rôle : qui lit la file des demandes de l'enseignant (MOB-23, lot 7a). Qui entre dans le portail : la règle de
// '/documents' dans DROITS_PAGES (ADM-01 lot d).
import { aDroit } from '../../utils/droits';
import { DROIT_LIRE_ENSEIGNANT, DROIT_TRAITER_ENSEIGNANT } from './reglesEnseignant';

export const peutLireFileEnseignant = (user) =>
  aDroit(user, DROIT_LIRE_ENSEIGNANT) || aDroit(user, DROIT_TRAITER_ENSEIGNANT);
