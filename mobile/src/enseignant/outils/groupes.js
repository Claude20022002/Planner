// Rôle : répartir une classe en groupes au hasard (MOB-30), déplacer quelqu'un, écrire la liste à partager.

/** Nombre de groupes demandé, directement ou par la taille ; borné à la classe */
export const nombreDeGroupes = (total, mode, valeur) => {
  if (!total || !Number.isInteger(valeur) || valeur < 1) return 0;
  return Math.min(total, mode === 'taille' ? Math.ceil(total / valeur) : valeur);
};

const melanger = (liste, hasard) => {
  const melange = [...liste];
  for (let i = melange.length - 1; i > 0; i -= 1) {
    const j = Math.floor(hasard() * (i + 1));
    [melange[i], melange[j]] = [melange[j], melange[i]];
  }
  return melange;
};

/** `nombre` groupes, avec une personne d'écart au plus */
export const repartir = (eleves, nombre, hasard = Math.random) => {
  const groupes = Array.from({ length: nombre }, () => []);
  if (nombre) melanger(eleves, hasard).forEach((eleve, i) => groupes[i % nombre].push(eleve));
  return groupes;
};

export const deplacer = (groupes, id, vers) => {
  const eleve = groupes.flat().find((e) => e.id_user === id);
  if (!eleve || !groupes[vers]) return groupes;
  return groupes.map((groupe, i) => {
    if (i === vers) return groupe.includes(eleve) ? groupe : [...groupe, eleve];
    return groupe.filter((e) => e !== eleve);
  });
};

export const nomComplet = (eleve) => [eleve.prenom, eleve.nom].filter(Boolean).join(' ');

/** Une ligne par personne, sous le nom de son groupe */
export const texteGroupes = (groupes, titre) =>
  groupes.map((groupe, i) => [titre(i + 1), ...groupe.map((e) => `- ${nomComplet(e)}`)].join('\n')).join('\n\n');
