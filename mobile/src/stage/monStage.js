// Rôle : « Mon stage » lu au serveur, pour l'étudiant et pour son référent (STA-05, lot D1) : remises, droits et fil. Seuls les champs affichés sont recopiés. Rien n'est gardé hors ligne.
import { planner } from '../api/client';

export const LIMITE_FIL = 20;
/** Borne du serveur, en unités de `String.length` (services/stages/conservation.js). */
export const LIMITE_MESSAGE = 2000;

export const cheminStage = (id) => `/conventions-stage/${encodeURIComponent(id)}`;
const texte = (v) => (typeof v === 'string' ? v.trim() : '');

const lireRemise = (r) => ({
  type: r.type,
  echeance: r.echeance_le ?? null,
  etat: r.etat,
  version: Number(r.version) || 0,
  canal: r.canal ?? null,
  deposee: r.confirme_le ?? null,
  remise: r.remis_le ?? null,
  fichier: r.fichier ? { nom: texte(r.fichier.nom), type_mime: texte(r.fichier.type_mime), taille: Number(r.fichier.taille) || 0 } : null,
});

/** Le serveur dit ce que ce compte peut faire ; il répond 404 à qui n'est ni l'étudiant ni son référent. */
export const lireMonStage = async (id) => {
  const vue = await planner(`${cheminStage(id)}/mon-stage`);
  return {
    signee: vue?.statut === 'signee',
    conserves: vue?.contenus_conserves === true,
    cloture: vue?.cloture_le ?? null,
    effacement: vue?.purge_le ?? null,
    remises: (Array.isArray(vue?.remises) ? vue.remises : []).map(lireRemise),
    peut: {
      deposer: vue?.capacites?.deposer === true,
      telecharger: vue?.capacites?.telecharger === true,
      echanger: vue?.capacites?.echanger === true,
      ecrire: vue?.capacites?.ecrire_message === true,
    },
  };
};

const lireMessage = (m) => ({ id: m.id, role: m.role_auteur, texte: String(m.texte ?? ''), date: m.envoye_le ?? null });

/** Une page du fil, du plus ancien au plus récent. */
export const chargerPageFil = async (id, page) => {
  const r = await planner(`${cheminStage(id)}/messages?page=${page}&limite=${LIMITE_FIL}`);
  return { page, total: Number(r?.total) || 0, lectureSeule: r?.lecture_seule !== false, messages: (r?.messages ?? []).map(lireMessage) };
};

/** Les derniers messages : la première page donne le total, puis la dernière est lue s'il y en a plusieurs. */
export const chargerFinDuFil = async (id) => {
  const premiere = await chargerPageFil(id, 1);
  const derniere = Math.ceil(premiere.total / LIMITE_FIL);
  return derniere > 1 ? chargerPageFil(id, derniere) : premiere;
};

/** Sans doublon, dans l'ordre d'envoi. */
export const fusionnerMessages = (deja, recus) =>
  [...new Map([...deja, ...recus].map((m) => [m.id, m])).values()].sort((a, b) => a.id - b.id);

/** La même `cle` à chaque essai du même texte : le serveur rend alors le même message. */
export const envoyerMessage = async (id, { texte: contenu, cle }) =>
  lireMessage(await planner(`${cheminStage(id)}/messages`, { method: 'POST', body: { texte: contenu, cle_client: cle } }));

/** Refus d'un envoi : clé de `refus` dans les textes du lecteur. Sans réponse sûre, l'envoi est dit non confirmé. */
export const cleRefusMessage = (erreur) => {
  const statut = Number(erreur?.statut);
  if (erreur?.code === 'ECHANGES_CLOS') return 'clos';
  if (erreur?.code === 'CONVENTION_NON_SIGNEE') return 'nonSignee';
  if (statut === 404 || statut === 403) return 'nonConfie';
  if (statut === 400) return 'invalide';
  if (statut === 429) return 'tropDEnvois';
  return 'nonConfirme';
};
