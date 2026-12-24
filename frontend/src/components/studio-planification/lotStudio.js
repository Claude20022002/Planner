/**
 * Lot local du studio (EDT-09 E3b) : cartes de changement, fusion sur une même séance, annuler, refaire, vider.
 * Module pur. Le jeu de la semaine plus le lot alimente le verdict ; rien n'est écrit avant « Appliquer ».
 * `seance.id` de la carte est `id_affectation` du jeu. `apres` ne porte que les champs qui changent (§ 4 bis).
 */
import { evaluerPose, indexerJeu } from '../../../../shared/planning/verdict/index.js';
import { PREFIXE_LOT } from './oubliLot.js';

export const CHAMPS_SEANCE = ['date_seance', 'id_creneau', 'id_salle', 'id_user_enseignant'];
const VERSION = 1;

export const lotVide = () => ({ cartes: [], passe: [], futur: [], prochainId: 1 });

const copieCartes = (cartes) => cartes.map((c) => ({
  ...c, seance: { ...c.seance, avant: { ...c.seance.avant } }, apres: { ...c.apres },
  violations: [...(c.violations ?? [])],
}));

/** Texte du forçage : espaces des bouts ôtés, 3 à 500 caractères (§ 4 bis). */
export const justificationPropre = (texte) => String(texte ?? '').trim();
export const justificationOk = (texte) => {
  const n = justificationPropre(texte).length;
  return n >= 3 && n <= 500;
};

const empiler = (lot) => ({ ...lot, passe: [...lot.passe, copieCartes(lot.cartes)], futur: [] });

const horaireDe = (jeu, idCreneau, date) => jeu.horaires?.[`${idCreneau}|${date}`]
  ?? jeu.creneaux.find((c) => c.id_creneau === idCreneau)
  ?? null;

const avantDe = (seance) => ({
  date_seance: seance.date_seance, id_creneau: seance.id_creneau, id_salle: seance.id_salle ?? null,
  id_user_enseignant: seance.id_user_enseignant, maj: seance.maj ?? null,
});

const apresDepuis = (avant, voulu) => {
  const apres = {};
  for (const champ of CHAMPS_SEANCE) {
    if (voulu[champ] !== undefined && voulu[champ] !== avant[champ]) apres[champ] = voulu[champ];
  }
  return apres;
};

const typeDe = (apres) => {
  if (apres.date_seance !== undefined || apres.id_creneau !== undefined) return 'deplacer';
  if (apres.id_salle !== undefined) return 'changer_salle';
  if (apres.id_user_enseignant !== undefined) return 'changer_enseignant';
  return 'deplacer';
};

/** Carte `deplacer` (ou le type principal) à partir de la séance du jeu et de la pose voulue. */
export const carteDepuisPose = (seance, voulu, extra = {}) => {
  const avant = avantDe(seance);
  const apres = apresDepuis(avant, voulu);
  return {
    id: extra.id ?? null, objet: 'seance', type: typeDe(apres), origine: extra.origine ?? 'main',
    forcer: Boolean(extra.forcer), seance: { id: seance.id_affectation, avant }, apres,
    verdict: extra.verdict ?? null, violations: extra.violations ?? [],
    ...(extra.forcer ? { justification: justificationPropre(extra.justification) } : {}),
  };
};

/** La carte nouvelle est toujours bâtie sur la séance du jeu d'origine : `apres` se lit contre cet avant. */
const fusionner = (existante, nouvelle) => {
  const apres = apresDepuis(existante.seance.avant, { ...existante.seance.avant, ...nouvelle.apres });
  if (!Object.keys(apres).length) return null;
  return {
    ...existante, type: typeDe(apres), origine: nouvelle.origine ?? existante.origine,
    forcer: Boolean(nouvelle.forcer), apres, verdict: nouvelle.verdict ?? existante.verdict,
    violations: nouvelle.violations ?? existante.violations, marque: nouvelle.marque ?? existante.marque,
    ...(nouvelle.forcer ? { justification: justificationPropre(nouvelle.justification) } : { justification: undefined }),
  };
};

/** Ajoute une carte, ou fusionne avec celle de la même séance. Un retour à l'état d'origine retire la carte. */
export const ajouterCarte = (lot, carte) => {
  if (!carte?.seance?.id) return lot;
  if (carte.forcer && !justificationOk(carte.justification)) return lot;
  const i = lot.cartes.findIndex((c) => c.seance.id === carte.seance.id);
  const vide = !carte.apres || !Object.keys(carte.apres).length;
  if (vide && i < 0) return lot;
  const suivant = empiler(lot);
  if (i < 0) {
    const id = carte.id ?? `c-${lot.prochainId}`;
    return { ...suivant, cartes: [...copieCartes(lot.cartes), { ...carte, id }], prochainId: lot.prochainId + 1 };
  }
  const fusion = vide ? null : fusionner(lot.cartes[i], carte);
  const cartes = copieCartes(lot.cartes);
  if (!fusion) cartes.splice(i, 1);
  else cartes[i] = fusion;
  return { ...suivant, cartes };
};

