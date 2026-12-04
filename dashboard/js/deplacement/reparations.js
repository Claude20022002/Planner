/**
 * Réparations locales (Q18). Le geste compte pour une séance.
 * Au plus deux séances en plus (trois déplacées en tout),
 * au plus trois propositions. La suite est « chercher plus loin ».
 * Une proposition applicable ne laisse jamais deux séances dans une case
 * et ne déplace jamais une séance épinglée.
 */
import {
  JOURS,
  CRENEAUX,
  aCaseDouble,
  simulerMouvements,
  evaluerCase,
  libelleCase,
} from './donnees.js';

export function proposerReparations(seance, jour, creneau, evaluation, seances) {
  const base = evaluation || evaluerCase(seance, jour, creneau, seances);
  const conflit = base.conflitId
    ? seances.find((s) => s.id === base.conflitId)
    : null;

  const mvtSeul = [{ id: seance.id, jour, creneau }];
  const seulOk = !aCaseDouble(simulerMouvements(seances, mvtSeul));
  const p1 = {
    id: 'p1',
    seancesDeplacees: 1,
    enPlusDuGeste: 0,
    titre: 'Réparer · 1 séance',
    detail: seulOk
      ? `Placer « ${seance.titre} » sur ${libelleCase(jour, creneau)}.`
      : conflit
        ? `Impossible sans déplacer aussi « ${conflit.titre} » (la case resterait double).`
        : `Impossible : la case ${libelleCase(jour, creneau)} resterait double.`,
    gain: 'Gain fictif · +12 (souple)',
    cout: 'Coût fictif · 1 changement',
    applicable: seulOk && base.niveau !== 'impossible',
    mouvements: mvtSeul,
  };

  const libre = conflit ? premiereCaseLibre(conflit, seances, [seance.id]) : null;
  const mvt2 = conflit && libre
    ? [
      { id: seance.id, jour, creneau },
      { id: conflit.id, jour: libre.jour, creneau: libre.creneau },
    ]
    : [];
  const deuxOk = mvt2.length === 2 && mouvementsApplicables(seances, mvt2);
  const p2 = {
    id: 'p2',
    seancesDeplacees: 2,
    enPlusDuGeste: 1,
    titre: 'Réparer · 2 séances',
    detail: deuxOk
      ? `Échanger : « ${seance.titre} » ici, « ${conflit.titre} » vers ${libelleCase(libre.jour, libre.creneau)}.`
      : conflit?.epinglee
        ? `« ${conflit.titre} » est épinglée : elle ne se déplace pas.`
        : conflit
          ? `Pas de case libre pour déplacer « ${conflit.titre} » sans collision.`
          : 'Pas d’occupant à permuter sur cette case.',
    gain: 'Gain fictif · +28 (souple)',
    cout: 'Coût fictif · 2 changements',
    applicable: deuxOk,
    mouvements: deuxOk ? mvt2 : [],
  };

  const props = [p1, p2];
  const p3 = propositionDeuxEnPlus(seance, jour, creneau, conflit, seances);
  if (p3) props.push(p3);
  return props.filter((p) => p.enPlusDuGeste <= 2 && p.seancesDeplacees <= 3).slice(0, 3);
}

/**
 * Deux séances en plus du geste, seulement si la chaîne existe
 * sans case double et sans épinglée déplacée.
 */
function propositionDeuxEnPlus(seance, jour, creneau, conflit, seances) {
  if (!conflit) return null;
  for (const autre of seances) {
    if (autre.id === seance.id || autre.id === conflit.id) continue;
    if (autre.jour === jour && autre.creneau === creneau) continue;
    const sansAutre = seances.filter((s) => s.id !== autre.id);
    const accueil = evaluerCase(conflit, autre.jour, autre.creneau, sansAutre);
    if (accueil.niveau !== 'bon') continue;
    const libres = casesLibres(autre, seances, [seance.id, conflit.id]);
    for (const libre of libres) {
      const mouvements = [
        { id: seance.id, jour, creneau },
        { id: conflit.id, jour: autre.jour, creneau: autre.creneau },
        { id: autre.id, jour: libre.jour, creneau: libre.creneau },
      ];
      if (!mouvementsApplicables(seances, mouvements)) continue;
      return {
        id: 'p3',
        seancesDeplacees: 3,
        enPlusDuGeste: 2,
        titre: 'Réparer · 2 en plus',
        detail: `Deux séances en plus du geste : « ${conflit.titre} » vers ${libelleCase(autre.jour, autre.creneau)}, « ${autre.titre} » vers ${libelleCase(libre.jour, libre.creneau)}.`,
        gain: 'Gain fictif · +36 (souple)',
        cout: 'Coût fictif · 3 changements',
        applicable: true,
        mouvements,
      };
    }
  }
  return null;
}

/** Faux si une épinglée bouge ou si deux séances finissent dans la même case. */
function mouvementsApplicables(seances, mouvements) {
  if (mouvements.length < 2) return false;
  const epinglee = mouvements.some((m) => seances.find((s) => s.id === m.id)?.epinglee);
  if (epinglee) return false;
  return !aCaseDouble(simulerMouvements(seances, mouvements));
}

function premiereCaseLibre(seance, seances, ignores) {
  return casesLibres(seance, seances, ignores)[0] || null;
}

function casesLibres(seance, seances, ignores) {
  const ignore = new Set(ignores.filter(Boolean));
  const vues = seances.filter((s) => !ignore.has(s.id));
  const libres = [];
  for (const j of JOURS) {
    for (const c of CRENEAUX) {
      const occ = seances.find(
        (s) => s.jour === j.id && s.creneau === c.id && !ignore.has(s.id),
      );
      if (occ) continue;
      if (evaluerCase(seance, j.id, c.id, vues).niveau !== 'bon') continue;
      libres.push({ jour: j.id, creneau: c.id });
    }
  }
  return libres;
}
