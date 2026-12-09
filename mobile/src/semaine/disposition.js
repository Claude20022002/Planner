// Rôle : disposition des séances d'un jour dans la grille de la semaine : colonnes quand elles se chevauchent, position et hauteur d'un bloc.

export const HEURE = 60; // hauteur d'une heure (points)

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
