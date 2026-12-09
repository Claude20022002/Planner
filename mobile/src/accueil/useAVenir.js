// Rôle : charge ce qui arrive bientôt (examens, événements) et les annonces pour l'accueil ; copie hors ligne, discret en cas d'échec.
import { useCallback, useEffect, useState } from 'react';
import { chargerAnnonces } from '../api/donnees';
import { planner } from '../api/client';
import { ecrireCache, lireCache } from '../cache';
import { chargerExamens } from '../etudes/examens';
import useRafraichissement from '../hooks/useRafraichissement';
import { fenetreAVenir } from './aVenir';

const CLE = 'aVenir';
const VIDE = { evenements: [], examens: [], annonces: [] };

/** Chaque source répond seule : une source en panne n'efface pas les deux autres */
const lire = async () => {
  const { du, au } = fenetreAVenir();
  const [evenements, examens, annonces] = await Promise.all([
    planner(`/evenements?date_from=${encodeURIComponent(du)}&date_to=${encodeURIComponent(au)}`).then((r) => (Array.isArray(r) ? r : r?.data ?? [])).catch(() => null),
    chargerExamens().then((r) => r.aVenir).catch(() => null),
    chargerAnnonces().then((r) => r.annonces).catch(() => null),
  ]);
  return { evenements, examens, annonces };
};

export default function useAVenir() {
  const [donnees, setDonnees] = useState(VIDE);

  const charger = useCallback(
    () =>
      lire().then((lu) => {
        setDonnees((avant) => ({ evenements: lu.evenements ?? avant.evenements, examens: lu.examens ?? avant.examens, annonces: lu.annonces ?? avant.annonces }));
        if (lu.evenements && lu.examens && lu.annonces) ecrireCache(CLE, lu);
      }),
    []
  );

  useEffect(() => {
    lireCache(CLE).then((cache) => cache && setDonnees({ ...VIDE, ...cache.donnees }));
    charger();
  }, [charger]);
  useRafraichissement(charger);

  return { ...donnees, charger };
}
