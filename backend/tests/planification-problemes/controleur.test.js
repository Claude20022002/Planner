// Rôle : validation de la date par le contrôleur des problèmes du studio (EDT-09 P2) : 400 sans appel au service.
import { lireProblemes } from "../../controllers/studioProblemesController.js";

const reponse = () => {
    const res = { statut: 200, corps: null };
    res.status = (s) => { res.statut = s; return res; };
    res.json = (c) => { res.corps = c; return res; };
    return res;
};

test.each([undefined, "", "2035-1-1", "2035-02-30", "2035-13-45", "9999-99-99", ["2035-01-01"], "2035-01-01T00:00"])(
    "la date %p est refusée en 400 VUE_INVALIDE",
    async (semaine) => {
        const res = reponse();
        await lireProblemes({ query: { semaine }, lecteurStudio: { rolesComptes: [], porteesRoles: [] } }, res);
        expect(res.statut).toBe(400);
        expect(res.corps.code).toBe("VUE_INVALIDE");
    },
);
