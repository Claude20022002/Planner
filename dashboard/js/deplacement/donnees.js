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
 * Mots de l’aperçu (Q13). Le niveau ne se lit jamais à la teinte seule.
 * bon = fond bleu-pale · réserve = contour pointillé bleu · impossible = gris hachuré et icône.
 */
export const LIBELLES_NIVEAU = {
  bon: 'Bon',
  reserve: 'Avec réserve',
  impossible: 'Impossible',
  neutre: 'Ici',
};

/** Motif écrit exigé pour forcer une règle stricte réglable. Rien n’est conservé. */
export function motifAcceptable(texte) {
  return typeof texte === 'string' && texte.trim().length > 0;
}

function accordCreneaux(n) {
  return n === 1 ? '1 autre créneau libre' : `${n} autres créneaux libres`;
}

function refusVerrouille(motif, occupant) {
  return {
    niveau: 'impossible',
    famille: 'verrouillee',
    motifCourt: motif,
    titreOccupant: occupant.titre,
    conflitId: occupant.id,
    regle: '',
  };
}

/**
 * Jugement sans le décompte des créneaux libres (évite l’appel récursif).
 */
function jugerCase(seance, jour, creneau, seances) {
  const autres = seances.filter((s) => s.id !== seance.id);
  const occupant = autres.find((s) => s.jour === jour && s.creneau === creneau);

  if (occupant) {
    if (occupant.ens === seance.ens) return refusVerrouille('enseignant déjà pris', occupant);
    if (occupant.groupe === seance.groupe) return refusVerrouille('groupe déjà en cours', occupant);
    if (occupant.salle === seance.salle) return refusVerrouille('salle déjà occupée', occupant);
    return {
      niveau: 'reserve',
      famille: 'preference',
      regle: `Avec réserve · autre séance dans le créneau (« ${occupant.titre} ») : permutation possible.`,
      conflitId: occupant.id,
    };
  }

  if (creneau === 'c16') {
    return {
      niveau: 'impossible',
      famille: 'reglable',
      regle: 'Règle stricte réglable · créneau de fin de journée interdit par défaut (donnée fictive).',
    };
  }

  const memeJour = autres.filter((s) => s.jour === jour && s.ens === seance.ens);
  if (memeJour.length >= 2) {
    return {
      niveau: 'reserve',
      famille: 'preference',
      regle: 'Avec réserve · charge enseignant : déjà deux séances ce jour-là.',
    };
  }

  const idx = CRENEAUX.findIndex((c) => c.id === creneau);
  const voisin = CRENEAUX[idx + 1] || CRENEAUX[idx - 1];
  if (voisin) {
    const trou = autres.find(
      (s) => s.jour === jour && s.groupe === seance.groupe && s.creneau === voisin.id,
    );
    if (!trou && creneau === 'c11') {
      return {
        niveau: 'reserve',
        famille: 'preference',
        regle: 'Avec réserve · risque de trou dans la journée du groupe.',
      };
    }
  }

  return { niveau: 'bon', famille: null, regle: 'Aucun conflit détecté (données fictives).' };
}

/** Nombre de cases « bon », hors l’emplacement actuel. */
export function compterCreneauxLibres(seance, seances) {
  let n = 0;
  for (const j of JOURS) {
    for (const c of CRENEAUX) {
      if (j.id === seance.jour && c.id === seance.creneau) continue;
      if (jugerCase(seance, j.id, c.id, seances).niveau === 'bon') n += 1;
    }
  }
  return n;
}

/**
 * Évalue une case. Règle verrouillée : phrase et nombre d’autres créneaux libres.
 * Règle stricte réglable : forçage possible, le motif n’est pas journalisé.
 */
export function evaluerCase(seance, jour, creneau, seances) {
  if (seance.jour === jour && seance.creneau === creneau) {
    return { niveau: 'neutre', famille: null, regle: 'Emplacement actuel.' };
  }
  const brut = jugerCase(seance, jour, creneau, seances);
  if (brut.famille !== 'verrouillee') return brut;
  const n = compterCreneauxLibres(seance, seances);
  return {
    ...brut,
    creneauxLibres: n,
    regle: `Règle verrouillée · ${brut.motifCourt} (« ${brut.titreOccupant} »). ${accordCreneaux(n)}.`,
  };
}

/** True si deux séances ou plus partagent une case. */
export function aCaseDouble(seances) {
  const vus = new Set();
  for (const s of seances) {
    const cle = `${s.jour}|${s.creneau}`;
    if (vus.has(cle)) return true;
    vus.add(cle);
  }
  return false;
}

/** Applique des mouvements sur une copie. */
export function simulerMouvements(seances, mouvements) {
  const clone = clonerSeances(seances);
  for (const m of mouvements) {
    const s = clone.find((x) => x.id === m.id);
    if (s) {
      s.jour = m.jour;
      s.creneau = m.creneau;
    }
  }
  return clone;
}

export function libelleCase(jour, creneau) {
  const j = JOURS.find((x) => x.id === jour)?.libelle || jour;
  const c = CRENEAUX.find((x) => x.id === creneau);
  return c ? `${j} ${c.debut}–${c.fin}` : `${j} ${creneau}`;
}

export function clonerSeances(liste) {
  return liste.map((s) => ({ ...s }));
}
