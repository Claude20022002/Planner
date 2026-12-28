// Rôle : stages encadrés par l'enseignant (MOB-23, lot 3) : ses seules conventions, la fiche, le suivi et le fil avec l'étudiant. Seuls les champs affichés sont recopiés : ni jeton ou coordonnées du tuteur, ni motif d'absence. Rien n'est gardé hors ligne.
import { planner } from '../../api/client';
import { chargerConvention, chargerConventions, chargerSuiviStage } from '../../api/donnees';
import { JALONS_STAGE } from '../../../../shared/presenceStage.js';

export const LIMITE_FIL = 20;
/** Borne du serveur, en unités de `String.length` (services/stages/conservation.js). */
export const LIMITE_MESSAGE = 2000;

const chemin = (id) => `/conventions-stage/${encodeURIComponent(id)}`;
const texte = (v) => (typeof v === 'string' ? v.trim() : '');
const adresse = (v) => texte(v).toLowerCase();

/** Le résumé affiché. Dans ses filières, le serveur envoie aussi les missions et le tuteur : écartés ici. */
const lireConvention = (c) => ({
  id: c.id,
  etudiant: texte(c.etudiant),
  entreprise: texte(c.entreprise),
  debut: c.date_debut ?? null,
  fin: c.date_fin ?? null,
  statut: c.statut,
  filiere: texte(c.filiere),
});

/**
 * Le compte est-il le référent ? `true`, `false`, ou `null` si la liste ne le dit pas.
 * Le serveur mêle ses stages et ceux des filières dont il est responsable (plan, question 2).
 */
export const estReferent = (convention, compte) => {
  if (convention?.role_vue === 'referent') return true;
  if (!convention?.referent) return false;
  const [sienne, connectee] = [adresse(convention.referent.email), adresse(compte?.email)];
  return sienne && connectee ? sienne === connectee : null;
};

/** Sans e-mail, l'identifiant du suivi tranche ; s'il manque ou ne se lit pas, la convention n'est pas montrée. */
const confirmerParSuivi = async (convention, compte) => {
  if (!compte?.id_user) return false;
  try {
    const id = (await chargerSuiviStage(convention.id))?.convention?.referent?.id;
    return Boolean(id) && Number(id) === Number(compte.id_user);
  } catch {
    return false;
  }
};

/** Ses stages, les signés d'abord, puis l'ordre du serveur. */
export const chargerStagesEncadres = async (compte) => {
  const recues = (await chargerConventions()).filter((c) => c?.id);
  const siennes = await Promise.all(recues.map(async (c) => estReferent(c, compte) ?? confirmerParSuivi(c, compte)));
  const gardees = recues.filter((_, i) => siennes[i]).map(lireConvention);
  return [...gardees.filter((c) => c.statut === 'signee'), ...gardees.filter((c) => c.statut !== 'signee')];
};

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

/**
 * La fiche. `mon-stage` d'abord : le serveur y répond 404 à qui n'est pas le référent, même responsable
 * de la filière. La convention n'est demandée qu'ensuite.
 */
export const chargerFicheEncadree = async (id) => {
  const vue = await planner(`${chemin(id)}/mon-stage`);
  const convention = lireConvention(await chargerConvention(id));
  return {
    ...convention,
    signee: vue?.statut === 'signee',
    conserves: vue?.contenus_conserves === true,
    cloture: vue?.cloture_le ?? null,
    remises: (Array.isArray(vue?.remises) ? vue.remises : []).map(lireRemise),
    peut: {
      telecharger: vue?.capacites?.telecharger === true,
      echanger: vue?.capacites?.echanger === true,
      ecrire: vue?.capacites?.ecrire_message === true,
    },
  };
};

/** Taux, trois jalons et demi-journées. Le motif d'une absence et le lien du tuteur restent en dehors. */
export const chargerSuiviEncadre = async (id) => {
  const lu = await chargerSuiviStage(id);
  const jalon = (type) => (lu?.jalons ?? []).find((j) => j.type === type);
  return {
    taux: { taux: lu?.taux?.taux ?? null, declarees: lu?.taux?.declarees ?? 0 },
    jalons: JALONS_STAGE.map((type) => ({
      type, prevu_le: jalon(type)?.prevu_le ?? null, fait_le: jalon(type)?.fait_le ?? null, en_retard: jalon(type)?.en_retard === true,
    })),
    presences: (lu?.presences ?? []).map((p) => ({ id: p.id, date: p.date, demi_journee: p.demi_journee, statut: p.statut })),
  };
};

const lireMessage = (m) => ({ id: m.id, role: m.role_auteur, texte: String(m.texte ?? ''), date: m.envoye_le ?? null });

/** Une page du fil, du plus ancien au plus récent. */
export const chargerPageFil = async (id, page) => {
  const r = await planner(`${chemin(id)}/messages?page=${page}&limite=${LIMITE_FIL}`);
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
  lireMessage(await planner(`${chemin(id)}/messages`, { method: 'POST', body: { texte: contenu, cle_client: cle } }));

/** Refus d'un envoi : clé de `app.stagesEncadres.refus`. Sans réponse sûre, l'envoi est dit non confirmé. */
export const cleRefusMessage = (erreur) => {
  const statut = Number(erreur?.statut);
  if (erreur?.code === 'ECHANGES_CLOS') return 'clos';
  if (erreur?.code === 'CONVENTION_NON_SIGNEE') return 'nonSignee';
  if (statut === 404 || statut === 403) return 'nonConfie';
  if (statut === 400) return 'invalide';
  if (statut === 429) return 'tropDEnvois';
  return 'nonConfirme';
};
