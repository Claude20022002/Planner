// Rôle : données pures de « Mes cours et supports » : une carte par cours, tri par prochaine séance, bloc de la Bibliothèque, « Nouveau » (conceptions mob-ab-c-cours-et-supports, § 4, et mob-24-page-du-cours) ; les règles du Flux et des thèmes sont dans shared/cours/flux.js.
import { estNouveau } from '../../../shared/cours/flux.js';
import { fusionnerEnseignants, plusProcheSeance } from './ficheCours';

/** Types de la Bibliothèque qui viennent dans le cours (Q2) ; « article » reste dans la Bibliothèque */
export const TYPES_DU_COURS = ['cours', 'td', 'tp', 'examen', 'exercice'];

/** Rangement du bloc « De la Bibliothèque » : annales et exercices ensemble (Q2) */
export const GROUPES_BIBLIOTHEQUE = [
  { cle: 'cours', types: ['cours'] },
  { cle: 'td', types: ['td'] },
  { cle: 'tp', types: ['tp'] },
  { cle: 'entrainement', types: ['examen', 'exercice'] },
];

// « 12 » (le cours entier) ou « 12-4 » (lien de notification : cours et groupe)
const CLASSE = /^(\d{1,10})(?:-(\d{1,10}))?$/;

/** Paramètre `classe` de l'adresse : { idCours, idGroupe } (idGroupe nul pour le cours entier), ou null */
export const lireClasse = (valeur) => {
  const trouve = typeof valeur === 'string' ? CLASSE.exec(valeur) : null;
  return trouve ? { idCours: Number(trouve[1]), idGroupe: trouve[2] ? Number(trouve[2]) : null } : null;
};

/**
 * Les classes de `GET /etudiant/cours` (une ligne par cours et groupe) réunies en une carte par cours
 * (Q13), par ordre alphabétique : { id_cours, code_cours, nom_cours, classes: [{ id_groupe, nom_groupe, questions_actives }] }.
 */
export const regrouperParCours = (classes) => {
  const parCours = new Map();
  for (const c of classes ?? []) {
    if (!parCours.has(c.id_cours)) {
      parCours.set(c.id_cours, { id_cours: c.id_cours, code_cours: c.code_cours, nom_cours: c.nom_cours, classes: [], enseignants: [], prochaine_seance: null });
    }
    const cours = parCours.get(c.id_cours);
    if (!cours.classes.some((k) => k.id_groupe === c.id_groupe)) cours.classes.push({ id_groupe: c.id_groupe, nom_groupe: c.nom_groupe, ...(c.mes_classes && { mes_classes: c.mes_classes }), questions_actives: c.questions_actives === true });
    cours.enseignants = fusionnerEnseignants([...cours.enseignants, ...(c.enseignants ?? [])]);
    cours.prochaine_seance = plusProcheSeance(cours.prochaine_seance, c.prochaine_seance ?? null);
  }
  return [...parCours.values()].sort((a, b) => String(a.nom_cours).localeCompare(String(b.nom_cours)));
};

/** Les identifiants des documents déjà épinglés dans une section (un `uid` repris de StudyLib reste le même, BIB-05) */
const idsEpingles = (espaces) => new Set((espaces ?? []).flatMap((e) => e.sections.flatMap((s) => s.supports.map((x) => x.id_document).filter(Boolean))));

/** Documents de la Bibliothèque gardés pour le cours : les types du cours, sans ceux déjà épinglés (Q1) */
export const documentsDuCours = (documents, espaces) => {
  const epingles = idsEpingles(espaces);
  return (documents ?? []).filter((d) => TYPES_DU_COURS.includes(d.type) && !epingles.has(d.uid));
};

/** Le bloc « De la Bibliothèque », rangé par type ; un type sans document n'a pas de sous-titre */
export const rangerParType = (documents) =>
  GROUPES_BIBLIOTHEQUE.map((g) => ({ cle: g.cle, documents: (documents ?? []).filter((d) => g.types.includes(d.type)) })).filter((g) => g.documents.length > 0);

const VIDEO_LIEN = /^https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|vimeo\.com)\/|\.(?:mp4|webm|mov)(?:[?#]|$)/i;

/** documents, liens ou videos : l'icône et le format écrits sur la ligne */
export const typeSupport = (support) => {
  const lien = support.type === 'lien';
  if (support.type_mime?.toLowerCase().startsWith('video/') || (lien && VIDEO_LIEN.test(support.url ?? ''))) return 'videos';
  return lien ? 'liens' : 'documents';
};

/** Les cours qui ont une séance à venir, de la plus proche à la plus lointaine, puis les autres (MOB-24, § 4.1) */
export const classerParSeance = (cours, jour) => {
  const aVenir = (c) => Boolean(c.prochaine_seance?.date >= jour);
  const cle = (c) => `${c.prochaine_seance.date} ${c.prochaine_seance.heure_debut}`;
  return {
    avec: (cours ?? []).filter(aVenir).sort((a, b) => cle(a).localeCompare(cle(b))),
    sans: (cours ?? []).filter((c) => !aVenir(c)),
  };
};

const date = (valeur) => {
  const t = valeur ? new Date(valeur).getTime() : NaN;
  return Number.isNaN(t) ? null : t;
};

/** La date la plus récente du cours (support, document ou sondage), en ISO ; null s'il n'y a rien */
export const derniereNouveaute = ({ espaces, documents, sondages }) => {
  const dates = [
    ...(espaces ?? []).flatMap((e) => e.sections.flatMap((s) => s.supports.map((x) => date(x.createdAt)))),
    ...(documents ?? []).map((d) => date(d.depose_le)),
    ...(sondages ?? []).map((s) => date(s.createdAt)),
  ].filter((t) => t !== null);
  return dates.length ? new Date(Math.max(...dates)).toISOString() : null;
};

/** Nombre de supports arrivés depuis ma dernière visite */
export const compterNouveaux = (espaces, vuLe) => (espaces ?? []).flatMap((e) => e.sections.flatMap((s) => s.supports)).filter((x) => estNouveau(x.createdAt, vuLe)).length;

/**
 * Les dates de visite après un chargement de la liste : un cours vu pour la première fois prend
 * l'instant présent comme repère, pour que toutes les cartes ne s'allument pas à l'installation.
 */
export const reperesDeVisite = (vus, cours, maintenant = new Date()) => {
  const suite = { ...(vus ?? {}) };
  for (const c of cours ?? []) if (!suite[c.id_cours]) suite[c.id_cours] = maintenant.toISOString();
  return suite;
};
