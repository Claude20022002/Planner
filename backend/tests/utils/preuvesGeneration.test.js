// Rôle : vérifier les explications produites aux différentes étapes et les anciens rapports.
import { ligneExplication, preuvesCalcul, preuvesPreparation, preuvesRefus } from "../../services/generation/timefold/preuvesGeneration.js";
import { preuvesDeploiement } from "../../services/generation/timefold/preuvesDeploiement.js";

const lecon = (id, extra = {}) => ({ id, enseignementId: 12, groupesDirects: [7], ...extra });
const probleme = {
    lecons: [lecon("fixe", { epinglee: true }), lecon("e12-1"), lecon("e12-2"), lecon("e12-3", { distanciel: true })],
    groupes: [{ id: 7, nom: "TD 2" }],
};

test("un état final distingue créneau absent et salle requise, même sans liste de non-placées", () => {
    const etat = {
        statut: "NOT_SOLVING", score: "-1hard", moteur: { demande: "noyau", utilise: "timefold" },
        lecons: [{ id: "e12-2", creneauId: 1 }, { id: "e12-3", creneauId: 2 }],
    };
    expect(preuvesCalcul({ etat, probleme, index: {} })).toEqual([
        expect.objectContaining({ code: "motif_non_etabli", faits: { etatPlacement: "creneau_absent" }, seances: [{ id: "e12-1" }] }),
        expect.objectContaining({ code: "salle_requise", seances: [{ id: "e12-2", creneauId: 1 }] }),
    ]);
    expect(preuvesCalcul({ etat: { ...etat, statut: "SOLVING_ACTIVE" }, probleme, index: {} })).toEqual([]);
});

test("les agrégats hérités et la semaine type restent distincts, sans inventer de date", () => {
    const preuve = { code: "conflit_salle", lecons: ["fixe"], faits: { jour: 1, debut: 480, fin: 540 }, partielle: true };
    const etat = { statut: "NOT_SOLVING", score: "-1hard", lecons: [], preuvesHeritees: [preuve], preuvesCalcul: [preuve] };
    const lignes = preuvesCalcul({ etat, probleme, index: {} });
    expect(lignes.filter((l) => l.code === "conflit_salle")).toEqual([
        expect.objectContaining({ source: "heritee", faits: preuve.faits, partielle: true }),
    ]);
    expect(lignes[0].seances[0]).not.toHaveProperty("date");
});

test("un diagnostic final donne la portée attestée, la piste ou le motif indéterminé", () => {
    const indisponible = { code: "enseignant_indisponible", lecons: ["e12-1"], faits: { enseignantId: 9 } };
    const sallePrise = { code: "conflit_salle", lecons: ["e12-1", "fixe"], faits: { salleId: 4 } };
    const etat = {
        statut: "NOT_SOLVING", score: "-1hard", lecons: [{ id: "e12-2", creneauId: 2 }],
        preuvesCalcul: [indisponible],
        diagnosticsPlacements: [
            { leconId: "e12-1", code: "refuse", candidats: [
                { creneauId: 1, salleId: 4, preuves: [indisponible, sallePrise] },
                { creneauId: 1, salleId: 5, preuves: [indisponible] },
            ] },
            { leconId: "e12-2", code: "placement_a_verifier", candidats: [{ creneauId: 3, salleId: 8 }] },
        ],
        diagnosticPlacementsRestants: "volume",
    };
    expect(preuvesCalcul({ etat, probleme, index: {} })).toMatchObject([
        { source: "calcul", code: "enseignant_indisponible" },
        { source: "semaine_type", code: "enseignant_indisponible", faits: {
            portee: [{ creneauId: 1, salleId: 4 }, { creneauId: 1, salleId: 5 }],
        } },
        { source: "semaine_type", code: "conflit_salle", faits: { portee: [{ creneauId: 1, salleId: 4 }] } },
        { code: "placement_a_verifier", faits: { creneauId: 3, salleId: 8, etatPlacement: "salle_requise" } },
        { code: "motif_non_etabli", faits: { diagnostic: "volume" }, seances: [{ id: "e12-3" }] },
    ]);
    expect(preuvesCalcul({ etat: { ...etat, statut: "SOLVING_ACTIVE" }, probleme, index: {} })).toEqual([]);
});

test.each(["borne", "motif_non_etabli"])("l'état %s explique une leçon incomplète", (diagnostic) => {
    const etat = {
        statut: "NOT_SOLVING", score: "0hard", lecons: [],
        diagnosticsPlacements: [{ leconId: "e12-1", code: "motif_non_etabli", diagnostic }],
    };
    expect(preuvesCalcul({ etat, probleme, index: {} })[0]).toMatchObject({
        code: "motif_non_etabli", faits: { diagnostic },
    });
});

test("un diagnostic non lancé s'applique à chaque leçon incomplète non épinglée", () => {
    const etat = {
        statut: "NOT_SOLVING", score: "0hard",
        lecons: [{ id: "e12-2", creneauId: 2 }, { id: "e12-3", creneauId: 3 }],
        diagnosticPlacementsRestants: "non_lance",
    };
    expect(preuvesCalcul({ etat, probleme, index: {} })).toMatchObject([
        { code: "motif_non_etabli", faits: { diagnostic: "non_lance" }, seances: [{ id: "e12-1" }] },
        { code: "motif_non_etabli", faits: { diagnostic: "non_lance" }, seances: [{ id: "e12-2", creneauId: 2 }] },
    ]);
});

test("un code source inconnu conserve son fait sous un code du catalogue", () => {
    expect(ligneExplication("code_inattendu", { source: "calcul", faits: { limite: 25 } })).toMatchObject({
        code: "motif_non_etabli", faits: { codeSource: "code_inattendu", limite: 25 },
    });
});

test("la préparation conserve la sélection vide, les exclusions et les valeurs des réglages", () => {
    expect(preuvesPreparation({ exclus: [], avertissements: [], selectionVide: true })).toEqual({ etatPreparation: "selection_vide", lignes: [] });
    const selection = preuvesPreparation({
        exclus: [{ raison: "deja_planifie", cibles: [{ type: "groupe", id: 7 }] }],
        avertissements: [{ type: "aucune_salle", id_enseignement: 12 }], selectionVide: false,
    });
    expect(selection.lignes.map((l) => l.code)).toEqual(["deja_planifie", "aucune_salle"]);
    expect(selection.lignes[0].solution).toBeNull();
    expect(preuvesRefus({
        refus: [{ code: "borne_depassee", cible: { portee: "groupe", id: 7 }, libelleCible: "TD 2", reglages: { operateur: "<=" } }],
    })[0]).toMatchObject({ cibles: [{ type: "groupe", id: 7, libelle: "TD 2" }], faits: { reglages: { operateur: "<=" } } });
});

test("un créneau double refusé garde le bloc entier et sépare deux occupations sous la même règle", () => {
    const violation = (id) => ({ code: "conflit_salle", source: "reservation", id_occupation: id });
    const lignes = preuvesDeploiement({
        lecon: { id: "e12-1", info: { id_enseignement: 12 } },
        date: "2030-03-04", creneaux: [{ id_creneau: 3 }, { id_creneau: 4 }],
        blocages: [{ creneauId: 3, violation: violation(2) }, { creneauId: 4, violation: violation(2) }, { creneauId: 4, violation: violation(3) }],
    });
    expect(lignes).toHaveLength(2);
    expect(lignes[0].seances).toEqual([{ id: "e12-1", date: "2030-03-04", creneaux: [3, 4] }]);
    expect(lignes.map((l) => l.faits.creneauxBloques)).toEqual([[3, 4], [4]]);
});
