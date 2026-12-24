// Rôle : lecture d'une classe de l'enseignant (MOB-16, lot 1a) : un 403 ou un 404 dit « accès perdu », et seule la dernière demande s'affiche.
import { classerLecture } from '../ui/EtatLecture';

/** Comme classerLecture, sauf 403 et 404 : la classe n'est plus à l'enseignant (retiré du service, classe supprimée). */
export const classerLectureClasse = (erreur) => {
  if (!erreur) return null;
  const statut = Number(erreur.statut ?? erreur.status);
  if (statut === 403 || statut === 404) return 'accesPerdu';
  return classerLecture(erreur);
};

/** Compteur de demandes : `lancer()` donne un numéro, `estDernier(n)` dit si aucune demande n'est partie depuis. */
export const dernierAppel = () => {
  let dernier = 0;
  return {
    lancer: () => {
      dernier += 1;
      return dernier;
    },
    estDernier: (numero) => numero === dernier,
  };
};
