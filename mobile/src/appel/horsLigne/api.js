// Rôle : les quatre appels HTTP de l'appel hors ligne (MOB-08), rangés hors du client partagé :
// disponibilité, préparation, verrou d'horloge et envoi du lot scellé.
import { planner } from '../../api/client';

const cheminHorsLigne = (id, action) => `/presences/seances/${encodeURIComponent(id)}/hors-ligne/${action}`;

/** Vrai si le serveur a configuré le secret dédié de l'appel hors ligne (l'identifiant de séance est ignoré). */
export const appelHorsLigneDisponible = () => planner(cheminHorsLigne(0, 'disponible'));

/**
 * Prépare une séance du jour ou des sept prochains jours : { repere, cle, serveur_le, repere_le,
 * session_expire_le, expire_le, fuseau, seance, attendus: [{ id_user, prenom, nom, statut }] }.
 * 409 PREPARATION_IMPOSSIBLE (séance close ou hors fenêtre) ou LIMITE_PREPARATIONS (20 séances).
 */
export const preparerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'preparer'), { method: 'POST', body });

/** Redonne le verrou d'horloge d'une préparation, droits relus : 403 DROIT_RETIRE, 410 REPERE_INDISPONIBLE. */
export const deverrouillerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'deverrouiller'), { method: 'POST', body });

/**
 * Envoie un lot scellé { lot, fin, choix } : { recu_le, termine_declare_le, provenance }, ou un refus
 * métier (APPEL_MODIFIE, HEURE_INCOHERENTE, LOT_INCOMPLET, LOT_INVALIDE, LOT_REUTILISE, DELAI_DEPASSE).
 */
export const envoyerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'envoyer'), { method: 'POST', body });
