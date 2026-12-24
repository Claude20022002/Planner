// Rôle : vérifier le catalogue des annonces, la copie des signatures et l'isolation des écoles sans MySQL.
import { jest } from "@jest/globals";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { ciblesPossibles, publierAnnonce } from "../../services/annonces/annonces.js";

const auteur = { id_user: 1, role: "admin" };
const donnees = { titre: "Information", corps: "Une annonce de l'école", portee: "etablissement" };

function ecoleFictive(signature) {
    const transaction = { LOCK: { UPDATE: "UPDATE" } };
    const create = jest.fn(async (champs) => ({ id_annonce: 12, ...champs }));
    const findOne = jest.fn(async ({ where }) =>
        signature?.id_signature === where.id_signature && signature.active === where.active ? signature : null,
    );
    const ecole = {
        sequelize: { transaction: (action) => action(transaction) },
        modeles: {
            SignatureAnnonce: { findOne },
            Annonce: { create },
            Users: { findAll: async () => [{ id_user: 2 }] },
            AnnonceDestinataire: { bulkCreate: async () => {} },
            Notification: { bulkCreate: async () => {} },
        },
    };
    return { ecole, create, findOne, transaction };
}

const signature = {
    id_signature: 42, active: true, texte: "Accueil\nÉcole fictive", telephone: null, email: "accueil@ecole.example",
};

test("l'administration ouvre le catalogue quand les annonces aux classes sont actives", async () => {
    const environnement = jest.replaceProperty(process, "env", {
        ...process.env, ANNONCES_ENSEIGNANTS_ACTIVES: "true",
    });
    const ecole = {
        modeles: {
            Groupe: { findAll: async () => [{ id_groupe: 7, nom_groupe: "Groupe fictif" }] },
            Filiere: { findAll: async () => [] },
            Campus: { findAll: async () => [] },
            SignatureAnnonce: { findAll: async () => [{ id_signature: 42, service: "Accueil" }] },
        },
    };
    try {
        const catalogue = await dansEtablissement(ecole, () => ciblesPossibles(auteur));
        expect(catalogue).toMatchObject({
            portees: ["etablissement", "campus", "filiere", "niveau", "groupe"],
            groupes: [{ id: 7, nom: "Groupe fictif" }],
            signatures: [{ id_signature: 42, service: "Accueil" }],
        });
    } finally {
        environnement.restore();
    }
});

test("la publication conserve le texte de la signature sans enregistrer son identifiant", async () => {
    const { ecole, create, findOne, transaction } = ecoleFictive(signature);
    await dansEtablissement(ecole, () => publierAnnonce(auteur, { ...donnees, id_signature: 42 }));
    expect(create.mock.calls[0][0]).toHaveProperty("signature", "Accueil\nÉcole fictive\naccueil@ecole.example");
    expect(create.mock.calls[0][0]).not.toHaveProperty("id_signature");
    expect(findOne).toHaveBeenCalledWith(expect.objectContaining({ transaction, lock: "UPDATE" }));
});

test("le défaut ne consulte aucune signature", async () => {
    const { ecole, create, findOne } = ecoleFictive(signature);
    await dansEtablissement(ecole, () => publierAnnonce(auteur, donnees));
    expect(create.mock.calls[0][0]).toHaveProperty("signature", null);
    expect(findOne).not.toHaveBeenCalled();
});

test("une signature inactive ou présente uniquement dans une autre école ne permet aucune publication", async () => {
    const alpha = ecoleFictive({ ...signature, active: false });
    const beta = ecoleFictive(signature);
    const gamma = ecoleFictive();
    for (const { ecole, create } of [alpha, gamma]) {
        await expect(dansEtablissement(ecole, () => publierAnnonce(auteur, { ...donnees, id_signature: 42 })))
            .rejects.toMatchObject({ code: "SIGNATURE_INDISPONIBLE" });
        expect(create).not.toHaveBeenCalled();
    }
    expect(beta.findOne).not.toHaveBeenCalled();
});
