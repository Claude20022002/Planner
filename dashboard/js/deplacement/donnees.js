/**
 * Données synthétiques de la maquette de déplacement (aucun appel au noyau).
 * Noms et horaires fictifs ; temps de calcul marqués comme tels.
 */

export const JOURS = [
  { id: 'lun', libelle: 'Lun' },
  { id: 'mar', libelle: 'Mar' },
  { id: 'mer', libelle: 'Mer' },
  { id: 'jeu', libelle: 'Jeu' },
  { id: 'ven', libelle: 'Ven' },
];

/** Créneaux horaires fictifs (pas une grille réelle d’école). */
export const CRENEAUX = [
  { id: 'c08', debut: '08:00', fin: '09:00' },
  { id: 'c09', debut: '09:00', fin: '10:00' },
  { id: 'c10', debut: '10:00', fin: '11:00' },
  { id: 'c11', debut: '11:00', fin: '12:00' },
  { id: 'c14', debut: '14:00', fin: '15:00' },
  { id: 'c15', debut: '15:00', fin: '16:00' },
  { id: 'c16', debut: '16:00', fin: '17:00' },
];

/**
 * Séances fictives. Identifiants anonymes (Ens. A, Gr. G1…).
 * `epinglee` : non déplaçable dans la maquette.
 */
export const SEANCES_INITIALES = [
  {
    id: 's1', titre: 'Algèbre', ens: 'Ens. A', groupe: 'Gr. G1', salle: 'S. A12',
    jour: 'lun', creneau: 'c09', epinglee: false,
  },
  {
    id: 's2', titre: 'Analyse', ens: 'Ens. B', groupe: 'Gr. G1', salle: 'S. B03',
    jour: 'lun', creneau: 'c10', epinglee: true,
  },
  {
    id: 's3', titre: 'Probabilités', ens: 'Ens. A', groupe: 'Gr. G2', salle: 'S. A12',
    jour: 'mar', creneau: 'c09', epinglee: false,
  },
  {
    id: 's4', titre: 'Physique', ens: 'Ens. C', groupe: 'Gr. G2', salle: 'S. C21',
    jour: 'mar', creneau: 'c14', epinglee: false,
  },
  {
    id: 's5', titre: 'Chimie', ens: 'Ens. B', groupe: 'Gr. G3', salle: 'S. B03',
    jour: 'mer', creneau: 'c11', epinglee: false,
  },
  {
    id: 's6', titre: 'Anglais', ens: 'Ens. D', groupe: 'Gr. G1', salle: 'S. D08',
    jour: 'jeu', creneau: 'c15', epinglee: true,
  },
  {
    id: 's7', titre: 'Projet', ens: 'Ens. A', groupe: 'Gr. G3', salle: 'S. A12',
    jour: 'ven', creneau: 'c10', epinglee: false,
  },
  {
    id: 's8', titre: 'Statistique', ens: 'Ens. C', groupe: 'Gr. G1', salle: 'S. C21',
    jour: 'ven', creneau: 'c14', epinglee: false,
  },
];

/**
 * Évalue une case cible pour une séance en mouvement.
 * vert = libre · orange = conflit souple · rouge = conflit dur.
 */
export function evaluerCase(seance, jour, creneau, seances) {
  if (seance.jour === jour && seance.creneau === creneau) {
    return { couleur: 'neutre', regle: 'Emplacement actuel.' };
  }
  const autres = seances.filter((s) => s.id !== seance.id);
  const occupant = autres.find((s) => s.jour === jour && s.creneau === creneau);

  if (occupant) {
    if (occupant.ens === seance.ens) {
      return {
        couleur: 'rouge',
        regle: `Règle dure · enseignant déjà pris (« ${occupant.titre} »).`,
        conflitId: occupant.id,
      };
    }
    if (occupant.groupe === seance.groupe) {
      return {
        couleur: 'rouge',
        regle: `Règle dure · groupe déjà en cours (« ${occupant.titre} »).`,
        conflitId: occupant.id,
      };
    }
    if (occupant.salle === seance.salle) {
      return {
        couleur: 'rouge',
        regle: `Règle dure · salle déjà occupée (« ${occupant.titre} »).`,
        conflitId: occupant.id,
      };
    }
    return {
      couleur: 'orange',
      regle: `Règle souple · autre séance dans le créneau (« ${occupant.titre} ») : permutation possible.`,
      conflitId: occupant.id,
    };
  }

  const memeJour = autres.filter((s) => s.jour === jour && s.ens === seance.ens);
  if (memeJour.length >= 2) {
    return {
      couleur: 'orange',
      regle: 'Règle souple · charge enseignant : déjà deux séances ce jour-là.',
    };
  }

  const idx = CRENEAUX.findIndex((c) => c.id === creneau);
  const voisin = CRENEAUX[idx + 1] || CRENEAUX[idx - 1];
  if (voisin) {
    const trou = autres.find(
      (s) => s.jour === jour && s.groupe === seance.groupe && s.creneau === voisin.id,
    );
    if (!trou && (creneau === 'c11' || creneau === 'c16')) {
      return {
        couleur: 'orange',
        regle: 'Règle souple · risque de trou dans la journée du groupe.',
      };
    }
  }

  return { couleur: 'vert', regle: 'Aucun conflit détecté (données fictives).' };
}

