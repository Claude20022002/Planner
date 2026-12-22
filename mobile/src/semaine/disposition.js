// Rôle : disposition des séances d'un jour dans la grille de la semaine : colonnes quand elles se chevauchent, position et hauteur d'un bloc.

export const HEURE = 72; // hauteur d'une heure (points) ; 60 jusqu'au 9 déc., blocs trop petits sur téléphone

export const minutesDe = (date) => date.getHours() * 60 + date.getMinutes();

/** Séances d'un jour réparties en colonnes quand elles se chevauchent : { s, colonne, colonnes } */
export const disposer = (seances) => {
  const triees = [...seances].sort((a, b) => a.start - b.start);
  const resultat = [];
  let groupe = [];
  let finGroupe = 0;
  const fermerGroupe = () => {
    const fins = [];
    const places = groupe.map((s) => {
      let colonne = fins.findIndex((fin) => fin <= s.start);
      if (colonne === -1) colonne = fins.length;
      fins[colonne] = s.end;
      return { s, colonne };
    });
    places.forEach((p) => resultat.push({ ...p, colonnes: fins.length }));
    groupe = [];
  };
  for (const s of triees) {
    if (groupe.length && s.start >= finGroupe) fermerGroupe();
    groupe.push(s);
    finGroupe = Math.max(finGroupe, s.end);
  }
  if (groupe.length) fermerGroupe();
  return resultat;
};

/** Heures affichées : de 8 h (plus tôt si une séance commence avant) à 18 h (plus tard si l'une finit après) */
export const plageHeures = (seances) => {
  const debut = Math.min(8, ...seances.map((s) => s.start.getHours()));
  const fin = Math.max(18, ...seances.map((s) => Math.ceil(minutesDe(s.end) / 60)));
  return { debut, fin };
};

/** Position verticale d'une heure dans la grille ; hauteur d'un bloc (22 points au moins pour rester touchable) */
export const hautDe = (date, debut) => ((minutesDe(date) - debut * 60) / 60) * HEURE;
export const hauteurBloc = (s) => Math.max(22, ((s.end - s.start) / 3_600_000) * HEURE - 2);

/*
 * Largeur des blocs (essai sur émulateur, 9 déc.) : à 320 px, six colonnes font environ 48 points
 * et des titres abrégés à 8 lettres se coupaient au milieu d'un mot (« Anal / yse »). Le samedi
 * n'est donc montré que s'il a une séance (Whissy, 9 déc.), et le nombre de lettres par mot suit la
 * largeur réelle du bloc ; en dessous de 56 points, le titre passe de 12 à 11.
 */
export const LARGEUR_HEURES = 32;
export const LARGEUR_HEURES_12 = 46; // « 10 AM » tient moins serré que « 10 h »
export const MARGE_BLOC = 3; // de chaque côté du texte
const LARGEUR_LETTRE = 0.56; // largeur moyenne d'une lettre grasse (Inter), en part de la taille du texte, mesurée sur émulateur

/** Jours de la grille : du lundi au vendredi, et le samedi seulement s'il a une séance */
export const nombreJours = (seances) => (seances.some((s) => s.start && s.start.getDay() === 6) ? 6 : 5);

/** Largeur d'une colonne de jour pour un écran de cette largeur */
export const largeurJour = (largeurEcran, jours, largeurHeures = LARGEUR_HEURES) => (largeurEcran - largeurHeures) / jours;

/** Taille du titre d'un bloc : 11 dans une colonne étroite, 12 sinon */
export const tailleTitre = (largeurBloc) => (largeurBloc < 56 ? 11 : 12);

/** Lettres par mot dans un bloc de cette largeur (point d'abréviation compris), de 4 à 10 ; `echelle` : texte agrandi (1 à 1,2) */
export const lettresParMot = (largeurBloc, echelle = 1) => {
  const place = largeurBloc - 2 * MARGE_BLOC;
  return Math.min(10, Math.max(4, Math.floor(place / (tailleTitre(largeurBloc) * echelle * LARGEUR_LETTRE))));
};

/** Lignes de détail (salle, puis type) d'un bloc : deux lignes de titre gardées d'abord */
export const lignesDetail = (hauteur, ligneTitre, ligneDetail) => Math.max(0, Math.min(2, Math.floor((hauteur - 4 - 2 * ligneTitre) / ligneDetail)));
