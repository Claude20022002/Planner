// Rôle : nombres de la page d'une classe (MOB-25, lot A) : chaque ligne se remplit dès que sa lecture arrive ; une lecture manquée laisse la ligne sans nombre.
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirsClasse } from '../enseignant/devoirs/api';
import { chargerAnnoncesClasse } from './annonces';
import { chargerEleves } from './api';
import { dernierAppel } from './lecture';
import { resumerQuestions } from './resume';

/** Rend `{ eleves, annonces, questions, devoirs }` ; une clé absente n'est pas (encore) connue. */
export function useResumeClasse({ cle, idCours, idGroupe }) {
  const [resume, setResume] = useState({ cle });
  const appels = useRef(dernierAppel()).current;

  useFocusEffect(useCallback(() => {
    const numero = appels.lancer();
    if (!idCours || !idGroupe) return;
    const lire = (nom, promesse) => promesse.then(
      (valeur) => { if (appels.estDernier(numero)) setResume((r) => ({ ...(r.cle === cle ? r : {}), cle, [nom]: valeur })); },
      () => {},
    );
    lire('eleves', chargerEleves(idCours, idGroupe).then((r) => (r?.etudiants ?? []).length));
    lire('annonces', chargerAnnoncesClasse());
    lire('questions', resumerQuestions(idCours, idGroupe));
    if (DEVOIRS_FICHIER_ACTIFS) lire('devoirs', chargerDevoirsClasse(idCours, idGroupe).then((liste) => liste.length));
  }, [appels, cle, idCours, idGroupe]));

  return resume.cle === cle ? resume : {};
}
