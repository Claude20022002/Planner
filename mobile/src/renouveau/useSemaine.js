// Rôle : données de la semaine du renouveau : les séances, les événements et les examens du lundi au samedi,
// la dernière copie hors ligne — la même clé que l'application existante — et la navigation entre les
// semaines. Aucune fonction de l'existant n'est modifiée : ce hook appelle la même lecture et les mêmes
// normalisations que l'onglet Planning.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { ErreurApi } from '../api/client';
import { chargerSeances } from '../api/donnees';
import { ecrireCache, lireCache } from '../cache';
import { normaliserEvenement } from '../etudes/calendrierAnnee';
import { normaliserExamen } from '../etudes/examens';
import useRafraichissement from '../hooks/useRafraichissement';
import { borneSemaine, cleSemaine, decaler, joursDeLaSemaine, lundiDe } from './agenda';

const ETAT_INITIAL = Object.freeze({ chargement: true, erreur: false, horsLigne: false, jamaisOuverte: false, le: null });
const AUCUNE = Object.freeze([]);
const VIDE = Object.freeze({ seances: AUCUNE, evenements: AUCUNE, examens: AUCUNE });

// Les dates reviennent du cache en texte : on refait des objets Date
const revivre = (seance) => ({ ...seance, start: seance.start ? new Date(seance.start) : null, end: seance.end ? new Date(seance.end) : null });

/** Les données d'une lecture, à la forme attendue par l'écran ; les événements et examens sont normalisés */
const normaliser = (brut) => ({
  seances: (brut.seances ?? []).map(revivre),
  evenements: (brut.evenements ?? []).map(normaliserEvenement),
  examens: (brut.examens ?? []).map(normaliserExamen),
});

/**
 * La semaine demandée ; en cas d'échec, la copie enregistrée sur le téléphone, ou rien.
 * `jamaisOuverte` : la lecture a échoué faute de réseau et aucune copie n'existe pour cette semaine.
 */
const lire = async (lundi, silencieux) => {
  const cle = cleSemaine(lundi);
  const { du, au } = borneSemaine(lundi);
  try {
    const brut = await chargerSeances(du, au);
    const le = new Date();
    // La copie est écrite brute, comme celle de l'existant : les deux propositions la lisent de la même façon
    await ecrireCache(cle, { seances: brut.seances, evenements: brut.evenements, examens: brut.examens }, le);
    return { cle, donnees: normaliser(brut), le, etat: { chargement: false, erreur: false, horsLigne: false, jamaisOuverte: false, le: le.toISOString() } };
  } catch (erreur) {
    const cache = await lireCache(cle);
    const reseau = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    // Anciennes copies : la liste des séances seule
    const copie = cache ? (Array.isArray(cache.donnees) ? { seances: cache.donnees } : cache.donnees) : null;
    return {
      cle,
      donnees: copie ? normaliser(copie) : null,
      le: new Date(),
      etat: {
        chargement: false,
        erreur: !copie && !silencieux,
        horsLigne: Boolean(copie) && reseau,
        jamaisOuverte: !copie && reseau && !silencieux,
        le: cache?.le ?? null,
      },
    };
  }
};

/**
 * Ce que montre la semaine : `jours` (six dates), les séances, événements et examens de la semaine affichée,
 * l'état, et de quoi changer de semaine. `resultat.cle` est la clé des données affichées : tant qu'elle
 * diffère de celle demandée, l'écran montre son état de chargement plutôt que la semaine d'avant.
 */
export default function useSemaine() {
  const [lundi, setLundi] = useState(() => lundiDe(maintenantEcole()));
  const [resultat, setResultat] = useState({ cle: null, donnees: VIDE, etat: ETAT_INITIAL });
  const [maintenant, setMaintenant] = useState(() => maintenantEcole());
  const cle = cleSemaine(lundi);

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lire(lundi, silencieux).then((lu) => {
        setResultat((avant) => {
          // Une relecture silencieuse qui échoue ne doit pas effacer la semaine déjà affichée
          if (silencieux && avant.cle === lu.cle && !lu.donnees) return { ...avant, etat: { ...avant.etat, chargement: false } };
          return { cle: lu.cle, donnees: lu.donnees ?? VIDE, etat: lu.etat };
        });
        // Maintenant à l'heure de l'école, dans le modèle des séances (M-10)
        setMaintenant(maintenantEcole(lu.le));
      }),
    [lundi]
  );

  useEffect(() => {
    charger();
  }, [charger]);
  useRafraichissement(charger);

  const aJour = resultat.cle === cle;
  const donnees = aJour ? resultat.donnees : VIDE;
  const etat = aJour ? resultat.etat : ETAT_INITIAL;
  const jours = useMemo(() => joursDeLaSemaine(lundi), [lundi]);
  const actuel = toLocalISODate(lundi) === toLocalISODate(lundiDe(maintenantEcole()));
  const avancer = (sens) => setLundi((avant) => decaler(avant, 7 * sens));
  const revenir = () => setLundi(lundiDe(maintenantEcole()));

  return { lundi, jours, seances: donnees.seances, evenements: donnees.evenements, examens: donnees.examens, etat, aJour, actuel, maintenant, avancer, revenir, charger };
}
