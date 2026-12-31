// Rôle : « Je suis perdu » (COU-20) : appels au serveur, lecture tenue à jour pendant le cours, textes. Un serveur qui ne connaît pas encore la fonction laisse l'écran tel quel.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { planner } from '../api/client';

const chemin = (idCours, idGroupe) => `/classes/${idCours}/${idGroupe}/perdu`;
const lirePerdus = (idCours, idGroupe) => planner(chemin(idCours, idGroupe));
export const signaler = (idCours, idGroupe) => planner(chemin(idCours, idGroupe), { method: 'PUT' });
export const retirer = (idCours, idGroupe) => planner(chemin(idCours, idGroupe), { method: 'DELETE' });

/**
 * L'état du cours en ce moment, ou null hors du cours. `delai(vue)` : millisecondes avant la prochaine lecture.
 * Rend `{ vue, coupee, recevoir, relire }` ; `coupee` : la dernière lecture a échoué, la vue est celle d'avant.
 */
export function usePerdus(idCours, idGroupe, delai) {
  const cle = idCours && idGroupe ? `${idCours}-${idGroupe}` : null;
  const [lu, setLu] = useState(null);
  const [ouvert, setOuvert] = useState(false);
  // Une lecture partie avant un appui ne doit pas effacer sa réponse
  const numero = useRef(0);

  const recevoir = useCallback((vue) => {
    numero.current += 1;
    setLu({ cle, vue, coupee: false });
  }, [cle]);
  const relire = useCallback(() => {
    if (!cle) return;
    numero.current += 1;
    const mien = numero.current;
    lirePerdus(idCours, idGroupe).then(
      (vue) => mien === numero.current && setLu({ cle, vue, coupee: false }),
      () => mien === numero.current && setLu((avant) => ({ cle, vue: avant?.cle === cle ? avant.vue : null, coupee: true }))
    );
  }, [cle, idCours, idGroupe]);

  useFocusEffect(useCallback(() => {
    relire();
    setOuvert(true);
    const retour = AppState.addEventListener('change', (etat) => etat === 'active' && relire());
    return () => {
      numero.current += 1;
      setOuvert(false);
      retour.remove();
    };
  }, [relire]));

  const enCours = lu?.cle === cle && lu.vue?.en_cours === true;
  useEffect(() => {
    if (!ouvert || !enCours) return undefined;
    const minuterie = setTimeout(relire, delai(lu.vue));
    return () => clearTimeout(minuterie);
  }, [ouvert, enCours, lu, relire, delai]);

  return { vue: enCours ? lu.vue : null, coupee: enCours && lu.coupee, recevoir, relire };
}

export const textesPerdus = (langue) => ((langue || '').startsWith('en') ? en : fr);

export const fr = {
  perdu: 'Je suis perdu',
  promesse: 'Votre prof voit un nombre, jamais votre nom.',
  signale: 'C’est signalé, sans votre nom.',
  duree: 'Le signal s’éteint seul après 5 minutes.',
  compris: 'C’est bon, j’ai compris',
  echec: 'Ce n’est pas parti. Vérifiez votre connexion, puis réessayez.',
  titreProf: 'En ce moment',
  peu: (seuil) => `Moins de ${seuil} étudiants perdus`,
  nombre: (n, effectif) => `${n} étudiants perdus sur ${effectif}`,
  coupee: 'Connexion coupée : ce nombre n’est plus à jour.',
};

export const en = {
  perdu: 'I’m lost',
  promesse: 'Your teacher sees a number, never your name.',
  signale: 'Sent, without your name.',
  duree: 'The signal turns off by itself after 5 minutes.',
  compris: 'I get it now',
  echec: 'It was not sent. Check your connection, then try again.',
  titreProf: 'Right now',
  peu: (seuil) => `Fewer than ${seuil} students lost`,
  nombre: (n, effectif) => `${n} of ${effectif} students lost`,
  coupee: 'Connection lost: this number is out of date.',
};
