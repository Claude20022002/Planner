// Rôle : données du tableau de bord du renouveau : les séances et les alertes du serveur, la dernière copie
// hors ligne, et le découpage de la journée (prochaine séance, reste du jour). Aucune fonction de l'existant
// n'est modifiée : ce hook appelle les mêmes lectures et réutilise le découpage déjà écrit.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { decouperJournee } from '../accueil/useAccueil';
import { ErreurApi } from '../api/client';
import { chargerAlertes, chargerTableau } from '../api/donnees';
import { ecrireCache, lireCache } from '../cache';
import { HORIZON_TABLEAU_JOURS } from '../config';
import useRafraichissement from '../hooks/useRafraichissement';
import { maintenantEcole } from '../../../shared/dates.js';

// La même clé que l'écran existant : les deux propositions lisent la même copie hors ligne
const CLE_CACHE = 'tableau';
const ETAT_INITIAL = { chargement: true, erreur: false, horsLigne: false, le: null };

// Les dates reviennent du cache en texte : on refait des objets Date
const revivre = (seance) => ({ ...seance, start: seance.start ? new Date(seance.start) : null, end: seance.end ? new Date(seance.end) : null });

/**
 * Séances et alertes du tableau ; en cas d'échec, la dernière copie en cache (lecture seule).
 * Sans utilisateur, les alertes ne sont pas demandées : l'écran montre alors son état d'échec.
 */
const lire = async (utilisateur, silencieux) => {
  try {
    const [{ seances }, alertes] = await Promise.all([
      chargerTableau(HORIZON_TABLEAU_JOURS),
      utilisateur ? chargerAlertes(utilisateur.id_user).catch(() => []) : [],
    ]);
    const le = new Date();
    ecrireCache(CLE_CACHE, { seances, alertes }, le);
    return { seances, alertes, le, etat: { chargement: false, erreur: false, horsLigne: false, le: le.toISOString() } };
  } catch (erreur) {
    const cache = await lireCache(CLE_CACHE);
    const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    return {
      seances: cache ? cache.donnees.seances.map(revivre) : null,
      alertes: cache ? cache.donnees.alertes || [] : null,
      le: new Date(),
      etat: { chargement: false, erreur: !cache && !silencieux, horsLigne: Boolean(cache) && horsLigne, le: cache?.le ?? null },
    };
  }
};

/** Ce que montre le tableau de bord à cet instant : la vedette, le reste d'aujourd'hui, les alertes, l'état. */
export default function useTableau(utilisateur) {
  const [seances, setSeances] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const [maintenant, setMaintenant] = useState(() => maintenantEcole());

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lire(utilisateur, silencieux).then((lu) => {
        if (lu.seances) setSeances(lu.seances);
        if (lu.alertes) setAlertes(lu.alertes);
        // Maintenant à l'heure de l'école, dans le modèle des séances (M-10)
        setMaintenant(maintenantEcole(lu.le));
        setEtat(lu.etat);
      }),
    [utilisateur]
  );

  useEffect(() => {
    let vivant = true;
    // Le cache s'affiche tout de suite, la mise à jour arrive ensuite
    lireCache(CLE_CACHE).then((cache) => {
      if (!vivant || !cache) return;
      setSeances(cache.donnees.seances.map(revivre));
      setAlertes(cache.donnees.alertes || []);
      setEtat((avant) => ({ ...avant, chargement: false, le: cache.le }));
    });
    charger();
    return () => {
      vivant = false;
    };
  }, [charger]);
  useRafraichissement(charger);

  const { vedette, duJour } = useMemo(() => decouperJournee(seances, maintenant), [seances, maintenant]);
  return { vedette, duJour, alertes, etat, maintenant, charger };
}
