/** Vérifie le périmètre campus avant pagination sur la liste des affectations. */
import { DATE_SEANCE_ESSAI, decalerJour } from "./helpers/calendrierEssai.js";
import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { Affectation, Campus, Salle } from "../../models/index.js";
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

describe("Liste des affectations par campus", () => {
    let admin;
    let enseignant;
    let campusSud;
    let seanceSud;
    let seanceDistanciel;

    beforeAll(async () => {
        await resetDatabase();
        const compteAdmin = await createUser("admin");
        const compteEnseignant = await createUser("enseignant");
        const { affectation } = await createPlanningFixture({ admin: compteAdmin, enseignant: compteEnseignant });
        campusSud = await Campus.findOne({ where: { code: "S" } });
        const salleSud = await Salle.create({
            nom_salle: "S-01", type_salle: "Salle de cours", capacite: 20, id_campus: campusSud.id_campus,
        });
        const champs = {
            id_cours: affectation.id_cours, id_groupe: affectation.id_groupe,
            id_user_enseignant: affectation.id_user_enseignant, id_creneau: affectation.id_creneau,
            id_user_admin: affectation.id_user_admin,
        };
        seanceDistanciel = await Affectation.create({ ...champs, date_seance: decalerJour(DATE_SEANCE_ESSAI, 1), id_salle: null });
        seanceSud = await Affectation.create({ ...champs, date_seance: decalerJour(DATE_SEANCE_ESSAI, 2), id_salle: salleSud.id_salle });
        admin = await loginAs(compteAdmin);
        enseignant = await loginAs(compteEnseignant);
    });

    afterAll(closeDatabase);

    const liste = `/api/affectations?date_from=${DATE_SEANCE_ESSAI}&date_to=${decalerJour(DATE_SEANCE_ESSAI, 2)}&ordre=asc&limit=1`;

    test("filtre le total et la première page avant de charger les détails", async () => {
        const reponse = await admin.get(`${liste}&id_campus=${campusSud.id_campus}`).expect(200);
        expect(reponse.body.pagination.total).toBe(1);
        expect(reponse.body.data.map(({ id_affectation }) => id_affectation)).toEqual([seanceSud.id_affectation]);
    });

    test("conserve le distanciel dans la liste sans filtre", async () => {
        const reponse = await admin.get(`${liste}&page=2`).expect(200);
        expect(reponse.body.pagination.total).toBe(3);
        expect(reponse.body.data.map(({ id_affectation }) => id_affectation)).toEqual([seanceDistanciel.id_affectation]);
    });

    test("valide le paramètre et conserve la restriction au rôle admin", async () => {
        await admin.get(`${liste}&id_campus=invalide`).expect(400);
        await admin.get(`${liste}&id_campus=1&id_campus=2`).expect(400);
        await enseignant.get(`${liste}&id_campus=${campusSud.id_campus}`).expect(403);
    });
});
