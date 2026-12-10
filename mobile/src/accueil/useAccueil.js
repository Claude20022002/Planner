// Rôle : données de l'accueil (Aujourd'hui) : séances et alertes du tableau, copie hors ligne, séance en vedette, reste de la journée, supports du cours.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { findSpotlight, groupByDay, toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { chargerAlertes, chargerTableau, compterDocumentsCours } from '../api/donnees';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache } from '../cache';
import { HORIZON_TABLEAU_JOURS } from '../config';
import useRafraichissement from '../hooks/useRafraichissement';

// Les dates reviennent du cache en texte : on refait des objets Date
const reviver = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/**
 * Séances et alertes du tableau ; en cas d'échec, la dernière copie en cache (lecture seule).
 * Retourne de quoi mettre l'écran à jour en une fois.
 */
const lireTableau = async (utilisateur, silencieux) => {
  try {
    const [{ seances }, alertes] = await Promise.all([chargerTableau(HORIZON_TABLEAU_JOURS), utilisateur ? chargerAlertes(utilisateur.id_user).catch(() => []) : []]);
    const le = new Date();
    ecrireCache('tableau', { seances, alertes }, le);
    return { seances, alertes, le, etat: { chargement: false, erreur: false, horsLigne: false, le: le.toISOString(), rafraichit: false } };
  } catch (erreur) {
    const cache = await lireCache('tableau');
    const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    return {
      seances: cache ? cache.donnees.seances.map(reviver) : null,
      alertes: cache ? cache.donnees.alertes || [] : null,
      le: new Date(),
      etat: { chargement: false, erreur: !cache && !silencieux, horsLigne: Boolean(cache) && horsLigne, le: cache?.le ?? null, rafraichit: false },
    };
  }
};

/**
 * Ce que montre l'accueil à cet instant : la vedette, le reste d'aujourd'hui, le prochain jour de cours.
 * La vedette n'est jamais répétée : ni dans aujourd'hui, ni dans le prochain jour quand elle en est
 * (essai sur téléphone du 9 déc. : la séance de demain apparaissait deux fois). Un jour vidé par ce
 * retrait laisse la place au jour de cours suivant (le chef : « le bas est trop vide »).
 */
export const decouperJournee = (seances, maintenant) => {
  const aVenir = seances.filter((s) => !s.end || s.end > maintenant);
  const vedette = findSpotlight(aVenir, maintenant);
  const aujourdhui = toLocalISODate(maintenant);
  const jours = groupByDay(aVenir);
  const sansVedette = (items) => items.filter((s) => s.id !== vedette?.session.id);
  const duJour = sansVedette(jours.find((j) => j.date === aujourdhui)?.items ?? []);
  const prochainJour = jours
    .filter((j) => j.date > aujourdhui)
    .map((j) => ({ ...j, items: sansVedette(j.items) }))
    .find((j) => j.items.length > 0) ?? null;
  return { vedette, duJour, prochainJour };
};

export default function useAccueil(utilisateur) {
  const [seances, setSeances] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [supports, setSupports] = useState({ cle: '', documents: 0 });
  const [etat, setEtat] = useState({ chargement: true, erreur: false, horsLigne: false, le: null, rafraichit: false });
  const [maintenant, setMaintenant] = useState(() => maintenantEcole());

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lireTableau(utilisateur, silencieux).then((lu) => {
        if (lu.seances) setSeances(lu.seances);
        if (lu.alertes) setAlertes(lu.alertes);
        // Maintenant à l'heure de l'école, dans le modèle des séances (M-10)
        setMaintenant(maintenantEcole(lu.le));
        setEtat(lu.etat);
      }),
    [utilisateur]
  );

  useEffect(() => {
    // Le cache s'affiche tout de suite, la mise à jour arrive ensuite
    lireCache('tableau').then((cache) => {
      if (cache) {
        setSeances(cache.donnees.seances.map(reviver));
        setAlertes(cache.donnees.alertes || []);
        setEtat((e) => ({ ...e, chargement: false, le: cache.le }));
      }
    });
    charger();
  }, [charger]);
  useRafraichissement(charger);

  const journee = useMemo(() => decouperJournee(seances, maintenant), [seances, maintenant]);
  const codeVedette = journee.vedette?.session.courseCode;
  const idCoursVedette = journee.vedette?.session.raw?.cours?.id_cours;

  // Documents publiés du cours en vedette. Sans id_cours, la ligne de supports reste cachée.
  useEffect(() => {
    if (!codeVedette || !idCoursVedette) return undefined;
    let actif = true;
    const cle = String(idCoursVedette);
    compterDocumentsCours(idCoursVedette).then(
      (total) => { if (actif) setSupports({ cle, documents: total }); },
      () => { if (actif) setSupports({ cle, documents: 0 }); }
    );
    return () => { actif = false; };
  }, [codeVedette, idCoursVedette]);
  const nombreSupports = supports.cle === String(idCoursVedette ?? '') ? supports.documents : 0;
  const supportsVedette = codeVedette && nombreSupports > 0 ? { [codeVedette]: { documents: nombreSupports } } : {};

  const rafraichir = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };
  return { ...journee, seances, alertes, supports: supportsVedette, etat, maintenant, codeVedette, charger, rafraichir };
}
