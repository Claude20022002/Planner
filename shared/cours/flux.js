/**
 * Règles communes du cours de l'étudiant (COU-16, § 5.1), pour le téléphone et le site : état d'un
 * devoir, groupes d'« À faire », ordre des publications et des thèmes, couleur d'un cours. Calculs
 * seuls : ni écran, ni texte, ni lecture.
 */
import { lineColor } from '../tokens.js';

export const PUBLICATIONS_PAR_PAGE = 20;
export const DEVOIRS_A_VENIR = 3;

const instant = (valeur) => {
  const t = valeur ? new Date(valeur).getTime() : NaN;
  return Number.isNaN(t) ? null : t;
};
const croissant = (champ) => (a, b) => (instant(a[champ]) ?? Infinity) - (instant(b[champ]) ?? Infinity) || 0;
const parLimite = croissant('date_limite');

/** Couleur de la pastille et du bandeau : celle que l'emploi du temps donne déjà au cours, d'après son code ; sans code, son identifiant */
export const couleurCours = (cours) => lineColor(cours?.code_cours || cours?.id_cours);

/** Première lettre ou premier chiffre du nom, pour la pastille */
export const initialeCours = (nom) => (/[\p{L}\p{N}]/u.exec(nom ?? '')?.[0] ?? '').toLocaleUpperCase();

/** « Nouveau » : arrivé après ma dernière visite. Jamais venu : rien n'est nouveau, le premier passage sert de repère. */
export const estNouveau = (date, vuLe) => Boolean(instant(date) && instant(vuLe) && instant(date) > instant(vuLe));

/**
 * Où en est mon devoir : `rendu`, `aRendre`, `retard` (limite passée, dépôt encore ouvert) ou `ferme`
 * (limite passée, plus aucune copie acceptée). La fermeture se recalcule : une copie lue hors ligne vieillit.
 */
export const etatDevoir = (devoir, maintenant = new Date()) => {
  if (devoir.rendu) return 'rendu';
  const limite = instant(devoir.date_limite);
  if (limite === null || limite > maintenant.getTime()) return 'aRendre';
  const fermeture = instant(devoir.date_fermeture);
  return devoir.depot_ouvert === false || (fermeture !== null && fermeture <= maintenant.getTime()) ? 'ferme' : 'retard';
};

const parEtat = (devoirs, maintenant) => {
  const groupes = { rendu: [], aRendre: [], retard: [], ferme: [] };
  for (const d of devoirs ?? []) groupes[etatDevoir(d, maintenant)].push(d);
  return groupes;
};

/**
 * « À faire » : `enRetard` (dépôt ouvert, celui qui ferme le premier en tête ; puis les dépôts fermés),
 * `aRendre` par date limite, `rendus` du dernier au premier. `nombre` et `nombreEnRetard` ne comptent que
 * ce qui peut encore se rendre.
 */
export const classerAFaire = (devoirs, maintenant = new Date()) => {
  const { rendu, aRendre, retard, ferme } = parEtat(devoirs, maintenant);
  const date = (d) => instant(d.rendu_le) ?? instant(d.date_limite) ?? 0;
  return {
    enRetard: [...retard.sort((a, b) => croissant('date_fermeture')(a, b) || parLimite(a, b)), ...ferme.sort((a, b) => parLimite(b, a))],
    aRendre: aRendre.sort(parLimite),
    rendus: rendu.sort((a, b) => date(b) - date(a)),
    nombre: retard.length + aRendre.length,
    nombreEnRetard: retard.length,
  };
};

/** « À venir » : ce qui peut encore se rendre, retard compris, par date limite */
export const devoirsAVenir = (devoirs, maintenant = new Date()) => {
  const { aRendre, retard } = parEtat(devoirs, maintenant);
  return [...retard, ...aRendre].sort(parLimite).slice(0, DEVOIRS_A_VENIR);
};

/** Dans un thème : ce qui peut encore se rendre, par date limite, puis le reste, le dernier en tête */
export const trierDevoirs = (devoirs, maintenant = new Date()) => {
  const { rendu, aRendre, retard, ferme } = parEtat(devoirs, maintenant);
  return [...[...retard, ...aRendre].sort(parLimite), ...[...rendu, ...ferme].sort((a, b) => parLimite(b, a))];
};

