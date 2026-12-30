/**
 * Limites d'une partie de terminal : taille d'un texte, taille d'un motif, calcul total.
 * Les mêmes sur le site, sur le téléphone et au serveur, qui rejoue la partie : une commande
 * acceptée à l'écran l'est aussi au rejeu. Une partie normale en utilise une petite part.
 */

/** Un fichier simulé, une sortie de commande ou une variable, en caractères. */
export const TEXTE_MAX = 64 * 1024;

/** Un motif de recherche : sa longueur, puis le nombre d'états une fois préparé. */
export const MOTIF_MAX = 1000;
export const ETATS_MAX = 1000;

/** Calcul total d'une partie, en pas : à peu près un caractère lu ou écrit. */
export const CALCUL_MAX = 500_000;

/** Coût fixe d'une commande, en pas. */
export const COUT_COMMANDE = 200;

/** Coût fixe de chaque argument d'une commande, en pas. */
export const COUT_ARGUMENT = 20;

/** Limite atteinte : la commande échoue avec ce message, comme une autre erreur du terminal. */
export class LimiteTerminal extends Error {}

/** Compte le calcul d'une partie ; au-delà de la limite, plus aucune commande n'aboutit. */
export class Mesure {
  constructor(max = CALCUL_MAX) {
    this.max = max;
    this.total = 0;
  }

  ajouter(pas) {
    this.total += pas;
    if (!(this.total <= this.max)) throw new LimiteTerminal('resource limit reached');
  }
}

/** Rend le texte s'il tient dans la limite. */
export const texteBorne = (texte, message = 'output too large') => {
  if (texte.length > TEXTE_MAX) throw new LimiteTerminal(message);
  return texte;
};

/** Coût du tri de `n` lignes, `taille` caractères en tout. */
export const coutTri = (n, taille) => Math.ceil(Math.log2(n + 1)) * (20 * n + taille);