export const retirerCarte = (lot, idCarte) => {
  if (!lot.cartes.some((c) => c.id === idCarte)) return lot;
  return { ...empiler(lot), cartes: lot.cartes.filter((c) => c.id !== idCarte) };
};

export const annuler = (lot) => {
  if (!lot.passe.length) return lot;
  const passe = lot.passe.slice(0, -1);
  return { ...lot, cartes: copieCartes(lot.passe[lot.passe.length - 1]), passe, futur: [copieCartes(lot.cartes), ...lot.futur] };
};

export const refaire = (lot) => {
  if (!lot.futur.length) return lot;
  return {
    ...lot, cartes: copieCartes(lot.futur[0]), passe: [...lot.passe, copieCartes(lot.cartes)], futur: lot.futur.slice(1),
  };
};

export const vider = (lot) => (lot.cartes.length ? { ...empiler(lot), cartes: [] } : lot);

export const peutAnnuler = (lot) => lot.passe.length > 0;
export const peutRefaire = (lot) => lot.futur.length > 0;
export const nombreDeCartes = (lot) => lot.cartes.length;

/** Copie du jeu où chaque carte occupe sa place d'après : la case d'origine est libre, la nouvelle occupée. */
export const appliquerAuJeu = (jeu, lot) => {
  const parId = new Map((lot?.cartes ?? []).map((c) => [c.seance.id, c]));
  return {
    ...jeu,
    seances: jeu.seances.map((s) => {
      const carte = parId.get(s.id_affectation);
      if (!carte) return s;
      const suivant = { ...s, ...carte.apres };
      const horaire = horaireDe(jeu, suivant.id_creneau, suivant.date_seance);
      return horaire ? { ...suivant, heure_debut: horaire.heure_debut, heure_fin: horaire.heure_fin } : suivant;
    }),
  };
};

/** Cartes du corps de `POST /lots` : champs du contrat seulement. `justification` seulement si `forcer`. */
export const cartesPourEnvoi = (lot) => lot.cartes.map((c) => ({
  id: c.id, objet: c.objet, type: c.type, origine: c.origine, forcer: Boolean(c.forcer),
  seance: { id: c.seance.id, avant: { ...c.seance.avant } }, apres: { ...c.apres },
  ...(c.forcer ? { justification: justificationPropre(c.justification) } : {}),
}));

/** 200 cartes ou 256 Kio : le serveur répond 413, l'écran garde le lot. */
export const lotTropGrand = (lot) => {
  if ((lot?.cartes?.length ?? 0) > 200) return true;
  const octets = new TextEncoder().encode(JSON.stringify({ cartes: cartesPourEnvoi(lot ?? lotVide()) })).length;
  return octets > 256 * 1024;
};

export const cleDuLot = ({ ecole, compte, vue, id, semaine }) =>
  `${PREFIXE_LOT}${ecole}.${compte}.${vue}.${id}.${semaine}`;

export const serialiser = (lot) => JSON.stringify({ version: VERSION, prochainId: lot.prochainId, cartes: lot.cartes });

export const deserialiser = (texte) => {
  try {
    const lu = JSON.parse(texte);
    if (!lu || !Array.isArray(lu.cartes)) return lotVide();
    return { cartes: copieCartes(lu.cartes), passe: [], futur: [], prochainId: Number(lu.prochainId) || lu.cartes.length + 1 };
  } catch {
    return lotVide();
  }
};

/** Relit le lot contre le jeu : une séance absente ou dont le `maj` a changé est marquée, la carte reste. */
export const marquerSelonJeu = (lot, jeu) => {
  const parId = new Map(jeu.seances.map((s) => [s.id_affectation, s]));
  return {
    ...lot,
    cartes: lot.cartes.map((c) => {
      const s = parId.get(c.seance.id);
      if (!s) return { ...c, marque: 'seance_absente' };
      if ((s.maj ?? null) !== (c.seance.avant.maj ?? null)) return { ...c, marque: 'seance_changee' };
      if (!c.marque) return c;
      const reste = { ...c };
      delete reste.marque;
      return reste;
    }),
  };
};

/** Recalcule le verdict de chaque carte sur le jeu plus tout le lot (état final, question 5). */
export const revalider = (lot, jeu, evaluer = evaluerPose) => {
  const jeuLot = appliquerAuJeu(jeu, lot);
  const index = indexerJeu(jeuLot);
  return {
    ...lot,
    cartes: lot.cartes.map((c) => {
      const s = jeuLot.seances.find((x) => x.id_affectation === c.seance.id);
      if (!s) return { ...c, verdict: 'impossible', violations: [] };
      const { verdict, violations } = evaluer(index, s);
      return { ...c, verdict, violations };
    }),
  };
};
