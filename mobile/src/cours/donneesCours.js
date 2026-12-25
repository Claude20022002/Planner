// Rôle : données pures de « Mes cours et supports » : une carte par cours, bloc de la Bibliothèque, Flux, « Nouveau » (conception mob-ab-c-cours-et-supports, § 4).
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

const typeSupport = (support) => {
  const lien = support.type === 'lien';
  if (support.type_mime?.toLowerCase().startsWith('video/') || (lien && VIDEO_LIEN.test(support.url ?? ''))) return 'videos';
  return lien ? 'liens' : 'documents';
};

/** Classe les supports publiés, en gardant leur section et leur classe d'origine. */
export const rangerSupports = (espaces) => ['documents', 'liens', 'videos'].map((type) => ({
  type,
  espaces: espaces.map(({ classe, sections }) => ({
    classe,
    sections: sections.map((section) => ({
      ...section,
      supports: section.supports.filter((support) => typeSupport(support) === type),
    })).filter((section) => section.supports.length),
  })).filter((espace) => espace.sections.length),
})).filter((groupe) => groupe.espaces.length);

/** Résumé des supports visibles. Le serveur donne leurs auteurs, pas les enseignants affectés. */
export const resumerSupports = (copie) => {
  const supports = (copie.espaces ?? []).flatMap((e) => e.sections.flatMap((s) => s.supports));
  const auteurs = new Set();
  for (const { auteur } of supports) {
    const nom = [auteur?.prenom, auteur?.nom].filter(Boolean).join(' ').trim();
    if (nom) auteurs.add(nom);
  }
  return { nombre: supports.length + (copie.documents?.length ?? 0), auteurs: [...auteurs] };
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
 * Les dates de visite après un chargement de la liste : un cours vu pour la première fois prend
 * l'instant présent comme repère, pour que toutes les cartes ne s'allument pas à l'installation.
 */
export const reperesDeVisite = (vus, cours, maintenant = new Date()) => {
  const suite = { ...(vus ?? {}) };
  for (const c of cours ?? []) if (!suite[c.id_cours]) suite[c.id_cours] = maintenant.toISOString();
  return suite;
};
