/**
 * Absences de l'étudiant : met en forme la liste du serveur pour les diagrammes.
 * Le téléphone ne recalcule plus : ni séances publiées, ni présences, ni plafond de 100.
 */
const nomCours = (ligne) => String(ligne?.cours || '').trim();

/** Une ligne du serveur, prête pour la liste et les diagrammes. Le motif ne sort que si l'état est refusé. */
const ligneAffichee = (ligne) => ({
  id: Number(ligne?.id_affectation) || null,
  date: ligne?.date ? String(ligne.date).slice(0, 10) : null,
  course: nomCours(ligne),
  courseCode: '',
  etat: ligne?.etat || '',
  peut_deposer: Boolean(ligne?.peut_deposer),
  peut_deposer_jusqu_au: ligne?.peut_deposer_jusqu_au || null,
  id_justificatif: ligne?.id_justificatif ?? null,
  motif_refus: ligne?.etat === 'refusee' ? String(ligne?.motif_refus || '') : '',
  heure_debut: ligne?.heure_debut || '',
  heure_fin: ligne?.heure_fin || '',
});

/** Résumé d'affichage. Pas de taux : la route ne rend pas les présences. */
export const mettreEnForme = (liste) => {
  const absences = (Array.isArray(liste) ? liste : []).map(ligneAffichee);
  const parCours = new Map();
  for (const absence of absences) {
    const nom = absence.course || 'seance';
    if (!parCours.has(nom)) parCours.set(nom, { code: '', nom: absence.course, absences: [] });
    parCours.get(nom).absences.push(absence);
  }
  return {
    absences,
    parCours: [...parCours.values()].map((cours) => ({ ...cours, nombre: cours.absences.length })),
    totalAbsences: absences.length,
  };
};
