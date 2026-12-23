// Rôle : règles pures de la fiche enseignant et de l'en-tête du cours (MOB-22) : noms, champs remplis, liens, séances.
import { courrielSur } from '../ui/courriel';

export const CHAMPS_FICHE = ['email_contact', 'lien_linkedin', 'lien_site', 'presentation', 'bureau', 'horaires_reception'];

export const nomDe = (personne) => [personne?.prenom, personne?.nom].filter(Boolean).join(' ').trim();

export const nomsEnseignants = (enseignants) => (enseignants ?? []).map(nomDe).filter(Boolean);

export const ficheRemplie = (fiche) => CHAMPS_FICHE.some((champ) => Boolean(fiche?.[champ]));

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

/** Prochaine séance parmi celles d'un cours, ou null. */
export const prochaineParmi = (seances, maintenant = new Date()) => {
  const t0 = maintenant.getTime();
  return (seances ?? [])
    .filter((s) => instant(s) !== null && instant(s) >= t0 && s.status !== 'annule')
    .sort((a, b) => instant(a) - instant(b))[0] ?? null;
};

/** Les trois prochaines séances d'un cours, tirées de l'emploi du temps déjà lu. */
export const troisProchaines = (seances, idCours, codeCours, maintenant = new Date()) => {
  const t0 = maintenant.getTime();
  return (seances ?? [])
    .filter((s) => {
      const id = s.raw?.cours?.id_cours ?? s.raw?.id_cours;
      const code = s.courseCode || s.raw?.cours?.code_cours;
      const meme = (idCours && id === idCours) || (codeCours && code === codeCours);
      return meme && instant({ date: s.date, heure_debut: s.startLabel }) >= t0 && s.status !== 'annule';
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
