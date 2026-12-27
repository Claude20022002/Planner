// Rôle : nombres de la page d'une classe (MOB-25, lot A) : chaque ligne se remplit dès que sa lecture arrive ; une lecture manquée laisse la ligne sans nombre.
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirsClasse } from '../enseignant/devoirs/api';
import { lireSondages } from '../enseignant/formulaires/api';
import { chargerAnnoncesClasse } from './annonces';
import { chargerEleves } from './api';
import { chargerCibles, groupePublie } from './cibles';
import { dernierAppel } from './lecture';
import { resumerQuestions, resumerSondages } from './resume';

/**
 * Rend `{ eleves, annonces, publiable, questions, sondages, devoirs }` ; une clé absente n'est pas (encore) connue.
 * `publiable` : faux si le serveur refuse les annonces à ce groupe ; `sondages` : `null` si l'école les a fermés.
 */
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
    lire('publiable', chargerCibles().then((cibles) => groupePublie(cibles, idGroupe) !== null));
    lire('questions', resumerQuestions(idCours, idGroupe));
    lire('sondages', lireSondages(idCours, idGroupe).then(resumerSondages));
    if (DEVOIRS_FICHIER_ACTIFS) lire('devoirs', chargerDevoirsClasse(idCours, idGroupe).then((liste) => liste.length));
  }, [appels, cle, idCours, idGroupe]));

  return resume.cle === cle ? resume : {};
}
