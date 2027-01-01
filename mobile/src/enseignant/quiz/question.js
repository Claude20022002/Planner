// Rôle : brouillon d'une question sur le téléphone (MOB-23 lot 5, MOB-25 lot B) : en créer une, relire celle de l'IA, avec la validation partagée du Studio. Les types à choix sont ici, les autres dans editeur/saisies.js.
import { LIMITES, questionVide, validerQuestion } from '../../../../shared/quiz/studio/types.js';
import { TYPES_DIRECT } from '../../../../shared/quiz/studio/direct.js';
import { SAISIES } from './editeur/saisies';

/** Les types qu'on écrit sur le téléphone, dans l'ordre de la liste (MOB-25, avenant du 27 déc.) ; la zone sur une image se modifie au site. */
export const TYPES_TELEPHONE = ['choix_unique', 'choix_multiple', 'vrai_faux', 'reponse_courte', 'numerique', 'ordre', 'association', 'texte_trous', 'reponse_libre'];

/** Se pose-t-il en direct ? Sinon le quiz entier ne se donne qu'à faire seul. */
export const sePoseEnDirect = (type) => TYPES_DIRECT.includes(type);

export const OPTIONS = LIMITES.options;

export const estModifiable = (question) => TYPES_TELEPHONE.includes(question?.type) && SAISIES[question.type]?.lisible?.(question.donnees ?? {}) !== false;

export const estModifie = (b, initial) => JSON.stringify(b) !== JSON.stringify(initial);

/** Brouillon vide d'un type : quatre options pour les choix, « vrai » pour le vrai/faux. */
export const brouillonVide = (type = 'choix_unique') => depuisQuestion(questionVide(type));

/** Brouillon tiré d'une question du serveur. */
export const depuisQuestion = (q) => {
  const d = q?.donnees ?? {};
  return {
    type: q?.type ?? 'choix_unique',
    enonce: q?.enonce ?? '',
    explication: q?.explication ?? '',
    points: q?.points ?? 1,
    options: Array.isArray(d.options) ? d.options.map((o) => ({ id: o.id, texte: o.texte ?? '' })) : [],
    bonnes: q?.type === 'choix_multiple' ? [...(d.bonnes ?? [])] : d.bonne ? [d.bonne] : [],
    reponse: d.reponse !== false,
    saisie: SAISIES[q?.type]?.lire(d) ?? null,
    id_media: q?.id_media ?? null,
  };
};

/** Change de type en gardant l'énoncé ; les options reviennent pour un type à choix. */
export const changerType = (b, type) => {
  const vide = brouillonVide(type);
  const options = b.options.length ? b.options : vide.options;
  return { ...vide, enonce: b.enonce, explication: b.explication, points: b.points, id_media: b.id_media, description_media: b.description_media, options, bonnes: type === 'choix_unique' ? b.bonnes.slice(0, 1) : type === 'choix_multiple' ? b.bonnes : [] };
};

const idLibre = (options) => {
  for (let n = 1; ; n += 1) if (!options.some((o) => o.id === `o${n}`)) return `o${n}`;
};

export const ajouterOption = (b) => (b.options.length >= OPTIONS.max ? b : { ...b, options: [...b.options, { id: idLibre(b.options), texte: '' }] });

export const retirerOption = (b, id) => (b.options.length <= OPTIONS.min ? b : { ...b, options: b.options.filter((o) => o.id !== id), bonnes: b.bonnes.filter((x) => x !== id) });

export const ecrireOption = (b, id, texte) => ({ ...b, options: b.options.map((o) => (o.id === id ? { ...o, texte } : o)) });

/** Choix unique : une seule bonne réponse ; choix multiple : on coche et décoche. */
export const basculerBonne = (b, id) => {
  if (b.type === 'choix_unique') return { ...b, bonnes: [id] };
  return { ...b, bonnes: b.bonnes.includes(id) ? b.bonnes.filter((x) => x !== id) : [...b.bonnes, id] };
};

/**
 * Corps envoyé au serveur. `origine` : la question relue, dont on garde la durée, et l'extrait tant que
 * le média est le même (le téléphone ne les modifie pas). Une nouvelle question vaut 1 point (avenant, Q7),
 * que l'enseignant peut changer.
 */
export const versQuestion = (b, origine = null) => {
  const options = b.options.map((o) => ({ id: o.id, texte: o.texte.trim() }));
  // Les réglages que le téléphone ne montre pas (casse, accents, distracteurs) restent ceux d'origine
  const avant = origine?.type === b.type ? origine.donnees ?? {} : {};
  const donnees = SAISIES[b.type]
    ? SAISIES[b.type].ecrire(b.saisie, avant)
    : b.type === 'vrai_faux'
      ? { reponse: b.reponse }
      : b.type === 'choix_multiple'
        ? { options, bonnes: b.bonnes, annoncer_nombre: avant.annoncer_nombre !== false }
        : { options, bonne: b.bonnes[0] ?? null };
  return {
    type: b.type,
    enonce: b.enonce.trim(),
    points: b.points,
    explication: b.explication.trim() || null,
    id_media: b.id_media,
    extrait: b.id_media && b.id_media === origine?.id_media ? origine.extrait ?? null : null,
    duree_s: origine?.duree_s ?? null,
    donnees,
  };
};

/** Motif traduit d'abord (clé de textes.js), puis le contrôle partagé du Studio pour le reste. */
const motifDe = (b) => {
  if (b.enonce.trim().length < 3) return 'enonce';
  if (b.type === 'vrai_faux') return null;
  if (SAISIES[b.type]) return SAISIES[b.type].motif(b.saisie);
  const textes = b.options.map((o) => o.texte.trim());
  if (textes.some((t) => !t)) return 'option';
  if (new Set(textes.map((t) => t.toLowerCase())).size !== textes.length) return 'doublon';
  if (!b.bonnes.length) return 'bonne';
  if (b.type === 'choix_multiple' && b.bonnes.length >= b.options.length) return 'mauvaise';
  return null;
};

/** { ok } ou { ok: false, motif } (clé de texte) ou { ok: false, raison } (phrase du Studio, en français). */
export const verifier = (b, origine = null) => {
  const motif = motifDe(b);
  if (motif) return { ok: false, motif };
  const r = validerQuestion(versQuestion(b, origine));
  return r.ok ? { ok: true } : { ok: false, raison: r.raison };
};
