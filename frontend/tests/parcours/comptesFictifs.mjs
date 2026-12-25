/**
 * Comptes fictifs des parcours de navigation (ADM-01 lot d, Q10) : pour un rôle seul, ce que /api/auth/me
 * rendrait au site (rôles, portées, droits). Les droits sont calculés par la matrice du serveur, sans base,
 * pour ne jamais diverger d'une copie. Le lot e apportera un compte réel par rôle (seed, connecterEn).
 */
import { droitsDe } from "../../../backend/services/habilitations/matrice.js";
import { compte } from "../../../backend/tests/habilitations/compte.js";

/** Rôles dont la portée est l'école entière dans ces comptes (comme droitsDuSite.test.js). */
const A_PORTEE_ECOLE = ["resp_pedagogique", "resp_planification", "observateur"];
/** Ancienne valeur `role`, gardée jusqu'au lot f : le site ne la lit plus pour décider. */
const ANCIENNE_VALEUR = { enseignant: "enseignant", etudiant: "etudiant" };

/** Le compte d'un seul rôle, tel que le site le reçoit ; la Bibliothèque de l'école reste fermée. */
export const compteFictif = (role) => {
  const portees = A_PORTEE_ECOLE.includes(role) ? [{ role, type: "ecole" }] : [];
  return {
    role: ANCIENNE_VALEUR[role] ?? "personnel",
    roles: [role],
    portees,
    droits: droitsDe(compte([role], portees)),
    bibliotheque_active: false,
  };
};
