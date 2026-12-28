// Rôle : données pures de « Mes cours et supports » : une carte par cours, tri par prochaine séance, sections, bloc de la Bibliothèque, Flux, « Nouveau » (conceptions mob-ab-c-cours-et-supports, § 4, et mob-24-page-du-cours).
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

export const JOURS_FLUX = 30;
export const MAX_FLUX = 20;
const JOUR_MS = 864e5;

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
    if (!cours.classes.some((k) => k.id_groupe === c.id_groupe)) cours.classes.push({ id_groupe: c.id_groupe, nom_groupe: c.nom_groupe, questions_actives: c.questions_actives === true });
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

/**
 * Le Flux, sans les sondages (affichés en tête par l'écran) : supports publiés et documents ajoutés
 * depuis `JOURS_FLUX` jours, du plus récent au plus ancien, `MAX_FLUX` au plus. Le nom du groupe
 * n'est donné que si le cours réunit plusieurs classes.
 */
export const construireFlux = ({ espaces, documents, annonces, maintenant = new Date() }) => {
  const depuis = maintenant.getTime() - JOURS_FLUX * JOUR_MS;
  const plusieurs = (espaces ?? []).length > 1;
  const supports = (espaces ?? []).flatMap((e) =>
    e.sections.flatMap((s) =>
      s.supports.map((x) => ({ cle: `s-${x.id_support}`, genre: x.type === 'lien' ? 'lien' : 'support', titre: x.titre, date: date(x.createdAt), support: x, groupe: plusieurs ? e.classe.nom_groupe : null }))
    )
  );
  const ajoutes = (documents ?? []).map((d) => ({ cle: `d-${d.uid}`, genre: 'document', titre: d.titre, date: date(d.depose_le), document: d, groupe: null }));
  const pubs = (annonces ?? []).map((a) => ({ cle: `a-${a.id}`, genre: 'annonce', titre: a.titre, date: date(a.date), annonce: a, groupe: null }));
  return [...supports, ...ajoutes, ...pubs]
    .filter((x) => x.date !== null && x.date >= depuis && x.date <= maintenant.getTime() + JOUR_MS)
    .sort((a, b) => b.date - a.date)
    .slice(0, MAX_FLUX);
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

/** « Nouveau » : quelque chose est arrivé après ma dernière visite. Jamais vu : pas de pastille (le premier passage sert de repère). */
export const estNouveau = (nouveaute, vuLe) => Boolean(nouveaute && vuLe && date(nouveaute) > date(vuLe));

/**
 * Les sections du cours qui ont un support, toutes classes réunies : { id, titre, groupe, supports, nouveaux }.
 * Chaque support porte `nouveau` ; le groupe n'est donné que si le cours réunit plusieurs classes.
 */
export const listerSections = (espaces, vuLe) => (espaces ?? []).flatMap(({ classe, sections }) => sections
  .filter((s) => s.supports.length)
  .map((s) => {
    const supports = s.supports.map((x) => ({ ...x, nouveau: estNouveau(x.createdAt, vuLe) }));
    return { id: s.id_section, titre: s.titre, groupe: espaces.length > 1 ? classe.nom_groupe : null, supports, nouveaux: supports.filter((x) => x.nouveau).length };
  }));

/** Nombre de supports arrivés depuis ma dernière visite */
export const compterNouveaux = (espaces, vuLe) => listerSections(espaces, vuLe).reduce((total, s) => total + s.nouveaux, 0);

/**
 * Les dates de visite après un chargement de la liste : un cours vu pour la première fois prend
 * l'instant présent comme repère, pour que toutes les cartes ne s'allument pas à l'installation.
 */
export const reperesDeVisite = (vus, cours, maintenant = new Date()) => {
  const suite = { ...(vus ?? {}) };
  for (const c of cours ?? []) if (!suite[c.id_cours]) suite[c.id_cours] = maintenant.toISOString();
  return suite;
};
