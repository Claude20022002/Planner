// Rôle : les classes proposées par un outil (MOB-30), d'après celles que le serveur donne au prof.

/** Une ligne par groupe : deux cours du même groupe ont les mêmes étudiants */
export const classesDesOutils = (classes) => {
  const groupes = new Map();
  for (const c of Array.isArray(classes) ? classes : []) {
    const deja = groupes.get(c.id_groupe);
    if (deja) deja.cours.push(c.nom_cours);
    else groupes.set(c.id_groupe, { id: `${c.id_cours}-${c.id_groupe}`, id_cours: c.id_cours, id_groupe: c.id_groupe, groupe: c.nom_groupe, cours: [c.nom_cours] });
  }
  return [...groupes.values()].map(({ groupe, cours, ...reste }) => ({ ...reste, nom: [groupe, cours.filter(Boolean).join(', ')].filter(Boolean).join(' · ') }));
};
