// Rôle : préparer une convention avant l'envoi (hors connexion, rien ne part) et lire le référent de l'école que le serveur y joint.
import { estModifiable, verifierConvention } from '../../../shared/conventionsStage.js';
import { releverMotifs } from '../formulaire/motifs';
import { duAu } from '../quand';

// Par motif, une valeur acceptée : elle laisse lire les erreurs suivantes
const tuteurAvec = (valeurs) => (champs) => ({ tuteur: { ...champs.tuteur, ...valeurs } });
const VALIDES = {
  entreprise: { entreprise: 'xx' },
  ville: { ville: 'xx' },
  poste: { poste: 'xx' },
  missions: { missions: 'x'.repeat(20) },
  dates: { date_debut: '2026-01-01', date_fin: '2026-01-01' },
  tuteur: tuteurAvec({ nom: 'xx', fonction: '' }),
  tuteur_email: tuteurAvec({ email: '' }),
  tuteur_telephone: tuteurAvec({ telephone: '' }),
};

/** Le motif « dates » dit laquelle manque ; les deux choisies, l'erreur de période se lit sous la fin. */
const erreursDates = ({ date_debut: debut, date_fin: fin }) => ({
  ...(debut ? {} : { date_debut: 'date_debut' }),
  ...(fin ? {} : { date_fin: 'date_fin' }),
  ...(debut && fin ? { date_fin: 'dates' } : {}),
});

/** { champ de l'écran : clé de app.convention.champs } ; vide si la convention peut partir */
export const erreursConvention = (champs = {}) =>
  Object.assign({}, ...releverMotifs(verifierConvention, champs, VALIDES).map((motif) => (motif === 'dates' ? erreursDates(champs) : { [motif]: motif })));

/** Réseau coupé ou injoignable. Inconnu : l'appel peut partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Contrôle partagé avec le site, puis le réseau. `envoi` faux : pas de corps, pas d'appel.
 */
export const preparerConvention = (champs, etat) => {
  const { motif, convention, tuteur } = verifierConvention(champs ?? {});
  if (motif) return { envoi: false, cle: motif };
  if (reseauCoupe(etat)) return { envoi: false, cle: 'horsLigne' };
  return { envoi: true, corps: { ...convention, tuteur } };
};

/** Brouillon : modifier, déposer, supprimer. Refusée : modifier et supprimer. Déposée ou signée : lecture. */
export const actionsConvention = (statut) => ({
  modifier: estModifiable(statut),
  deposer: statut === 'brouillon',
  supprimer: estModifiable(statut),
});

/** Erreur d'API après un appel qui a quitté le téléphone. `autre` : la clé d'un échec de dépôt ou de suppression. */
export const cleEchecConvention = (erreur, autre = 'erreur') => (erreur?.code === 'RESEAU' || erreur?.statut === 0 ? 'horsLigne' : autre);

// Une adresse sans espace, ni « ? & # % , ; < > " ' \ / » : rien n'ajoute un destinataire ou un champ au message
const COURRIEL_SUR = /^[^\s@?&#%,;<>"'\\/]+@[^\s@?&#%,;<>"'\\/]+\.[^\s@?&#%,;<>"'\\/]{2,}$/;
const NOM_MAX = 120;

/**
 * Le référent de l'école (MOB-21 B3) : `{ nom, email }`, `email` à null si l'adresse n'est pas sûre.
 * `null` si le serveur n'en envoie pas (aucun référent, ou copie hors ligne d'avant B3) : l'écran ne montre rien.
 */
export const referentDe = (convention) => {
  const brut = convention?.referent;
  if (!brut || typeof brut !== 'object') return null;
  const nom = typeof brut.nom === 'string' ? brut.nom.trim().slice(0, NOM_MAX) : '';
  if (!nom) return null;
  const email = typeof brut.email === 'string' ? brut.email.trim() : '';
  return { nom, email: email.length <= 254 && COURRIEL_SUR.test(email) ? email : null };
};

/** `mailto:` du référent, objet « Stage chez <entreprise> » ; `null` sans adresse sûre. */
export const adresseEcrireReferent = (referent, objet) => (
  referent?.email ? `mailto:${referent.email}?subject=${encodeURIComponent(String(objet ?? '').slice(0, 150))}` : null
);

/** « Du 1er sept. 2026 au 1er déc. 2026 » */
export const textePeriode = (debut, fin, langue) => duAu(debut, fin, langue, { options: { day: 'numeric', month: 'short', year: 'numeric' }, majuscule: true });
