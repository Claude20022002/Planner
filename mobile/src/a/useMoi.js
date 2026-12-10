import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { DEVOIRS_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirs, chargerHistoriqueQuiz } from '../api/donnees';
import { nombreDocumentsGardes } from '../documents/fichiers';
import { lireNouveautes } from './useMaintenant';
import useLecture from './useLecture';

/**
 * Données de Moi (version A, plan § 4.2, questions 9 et 10) :
 *  - nouveautés non lues (annonces, puis alertes), comme l'en-tête de Maintenant ;
 *  - notes : ce que l'étudiant peut déjà lire, ses résultats de quiz, et ceux de ses devoirs quand
 *    les devoirs sont ouverts (DEVOIRS_ACTIFS) ; les notes d'examen attendent une route du socle (VSC-04) ;
 *  - documents gardés sur le téléphone (lus du dossier des documents, sans réseau).
 * La copie gardée d'abord, puis le réseau (useLecture.js). Les absences attendent le lot 1 du socle.
 */

const CLE = 'a.moi';

const lire = (utilisateur) => async () => {
  const [nouveautes, quiz, devoirs] = await Promise.all([
    lireNouveautes(utilisateur),
    chargerHistoriqueQuiz(),
    DEVOIRS_ACTIFS ? chargerDevoirs().catch(() => []) : [],
  ]);
  // Seulement ce dont Moi et la page des notes se servent : la copie reste petite
  const notes = [
    ...quiz.map((q) => ({ type: 'quiz', id: q.id, titre: q.titre, module: q.module, score: q.score, rang: q.rang, joueurs: q.nb_joueurs })),
    ...devoirs.filter((d) => d.rendu?.note != null).map((d) => ({ type: 'devoir', id: d.id, titre: d.titre, module: d.module, note: d.rendu.note })),
  ];
  return { nouveautes: nouveautes.length, notes };
};

export default function useMoi(utilisateur) {
  const lecture = useLecture(`${CLE}.${utilisateur?.id_user ?? ''}`, lire(utilisateur));
  const [documents, setDocuments] = useState(null);
  // Les documents se comptent sur le téléphone, à chaque retour sur l'onglet
  useFocusEffect(
    useCallback(() => {
      setDocuments(nombreDocumentsGardes());
    }, [])
  );
  return { ...lecture, documents };
}
