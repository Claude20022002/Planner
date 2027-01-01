/**
 * Accroches des jeux en français et en anglais, communes au téléphone et au site (MOB-25 lot C).
 * Une langue autre que le français prend l'anglais.
 */

const ACCROCHES = {
  'terminal-linux': {
    fr: "Administrez le système avec des commandes Linux.",
    en: "Manage the system with Linux commands.",
  },
  'big-o-lab': {
    fr: 'Estimez le temps de calcul quand la taille augmente.',
    en: 'Estimate how running time grows with input size.',
  },
  'quete-sql': {
    fr: "Remettez les éléments de la requête SQL dans l’ordre.",
    en: 'Put the SQL query back in order.',
  },
  'cpu-process': {
    fr: 'Choisissez le processus à exécuter en premier.',
    en: 'Choose which process runs first.',
  },
  'robot-route': {
    fr: "Tracez un chemin qui évite les obstacles.",
    en: "Plot a path that avoids obstacles.",
  },
  'topo-reseau': {
    fr: 'Reliez les machines en gardant les groupes séparés.',
    en: 'Connect the machines and keep the groups separate.',
  },
  'tri-cyber': {
    fr: "Classez les incidents du plus urgent au moins urgent.",
    en: 'Rank incidents from most to least urgent.',
  },
  'threshold-lab': {
    fr: "Réglez le seuil et observez le coût des erreurs.",
    en: 'Set the threshold and see what errors cost.',
  },
  'budget-erp': {
    fr: 'Répartissez le budget entre les quatre postes.',
    en: 'Divide the budget across four spending categories.',
  },
  'sprint-agile': {
    fr: 'Choisissez les tâches du sprint selon leurs dépendances.',
    en: "Choose sprint tasks around their dependencies.",
  },
  'stock-pilot': {
    fr: 'Gérez le stock pendant trois jours sans rupture.',
    en: 'Manage stock for three days without running out.',
  },
};

/** Accroche d'un jeu. Sans phrase, chaîne vide : la carte reste lisible. */
export const accrocheDe = (code, langue = 'fr') => {
  const texte = ACCROCHES[code];
  if (!texte) return '';
  const fr = String(langue || 'fr').toLowerCase().startsWith('fr');
  return fr ? texte.fr : texte.en;
};
