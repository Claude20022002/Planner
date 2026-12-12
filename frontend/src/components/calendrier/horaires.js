/** Regroupements de l'aperçu des horaires d'une période saisonnière (EDT-02), sans affichage. */

/** Un groupe par séance à déplacer, dans l'ordre des conflits ; un conflit sans séance garde le sien. */
export const parSeance = (conflits) => {
  const groupes = new Map();
  conflits.forEach((c, i) => {
    const cle = c.a_deplacer ?? `autre-${i}`;
    if (!groupes.has(cle)) groupes.set(cle, { cle, id: c.a_deplacer, date: c.date, seance: c.occupations.find((o) => o.id === c.a_deplacer), conflits: [], garde: c.garde });
    groupes.get(cle).conflits.push(c);
  });
  return [...groupes.values()];
};

/** Les séances par jour, dans l'ordre reçu : [[date, séances]]. */
export const parJour = (seances) => [...seances.reduce((m, s) => m.set(s.date, [...(m.get(s.date) ?? []), s]), new Map())];
