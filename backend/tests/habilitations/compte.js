/** Compte factice pour les tests unitaires des habilitations : rôles et portées « chargés ». */
export const compte = (roles, portees = []) => ({
    id_user: 1,
    rolesComptes: roles.map((role) => ({ role })),
    porteesRoles: portees.map((p) => ({ role: "resp_pedagogique", id_filiere: null, niveau: null, cycle: null, ...p })),
});
