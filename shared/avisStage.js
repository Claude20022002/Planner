/**
 * Avis de stage et idées de projet (STA-03, espace Carrière). Partagé par le serveur, le site et
 * l'application : le même avis est refusé partout, avec le même motif, et l'auteur s'affiche de la
 * même façon.
 *
 * Rien d'identifiant ici : un avis parle d'une entreprise et d'un poste, et l'auteur n'apparaît que
 * s'il l'a demandé, sous la forme « prénom + initiale » — jamais le nom complet.
 */

export const AVIS_STAGE = {
  entrepriseMin: 2,
  entrepriseMax: 150,
  villeMin: 2,
  villeMax: 100,
  posteMax: 150,
  descriptionMin: 20,
  descriptionMax: 3000,
  anneeMin: 2000,
  centresInteretMax: 500,
};

export const NOTE_MIN = 1;
export const NOTE_MAX = 5;

export const IDEE_PROJET = {
  titreMin: 5,
  titreMax: 150,
  descriptionMin: 30,
  descriptionMax: 2000,
  niveauMax: 50,
  semainesMin: 2,
  semainesMax: 52,
};

export const DIFFICULTES = ["facile", "moyen", "difficile"];
export const ORIGINES_IDEE = ["etudiant", "ia"];

/**
 * Champs acceptés à l'envoi, dans les noms que le mobile emploie déjà (company, position, rating…).
 * Un champ hors de cette liste est refusé plutôt qu'ignoré : une faute de frappe ne doit pas
 * produire un avis silencieusement incomplet.
 */
export const CHAMPS_AVIS = ["company_name", "company_city", "position", "description", "rating", "is_paid", "year_done", "auteur_nomme", "consent"];

const texte = (valeur) => (typeof valeur === "string" ? valeur.trim() : "");
const facultatif = (valeur) => texte(valeur) || null;

/** Vrai pour un entier dans [min, max] ; accepte « 4 » comme 4. */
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

/**
 * Contrôle un avis avant publication (règle STA-03). Rend { motif } — 'entreprise', 'ville', 'poste',
 * 'description', 'note', 'annee', 'consentement' ou 'champ' —, sinon { avis } nettoyé, aux noms des
 * colonnes : entreprise, ville, poste, description, note, remunere, annee, auteur_nomme.
 *
 * Le consentement est exigé : sans lui, aucun avis ne peut exister. Sa date n'est jamais lue ici,
 * le serveur la pose lui-même.
 */
export const verifierAvis = (
  corps = {},
  { anneeCourante = new Date().getFullYear() } = {}
) => {
  if (champsInconnus(corps, CHAMPS_AVIS).length) return { motif: "champ" };

  const {
    company_name: entreprise,
    company_city: ville,
    position: poste,
    description,
    rating: note,
    is_paid: remunere,
    year_done: annee,
    auteur_nomme: auteurNomme,
    consent,
  } = corps ?? {};

  const entrepriseLue = texte(entreprise);
  if (entrepriseLue.length < AVIS_STAGE.entrepriseMin || entrepriseLue.length > AVIS_STAGE.entrepriseMax) return { motif: "entreprise" };

  const villeLue = facultatif(ville);
  if (villeLue && (villeLue.length < AVIS_STAGE.villeMin || villeLue.length > AVIS_STAGE.villeMax)) return { motif: "ville" };

  const posteLu = facultatif(poste);
  if (posteLu && posteLu.length > AVIS_STAGE.posteMax) return { motif: "poste" };

  const descriptionLue = texte(description);
  if (descriptionLue.length < AVIS_STAGE.descriptionMin || descriptionLue.length > AVIS_STAGE.descriptionMax) return { motif: "description" };

  const noteLue = entierEntre(note, NOTE_MIN, NOTE_MAX);
  if (noteLue === null || Number.isNaN(noteLue)) return { motif: "note" };

  const anneeLue = entierEntre(annee, AVIS_STAGE.anneeMin, anneeCourante);
  if (Number.isNaN(anneeLue)) return { motif: "annee" };

  if (!booleen(consent)) return { motif: "consentement" };

  return {
    avis: {
      entreprise: entrepriseLue,
      ville: villeLue,
      poste: posteLu,
      description: descriptionLue,
      note: noteLue,
      remunere: booleen(remunere),
      annee: anneeLue,
      auteur_nomme: booleen(auteurNomme),
    },
  };
};

/**
 * Contrôle une idée de projet déposée par un étudiant. Rend { motif } — 'titre', 'description',
 * 'niveau', 'semaines', 'difficulte' —, sinon { idee } nettoyée.
 */
export const verifierIdee = ({ titre, description, niveau, semaines, difficulte } = {}) => {
  const titreLu = texte(titre);
  if (titreLu.length < IDEE_PROJET.titreMin || titreLu.length > IDEE_PROJET.titreMax) return { motif: "titre" };

  const descriptionLue = texte(description);
  if (descriptionLue.length < IDEE_PROJET.descriptionMin || descriptionLue.length > IDEE_PROJET.descriptionMax) return { motif: "description" };

  const niveauLu = facultatif(niveau);
  if (niveauLu && niveauLu.length > IDEE_PROJET.niveauMax) return { motif: "niveau" };

  const semainesLues = entierEntre(semaines, IDEE_PROJET.semainesMin, IDEE_PROJET.semainesMax);
  if (Number.isNaN(semainesLues)) return { motif: "semaines" };

  const difficulteLue = facultatif(difficulte);
  if (difficulteLue && !DIFFICULTES.includes(difficulteLue)) return { motif: "difficulte" };

  return { idee: { titre: titreLu, description: descriptionLue, niveau: niveauLu, semaines: semainesLues, difficulte: difficulteLue } };
};

/**
 * Ce que l'étudiant saisit pour demander des idées à l'IA. Rien d'identifiant n'y entre : ni nom,
 * ni adresse, ni identifiant de compte, ni nom d'école.
 */
export const verifierDemandeIdees = ({ niveau, centres_interet: centres } = {}) => {
  const niveauLu = facultatif(niveau);
  if (niveauLu && niveauLu.length > IDEE_PROJET.niveauMax) return { motif: "niveau" };
  const centresLus = facultatif(centres);
  if (centresLus && centresLus.length > AVIS_STAGE.centresInteretMax) return { motif: "centres_interet" };
  return { demande: { niveau: niveauLu, centres_interet: centresLus } };
};

/**
 * « Amina B. » : le prénom et l'initiale du nom, jamais le nom complet. Rend null si l'auteur n'a
 * pas demandé à apparaître, ou si son compte n'a plus de nom.
 */
export const nomAbrege = (prenom, nom) => {
  const prenomLu = texte(prenom);
  const nomLu = texte(nom);
  if (!prenomLu && !nomLu) return null;
  if (!nomLu) return prenomLu || null;
  return `${prenomLu} ${nomLu.slice(0, 1).toUpperCase()}.`.trim();
};

/** Recherche des idées : titre, description et niveau ; un terme vide ne filtre rien. */
export const filtrerIdees = (idees, { recherche = "" } = {}) => {
  const terme = String(recherche ?? "").trim().toLocaleLowerCase("fr");
  if (!terme) return idees ?? [];
  return (idees ?? []).filter((idee) => {
    const contenu = [idee.titre, idee.description, idee.niveau].map((valeur) => String(valeur ?? "").toLocaleLowerCase("fr"));
    return contenu.some((valeur) => valeur.includes(terme));
  });
};
