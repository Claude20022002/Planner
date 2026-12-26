/**
 * Phrases du tableau du jour (EDT-09 P1, pas 2), pures : titre du jour, heures, en-têtes de lignes, de colonnes et de
 * sections, textes des cartes et des cases « prises ». Elles reçoivent `t` (clés de `studioPlanificationTableau`) et
 * la langue, et sont calculées une fois par modèle, pas à chaque rendu d'une case (leçon des mesures d'E2).
 */
import { lineColor } from '../../../../../shared/tokens.js';
import { formaterDate } from '../formats.js';
import { cleDeCase } from './modeleTableau.js';
import { CLE_SANS_SALLE } from './regroupements.js';

/** « 8 h 30 » en français, « 8:30 » sinon ; « 10 h » pour une heure pile. */
export const heureCourte = (hhmm, langue) => {
  const [h, m] = String(hhmm).split(':');
  if (String(langue).startsWith('fr')) return m === '00' ? `${Number(h)} h` : `${Number(h)} h ${m}`;
  return `${Number(h)}:${m}`;
};

/** « Mardi 9 janvier » : jour, date et mois, première lettre en capitale. */
export const titreDuJour = (date, langue) => {
  const texte = formaterDate(date, langue, { weekday: 'long', day: 'numeric', month: 'long' });
  return texte.charAt(0).toLocaleUpperCase(langue) + texte.slice(1);
};

/** « Bo Diallo » : prénom et nom, ou null. */
export const nomPersonne = (p) => (p ? [p.prenom, p.nom].filter(Boolean).join(' ') || null : null);

/** Texte visible et nom accessible de l'en-tête d'une ligne. */
export const enteteDeLigne = (ligne, t) => {
  let nom;
  if (ligne.type === 'salle') nom = ligne.cle === CLE_SANS_SALLE ? t('entetes.sansSalle') : ligne.nom;
  else if (ligne.type === 'enseignant') nom = nomPersonne(ligne);
  else if (ligne.type === 'enseignement') nom = [[ligne.nature, ligne.nom ?? ligne.code].filter(Boolean).join(' '), ligne.groupe].filter(Boolean).join(' · ');
  else nom = ligne.nom;
  const affiche = nom || t('entetes.sansNom');
  const visible = ligne.type === 'salle' && ligne.capacite != null
    ? t('entetes.salle', { nom: affiche, capacite: ligne.capacite, count: ligne.compte })
    : t('entetes.ligne', { nom: affiche, count: ligne.compte });
  return { visible, nom: t('entetes.ligneNom', { nom: affiche, count: ligne.compte }) };
};

/** Texte de l'en-tête d'une section (campus, département, filière). */
export const enteteDeSection = (section, t) => {
  const repli = { campus: section.sansSalle ? 'entetes.sansSalle' : 'entetes.sansCampus', departement: 'entetes.sansDepartement' };
  const nom = section.nom || t(repli[section.type] ?? 'entetes.sansFiliere');
  return t('entetes.section', { nom, count: section.compte });
};

/** Texte visible (« 8 h 30 · 38 ») et nom accessible (« 8 h 30 – 10 h 15, 38 séances ») d'une colonne. */
export const enteteDeColonne = (colonne, t, langue) => ({
  visible: t('entetes.colonne', { heure: heureCourte(colonne.heure_debut, langue), count: colonne.compte }),
  nom: t('entetes.colonneNom', {
    heure: `${heureCourte(colonne.heure_debut, langue)} – ${heureCourte(colonne.heure_fin, langue)}`, count: colonne.compte,
  }),
});

// Ce que la carte dit en plus du module, selon la ressource de la ligne (avenant 2, § 8.3)
const DETAILS = {
  salles: ['enseignant', 'groupe'],
  enseignants: ['salle', 'groupe'],
  departements: ['salle', 'groupe'],
  groupes: ['enseignant', 'salle'],
  enseignements: ['groupe', 'salle'],
};

/**
 * Textes d'une carte : module (nature et nom du cours), détails, effectif sur capacité, filet de la filière,
 * nom accessible complet.
 */
