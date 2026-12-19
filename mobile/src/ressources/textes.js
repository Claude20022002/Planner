// Rôle : phrase de l'onglet Ressources quand aucune rubrique n'est proposée. Français, puis anglais.
/** Choisit le paquet selon la langue de l'écran. */
export const textesRessources = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  vide: 'Les ressources apparaîtront ici quand l’école vous y donnera accès.',
};

const en = {
  vide: 'Resources will appear here when your school gives you access.',
};
