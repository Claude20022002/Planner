/**
 * Champs du formulaire d'une offre de stage (STA-01) : le formulaire vide et l'aller-retour avec
 * une offre du serveur.
 *
 * Aucune devise par défaut (décision du chef du 26 nov.) : elle se choisit avec le montant, et le
 * champ reste vide tant qu'il n'y a pas de gratification.
 */
export const VIDE = {
  titre: '',
  entreprise: '',
  ville: '',
  description: '',
  id_filiere: '',
  niveau: '',
  debut: '',
  fin: '',
  gratification: '',
  devise: '',
  lien_candidature: '',
  contact_email: '',
};

/** Une offre du serveur (ou un formulaire vide) vers les champs du formulaire. */
export const versChamps = (offre = VIDE) => ({
  id: offre?.id ?? null,
  statut: offre?.statut ?? 'brouillon',
  titre: offre?.titre ?? '',
  entreprise: offre?.entreprise ?? '',
  ville: offre?.ville ?? '',
  description: offre?.description ?? '',
  id_filiere: offre?.id_filiere ?? '',
  niveau: offre?.niveau ?? '',
  debut: offre?.debut ?? '',
  fin: offre?.fin ?? '',
  gratification: offre?.gratification ?? '',
  devise: offre?.devise ?? '',
  lien_candidature: offre?.lien_candidature ?? '',
  contact_email: offre?.contact_email ?? '',
});
