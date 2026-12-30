/**
 * Points à vérifier d'un nouveau devoir (COU-17) : repris du dernier devoir de la classe choisie, puis modifiés.
 * Interrupteur éteint, sur le site ou sur le serveur : rien ne se montre et rien ne part.
 */
import { useEffect, useReducer } from 'react';
import { pointsLus, pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import { POINTS_A_VERIFIER_ACTIFS } from '../../../../shared/fonctions.js';
import { devoirsFichierAPI } from '../../services/devoirsFichier';
import { pointsFermes, pointsVides, suitePoints } from './points';

export function usePointsDevoir({ ouvert, idCours, idGroupe }) {
  const [etat, agir] = useReducer(suitePoints, pointsVides);
  const classe = idCours ? `${idCours}:${idGroupe}` : '';

  useEffect(() => {
    if (!POINTS_A_VERIFIER_ACTIFS || !ouvert || !idCours) return undefined;
    let actif = true;
    agir({ type: 'classe' });
    devoirsFichierAPI.derniersPoints(idCours, idGroupe)
      .then((r) => actif && agir({ type: 'derniers', classe: `${idCours}:${idGroupe}`, points: pointsLus(r?.points_a_verifier) }))
      // Sans les anciens points, le formulaire sert quand même
      .catch((e) => actif && pointsFermes(e) && agir({ type: 'fermes' }));
    return () => { actif = false; };
  }, [ouvert, idCours, idGroupe]);

  const visibles = POINTS_A_VERIFIER_ACTIFS && etat.ouverts;
  return {
    visibles,
    lignes: etat.lignes,
    repris: Boolean(classe) && etat.repris === classe,
    refus: etat.refus,
    aEnvoyer: visibles ? pointsSaisis(etat.lignes) : [],
    changer: (lignes) => agir({ type: 'saisie', lignes }),
    refuser: () => agir({ type: 'refus' }),
    vider: () => agir({ type: 'envoye' }),
  };
}
