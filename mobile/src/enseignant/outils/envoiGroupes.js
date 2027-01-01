// Rôle : préparer l'annonce des groupes (MOB-30, avenant 1) : empreinte de la liste, bornes du serveur, réponse perdue.

/** Borne du corps de POST /annonces : le serveur refuse au-delà. Le titre est fixe. */
export const CORPS_MAX = 10000;

/** Identifiants des membres, dans l'ordre des groupes : une retouche change l'empreinte */
export const empreinteGroupes = (liste) =>
  (liste ?? []).map((groupe) => groupe.map((e) => e.id_user).join(',')).join('|');

/** Corps trop long pour une annonce : rien ne part */
export const tropLong = (corps) => String(corps ?? '').length > CORPS_MAX;

/** Pas de statut, réseau, délai ou erreur du serveur : l'annonce est peut-être partie */
export const reponsePerdue = (erreur) => !erreur?.statut || erreur.statut >= 500 || erreur.statut === 408;

/** Cette liste a déjà été envoyée, et n'a pas été refaite ni retouchée */
export const dejaEnvoyee = (groupes) =>
  Boolean(groupes?.liste?.length) && groupes?.envoi?.etat === 'ok' && groupes.envoi.empreinte === empreinteGroupes(groupes.liste);
