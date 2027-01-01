// Rôle : la liste d'appel suit les scans (COU-22, avenant 1, lot 0) : relue tant que l'appel est ouvert et l'écran visible, vite quand des étudiants arrivent, lentement sinon.
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { chargerAppel } from '../api/donnees';

/**
 * Le serveur accepte 500 demandes par compte et par quart d'heure, et la page de projection du site,
 * ouverte avec le même compte, en prend déjà 330. Un suivi à 4 secondes sans arrêt dépasserait la
 * limite et empêcherait de fermer l'appel : il ne dure que 2 minutes après le dernier changement.
 */
export const RAPIDE_MS = 4000;
export const LENT_MS = 15000;
export const DUREE_RAPIDE_MS = 120000;
/** Une relecture manquée ne se dit pas ; à la deuxième de suite, la liste n'est plus à jour. */
const ECHECS_AVANT_DE_LE_DIRE = 2;

const empreinteDe = (liste) => (liste?.etudiants ?? []).map((e) => `${e.id_user}:${e.statut}`).join();

/**
 * @param {{ id: string, actif: boolean, recevoir: (liste: object) => void }} options
 * @returns {{ coupe: boolean, pendantUneMarque: (geste: () => Promise<any>) => Promise<any> }}
 *   `coupe` : la liste n'est plus à jour. `pendantUneMarque` : une liste demandée avant la fin d'une
 *   marque du prof est ignorée, elle remettrait l'ancien statut à l'écran.
 */
export default function useSuiviAppel({ id, actif, recevoir }) {
  const [visible, setVisible] = useState(false);
  const [coupe, setCoupe] = useState(false);
  const marques = useRef({ enVol: 0, faites: 0 });
  const donner = useEffectEvent(recevoir);
  const suivre = actif && visible;

  useFocusEffect(useCallback(() => {
    setVisible(true);
    return () => setVisible(false);
  }, []));

  useEffect(() => {
    if (!suivre) return undefined;
    let vivant = true;
    let devant = AppState.currentState !== 'background';
    let enLecture = false;
    let minuterie = null;
    let echecs = 0;
    let empreinte = null;
    let rapideJusqua = Date.now() + DUREE_RAPIDE_MS;

    const programmer = () => {
      clearTimeout(minuterie);
      if (vivant && devant) minuterie = setTimeout(lire, Date.now() < rapideJusqua ? RAPIDE_MS : LENT_MS);
    };
    const lire = async () => {
      if (enLecture) return;
      enLecture = true;
      const faites = marques.current.faites;
      try {
        const liste = await chargerAppel(id);
        if (!vivant) return;
        echecs = 0;
        setCoupe(false);
        const nouvelle = empreinteDe(liste);
        if (empreinte !== null && nouvelle !== empreinte) rapideJusqua = Date.now() + DUREE_RAPIDE_MS;
        empreinte = nouvelle;
        if (!marques.current.enVol && marques.current.faites === faites) donner(liste);
      } catch {
        if (!vivant) return;
        echecs += 1;
        rapideJusqua = 0;
        if (echecs >= ECHECS_AVANT_DE_LE_DIRE) setCoupe(true);
      } finally {
        enLecture = false;
        programmer();
      }
    };

    programmer();
    const abonnement = AppState.addEventListener('change', (etat) => {
      devant = etat === 'active';
      clearTimeout(minuterie);
      if (!devant) return;
      rapideJusqua = Date.now() + DUREE_RAPIDE_MS;
      lire();
    });
    return () => {
      vivant = false;
      clearTimeout(minuterie);
      abonnement.remove();
      setCoupe(false);
    };
  }, [id, suivre]);

  const pendantUneMarque = useCallback(async (geste) => {
    marques.current.enVol += 1;
    try {
      return await geste();
    } finally {
      marques.current.enVol -= 1;
      marques.current.faites += 1;
    }
  }, []);

  return { coupe, pendantUneMarque };
}
