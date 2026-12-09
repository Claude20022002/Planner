// Rôle : état et lecture des données de l'onglet Planning : vue retenue (Jour par défaut), période affichée, copie hors ligne, navigation.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { chargerSeances } from '../api/donnees';
import { ecrireCache, lireCache } from '../cache';
import useRafraichissement from '../hooks/useRafraichissement';
import { decalerJour, jourDansLaSemaine, lundiDuJour } from './jour';
import { debutGrilleMois } from './mois';

export const VUES = ['jour', 'liste', 'grille', 'mois'];
/** Vue à l'ouverture quand aucune n'a été choisie (§ 10, question 43) ; ensuite, la dernière vue choisie est gardée */
export const VUE_PAR_DEFAUT = 'jour';
export const CLE_VUE = 'iplanner.semaine.vue';
export const AUCUNE = [];

const lundiDe = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const decaler = (date, jours) => {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
};
const premierDuMois = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const reviver = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/** La vue à montrer : la vue gardée si elle existe encore, sinon la vue par défaut */
export const vueRetenue = (gardee) => (VUES.includes(gardee) ? gardee : VUE_PAR_DEFAUT);

/**
 * Séances, événements et examens d'une période ; sans réseau, la dernière copie enregistrée sur
 * le téléphone (horsLigne, avec son heure), ou une erreur s'il n'y en a pas.
 */
const lirePeriode = async (du, au, cle) => {
  try {
    const { seances, evenements, examens } = await chargerSeances(du, au);
    ecrireCache(cle, { seances, evenements, examens });
    return { cle, seances, evenements, examens, erreur: false, horsLigne: null };
  } catch {
    const cache = await lireCache(cle);
    if (!cache) return { cle, seances: [], evenements: [], examens: [], erreur: true, horsLigne: null };
    // Anciennes copies : la liste des séances seule
    const d = Array.isArray(cache.donnees) ? { seances: cache.donnees } : cache.donnees;
    return { cle, seances: (d.seances ?? []).map(reviver), evenements: d.evenements ?? [], examens: d.examens ?? [], erreur: false, horsLigne: cache.le };
  }
};

/** `dateDuLien` : « AAAA-MM-JJ » reçu d'une alerte de report, ou rien */
export default function usePlanning(dateDuLien) {
  const dateDemandee = /^\d{4}-\d{2}-\d{2}$/.test(String(dateDuLien ?? '')) ? new Date(`${dateDuLien}T12:00:00`) : null;
  const depart = dateDemandee ?? maintenantEcole();
  const [vue, setVue] = useState(null); // null tant que la vue gardée n'est pas lue : on montre des squelettes plutôt qu'une vue qui change
  const [lundi, setLundi] = useState(() => lundiDe(depart));
  const [mois, setMois] = useState(() => premierDuMois(depart));
  const [jourChoisi, setJourChoisi] = useState(() => toLocalISODate(depart));
  const [resultat, setResultat] = useState({ cle: null, seances: [], evenements: [], examens: [], erreur: false, horsLigne: null });
  const [rafraichit, setRafraichit] = useState(false);

  // Une alerte de report touchée alors que l'écran est déjà ouvert : on va à la semaine de la nouvelle date
  const [dateTraitee, setDateTraitee] = useState(dateDuLien);
  if (dateDuLien !== dateTraitee) {
    setDateTraitee(dateDuLien);
    if (dateDemandee) {
      setLundi(lundiDe(dateDemandee));
      setMois(premierDuMois(dateDemandee));
      setJourChoisi(String(dateDuLien));
    }
  }

  useEffect(() => {
    AsyncStorage.getItem(CLE_VUE)
      .catch(() => null)
      .then((gardee) => setVue(vueRetenue(gardee)));
  }, []);
  const choisirVue = (v) => {
    if (v === 'jour') {
      // Depuis le mois, la semaine suit le jour touché ; sinon le jour reste dans la semaine affichée
      const base = vue === 'mois' ? lundiDuJour(jourChoisi) : lundi;
      setLundi(base);
      setJourChoisi(jourDansLaSemaine(jourChoisi, base, toLocalISODate(maintenantEcole())));
    }
    setVue(v);
    AsyncStorage.setItem(CLE_VUE, v).catch(() => {});
  };

  // Période lue : la semaine (jour, liste, grille) ou les six semaines affichées du mois
  const parMois = vue === 'mois';
  const parJour = vue === 'jour';
  const du = parMois ? debutGrilleMois(mois) : lundi;
  const au = parMois ? decaler(du, 41) : decaler(lundi, 5);
  const cle = parMois ? `mois.${toLocalISODate(mois)}` : `semaine.${toLocalISODate(lundi)}`;
  const aJour = vue !== null && resultat.cle === cle;
  const charger = useCallback(
    () => lirePeriode(du, au, cle).then((lu) => {
      setResultat(lu);
      setRafraichit(false);
    }),
    // du et au découlent de la clé
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cle]
  );
  useEffect(() => {
    if (vue !== null) charger();
  }, [charger, vue]);
  useRafraichissement(charger);

  const avancer = (sens) => {
    if (parJour) {
      const jour = decalerJour(jourChoisi, sens);
      setJourChoisi(jour);
      setLundi(lundiDuJour(jour));
    } else if (parMois) {
      const suivant = new Date(mois.getFullYear(), mois.getMonth() + sens, 1);
      setMois(suivant);
      setJourChoisi(toLocalISODate(suivant));
    } else setLundi((l) => decaler(l, 7 * sens));
  };
  const revenir = () => {
    const ici = maintenantEcole();
    setLundi(lundiDe(ici));
    setMois(premierDuMois(ici));
    setJourChoisi(toLocalISODate(ici));
  };
  const actuel = parJour
    ? jourChoisi === toLocalISODate(maintenantEcole())
    : parMois
    ? mois.getMonth() === maintenantEcole().getMonth() && mois.getFullYear() === maintenantEcole().getFullYear()
    : toLocalISODate(lundi) === toLocalISODate(lundiDe(maintenantEcole()));
  const rafraichir = () => {
    setRafraichit(true);
    charger();
  };

  return { vue, parJour, parMois, choisirVue, lundi, mois, jourChoisi, setJourChoisi, resultat, aJour, rafraichit, rafraichir, avancer, revenir, actuel };
}
