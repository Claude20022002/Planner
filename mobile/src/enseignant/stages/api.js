// Rôle : stages encadrés par l'enseignant (MOB-23, lot 3) : ses seules conventions, la fiche et le suivi ; les remises et le fil sont dans stage/monStage.js. Seuls les champs affichés sont recopiés : ni jeton ou coordonnées du tuteur, ni motif d'absence. Rien n'est gardé hors ligne.
import { chargerConvention, chargerConventions, chargerSuiviStage } from '../../api/donnees';
import { lireMonStage } from '../../stage/monStage';
import { JALONS_STAGE } from '../../../../shared/presenceStage.js';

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

/**
 * La fiche. `mon-stage` d'abord : le serveur y répond 404 à qui n'est pas le référent, même responsable
 * de la filière. La convention n'est demandée qu'ensuite.
 */
export const chargerFicheEncadree = async (id) => {
  const vue = await lireMonStage(id);
  return { ...lireConvention(await chargerConvention(id)), ...vue };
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
