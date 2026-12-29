/**
 * Points à vérifier d'un devoir (COU-17) : ce que l'écran décide, sans affichage ni appel au serveur.
 * Les bornes et le nettoyage sont communs avec le serveur et le téléphone (shared/devoirs/pointsAVerifier.js).
 */
const codeDe = (erreur) => erreur?.response?.data?.code;

/** Les points ont leur propre interrupteur sur le serveur. */
export const pointsFermes = (erreur) => erreur?.status === 503 && codeDe(erreur) === 'POINTS_A_VERIFIER_FERMES';

/** Clé du refus d'une correction. Une réponse perdue ne dit pas que rien n'est enregistré. */
export const cleRefusPoints = (erreur) => {
  if (pointsFermes(erreur)) return 'fermes';
  return codeDe(erreur) === 'POINT_AJOUTE' ? 'changes' : 'nonConfirmes';
};

/** Points encore à cocher. Un point que l'enseignant corrige change de texte : il redevient à cocher. */
export const pointsRestants = (points, coches) => points.filter((p) => !coches.includes(p)).length;

/** `lignes` : textes en cours de saisie ; `touche` : la saisie a commencé ; `repris` : classe d'où viennent les points. */
export const pointsVides = { lignes: [], touche: false, repris: '', ouverts: true, refus: false };

/** Points du formulaire d'un nouveau devoir. Une saisie commencée n'est jamais remplacée. */
export const suitePoints = (etat, action) => {
  switch (action.type) {
    case 'classe':
      return etat.touche ? etat : { ...etat, lignes: [], repris: '' };
    case 'derniers':
      return etat.touche || !action.points.length ? etat : { ...etat, lignes: action.points, repris: action.classe };
    case 'fermes':
      return { ...etat, ouverts: false };
    case 'saisie':
      return { ...etat, lignes: action.lignes, touche: true, refus: false };
    case 'refus':
      return { ...etat, refus: true };
    case 'envoye':
      return { ...pointsVides, ouverts: etat.ouverts };
    default:
      return etat;
  }
};
