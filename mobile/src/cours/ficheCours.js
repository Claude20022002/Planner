// Rôle : règles pures de la fiche enseignant et des séances d'un cours (MOB-22, MOB-24) : noms, photo, champs remplis, liens, prochaine séance.
import { aujourdhui } from '../../../shared/dates.js';
import { courrielSur } from '../ui/courriel';

export const CHAMPS_FICHE = ['email_contact', 'lien_linkedin', 'lien_site', 'presentation', 'bureau', 'horaires_reception'];

/** « Dr Ada Martin » ; sans titre choisi par l'enseignant (lot B), le nom seul : le titre ne se devine pas */
export const nomDe = (personne) => [personne?.titre, personne?.prenom, personne?.nom].filter(Boolean).join(' ').trim();

export const nomsEnseignants = (enseignants) => (enseignants ?? []).map(nomDe).filter(Boolean);

export const ficheRemplie = (fiche) => CHAMPS_FICHE.some((champ) => Boolean(fiche?.[champ]));

/** Sa fiche dit-elle plus que son nom ? Sinon elle s'ouvre quand même, et le dit */
export const aUneFiche = (fiche) => ficheRemplie(fiche) || fiche?.cv === true;

const IMAGE = /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i;

/** La photo que l'enseignant montre à ses étudiants (déjà contrôlée par le serveur), ou null */
export const photoDe = (personne) => (typeof personne?.avatar_url === 'string' && IMAGE.test(personne.avatar_url) ? personne.avatar_url : null);

export const lienHttps = (valeur) => typeof valeur === 'string' && /^https:\/\/[^/\\]/i.test(valeur);

export const lienCourriel = (valeur) => {
  const email = courrielSur(valeur);
  return email ? `mailto:${email}` : null;
};

const instant = (seance) => {
  const date = seance?.date;
  const heure = seance?.heure_debut || seance?.startLabel || '00:00';
  if (!date) return null;
  const t = new Date(`${date}T${String(heure).slice(0, 5)}:00`).getTime();
  return Number.isNaN(t) ? null : t;
};

// Une séance annulée ou à reprogrammer n'aura pas lieu à cette date
const HORS_COURS = ['annule', 'a_reprogrammer'];

/** Les trois prochaines séances d'un cours, tirées de l'emploi du temps déjà lu. */
export const troisProchaines = (seances, idCours, codeCours, maintenant = new Date()) => {
  const t0 = maintenant.getTime();
  return (seances ?? [])
    .filter((s) => {
      const id = s.raw?.cours?.id_cours ?? s.raw?.id_cours;
      const code = s.courseCode || s.raw?.cours?.code_cours;
      const meme = (idCours && id === idCours) || (codeCours && code === codeCours);
      return meme && instant({ date: s.date, heure_debut: s.startLabel }) >= t0 && !HORS_COURS.includes(s.status);
    })
    .sort((a, b) => (a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0))
    .slice(0, 3);
};

export const fusionnerEnseignants = (listes) => {
  const vus = new Map();
  for (const e of listes ?? []) {
    if (e?.id_user != null && !vus.has(e.id_user)) vus.set(e.id_user, e);
  }
  return [...vus.values()];
};

export const plusProcheSeance = (a, b) => {
  if (!a) return b ?? null;
  if (!b) return a;
  return `${a.date} ${a.heure_debut}` <= `${b.date} ${b.heure_debut}` ? a : b;
};

/**
 * Ce que montre le bloc « Prochaine séance » : { date, heure, salle, seance }, ou null. L'emploi du temps
 * d'abord : sa séance s'ouvre au toucher. Sinon celle de la liste des cours, sans fiche à ouvrir. Une date
 * passée (copie ancienne) ne s'affiche pas.
 */
export const prochaineDuCours = (cours, seances, jour = aujourdhui()) => {
  const seance = (seances ?? []).find((s) => s.date >= jour);
  if (seance) return { date: seance.date, heure: seance.startLabel, salle: seance.room || null, seance };
  const p = cours?.prochaine_seance;
  return p?.date >= jour ? { date: p.date, heure: p.heure_debut, salle: p.salle || null, seance: null } : null;
};
