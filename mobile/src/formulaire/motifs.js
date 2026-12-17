// Rôle : toutes les erreurs d'un formulaire en une fois. Les contrôles de shared/ s'arrêtent à la première ; ici on les rejoue en remplaçant le champ refusé par une valeur acceptée.

/**
 * `verifier` rend { motif } au premier refus ; `valides` donne, par motif, les champs qui le lèvent
 * (objet, ou fonction de la saisie). Rend la liste des motifs, dans l'ordre du formulaire.
 */
export const releverMotifs = (verifier, saisie, valides) => {
  const motifs = [];
  let essai = saisie;
  for (;;) {
    const { motif } = verifier(essai);
    // Un motif déjà levé qui revient : la valeur de remplacement ne convient pas, on s'arrête là
    if (!motif || motifs.includes(motif)) return motifs;
    motifs.push(motif);
    const remplacement = valides[motif];
    if (!remplacement) return motifs;
    essai = { ...essai, ...(typeof remplacement === 'function' ? remplacement(essai) : remplacement) };
  }
};
