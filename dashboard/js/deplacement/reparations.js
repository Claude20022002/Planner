/**
 * Propositions de réparation locale (données fictives, aucun appel au noyau).
 * Une proposition applicable ne laisse jamais deux séances dans une case.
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

  const libre = conflit && !conflit.epinglee
    ? trouverCaseLibre(conflit, seances, seance.id)
    : null;
  const mvt2 = conflit && libre
    ? [
      { id: seance.id, jour, creneau },
      { id: conflit.id, jour: libre.jour, creneau: libre.creneau },
    ]
    : [];
  const deuxOk = mvt2.length === 2 && !aCaseDouble(simulerMouvements(seances, mvt2));
  const p2 = {
    id: 'p2',
    seancesDeplacees: 2,
    enPlusDuGeste: 1,
    titre: 'Réparer · 2 séances',
    detail: deuxOk
      ? `Échanger : « ${seance.titre} » ici, « ${conflit.titre} » vers ${libelleCase(libre.jour, libre.creneau)}.`
      : conflit
        ? `Pas de case libre pour déplacer « ${conflit.titre} » sans collision.`
        : 'Pas d’occupant à permuter sur cette case.',
    gain: 'Gain fictif · +28 (souple)',
    cout: 'Coût fictif · 2 changements',
    applicable: deuxOk,
    mouvements: mvt2,
  };

  const ignores = new Set([seance.id, conflit?.id].filter(Boolean));
  const troisieme = seances.find((s) => !ignores.has(s.id) && !s.epinglee);
  let mvt3 = [];
  if (conflit && libre && troisieme) {
    const apresDeux = simulerMouvements(seances, mvt2);
    const libre3 = trouverCaseLibre(troisieme, apresDeux, seance.id, conflit.id);
    if (libre3) {
      mvt3 = [
        ...mvt2,
        { id: troisieme.id, jour: libre3.jour, creneau: libre3.creneau },
      ];
    }
  }
  const troisOk = mvt3.length === 3 && !aCaseDouble(simulerMouvements(seances, mvt3));
  const p3 = {
    id: 'p3',
    seancesDeplacees: 3,
    enPlusDuGeste: 2,
    titre: 'Réparer · 3 séances',
    detail: troisOk
      ? `Chaîne de trois déplacements : « ${seance.titre} », « ${conflit.titre} », « ${troisieme.titre} ».`
      : 'Chaîne de trois déplacements impossible sans collision (scénario fictif).',
    gain: 'Gain fictif · +41 (souple)',
    cout: 'Coût fictif · 3 changements',
    applicable: troisOk,
    mouvements: mvt3,
  };

  return [p1, p2, p3];
}

function trouverCaseLibre(seance, seances, ...ignores) {
  const ignore = new Set(ignores.filter(Boolean));
  for (const j of JOURS) {
    for (const c of CRENEAUX) {
      const occ = seances.find(
        (s) => s.jour === j.id && s.creneau === c.id && !ignore.has(s.id),
      );
      if (occ) continue;
      const ev = evaluerCase(seance, j.id, c.id, seances.filter((s) => !ignore.has(s.id)));
      if (ev.niveau === 'bon') return { jour: j.id, creneau: c.id };
    }
  }
  return null;
}
