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
