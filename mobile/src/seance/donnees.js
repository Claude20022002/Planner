// Rôle : logique du détail d'un cours (avenant 2, § 9) : classe de la séance, devoirs du cours, échéances, derniers supports, séance retrouvée.
import { toLocalISODate } from '../../../shared/session.js';
import { lireCache } from '../cache';
import { cleSemaine, lundiDe } from '../semaine/prechargement';

/** Cours et groupe de la séance (réponse de l'emploi du temps), ou null */
export const classeDeLaSeance = (seance) => {
  const brut = seance?.raw ?? {};
  const idCours = brut.cours?.id_cours ?? brut.id_cours;
  const idGroupe = brut.groupe?.id_groupe ?? brut.id_groupe;
  return idCours && idGroupe ? { idCours: String(idCours), idGroupe: String(idGroupe) } : null;
};

const coursDuDevoir = (d) => String(d.module?.id_cours ?? d.id_cours ?? '');

/** Devoirs encore à rendre pour ce cours (quiz et fichier), du plus proche au plus lointain */
export const devoirsDuCours = (devoirs, idCours, maintenant = new Date()) =>
  devoirs
    .filter((d) => coursDuDevoir(d) === String(idCours) && !d.rendu && new Date(d.date_limite) > maintenant)
    .sort((a, b) => new Date(a.date_limite) - new Date(b.date_limite));

const JOUR_MS = 864e5;

/**
 * Échéance d'un devoir en jours de calendrier : aujourd'hui, demain ou dans N jours ;
 * `urgent` sous 48 h (même seuil que les devoirs du jour dans Aujourd'hui).
 */
export const echeance = (dateLimite, maintenant = new Date()) => {
  const limite = new Date(dateLimite);
  const jours = Math.round((new Date(`${toLocalISODate(limite)}T12:00:00`) - new Date(`${toLocalISODate(maintenant)}T12:00:00`)) / JOUR_MS);
  const urgent = limite - maintenant < 2 * JOUR_MS;
  if (jours <= 0) return { cle: 'aujourdhui', jours: 0, urgent };
  if (jours === 1) return { cle: 'demain', jours: 1, urgent };
  return { cle: 'dansJours', jours, urgent };
};

/** Les `nombre` derniers supports publiés pour la classe, toutes sections confondues */
export const derniersSupports = (espace, nombre = 3) =>
  (espace?.sections ?? [])
    .flatMap((s) => s.supports ?? [])
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0))
    .slice(0, nombre);

/** Une question de classe a-t-elle une réponse visible ? */
export const estRepondue = (fil) => ['avec_reponse', 'votre_question_a_recu_une_reponse'].includes(fil.etat);

// Séance touchée juste avant d'ouvrir l'écran : affichée tout de suite, sans relecture
let retenue = null;
export const retenirSeance = (seance) => {
  retenue = seance;
};

const revivre = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/** La séance `id` du jour `date` : celle qu'on vient de toucher, sinon la copie de sa semaine (lien d'une alerte, hors ligne) */
export const retrouverSeance = async (id, date) => {
  if (retenue && String(retenue.id) === String(id)) return retenue;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date ?? ''))) return null;
  const cache = await lireCache(cleSemaine(lundiDe(new Date(`${date}T12:00:00`))));
  const d = Array.isArray(cache?.donnees) ? { seances: cache.donnees } : cache?.donnees;
  const trouvee = (d?.seances ?? []).find((s) => String(s.id) === String(id));
  return trouvee ? revivre(trouvee) : null;
};

/**
 * État d'un bloc après un échec : hors ligne (réseau), absent (fonction coupée ou classe hors de ses droits :
 * le bloc ne s'affiche pas) ou erreur (« Réessayer »)
 */
export const etatDErreur = (erreur) => {
  const statut = erreur?.statut ?? erreur?.status;
  if (erreur?.code === 'RESEAU' || statut === 0) return 'horsLigne';
  if ([403, 404, 503].includes(statut)) return 'absent';
  return 'erreur';
};

/** « Tous les supports » : l'espace du cours, ouvert sur sa partie Supports (conception cours et supports, § 12, point 6) */
export const routeTousSupports = (classe, nomCours, code) => ({
  pathname: '/cours/[classe]',
  params: { classe: `${classe.idCours}-${classe.idGroupe}`, nom: nomCours ?? '', ligne: code ?? '', partie: 'supports' },
});
