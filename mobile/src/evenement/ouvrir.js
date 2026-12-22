// Rôle : route de l'écran Événement, depuis le calendrier de l'année et le détail d'un jour.

/** `/evenement/<id>` ; null sans identifiant (un semestre n'ouvre pas cet écran). */
export const routeEvenement = (id) => (id == null || id === '' ? null : `/evenement/${id}`);
