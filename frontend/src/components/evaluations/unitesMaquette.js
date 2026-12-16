// Traduit les clés de formulaire en références locales à une version de la maquette.
import { decimalMaquette } from './nombres.js';

export const nouvelleUnite = () => ({ cle: crypto.randomUUID(), libelle: '', credits: '', coefficient: '' });

export function deplacerUnite(unites, rang, decalage) {
  const destination = rang + decalage;
  if (destination < 0 || destination >= unites.length) return unites;
  const ordre = [...unites];
  [ordre[rang], ordre[destination]] = [ordre[destination], ordre[rang]];
  return ordre;
}

export function formaterUnites(unites, matieres) {
  const utilisees = new Set(matieres.map(({ unite }) => unite));
  const references = new Map(unites.map(({ cle }, rang) => [cle, rang + 1]));
  if (!unites.length || unites.some(({ cle }) => !utilisees.has(cle)) ||
      matieres.some(({ unite }) => !references.has(unite))) return null;
  return {
    references,
    unites: unites.map(({ cle, libelle, credits, coefficient }) => ({
      ref_unite: references.get(cle), libelle, credits: decimalMaquette(credits), coefficient: decimalMaquette(coefficient),
    })),
  };
}

export function metadonneesEpreuve(epreuve) {
  return {
    id_type_epreuve: epreuve.id_type_epreuve,
    date_epreuve: epreuve.date_epreuve,
    date_rattrapage: epreuve.regle_rattrapage ? epreuve.date_rattrapage || null : null,
    ...(epreuve.id_epreuve && { id_epreuve: epreuve.id_epreuve }),
  };
}