/**
 * Trois propositions de réparation (1, 2 ou 3 séances déplacées).
 * Gain / coût fictifs, étiquetés comme tels.
 */
export function proposerReparations(seance, jour, creneau, evaluation, seances) {
  const base = evaluerCase(seance, jour, creneau, seances);
  const conflit = base.conflitId
    ? seances.find((s) => s.id === base.conflitId)
    : null;

  const p1 = {
    id: 'p1',
    seancesDeplacees: 1,
    titre: 'Réparer · 1 séance',
    detail: conflit
      ? `Déplacer seulement « ${seance.titre} » ici ; « ${conflit.titre} » reste (refus si rouge).`
      : `Placer « ${seance.titre} » sur ${libelleCase(jour, creneau)}.`,
    gain: 'Gain fictif · +12 (souple)',
    cout: 'Coût fictif · 1 changement',
    applicable: base.couleur !== 'rouge' || !conflit,
    mouvements: [{ id: seance.id, jour, creneau }],
  };

  const libre = trouverCaseLibre(conflit || seance, seances, seance.id);
  const p2 = {
    id: 'p2',
    seancesDeplacees: 2,
    titre: 'Réparer · 2 séances',
    detail: conflit && libre
      ? `Échanger : « ${seance.titre} » ici, « ${conflit.titre} » vers ${libelleCase(libre.jour, libre.creneau)}.`
      : `Déplacer « ${seance.titre} » et une séance voisine pour libérer le créneau.`,
    gain: 'Gain fictif · +28 (souple)',
    cout: 'Coût fictif · 2 changements',
    applicable: Boolean(conflit && libre && !conflit.epinglee),
    mouvements: conflit && libre
      ? [
        { id: seance.id, jour, creneau },
        { id: conflit.id, jour: libre.jour, creneau: libre.creneau },
      ]
      : [{ id: seance.id, jour, creneau }],
  };

  const troisieme = seances.find(
    (s) => s.id !== seance.id && (!conflit || s.id !== conflit.id) && !s.epinglee,
  );
  const libre3 = troisieme
    ? trouverCaseLibre(troisieme, seances, seance.id, conflit?.id)
    : null;
  const p3 = {
    id: 'p3',
    seancesDeplacees: 3,
    titre: 'Réparer · 3 séances',
    detail: 'Chaîne de trois déplacements pour absorber le conflit (scénario fictif).',
    gain: 'Gain fictif · +41 (souple)',
    cout: 'Coût fictif · 3 changements',
    applicable: Boolean(conflit && libre && troisieme && libre3 && !conflit.epinglee),
    mouvements: (conflit && libre && troisieme && libre3)
      ? [
        { id: seance.id, jour, creneau },
        { id: conflit.id, jour: libre.jour, creneau: libre.creneau },
        { id: troisieme.id, jour: libre3.jour, creneau: libre3.creneau },
      ]
      : [],
  };

  return [p1, p2, p3];
}

export function libelleCase(jour, creneau) {
  const j = JOURS.find((x) => x.id === jour)?.libelle || jour;
  const c = CRENEAUX.find((x) => x.id === creneau);
  return c ? `${j} ${c.debut}–${c.fin}` : `${j} ${creneau}`;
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
      if (ev.couleur === 'vert') return { jour: j.id, creneau: c.id };
    }
  }
  return null;
}

export function clonerSeances(liste) {
  return liste.map((s) => ({ ...s }));
}
