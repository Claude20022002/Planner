// Rôle : heure de l'école partagée par Aujourd'hui et le Planning. Une seule minuterie :
// elle sonne à la prochaine borne (début ou fin de la séance la plus proche), au plus tard
// dans une minute, et au retour au premier plan. Pas une minuterie par carte.
import { useEffect, useId, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { maintenantEcole } from '../../../shared/dates.js';

const MINUTE_MS = 60_000;

let heure = maintenantEcole();
let devant = true;
let minuterie = null;
let ecoute = null;
const abonnes = new Set();
const bornesParAbonne = new Map();

const lire = () => heure;

const delaiJusqua = () => {
  const maintenant = maintenantEcole().getTime();
  let plusProche = null;
  for (const temps of bornesParAbonne.values()) {
    for (const t of temps) {
      if (t > maintenant && (plusProche == null || t < plusProche)) plusProche = t;
    }
  }
  if (plusProche == null) return MINUTE_MS;
  return Math.min(Math.max(plusProche - maintenant, 1), MINUTE_MS);
};

const programmer = () => {
  clearTimeout(minuterie);
  minuterie = null;
  if (abonnes.size === 0 || !devant) return;
  minuterie = setTimeout(battre, delaiJusqua());
};

const battre = () => {
  minuterie = null;
  const frais = maintenantEcole();
  if (frais.getTime() !== heure.getTime()) {
    heure = frais;
    abonnes.forEach((abonne) => abonne());
  }
  programmer();
};

const arreter = () => {
  clearTimeout(minuterie);
  minuterie = null;
  ecoute?.remove();
  ecoute = null;
};

const assurerEcoute = () => {
  if (ecoute) return;
  devant = AppState.currentState == null || AppState.currentState === 'active';
  ecoute = AppState.addEventListener('change', (etat) => {
    devant = etat === 'active';
    if (devant) battre();
    else {
      clearTimeout(minuterie);
      minuterie = null;
    }
  });
};

const suivre = (abonne) => {
  const frais = maintenantEcole();
  const change = frais.getTime() !== heure.getTime();
  if (change) heure = frais;
  abonnes.add(abonne);
  assurerEcoute();
  programmer();
  // L'abonnement arrive après le premier rendu : on redessine si l'heure a bougé entre-temps.
  if (change) abonne();
  return () => {
    abonnes.delete(abonne);
    if (abonnes.size === 0) arreter();
  };
};

const signatureDe = (seances) => {
  if (!Array.isArray(seances)) return '';
  const temps = [];
  for (const s of seances) {
    const debut = s?.start instanceof Date ? s.start.getTime() : NaN;
    const fin = s?.end instanceof Date ? s.end.getTime() : NaN;
    if (Number.isFinite(debut)) temps.push(debut);
    if (Number.isFinite(fin)) temps.push(fin);
  }
  return temps.join(',');
};

/** Oublie l'heure et la minuterie. Pour les tests. */
export const oublierMaintenant = () => {
  arreter();
  abonnes.clear();
  bornesParAbonne.clear();
  heure = maintenantEcole();
  devant = true;
};

/**
 * L'heure de l'école, dans le modèle des séances. `seances` donne les bornes :
 * la minuterie sonne au début ou à la fin le plus proche, et jamais plus tard qu'une minute.
 */
export default function useMaintenant(seances) {
  const id = useId();
  const signature = signatureDe(seances);
  useEffect(() => {
    const temps = signature ? signature.split(',').map(Number) : [];
    bornesParAbonne.set(id, temps);
    programmer();
    return () => {
      bornesParAbonne.delete(id);
      if (abonnes.size > 0) programmer();
    };
  }, [id, signature]);
  return useSyncExternalStore(suivre, lire, lire);
}
