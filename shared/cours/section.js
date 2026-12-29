/**
 * Saisie d'une section de cours par l'enseignant (MOB-24, lot C) : mêmes natures, mêmes limites et même envoi
 * sur le site et le téléphone. Le serveur contrôle tout de nouveau (backend/services/cours/sections.js).
 */
export const NATURES_SECTION = ["CM", "TD", "TP", "Projet"];
export const TITRE_SECTION_MAX = 120;
export const OBJECTIF_SECTION_MAX = 300;

/** Corps envoyé au serveur : une nature ou un objectif vide part à `null`, qui retire la valeur. */
export const corpsSection = ({ titre, nature, objectif } = {}) => ({
  titre: String(titre ?? "").trim(),
  nature: nature || null,
  objectif: String(objectif ?? "").trim() || null,
});

/** Copie des sections : dix groupes au plus à la fois. */
export const GROUPES_COPIE_MAX = 10;

/**
 * Phrase de fin de la copie, la même sur le site et le téléphone. `dire(cle, valeurs)` lit les textes de la copie.
 * `laissees` : sections cachées ici, déjà visibles ailleurs, que la copie n'a pas complétées ; absent d'un ancien serveur.
 */
export const phraseCopie = (dire, { creees = 0, completees = 0, laissees = 0 } = {}) => {
  const faite = creees || completees || laissees ? dire("faite", { creees, completees }) : dire("rien");
  return laissees ? `${faite} ${dire("laissees", { laissees })}` : faite;
};

/** Les autres groupes du prof dans le même module, d'après « Mes classes », par nom : [{ id, nom }]. */
export const autresGroupes = (classes, idCours, idGroupe) =>
  (Array.isArray(classes) ? classes : [])
    .filter((c) => c.id_cours === Number(idCours) && c.id_groupe !== Number(idGroupe))
    .map((c) => ({ id: c.id_groupe, nom: c.nom_groupe }))
    .sort((a, b) => String(a.nom).localeCompare(String(b.nom), "fr", { numeric: true }));
