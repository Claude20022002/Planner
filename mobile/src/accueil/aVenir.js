// Rôle : ce qui arrive bientôt sur l'accueil (examens, jours sans cours, vacances, événements) et les annonces récentes ; sans écran, donc testé seul.
import { toLocalISODate } from '../../../shared/session.js';
import { tokens } from '../../../shared/tokens.js';
import { estAVenir } from '../etudes/examens';
import { normaliserEvenement } from '../etudes/calendrierAnnee';
import { estInvitation } from '../evenement/lire';

/** Fenêtre regardée et nombre de lignes montrées : l'accueil reste court, le détail est dans Études */
export const JOURS_A_VENIR = 30;
export const MAX_A_VENIR = 4;
export const MAX_ANNONCES = 2;

// Réunions et formations concernent le personnel : jamais sur l'accueil d'un étudiant
const TYPES_ECARTES = new Set(['reunion', 'formation']);
const PREFIXE_EXAMEN = /^\s*examen\s*(ecrit|oral)?\s*:?\s*/i;

/** Casse et accents retirés, pour le préfixe et la clé. NFC d'abord : « é » et « e » + accent comptent pareil. */
const plat = (texte) => String(texte ?? '').normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Un seul nettoyage, pour une séance et pour une convocation : « Examen », « Examen écrit »
 * ou « Examen oral », avec ou sans deux-points. Le reste du titre garde ses accents.
 */
export const titreSansPrefixeExamen = (brut) => {
  const texte = String(brut ?? '').normalize('NFC');
  const correspondance = plat(texte).match(PREFIXE_EXAMEN);
  if (!correspondance) return texte.trim();
  return texte.slice(correspondance[0].length).trim() || texte.trim();
};

const cleTitre = (titre) => plat(titre).toLowerCase().replace(/\s+/g, ' ').trim();

const ajouterJours = (iso, jours) => {
  const [a, m, j] = iso.split('-').map(Number);
  return toLocalISODate(new Date(a, m - 1, j + jours));
};

/** Une séance d'examen (type ou intitulé « Examen écrit : … ») devient une ligne « examen » */
const depuisSeance = (s) => ({
  cle: `seance-${s.id}`,
  type: 'examen',
  titre: titreSansPrefixeExamen(s.course) || s.course,
  date: toLocalISODate(s.start),
  heure: s.startLabel ?? null,
  lieu: s.room ?? null,
  seance: s,
});

const estSeanceExamen = (s) => /examen/i.test(s?.courseType ?? '') || PREFIXE_EXAMEN.test(plat(s?.course ?? ''));

/**
 * Examens (convocations et séances d'examen), jours sans cours, vacances et événements des 30 jours
 * à venir, dans l'ordre du calendrier ; au plus quatre. Une même date, une même heure et un même
 * titre nettoyé ne comptent qu'une fois.
 */
export const elementsAVenir = ({ seances = [], evenements = [], examens = [], maintenant = new Date(), jours = JOURS_A_VENIR, max = MAX_A_VENIR } = {}) => {
  const aujourdhui = toLocalISODate(maintenant);
  const limite = ajouterJours(aujourdhui, jours);
  const dansLaFenetre = (date) => date && date >= aujourdhui && date <= limite;

  const lignes = [
    ...examens.filter((x) => estAVenir(x, maintenant)).map((x) => ({
      cle: `examen-${x.id}`, type: 'examen', titre: titreSansPrefixeExamen(x.cours?.nom || x.titre), date: x.date, heure: x.heure_debut, lieu: x.salles?.[0] ?? null,
    })),
    ...seances.filter((s) => s.start && s.start > maintenant && estSeanceExamen(s)).map(depuisSeance),
    ...evenements.map((brut) => ({ brut, e: normaliserEvenement(brut) })).filter(({ e }) => !TYPES_ECARTES.has(e.type) && e.date_fin >= aujourdhui).map(({ brut, e }) => ({
      // Une invitation (forum, atelier) n'est pas un jour sans cours ; toucher la ligne ouvre l'écran Événement
      cle: `evenement-${e.id}`, idEvenement: e.id, type: estInvitation(brut) ? 'evenement' : e.type || 'autre', titre: e.titre, date: e.date_debut < aujourdhui ? aujourdhui : e.date_debut, fin: e.date_fin !== e.date_debut ? e.date_fin : null, heure: e.heure_debut,
    })),
  ].filter((l) => l.titre && dansLaFenetre(l.date));

  const vues = new Set();
  return lignes
    .sort((a, b) => a.date.localeCompare(b.date) || String(a.heure ?? '').localeCompare(String(b.heure ?? '')))
    .filter((l) => {
      const cle = `${l.date}|${l.heure ?? ''}|${cleTitre(l.titre)}`;
      if (vues.has(cle)) return false;
      vues.add(cle);
      return true;
    })
    .slice(0, max);
};

/** Les annonces à montrer : non lues d'abord, puis les plus récentes ; au plus deux */
export const annoncesRecentes = (annonces = [], max = MAX_ANNONCES) =>
  [...(Array.isArray(annonces) ? annonces : [])]
    .sort((a, b) => Number(Boolean(a.lu_le)) - Number(Boolean(b.lu_le)) || String(b.date ?? '').localeCompare(String(a.date ?? '')))
    .slice(0, max);

/**
 * GET /evenements renvoie les événements de toute l'école (avec leur description) ; l'emploi du temps
 * de l'étudiant ne garde que les siens (sans description). On garde les premiers dont l'identifiant
 * est dans les seconds : ni la journée d'une autre classe, ni une invitation sans son lieu. Un
 * événement de tout l'établissement est toujours gardé (le serveur n'en rend aucun à un étudiant
 * encore sans groupe). null si l'une des deux lectures a échoué (la copie précédente reste affichée).
 */
export const evenementsDeLEtudiant = (tous, siens) => {
  if (!Array.isArray(tous) || !Array.isArray(siens)) return null;
  const ids = new Set(siens.map((e) => String(e.id ?? e.id_evenement)));
  return tous.filter((e) => e.portee === 'etablissement' || ids.has(String(e.id_evenement ?? e.id)));
};

/*
 * Couleur d'une ligne « À venir » selon son type (chef, 9 déc. : « un peu de couleur »). Prises
 * dans les six couleurs de ligne de la charte : rouge, orange et vert restent aux statuts des séances.
 */
const COULEUR_TYPE = { examen: 4, evenement: 3, ferie: 2, vacances: 1, stage: 0, ramadan: 5, autre: 5 };
export const couleurType = (type) => tokens.lines[COULEUR_TYPE[type] ?? COULEUR_TYPE.autre];

/** Bornes de la requête des événements : aujourd'hui et 30 jours plus loin */
export const fenetreAVenir = (maintenant = new Date(), jours = JOURS_A_VENIR) => {
  const du = toLocalISODate(maintenant);
  return { du, au: ajouterJours(du, jours) };
};
