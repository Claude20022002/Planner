// Rôle : logique de Mon service (MOB-23, lot 2) : sections des services, heures, créneaux, période proposée, contrôles du formulaire et corps envoyés, repris du site (MesServices.jsx, Disponibilites.jsx) sans règle ajoutée.

import { refusDates } from '../../../../shared/absences.js';

export const SECTIONS_SERVICE = ['propose', 'accepte', 'refuse'];
export const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const VOEUX = ['neutre', 'prefere', 'eviter'];

const listeDe = (valeur) => (Array.isArray(valeur) ? valeur : []);

/** Les services rangés par statut, dans l'ordre du site ; une section vide est absente. */
export const sectionsServices = (services) =>
  SECTIONS_SERVICE.map((statut) => ({ statut, liste: listeDe(services).filter((s) => s?.statut_service === statut) })).filter((s) => s.liste.length > 0);

export const nombreATraiter = (services) => listeDe(services).filter((s) => s?.statut_service === 'propose').length;

/** Heures du service : la part de l'enseignant, sinon les heures prévues de l'enseignement. */
export const heuresService = (service) => Number(service?.heures ?? service?.enseignement?.heures_prevues ?? 0);

export const effectifService = (service) => listeDe(service?.enseignement?.groupes).reduce((total, g) => total + (Number(g?.effectif) || 0), 0);

export const groupesService = (service) => listeDe(service?.enseignement?.groupes).map((g) => g?.nom_groupe).filter(Boolean).join(', ');

/** « Algorithmique » : le libellé de l'enseignement, sinon le nom du module. */
export const nomService = (service) => service?.enseignement?.libelle || service?.enseignement?.composante?.cours?.nom_cours || '';

export const typeService = (service) => service?.enseignement?.composante?.type || '';

/** « INF101, GI, S1 » */
export const repereService = (service) => {
  const cours = service?.enseignement?.composante?.cours;
  return [cours?.code_cours, cours?.filiere?.code_filiere, cours?.semestre].filter(Boolean).join(', ');
};

/** Les créneaux de la grille normale, groupés par jour et triés par heure (comme le sélecteur du site). */
export const creneauxParJour = (creneaux) => {
  const normaux = listeDe(creneaux).filter((c) => (c?.variante ?? 'normale') === 'normale');
  return JOURS.map((jour) => ({
    jour,
    liste: normaux.filter((c) => c.jour_semaine === jour).sort((a, b) => String(a.heure_debut).localeCompare(String(b.heure_debut))),
  })).filter((g) => g.liste.length > 0);
};

/** Les déclarations triées comme le tableau du site : jour, heure, début de validité. */
export const trierDeclarations = (declarations) =>
  [...listeDe(declarations)].sort(
    (a, b) =>
      JOURS.indexOf(a?.creneau?.jour_semaine) - JOURS.indexOf(b?.creneau?.jour_semaine) ||
      String(a?.creneau?.heure_debut).localeCompare(String(b?.creneau?.heure_debut)) ||
      String(a?.date_debut).localeCompare(String(b?.date_debut))
  );

/** La période proposée par défaut : la première de l'année active qui n'est pas finie (site, Disponibilites.jsx). */
export const periodeProposee = (annees, jour) => {
  const periodes = listeDe(annees).filter((a) => a?.active).flatMap((a) => listeDe(a.periodes));
  return periodes.find((p) => String(p?.date_fin) >= jour) ?? null;
};

/** Le formulaire vide : disponible par défaut pour un vacataire (opt-in), indisponible sinon (comme le site). */
export const declarationVide = (statut, periode) => ({
  date_debut: periode?.date_debut ?? '',
  date_fin: periode?.date_fin ?? '',
  disponible: statut === 'vacataire',
  preference: 'neutre',
  raison_indisponibilite: '',
});

/** Dates remplies, fin au plus tôt le début : les clés d'erreur par champ. Les créneaux manquants se disent sous le bouton. */
export const erreursDeclaration = (f) => {
  const erreurs = {};
  if (!f?.date_debut) erreurs.date_debut = 'dateRequise';
  if (!f?.date_fin) erreurs.date_fin = 'dateRequise';
  else if (f?.date_debut && f.date_fin < f.date_debut) erreurs.date_fin = 'finAvantDebut';
  return erreurs;
};

/** Le corps envoyé : le vœu ne vaut que pour « disponible », la raison que pour « indisponible ». */
export const corpsLot = (f, idsCreneaux) => ({
  id_creneaux: idsCreneaux.map(Number),
  date_debut: f.date_debut,
  date_fin: f.date_fin,
  disponible: Boolean(f.disponible),
  preference: f.disponible ? f.preference || 'neutre' : 'neutre',
  raison_indisponibilite: f.disponible ? null : String(f.raison_indisponibilite || '').trim() || null,
});

const REFUS_DATES = { DEBUT_TROP_ANCIEN: { debut: 'absenceTropAncienne' }, ABSENCE_TROP_LONGUE: { fin: 'absenceTropLongue' } };

/** Absence sur une période : dates remplies et dans les limites du serveur, motif non vide. `jour` : aujourd'hui, à l'heure de l'école. */
export const erreursAbsence = (a, jour) => {
  const erreurs = {};
  if (!a?.date_debut) erreurs.debut = 'dateRequise';
  if (!a?.date_fin) erreurs.fin = 'dateRequise';
  else if (a?.date_debut && a.date_fin < a.date_debut) erreurs.fin = 'finAvantDebut';
  if (!erreurs.debut && !erreurs.fin) Object.assign(erreurs, REFUS_DATES[refusDates(a, { pourSoi: true, jour })]);
  if (!String(a?.motif || '').trim()) erreurs.motif = 'motifRequis';
  return erreurs;
};

/**
 * La clé de texte d'un échec d'envoi. Le client ne garde que le `message` du serveur (« Erreur de validation »),
 * trop vague : l'écran dit le refus par son statut. 400 : refusé tel quel ; 403 : pas le sien ; 404 : n'existe plus.
 */
export const cleEchec = (erreur) => {
  const statut = Number(erreur?.statut);
  if (erreur?.code === 'RESEAU' || statut === 0) return 'horsLigne';
  if (statut === 400) return 'refuse400';
  if (statut === 403) return 'refuse403';
  if (statut === 404) return 'refuse404';
  if (statut === 429) return 'trop';
  return 'echec';
};

const REFUS_ABSENCE = { ABSENCE_DEJA_DECLAREE: 'absenceDejaDeclaree', DEBUT_TROP_ANCIEN: 'absenceTropAncienne', ABSENCE_TROP_LONGUE: 'absenceTropLongue' };

/** L'absence refusée dit pourquoi, par le code du serveur ; sinon, la phrase commune. */
export const cleEchecAbsence = (erreur) => REFUS_ABSENCE[erreur?.code] ?? cleEchec(erreur);

export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;
