// Rôle : lecture commune aux écrans d'une classe de l'enseignant (MOB-25, lot A) : le nom de la classe et ses supports, plus ce que l'écran demande ; relue à chaque retour.
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { chargerEspace } from './api';
import { classerLectureClasse, dernierAppel } from './lecture';
import { idsDe } from './parties';

/**
 * `lireSuite(idCours, idGroupe)` : la lecture propre à l'écran, une fonction stable (hors du composant).
 * Rend `{ cle, idCours, idGroupe, espace, suite, lecture, charger }`. Une relecture manquée garde ce qui est
 * affiché, donc la saisie en cours ; seuls un accès perdu ou une adresse illisible vident l'écran.
 */
export function useClasse(lireSuite) {
  const cle = String(useLocalSearchParams().classe ?? '');
  const { idCours, idGroupe } = idsDe(cle);
  const [lu, setLu] = useState(null);
  const [echec, setEchec] = useState(null);
  // Seule la dernière demande s'affiche : une réponse en retard (classe quittée, rechargement relancé) est ignorée
  const appels = useRef(dernierAppel()).current;

  const charger = useCallback(async () => {
    const numero = appels.lancer();
    if (!idCours || !idGroupe) {
      setEchec({ cle, etat: 'introuvable' });
      return;
    }
    try {
      const [espace, suite] = await Promise.all([chargerEspace(idCours, idGroupe), lireSuite?.(idCours, idGroupe)]);
      if (!appels.estDernier(numero)) return;
      setLu({ cle, espace, suite });
      setEchec(null);
    } catch (erreur) {
      if (appels.estDernier(numero)) setEchec({ cle, etat: classerLectureClasse(erreur) });
    }
  }, [appels, cle, idCours, idGroupe, lireSuite]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const lecture = echec?.cle === cle ? echec.etat : null;
  const perdu = lecture === 'introuvable' || lecture === 'accesPerdu';
  const ici = lu?.cle === cle && !perdu ? lu : null;
  return { cle, idCours, idGroupe, espace: ici?.espace ?? null, suite: ici?.suite, lecture, charger };
}
