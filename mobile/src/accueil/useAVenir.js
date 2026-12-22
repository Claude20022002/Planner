// Rôle : charge ce qui arrive bientôt (examens, événements) et les annonces pour l'accueil ; copie hors ligne, discret en cas d'échec.
import { useCallback, useEffect, useState } from 'react';
import { chargerAnnonces } from '../api/donnees';
import { planner } from '../api/client';
import { ecrireCache, lireCache } from '../cache';
import { chargerExamens } from '../etudes/examens';
import useRafraichissement from '../hooks/useRafraichissement';
import { evenementsDeLEtudiant, fenetreAVenir } from './aVenir';

const CLE = 'aVenir';
const VIDE = { evenements: [], examens: [], annonces: [] };

/** Chaque source répond seule : une source en panne n'efface pas les deux autres */
const lire = async () => {
  const { du, au } = fenetreAVenir();
  const periode = `date_from=${encodeURIComponent(du)}&date_to=${encodeURIComponent(au)}`;
  const [tous, siens, examens, annonces] = await Promise.all([
    // Toute l'école, avec la description (invitation, lieu) ; filtrée ci-dessous
    planner(`/evenements?${periode}`).then((r) => (Array.isArray(r) ? r : r?.data ?? [])).catch(() => null),
    // Ceux que le serveur attribue à l'étudiant (établissement, son campus, sa filière, ses groupes)
    planner(`/emplois-du-temps/moi?du=${encodeURIComponent(du)}&au=${encodeURIComponent(au)}`).then((r) => r?.evenements ?? []).catch(() => null),
    chargerExamens().then((r) => r.aVenir).catch(() => null),
    chargerAnnonces().then((r) => r.annonces).catch(() => null),
  ]);
  return { evenements: evenementsDeLEtudiant(tous, siens), examens, annonces };
};

/**
 * `actif` faux (l'enseignant, MOB-02) : ni lecture du réseau ni copie ; les trois sources sont des routes de
 * l'étudiant (`/emplois-du-temps/moi` lui est réservée) et l'accueil de l'enseignant n'affiche pas ce bloc.
 */
export default function useAVenir({ actif = true } = {}) {
  const [donnees, setDonnees] = useState(VIDE);

  const charger = useCallback(
    () =>
      actif
        ? lire().then((lu) => {
            setDonnees((avant) => ({ evenements: lu.evenements ?? avant.evenements, examens: lu.examens ?? avant.examens, annonces: lu.annonces ?? avant.annonces }));
            if (lu.evenements && lu.examens && lu.annonces) ecrireCache(CLE, lu);
          })
        : Promise.resolve(),
    [actif]
  );

  useEffect(() => {
    if (!actif) return;
    lireCache(CLE).then((cache) => cache && setDonnees({ ...VIDE, ...cache.donnees }));
    charger();
  }, [actif, charger]);
  useRafraichissement(charger);

  // Inactif : rien de lu, rien de montré (une copie d'un autre rôle ne s'affiche pas)
  return { ...(actif ? donnees : VIDE), charger };
}
