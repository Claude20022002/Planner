// Vérifie le réglage par école et la projection des résultats publiés sans connexion MySQL.
import { jest } from "@jest/globals";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { down, up } from "../../migrations/0125-mode-affichage-resultats.js";
import routesEtablissement from "../../routes/etablissementRoutes.js";
import { identiteComplete, identitePublique, modifierIdentite } from "../../services/etablissement/identite.js";
import { lirePublicationEtudiant, listerEpreuvesEtudiant } from "../../services/evaluations/etudiant.js";

const compte = (role) => ({ id_user: 5, rolesComptes: [{ role }], porteesRoles: [] });

test("la migration ajoute le réglage par défaut et ne retire que ce réglage", async () => {
    const colonnes = { nom: {} };
    const queryInterface = {
        describeTable: jest.fn(async () => ({ ...colonnes })),
        addColumn: jest.fn(async (_table, cle, definition) => { colonnes[cle] = definition; }),
        removeColumn: jest.fn(async (_table, cle) => { delete colonnes[cle]; }),
    };
    await up({ queryInterface });
    await up({ queryInterface });
    expect(queryInterface.addColumn).toHaveBeenCalledTimes(1);
    expect(queryInterface.addColumn).toHaveBeenCalledWith("ConfigurationEtablissement", "mode_affichage_resultats", expect.objectContaining({
        type: expect.objectContaining({ values: ["credits", "coefficients"] }), allowNull: false, defaultValue: "credits",
    }));
    await down({ queryInterface });
    await down({ queryInterface });
    expect(queryInterface.removeColumn.mock.calls).toEqual([["ConfigurationEtablissement", "mode_affichage_resultats"]]);
    expect(Object.keys(colonnes)).toEqual(["nom"]);
});

function ecole(configuration = null) {
    let donnees = configuration;
    const ligne = {
        get: () => ({ ...donnees }),
        update: jest.fn(async (champs) => { donnees = { ...donnees, ...champs }; }),
    };
    const modeles = {
        ConfigurationEtablissement: {
            findByPk: async (_id, options) => options?.raw ? donnees : donnees && ligne,
            findOrCreate: jest.fn(async ({ defaults }) => {
                donnees ??= defaults;
                return [ligne];
            }),
        },
    };
    const transaction = {};
    const contexte = { modeles, sequelize: { transaction: (_options, action) => action(transaction) } };
    return { modeles, transaction, executer: (action) => dansEtablissement(contexte, action) };
}

test("l'identité publique et la configuration indiquent les crédits sans réglage", async () => {
    await ecole().executer(async () => {
        expect(await identitePublique()).toHaveProperty("mode_affichage_resultats", "credits");
        expect(await identiteComplete()).toHaveProperty("mode_affichage_resultats", "credits");
    });
});

test("le choix de l'administration se relit publiquement pour cette école", async () => {
    const premiere = ecole();
    const seconde = ecole();
    await premiere.executer(async () => {
        await identitePublique();
        expect(await modifierIdentite({ mode_affichage_resultats: "coefficients" })).toHaveProperty("mode_affichage_resultats", "coefficients");
        expect(await identiteComplete()).toHaveProperty("mode_affichage_resultats", "coefficients");
    });
    expect(await seconde.executer(identitePublique)).toHaveProperty("mode_affichage_resultats", "credits");
    expect(await premiere.executer(identitePublique)).toHaveProperty("mode_affichage_resultats", "coefficients");
    await premiere.executer(async () => {
        expect(await modifierIdentite({ mode_affichage_resultats: "credits" })).toHaveProperty("mode_affichage_resultats", "credits");
    });
});

test.each(["inconnu", null, ["credits"]])("refuse la valeur %p avant toute écriture", async (mode) => {
    const { modeles, executer } = ecole();
    await expect(executer(() => modifierIdentite({ mode_affichage_resultats: mode })))
        .rejects.toMatchObject({ status: 400, code: "MODE_AFFICHAGE_RESULTATS_INVALIDE" });
    expect(modeles.ConfigurationEtablissement.findOrCreate).not.toHaveBeenCalled();
});

test("la garde d'écriture de la route refuse un enseignant et la direction", () => {
    const route = routesEtablissement.stack.find(({ route }) => route?.path === "/etablissement" && route.methods.put).route;
    const garde = route.stack[1].handle;
    const reponse = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const suite = jest.fn();
    for (const role of ["enseignant", "direction"]) {
        garde({ user: compte(role), body: { mode_affichage_resultats: "coefficients" } }, reponse, suite);
    }
    expect(reponse.status.mock.calls).toEqual([[403], [403]]);
    expect(suite).not.toHaveBeenCalled();
    garde({ user: compte("admin_systeme") }, reponse, suite);
    expect(suite).toHaveBeenCalledTimes(1);
});

