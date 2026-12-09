// Rôle : une ligne sous la salle, le temps jusqu'au campus suivant. Rien si le trajet est masqué, ou hors connexion.
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Network from 'expo-network';
import { chargerSeances, chargerTrajets } from '../api/donnees';
import { JOURS_PRECHARGEMENT } from '../semaine/prechargement';
import { minutesJusquAuSuivant, TRAJET_ACTIF } from './trajet';

const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

export default function LigneTrajet({ seance }) {
  const { t } = useTranslation();
  const [minutes, setMinutes] = useState(null);

  useEffect(() => {
    if (!TRAJET_ACTIF) return undefined;
    let fini = false;
    (async () => {
      try {
        if (reseauCoupe(await Network.getNetworkStateAsync())) return;
        const debut = seance?.start ? new Date(seance.start) : new Date();
        const [{ seances }, trajets] = await Promise.all([
          chargerSeances(debut, ajouterJours(debut, JOURS_PRECHARGEMENT - 1)),
          chargerTrajets(),
        ]);
        const n = minutesJusquAuSuivant(seance, seances, trajets);
        if (!fini) setMinutes(n);
      } catch {
        if (!fini) setMinutes(null);
      }
    })();
    return () => {
      fini = true;
    };
  }, [seance]);

  if (!TRAJET_ACTIF || minutes == null) return null;
  return <Text className="mt-1 font-texte text-sm leading-5 text-lettre">{t('app.seance.trajet', { count: minutes })}</Text>;
}
