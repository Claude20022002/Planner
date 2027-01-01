// Rôle : textes de la feuille qui règle l’heure d’un devoir.
const fr = { limite: 'Heure limite', heures: 'Heures', minutes: 'Minutes', raccourcis: 'Heures courantes', valider: 'Valider', choisir: 'Choisir une heure' };
const en = { limite: 'Due time', heures: 'Hours', minutes: 'Minutes', raccourcis: 'Common times', valider: 'Confirm', choisir: 'Choose a time' };

export const textesHeure = (langue) => langue?.startsWith('en') ? en : fr;
