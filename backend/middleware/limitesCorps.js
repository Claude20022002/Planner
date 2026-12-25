// Rôle : tailles maximales des corps JSON et formulaires lus par le serveur (QUA-19, limite des corps JSON, plan visé et avenant A1 à A4).
// Constantes seules, sans lecteur : les validateurs et les tests les lisent sans créer de lecteur Express.

/** Lecteur général du JSON : 1 Mo (avenant A1). */
export const LIMITE_JSON = 1024 * 1024;

/** Formulaires : 100 Ko, aucun client de Planner n'en envoie (proposition 2). */
export const LIMITE_FORMULAIRE = 100 * 1024;

/** Les cinq imports en masse gardent 10 Mo, la limite d'avant (avenant A2). */
export const LIMITE_IMPORT = 10 * 1024 * 1024;

/** Projets de filière : 2 Mo (avenant A3). */
export const LIMITE_PROJET = 2 * 1024 * 1024;
