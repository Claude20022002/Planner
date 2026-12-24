// Rôle : ce que voient les étudiants d'un espace de cours (MOB-16, lot 1a) : la règle d'estOuvert du serveur (backend/services/cours/ouverture.js), appliquée au Fil de l'enseignant.

/** Ouvert ce jour (`AAAA-MM-JJ`, jour de l'école) : interrupteur allumé, et le jour entre l'ouverture et la fermeture, l'une et l'autre facultatives et incluses. */
export const estOuvert = (element, jour) =>
  Boolean(element?.visible) && (!element.visible_du || element.visible_du <= jour) && (!element.visible_jusqu_au || element.visible_jusqu_au >= jour);

/** L'espace tel que le voient les étudiants ce jour-là : une section fermée cache ses supports, quelles que soient leurs propres dates. */
export const espaceOuvert = (espace, jour) => ({
  classe: espace.classe,
  sections: (espace.sections ?? [])
    .filter((s) => estOuvert(s, jour))
    .map((s) => ({ ...s, supports: (s.supports ?? []).filter((x) => estOuvert(x, jour)) })),
});
