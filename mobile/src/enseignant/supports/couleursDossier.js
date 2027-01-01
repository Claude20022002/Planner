// Rôle : les couleurs de l'écran de dépôt (COU-21, avenant 1) : le fond de la scène (bleu nuit ou couleur de l'école) et un dossier clair, ou sombre en mode sombre, sur lequel le texte tient 4,5:1.
import { couleurs as charte } from '../../../../shared/charte/index.js';
import { contraste, melanger } from '../../../../shared/couleurs.js';

const SEUIL_TEXTE = 4.5;

/** Le dossier clair : le bleu clair de la charte, ou la couleur de l'école éclaircie jusqu'à porter un texte sombre. */
const dossierClair = (fond) => {
  if (fond === charte['bleu-nuit']) return charte['bleu-clair'];
  let dossier = melanger(fond, charte.blanc, 0.6);
  for (let i = 0; i < 20 && contraste(charte.encre, dossier) < SEUIL_TEXTE; i += 1) dossier = melanger(dossier, charte.blanc, 0.15);
  return dossier;
};

/** { fond, texte, texteAttenue, dossier, surDossier } ; `scene` garantit déjà le texte sur le fond et sur ses nuages (theme.js). */
export const couleursDossier = ({ scene, sombre }) => ({
  fond: scene.ciel,
  texte: scene.texte,
  texteAttenue: scene.texteAttenue,
  dossier: sombre ? scene.nuages : dossierClair(scene.ciel),
  surDossier: sombre ? scene.texte : charte.encre,
});
