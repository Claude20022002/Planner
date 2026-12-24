// Rôle : vérifier la réponse de la convention quand le compte du référent est chargé.
import { jest } from "@jest/globals";
import { contexteCourant } from "../../contexte/etablissement.js";
import { detailConvention } from "../../services/stages/conventions.js";

afterEach(() => jest.restoreAllMocks());

test("la convention ne livre que le nom affiché et l'e-mail du référent", async () => {
    const findByPk = jest.spyOn(contexteCourant().modeles.ConventionStage, "findByPk").mockResolvedValue({
        id_convention: 1,
        id_user_etudiant: 2,
        referent: { prenom: "Sam", nom: "Martin", email: "sam@example.test", id_user: 3, role: "enseignant" },
    });

    const convention = await detailConvention({ id_user: 2, role: "etudiant" }, 1);
    expect(convention.referent).toEqual({ nom: "Sam Martin", email: "sam@example.test" });
    expect(findByPk).toHaveBeenCalledWith(1, { include: expect.arrayContaining([expect.objectContaining({
        as: "referent", attributes: ["nom", "prenom", "email"],
        where: { actif: true, anonymise_le: null }, required: false,
    })]) });
});
