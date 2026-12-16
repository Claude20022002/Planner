// Rôle : formes pures d'un événement d'étudiant, partagées par l'accueil et le calendrier de l'année. Sans écran, donc sans cycle entre ces deux modules.

/**
 * L'événement du calendrier, quel que soit le nom des champs renvoyés
 * (`id_evenement` ou `id`, `type_evenement` ou `type`).
 */
export const normaliserEvenement = (e) => ({
  id: e.id_evenement ?? e.id,
  titre: e.titre || '',
  type: e.type_evenement || e.type || '',
  date_debut: String(e.date_debut || '').slice(0, 10),
  date_fin: String(e.date_fin || '').slice(0, 10),
  heure_debut: e.heure_debut ? String(e.heure_debut).slice(0, 5) : null,
  heure_fin: e.heure_fin ? String(e.heure_fin).slice(0, 5) : null,
  date_confirmee: e.date_confirmee !== false,
});

/**
 * GET /evenements renvoie les événements de toute l'école (avec leur description) ; l'emploi du temps
 * de l'étudiant ne garde que les siens (sans description). On garde les premiers dont l'identifiant
 * est dans les seconds : ni la journée d'une autre classe, ni une invitation sans son lieu. Un
 * événement de tout l'établissement est toujours gardé (le serveur n'en rend aucun à un étudiant
 * encore sans groupe). null si l'une des deux lectures a échoué (la copie précédente reste affichée).
 */
export const evenementsDeLEtudiant = (tous, siens) => {
  if (!Array.isArray(tous) || !Array.isArray(siens)) return null;
  const ids = new Set(siens.map((e) => String(e.id ?? e.id_evenement)));
  return tous.filter((e) => e.portee === 'etablissement' || ids.has(String(e.id_evenement ?? e.id)));
};
