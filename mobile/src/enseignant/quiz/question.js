// Rôle : brouillon d'une question à choix sur le téléphone (MOB-23 lot 5) : créer un QCM, relire une question de l'IA, avec la validation partagée du Studio.
import { LIMITES, questionVide, validerQuestion } from '../../../../shared/quiz/studio/types.js';

/** Les types qu'on écrit et corrige sur le téléphone (avenant, Q6 et Q7) ; les autres se modifient au site. */
export const TYPES_TELEPHONE = ['choix_unique', 'choix_multiple', 'vrai_faux'];

export const OPTIONS = LIMITES.options;

export const estModifiable = (question) => TYPES_TELEPHONE.includes(question?.type);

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
  };
};

/** Change de type en gardant l'énoncé ; les options reviennent pour un type à choix. */
export const changerType = (b, type) => {
  const vide = brouillonVide(type);
  const options = b.options.length ? b.options : vide.options;
  return { ...vide, enonce: b.enonce, explication: b.explication, points: b.points, options, bonnes: type === 'choix_unique' ? b.bonnes.slice(0, 1) : type === 'choix_multiple' ? b.bonnes : [] };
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
 * Corps envoyé au serveur. `origine` : la question relue, dont on garde le média, l'extrait et la durée
 * (le téléphone ne les modifie pas). Une nouvelle question vaut 1 point (avenant, Q7).
 */
export const versQuestion = (b, origine = null) => {
  const options = b.options.map((o) => ({ id: o.id, texte: o.texte.trim() }));
  const donnees =
    b.type === 'vrai_faux'
      ? { ...(origine?.donnees ?? {}), reponse: b.reponse }
      : b.type === 'choix_multiple'
        ? { options, bonnes: b.bonnes, annoncer_nombre: origine?.donnees?.annoncer_nombre !== false }
        : { options, bonne: b.bonnes[0] ?? null };
  return {
    type: b.type,
    enonce: b.enonce.trim(),
    points: origine ? origine.points : 1,
    explication: b.explication.trim() || null,
    id_media: origine?.id_media ?? null,
    extrait: origine?.extrait ?? null,
    duree_s: origine?.duree_s ?? null,
    donnees,
  };
};

/** Motif traduit d'abord (clé de textes.js), puis le contrôle partagé du Studio pour le reste. */
const motifDe = (b) => {
  if (b.enonce.trim().length < 3) return 'enonce';
  if (b.type === 'vrai_faux') return null;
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
