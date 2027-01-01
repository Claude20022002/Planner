// Rôle : textes de la feuille qui règle l’heure d’un devoir.
const fr = { heures: 'Heures', minutes: 'Minutes', raccourcis: 'Heures courantes', valider: 'Valider', choisir: 'Choisir une heure' };
const en = { heures: 'Hours', minutes: 'Minutes', raccourcis: 'Common times', valider: 'Confirm', choisir: 'Choose a time' };

export const textesHeure = (langue) => langue?.startsWith('en') ? en : fr;
