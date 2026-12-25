// Rôle : règles du formulaire de création d'un projet de filière (MOB-23, lot 4) : champs requis, cours ou projet annuel (exclusifs), un jalon complet ou aucun, dans les dates de l'année ; corps envoyé au serveur (toujours en brouillon).

export const CHAMPS_VIDES = { idFiliere: null, idAnnee: null, titre: '', description: '', type: 'cours', idCours: null, nomAnnuel: '', groupes: [], jalonTitre: '', jalonDate: '' };

/** Les erreurs par champ (clés de texte de app.projetsEnseignant), vides si tout va bien. */
export const validerProjet = (champs, annees = []) => {
  const e = {};
  if (!champs.idFiliere) e.filiere = 'filiereRequise';
  if (!champs.idAnnee) e.annee = 'anneeRequise';
  if (!champs.titre.trim()) e.titre = 'titreRequis';
  if (champs.type === 'cours' && !champs.idCours) e.rattachement = 'coursRequis';
  if (champs.type === 'annuel' && !champs.nomAnnuel.trim()) e.rattachement = 'nomAnnuelRequis';
  const titreJalon = champs.jalonTitre.trim();
  if (Boolean(titreJalon) !== Boolean(champs.jalonDate)) e.jalon = 'jalonIncomplet';
  else if (champs.jalonDate) {
    const annee = annees.find((a) => a.id === champs.idAnnee);
    if (annee?.debut && annee?.fin && (champs.jalonDate < annee.debut || champs.jalonDate > annee.fin)) e.jalon = 'jalonHorsAnnee';
  }
  return e;
};

/** Le corps du POST : brouillon, un seul rattachement, le jalon s'il est rempli. */
export const corpsProjet = (champs) => ({
  id_filiere: champs.idFiliere,
  id_annee: champs.idAnnee,
  titre: champs.titre.trim(),
  ...(champs.description.trim() ? { description: champs.description.trim() } : {}),
  ...(champs.type === 'cours' ? { id_cours: champs.idCours } : { nom_projet_annuel: champs.nomAnnuel.trim() }),
  etat: 'brouillon',
  groupes: [...new Set(champs.groupes)],
  jalons: champs.jalonTitre.trim() && champs.jalonDate ? [{ titre: champs.jalonTitre.trim(), date_jalon: champs.jalonDate }] : [],
});

/** Publier se propose seulement avec au moins un groupe et un jalon (règle du serveur). */
export const publiable = (projet) => projet?.etat === 'brouillon' && projet.nbGroupes > 0 && projet.jalons?.length > 0;
