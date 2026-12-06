/**
 * Conventions de stage et tuteur d'entreprise (STA-02, lot 1). Partagé par le serveur, le site et
 * l'application : la même convention est refusée partout, avec le même motif.
 *
 * Rien de scolaire ici : une entreprise, un poste, des dates, des missions et un tuteur. La durée est
 * bornée pour arrêter la faute de frappe, sans inventer de règle de pays. Les coordonnées du tuteur
 * sont facultatives et ne servent qu'à la convention, jamais à un annuaire.
 */

export const CONVENTION_STAGE = {
  entrepriseMin: 2,
  entrepriseMax: 150,
  villeMin: 2,
  villeMax: 100,
  posteMin: 2,
  posteMax: 150,
  missionsMin: 20,
  missionsMax: 2000,
  tuteurNomMin: 2,
  tuteurNomMax: 100,
  tuteurFonctionMax: 100,
  emailMax: 190,
  telephoneMax: 30,
  motifRefusMin: 5,
  motifRefusMax: 300,
  // Un stage long, mais pas une année entière : 366 jours (année bissextile comprise)
  dureeMaxJours: 366,
};

export const STATUTS_CONVENTION = ["brouillon", "deposee", "signee", "refusee"];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Un numéro saisi comme il se lit : chiffres, espaces, +, tiret, point, parenthèses ; six chiffres au moins
const TELEPHONE = /^\+?[\d\s().-]{6,30}$/;
const CHIFFRES = /\d/g;

/** Aller-retour : « 2026-02-30 » est lu comme le 2 mars par Date.parse, mais n'existe pas. */
export const dateValide = (texte) => {
  if (typeof texte !== "string" || !DATE.test(texte)) return false;
  const date = new Date(`${texte}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === texte;
};

/** Nombre de jours entre deux dates valides, fin comprise ; null si l'une ne l'est pas. */
export const dureeEnJours = (debut, fin) => {
  if (!dateValide(debut) || !dateValide(fin) || fin < debut) return null;
  return Math.round((new Date(`${fin}T00:00:00Z`) - new Date(`${debut}T00:00:00Z`)) / 864e5) + 1;
};

/** Un brouillon ou une convention refusée se corrige ; une déposée attend, une signée ne bouge plus. */
export const estModifiable = (statut) => statut === "brouillon" || statut === "refusee";

const texte = (valeur) => (typeof valeur === "string" ? valeur.trim() : "");
const facultatif = (valeur) => texte(valeur) || null;

/**
 * Contrôle une convention avant création ou modification (règle STA-02). Rend { motif } si elle est
 * refusée — 'entreprise', 'ville', 'poste', 'missions', 'dates', 'tuteur', 'tuteur_email' ou
 * 'tuteur_telephone' —, sinon { convention, tuteur } nettoyés (espaces retirés, vides → null).
 */
export const verifierConvention = ({ entreprise, ville, poste, missions, date_debut: debut, date_fin: fin, tuteur } = {}) => {
  const valeurs = { entreprise: texte(entreprise), ville: texte(ville), poste: texte(poste), missions: texte(missions) };
  if (valeurs.entreprise.length < CONVENTION_STAGE.entrepriseMin || valeurs.entreprise.length > CONVENTION_STAGE.entrepriseMax) return { motif: "entreprise" };
  if (valeurs.ville.length < CONVENTION_STAGE.villeMin || valeurs.ville.length > CONVENTION_STAGE.villeMax) return { motif: "ville" };
  if (valeurs.poste.length < CONVENTION_STAGE.posteMin || valeurs.poste.length > CONVENTION_STAGE.posteMax) return { motif: "poste" };
  if (valeurs.missions.length < CONVENTION_STAGE.missionsMin || valeurs.missions.length > CONVENTION_STAGE.missionsMax) return { motif: "missions" };

  const debutLu = texte(debut) || null;
  const finLue = texte(fin) || null;
  if (!dateValide(debutLu) || !dateValide(finLue) || finLue < debutLu) return { motif: "dates" };
  if (dureeEnJours(debutLu, finLue) > CONVENTION_STAGE.dureeMaxJours) return { motif: "dates" };

  const tuteurSaisi = tuteur && typeof tuteur === "object" ? tuteur : {};
  const nom = texte(tuteurSaisi.nom);
  if (nom.length < CONVENTION_STAGE.tuteurNomMin || nom.length > CONVENTION_STAGE.tuteurNomMax) return { motif: "tuteur" };
  const fonction = facultatif(tuteurSaisi.fonction);
  if (fonction && fonction.length > CONVENTION_STAGE.tuteurFonctionMax) return { motif: "tuteur" };
  const email = facultatif(tuteurSaisi.email);
  if (email && (email.length > CONVENTION_STAGE.emailMax || !COURRIEL.test(email))) return { motif: "tuteur_email" };
  const telephone = facultatif(tuteurSaisi.telephone);
  if (telephone && (telephone.length > CONVENTION_STAGE.telephoneMax || !TELEPHONE.test(telephone) || (telephone.match(CHIFFRES) ?? []).length < 6)) {
    return { motif: "tuteur_telephone" };
  }

  return {
    convention: {
      entreprise: valeurs.entreprise,
      ville: valeurs.ville,
      poste: valeurs.poste,
      missions: valeurs.missions,
      date_debut: debutLu,
      date_fin: finLue,
    },
    tuteur: { nom, fonction, email, telephone },
  };
};

/**
 * Motif de refus : un texte court et utile, jamais un refus muet. Rend { motif: 'motif_refus' } ou
 * { texte } nettoyé.
 */
export const verifierMotifRefus = (valeur) => {
  const motif = texte(valeur);
  if (motif.length < CONVENTION_STAGE.motifRefusMin || motif.length > CONVENTION_STAGE.motifRefusMax) return { motif: "motif_refus" };
  return { texte: motif };
};

/** Recherche et filtre de la liste, côté site : entreprise, poste et ville. */
export const filtrerConventions = (conventions, { recherche = "", statut = "" } = {}) => {
  const terme = String(recherche ?? "").trim().toLocaleLowerCase("fr");
  return (conventions ?? []).filter((convention) => {
    if (statut && convention.statut !== statut) return false;
    if (!terme) return true;
    return [convention.entreprise, convention.poste, convention.ville]
      .map((valeur) => String(valeur ?? "").toLocaleLowerCase("fr"))
      .some((valeur) => valeur.includes(terme));
  });
};