/**
 * Les noms de classe à écrire pour l'étudiant, sans doublon : les siennes (`mes_classes`), jamais sa
 * promotion. Sans ce champ (ancien serveur, ancienne copie du téléphone), le nom du groupe.
 */
export const nomsDeMesClasses = (classes) => [...new Set((classes ?? []).flatMap((c) => (c?.mes_classes?.length ? c.mes_classes : [c?.nom_groupe])).filter(Boolean))];

/** Le groupe ne se précise que si l'étudiant a vraiment plusieurs classes dans le cours. */
const aPlusieursClasses = (espaces) => nomsDeMesClasses((espaces ?? []).map((e) => e.classe)).length > 1;

// À la même date : ce qui demande un travail d'abord
const RANG = { devoir: 0, support: 1, lien: 2, annonce: 3 };

/**
 * Les publications d'un cours, de la plus récente à la plus ancienne : { cle, genre, titre, date, auteur,
 * groupe, nouveau, objet }. `genre` : devoir, support, lien ou annonce. Le groupe n'est donné que si
 * l'étudiant a plusieurs classes dans ce cours. Ce qui n'a pas de date n'est pas une publication. Un devoir écrit dans
 * « À venir » n'est pas répété ici : il y revient une fois rendu ou fermé.
 */
export const listerPublications = ({ espaces, devoirs, annonces, vuLe, maintenant = new Date() }) => {
  const aVenir = new Set(devoirsAVenir(devoirs, maintenant).map((d) => d.id));
  const plusieurs = aPlusieursClasses(espaces);
  const ligne = (genre, id, titre, date, objet, groupe) => ({ cle: `${genre}-${id}`, genre, titre, date, auteur: objet.auteur ?? null, groupe: (plusieurs && groupe) || null, nouveau: estNouveau(date, vuLe), objet });
  return [
    ...(devoirs ?? []).filter((d) => !aVenir.has(d.id)).map((d) => ligne('devoir', d.id, d.titre, d.donne_le, d, d.groupe?.nom)),
    ...(espaces ?? []).flatMap(({ classe, sections }) => sections.flatMap((s) => s.supports.map((x) => ligne(x.type === 'lien' ? 'lien' : 'support', x.id_support, x.titre, x.createdAt, x, classe.nom_groupe)))),
    ...(annonces ?? []).map((a) => ligne('annonce', a.id, a.titre, a.date, a)),
  ]
    .filter((p) => instant(p.date) !== null)
    .sort((a, b) => instant(b.date) - instant(a.date) || RANG[a.genre] - RANG[b.genre]);
};

/**
 * « Travaux et devoirs » : { themes, autres }. Un thème est une section du prof : { id, titre, nature,
 * objectif, groupe, devoirs, supports }, le dernier où quelque chose a été publié en tête, puis l'ordre du
 * prof. Sans devoir, support ni objectif, il n'y est pas. `autres` : les devoirs sans thème.
 */
export const rangerParTheme = ({ espaces, devoirs, maintenant = new Date() }) => {
  const plusieurs = aPlusieursClasses(espaces);
  const themes = new Map();
  for (const { classe, sections } of espaces ?? []) {
    for (const s of sections) themes.set(s.id_section, { id: s.id_section, titre: s.titre, nature: s.nature ?? null, objectif: s.objectif ?? null, groupe: plusieurs ? classe.nom_groupe : null, devoirs: [], supports: s.supports });
  }
  const autres = [];
  for (const d of trierDevoirs(devoirs, maintenant)) {
    const theme = d.theme;
    if (!theme) {
      autres.push(d);
      continue;
    }
    // Une section sans support n'est pas envoyée : le devoir porte alors le nom de son thème
    if (!themes.has(theme.id_section)) themes.set(theme.id_section, { id: theme.id_section, titre: theme.titre, nature: theme.nature ?? null, objectif: null, groupe: (plusieurs && d.groupe?.nom) || null, devoirs: [], supports: [] });
    themes.get(theme.id_section).devoirs.push(d);
  }
  const derniere = (t) => Math.max(0, ...t.supports.map((x) => instant(x.createdAt) ?? 0), ...t.devoirs.map((d) => instant(d.donne_le) ?? 0));
  return {
    themes: [...themes.values()].filter((t) => t.devoirs.length || t.supports.length || t.objectif).sort((a, b) => derniere(b) - derniere(a)),
    autres,
  };
};
