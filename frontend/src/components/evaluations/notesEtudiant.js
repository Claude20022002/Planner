// Choix du semestre selon le calendrier de l'école et paramètres communs aux deux vues.
export function selectionAnnee(annees, id, jour) {
  const annee = annees.find((ligne) => String(ligne.id_annee) === id) ??
    annees.find((ligne) => ligne.active) ?? annees[0] ?? null;
  const periode = annee?.periodes?.find(({ date_debut, date_fin }) =>
    date_debut && date_fin && date_debut.slice(0, 10) <= jour && jour <= date_fin.slice(0, 10));
  return { annee, periode };
}

export function filtresNotes(annee, periode) {
  if (!annee) return {};
  return { annee: annee.id_annee, ...(periode && { periode: periode.id_periode }) };
}

export function dateCivileLocale(date, langue) {
  return new Intl.DateTimeFormat(langue, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
}
