/**
 * Annuaire des anciens élèves (STA-04, espace Carrière). Partagé par le serveur et le site : une
 * fiche est refusée partout avec le même motif, et le nom s'affiche de la même façon.
 *
 * Aucune coordonnée ici : ni courriel, ni téléphone, ni adresse, ni identifiant de compte. La
 * mise en relation passe par le lien externe que la personne a elle-même fourni.
 */

export const ANCIEN_ELEVE = {
  promotionMin: 2000,
  niveauMax: 50,
  entrepriseMax: 150,
  villeMax: 100,
  secteurMax: 100,
  presentationMin: 20,
  presentationMax: 1000,
  lienMax: 500,
};

export const SITUATIONS = ["poursuite_etudes", "en_poste", "en_recherche", "autre"];

/**
 * Champs acceptés à l'envoi, et eux seuls. Un champ hors de cette liste est refusé plutôt
 * qu'ignoré : une faute de frappe ne doit pas produire une fiche silencieusement incomplète.
 */
export const CHAMPS_ANCIEN = [
  "promotion",
  "id_filiere",
  "niveau_atteint",
  "situation",
  "entreprise",
  "ville",
  "secteur",
  "presentation",
  "lien_externe",
  "nom_complet",
  "consent",
];

const texte = (valeur) => (typeof valeur === "string" ? valeur.trim() : "");
const facultatif = (valeur) => texte(valeur) || null;

/** Vrai pour un entier dans [min, max] ; accepte « 2024 » comme 2024. Rend null si vide. */
const entierEntre = (valeur, min, max) => {
  if (valeur === null || valeur === undefined || valeur === "") return null;
  const nombre = Number(valeur);
  return Number.isInteger(nombre) && nombre >= min && nombre <= max ? nombre : NaN;
};

const booleen = (valeur) => valeur === true || valeur === "true" || valeur === 1 || valeur === "1";

/** Champs de `corps` qui ne sont pas dans `connus`, triés — vide si tout est connu. */
export const champsInconnus = (corps, connus) =>
  Object.keys(corps ?? {})
    .filter((cle) => !connus.includes(cle))
    .sort();

/** Un lien externe n'est accepté que s'il est déjà une adresse web complète. */
export const lienAutorise = (lien) => /^https?:\/\/\S+$/i.test(String(lien ?? ""));

/**
 * Contrôle une fiche d'ancien avant écriture. Rend { motif } — 'champ', 'promotion', 'filiere',
 * 'niveau', 'situation', 'entreprise', 'ville', 'secteur', 'presentation', 'lien' ou
 * 'consentement' —, sinon { fiche } nettoyée, aux noms des colonnes.
 *
 * Le consentement est exigé : sans lui, aucune fiche ne peut exister. Sa date n'est jamais lue
 * ici, le serveur la pose lui-même.
 */
export const verifierAncien = (corps = {}, { anneeCourante = new Date().getFullYear() } = {}) => {
  if (champsInconnus(corps, CHAMPS_ANCIEN).length) return { motif: "champ" };

  const {
    promotion,
    id_filiere: idFiliere,
    niveau_atteint: niveauAtteint,
    situation,
    entreprise,
    ville,
    secteur,
    presentation,
    lien_externe: lienExterne,
    nom_complet: nomComplet,
    consent,
  } = corps ?? {};

  const promotionLue = entierEntre(promotion, ANCIEN_ELEVE.promotionMin, anneeCourante);
  if (promotionLue === null || Number.isNaN(promotionLue)) return { motif: "promotion" };

  const filiereLue = entierEntre(idFiliere, 1, Number.MAX_SAFE_INTEGER);
  if (Number.isNaN(filiereLue)) return { motif: "filiere" };

  const niveauLu = facultatif(niveauAtteint);
  if (niveauLu && niveauLu.length > ANCIEN_ELEVE.niveauMax) return { motif: "niveau" };

  const situationLue = texte(situation);
  if (!SITUATIONS.includes(situationLue)) return { motif: "situation" };

  const entrepriseLue = facultatif(entreprise);
  if (entrepriseLue && entrepriseLue.length > ANCIEN_ELEVE.entrepriseMax) return { motif: "entreprise" };

  const villeLue = facultatif(ville);
  if (villeLue && villeLue.length > ANCIEN_ELEVE.villeMax) return { motif: "ville" };

  const secteurLu = facultatif(secteur);
  if (secteurLu && secteurLu.length > ANCIEN_ELEVE.secteurMax) return { motif: "secteur" };

  const presentationLue = facultatif(presentation);
  if (presentationLue && (presentationLue.length < ANCIEN_ELEVE.presentationMin || presentationLue.length > ANCIEN_ELEVE.presentationMax)) {
    return { motif: "presentation" };
  }

  const lienLu = facultatif(lienExterne);
  if (lienLu && (lienLu.length > ANCIEN_ELEVE.lienMax || !lienAutorise(lienLu))) return { motif: "lien" };

  if (!booleen(consent)) return { motif: "consentement" };

  return {
    fiche: {
      promotion: promotionLue,
      id_filiere: filiereLue,
      niveau_atteint: niveauLu,
      situation: situationLue,
      entreprise: entrepriseLue,
      ville: villeLue,
      secteur: secteurLu,
      presentation: presentationLue,
      lien_externe: lienLu,
      nom_complet: booleen(nomComplet),
    },
  };
};

/**
 * « Amina B. » par défaut ; « Amina Bensalem » seulement si la personne l'a demandé. Rend null si
 * le compte n'a plus de nom (compte anonymisé).
 */
export const nomAfficheAncien = ({ prenom, nom, nom_complet: nomComplet } = {}) => {
  const prenomLu = texte(prenom);
  const nomLu = texte(nom);
  if (!prenomLu && !nomLu) return null;
  if (nomComplet) return `${prenomLu} ${nomLu}`.trim();
  if (!nomLu) return prenomLu || null;
  return `${prenomLu} ${nomLu.slice(0, 1).toUpperCase()}.`.trim();
};

/** Recherche dans l'annuaire : entreprise, ville, secteur, niveau et présentation ; vide ne filtre rien. */
export const filtrerAnciens = (fiches, { recherche = "" } = {}) => {
  const terme = String(recherche ?? "").trim().toLocaleLowerCase("fr");
  if (!terme) return fiches ?? [];
  return (fiches ?? []).filter((fiche) => {
    const contenu = [fiche.entreprise, fiche.ville, fiche.secteur, fiche.niveau_atteint, fiche.presentation].map((valeur) =>
      String(valeur ?? "").toLocaleLowerCase("fr")
    );
    return contenu.some((valeur) => valeur.includes(terme));
  });
};
