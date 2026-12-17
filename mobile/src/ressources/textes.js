// Rôle : phrase de l'onglet Ressources quand aucune rubrique n'est proposée. Français, puis anglais.
/** Choisit le paquet selon la langue de l'écran. */
export const textesRessources = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  vide: 'Rien à ouvrir pour le moment.',
};

const en = {
  vide: 'Nothing to open right now.',
};