function jeuPublication(mode, avecUnites = true) {
    const { modeles, transaction, executer } = ecole(mode && { mode_affichage_resultats: mode });
    const epreuve = { id_epreuve: 8, id_module: 3, id_unite: 1, note: "13", bareme: "20", rang: 1, resultat: { id_contexte: 6 } };
    Object.assign(modeles, {
        ResultatEvaluation: { findOne: jest.fn().mockResolvedValue({
            id_resultat: 7, id_contexte: 6, moyenne_semestre: "12.20", credits_acquis: "3", rang: 1,
            lignes_modules: [
                { id_module: 3, libelle: "Analyse", moyenne: "13.00", rang: 1 },
                { id_module: 4, libelle: "Algèbre", moyenne: "11.00" },
            ],
            lignes_unites: avecUnites ? [{ id_unite: 1, libelle: "Mathématiques", matieres: [3, 4], rang: 1 }] : null,
            publication: { id_maquette: 17, contexte: { id_maquette: 41 } },
        }) },
        UniteEvaluation: { findAll: jest.fn().mockResolvedValue([{ id_unite: 1, coefficient: "4.5" }]) },
        ModuleEvaluation: { findAll: jest.fn().mockResolvedValue([{ id_module: 3, coefficient: "3" }, { id_module: 4, coefficient: "2" }]) },
        EpreuvePublieeEvaluation: {
            findAll: jest.fn().mockResolvedValue([epreuve]),
            findAndCountAll: jest.fn().mockResolvedValue({ rows: [epreuve], count: 1 }),
        },
    });
    return { modeles, transaction, executer };
}

test("en coefficients, lit la maquette de publication et livre les notes publiées sans rang", async () => {
    const { modeles, transaction, executer } = jeuPublication("coefficients");
    const etudiant = compte("etudiant");
    const resultat = await executer(() => lirePublicationEtudiant(etudiant, 6));
    expect(resultat).toMatchObject({
        mode_affichage_resultats: "coefficients", format: "unites", moyenne_semestre: "12.20",
        unites: [{ coefficient: "4.5", matieres: [
            { moyenne: "13.00", coefficient: "3", epreuves: [{ note: "13" }] },
            { moyenne: "11.00", coefficient: "2", epreuves: [] },
        ] }],
    });
    expect(modeles.ResultatEvaluation.findOne).toHaveBeenCalledWith(expect.objectContaining({
        where: { id_etudiant: 5, id_contexte: 6 }, include: [expect.objectContaining({
            attributes: expect.arrayContaining(["id_maquette"]),
        })], transaction,
    }));
    for (const modele of [modeles.UniteEvaluation, modeles.ModuleEvaluation]) {
        expect(modele.findAll).toHaveBeenCalledWith(expect.objectContaining({ where: { id_maquette: 17 }, transaction }));
    }
    const liste = await executer(() => listerEpreuvesEtudiant(etudiant, {}));
    expect(liste.epreuves).toMatchObject([{ note: "13" }]);
    expect(JSON.stringify({ resultat, liste })).not.toMatch(/"rang"|"id_maquette"/);
});

test("en crédits, les notes publiées restent lisibles et aucune maquette n'est chargée", async () => {
    const { modeles, executer } = jeuPublication(null);
    const resultat = await executer(() => lirePublicationEtudiant(compte("etudiant"), 6));
    expect(resultat).toMatchObject({ credits_acquis: "3", unites: [{ matieres: [{ epreuves: [{ note: "13" }] }, {}] }] });
    expect(resultat.unites[0]).not.toHaveProperty("coefficient");
    expect(modeles.UniteEvaluation.findAll).not.toHaveBeenCalled();
    expect(modeles.ModuleEvaluation.findAll).not.toHaveBeenCalled();
});

test("une publication historique garde ses modules et fournit leurs coefficients en mode coefficients", async () => {
    const { modeles, executer } = jeuPublication("coefficients", false);
    const resultat = await executer(() => lirePublicationEtudiant(compte("etudiant"), 6));
    expect(resultat).toMatchObject({
        mode_affichage_resultats: "coefficients", lignes_modules: [{ coefficient: "3" }, { coefficient: "2" }],
    });
    expect(resultat).not.toHaveProperty("unites");
    expect(modeles.UniteEvaluation.findAll).not.toHaveBeenCalled();
    expect(modeles.EpreuvePublieeEvaluation.findAll).not.toHaveBeenCalled();
});