export const texteDeLaCarte = (seance, { contexte, regroupement, t }) => {
  const { libelles } = contexte;
  const cours = libelles.cours?.[seance.id_cours];
  const nature = contexte.enseignements.get(seance.id_enseignement)?.composante?.type ?? null;
  const module = [nature, cours?.nom ?? cours?.code].filter(Boolean).join(' ') || t('entetes.sansNom');
  const valeurs = {
    enseignant: nomPersonne(libelles.enseignants?.[seance.id_user_enseignant]),
    salle: seance.id_salle == null ? t('entetes.sansSalle') : libelles.salles?.[seance.id_salle]?.nom ?? null,
    groupe: libelles.groupes?.[seance.id_groupe]?.nom ?? null,
  };
  const details = (DETAILS[regroupement] ?? DETAILS.salles).map((k) => valeurs[k]).filter(Boolean).join(' · ');
  const groupe = contexte.groupes.get(seance.id_groupe);
  const capacite = seance.id_salle == null ? null : contexte.salles.get(seance.id_salle)?.capacite ?? null;
  const effectif = groupe?.effectif != null && capacite != null ? { effectif: groupe.effectif, capacite } : null;
  const nom = [module, details, effectif && t('carte.effectifNom', effectif), seance.horsPortee && t('carte.horsPortee')]
    .filter(Boolean).join(', ');
  return {
    module, details, effectif: effectif && t('carte.effectif', effectif), nom,
    complet: [cours?.code, cours?.nom].filter(Boolean).join(' · ') || module, filet: lineColor(groupe?.id_filiere),
  };
};

/** Texte d'une case prise par la séance d'un groupe parent ou réuni (« pris par CM »), visible et accessible. */
export const texteDuPris = (seance, { contexte, t }) => {
  const cours = contexte.libelles.cours?.[seance.id_cours];
  const nature = contexte.enseignements.get(seance.id_enseignement)?.composante?.type ?? cours?.nom ?? t('entetes.sansNom');
  const groupe = contexte.libelles.groupes?.[seance.id_groupe]?.nom ?? t('entetes.sansNom');
  return { visible: t('carte.pris', { nature }), nom: t('carte.prisNom', { nature, groupe }) };
};

/** Marque d'une séance : celle que donne la piste S (lot, verrou), sinon son statut s'il n'est pas ordinaire. */
export const marqueDe = (seance, marques) => marques?.get(seance.id_affectation)
  ?? (seance.statut === 'reporte' || seance.statut === 'realise' ? seance.statut : null);

/** Mots que les cartes et les cases montrent tels quels, traduits une fois par langue. */
export const motsDuTableau = (t) => ({
  marques: {
    modifiee: t('carte.marques.modifiee'), conflit: t('carte.marques.conflit'), verrouillee: t('carte.marques.verrouillee'),
    a_verifier: t('carte.marques.a_verifier'), reporte: t('carte.statut.reporte'), realise: t('carte.statut.realise'),
  },
  horsPortee: t('carte.horsPortee'),
  verdict: Object.fromEntries(['possible', 'possible_mais', 'impossible', 'actuel', 'calcul', 'horsLigne'].map((v) => [v, t(`verdict.${v}`)])),
  plus: (count) => t('carte.plus', { count }),
  reste: (liste) => t('carte.reste', { liste }),
});

/**
 * Rangées dans l'ordre d'affichage : une ligne de titre au début de chaque section, puis les lignes, chacune avec
 * son en-tête et ses cases dans l'ordre des colonnes (un tableau stable par modèle, pour la mémoire des rangées).
 */
export const rangeesDe = (modele, t) => {
  const sections = new Map(modele.sections.map((s) => [s.cle, s]));
  const rangees = [];
  let derniere = null;
  for (const ligne of modele.lignes) {
    if (ligne.section && ligne.section !== derniere && sections.has(ligne.section)) {
      rangees.push({ type: 'section', cle: `section:${ligne.section}`, texte: enteteDeSection(sections.get(ligne.section), t) });
    }
    derniere = ligne.section ?? null;
    const cases = modele.colonnes.map((col) => modele.cases.get(cleDeCase(ligne.cle, modele.date, col.cle)));
    rangees.push({ type: 'ligne', cle: ligne.cle, ligne, entete: enteteDeLigne(ligne, t), cases });
  }
  return rangees;
};

/** Textes de toutes les cartes et cases prises du jour, par séance : calculés une fois par modèle. */
export const textesDuJour = (modele, { t }) => {
  const cartes = new Map();
  const pris = new Map();
  const options = { contexte: modele.contexte, regroupement: modele.regroupement, t };
  for (const laCase of modele.cases.values()) {
    for (const s of laCase.seances) if (!cartes.has(s.id_affectation)) cartes.set(s.id_affectation, texteDeLaCarte(s, options));
    for (const s of laCase.prisPar) if (!pris.has(s.id_affectation)) pris.set(s.id_affectation, texteDuPris(s, options));
  }
  return { cartes, pris };
};
