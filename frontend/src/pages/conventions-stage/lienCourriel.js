// Rôle : construire le lien mailto: d'une adresse, en encodant tout sauf les @.
export function lienCourriel(email) {
  return `mailto:${encodeURIComponent(email).replaceAll('%40', '@')}`;
}
