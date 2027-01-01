// Rôle : « Je suis perdu » (COU-20) : appels au serveur, lecture tenue à jour pendant le cours, textes. Un serveur qui ne connaît pas encore la fonction laisse l'écran tel quel.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { planner } from '../api/client';

const chemin = (idCours, idGroupe) => `/classes/${idCours}/${idGroupe}/perdu`;
const lirePerdus = (idCours, idGroupe) => planner(chemin(idCours, idGroupe));
export const signaler = (idCours, idGroupe) => planner(chemin(idCours, idGroupe), { method: 'PUT' });
export const retirer = (idCours, idGroupe) => planner(chemin(idCours, idGroupe), { method: 'DELETE' });

/** Hors du cours, une lecture par minute : une page ouverte avant l'heure voit le cours commencer. */
export const ATTENTE_COURS_MS = 60000;
/** Après une lecture manquée, l'essai suivant n'attend pas la fin du signal ou du cours. */
const REESSAI_MS = 15000;

/** La vue d'avant, vieillie du temps passé : sans réseau, le signal s'éteint et le cours finit quand même à l'heure. */
const vieillir = (vue, ecoule_s) => {
  if (!vue?.en_cours) return vue;
  const reste_s = vue.reste_s - ecoule_s;
  if (reste_s <= 0) return { en_cours: false };
  return { ...vue, reste_s, ...(vue.signale_s != null && { signale_s: vue.signale_s > ecoule_s ? vue.signale_s - ecoule_s : null }) };
};

const vieillirLecture = (lu) => {
  const le = Date.now();
  return { ...lu, vue: vieillir(lu.vue, (le - lu.le) / 1000), le };
};

/** Le serveur ne connaît pas la fonction, ou la classe n'est pas la sienne : redemander ne sert à rien. */
const refusDefinitif = (erreur) => erreur?.statut >= 400 && erreur.statut < 500 && erreur.statut !== 429;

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
    setLu({ cle, vue, coupee: false, le: Date.now() });
  }, [cle]);
  const relire = useCallback(() => {
    if (!cle) return;
    numero.current += 1;
    const mien = numero.current;
    // Le temps compte depuis la demande : une réponse lente ne rouvre pas un cours déjà fini
    const depart = Date.now();
    lirePerdus(idCours, idGroupe).then(
      (vue) => mien === numero.current && setLu(vieillirLecture({ cle, vue, coupee: false, le: depart })),
      (erreur) => mien === numero.current && setLu((avant) => {
        const fini = refusDefinitif(erreur);
        return { ...(avant?.cle === cle && !fini ? vieillirLecture(avant) : { cle, vue: null, le: Date.now() }), coupee: true, fini };
      })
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
    if (!ouvert || lu?.cle !== cle || lu.fini) return undefined;
    const attente = enCours ? Math.min(delai(lu.vue), lu.coupee ? REESSAI_MS : Infinity) : ATTENTE_COURS_MS;
    const minuterie = setTimeout(relire, attente);
    return () => clearTimeout(minuterie);
  }, [ouvert, enCours, lu, cle, relire, delai]);

  // L'heure passe même si une lecture attend encore sa réponse : le signal et le cours finissent sans elle
  useEffect(() => {
    if (!ouvert || !enCours) return undefined;
    const fin = Math.min(lu.vue.reste_s, lu.vue.signale_s ?? Infinity) * 1000;
    const minuterie = setTimeout(() => setLu((avant) => (avant === lu ? vieillirLecture(avant) : avant)), Math.max(0, lu.le + fin - Date.now()));
    return () => clearTimeout(minuterie);
  }, [ouvert, enCours, lu]);

  return { vue: enCours ? lu.vue : null, coupee: enCours && lu.coupee, recevoir, relire };
}

/** La phrase de l'enseignant. Le serveur arrête le nombre à un de moins que l'effectif : là, c'est « au moins ». */
export const direPerdus = (tx, { perdus, effectif, seuil }) => {
  if (effectif <= seuil) return tx.petite;
  if (perdus === null) return tx.peu(seuil);
  return perdus >= effectif - 1 ? tx.auMoins(perdus, effectif) : tx.nombre(perdus, effectif);
};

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
  auMoins: (n, effectif) => `Au moins ${n} étudiants perdus sur ${effectif}`,
  petite: 'Classe trop petite : un nombre désignerait quelqu’un.',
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
  auMoins: (n, effectif) => `At least ${n} of ${effectif} students lost`,
  petite: 'Class too small: a number would point to someone.',
  coupee: 'Connection lost: this number is out of date.',
};
