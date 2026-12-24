// Rôle : lecture et envoi des écrans de pilotage : un appel à la fois, erreur dite, vue gardée (MOB-23, lot 1).
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { classerLecture } from '../ui/EtatLecture';

/** Phrase d’échec d’une action, selon le classement de lecture. */
export const phraseAction = (t, classe) => {
  if (classe === 'horsLigne') return t('app.pilotage.actionHorsLigne');
  if (classe === 'introuvable') return t('app.pilotage.actionIntrouvable');
  if (classe) return t('app.pilotage.actionEchec');
  return null;
};

/** Confirmation RI-07 avant de fermer la partie pour toute la classe. */
export const confirmerTerminer = (t, surTerminer) => {
  Alert.alert(t('app.pilotage.confirmerTerminer'), t('app.pilotage.effetTerminer'), [
    { text: t('app.pilotage.continuer'), style: 'cancel' },
    { text: t('app.pilotage.terminerPartie'), style: 'destructive', onPress: surTerminer },
  ]);
};

export default function usePilotage({ id, lire, intervalle }) {
  const [vue, setVue] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreurAction, setErreurAction] = useState(null);
  const envoiRef = useRef(false);

  const charger = useCallback(() => {
    lire(id).then((v) => {
      if (envoiRef.current) return;
      setVue(v);
      setLecture(null);
    }).catch((e) => {
      if (envoiRef.current) return;
      setLecture(classerLecture(e));
    });
  }, [id, lire]);

  useEffect(() => {
    charger();
    const tic = setInterval(charger, intervalle);
    return () => clearInterval(tic);
  }, [charger, intervalle]);

  const envoyer = async (appel) => {
    if (envoiRef.current) return;
    envoiRef.current = true;
    setEnvoi(true);
    setErreurAction(null);
    try {
      setVue(await appel());
    } catch (e) {
      setErreurAction(classerLecture(e));
    } finally {
      envoiRef.current = false;
      setEnvoi(false);
    }
  };

  return { vue, lecture, envoi, erreurAction, charger, envoyer };
}
