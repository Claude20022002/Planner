// Rôle : vérifier les explications produites aux différentes étapes et les anciens rapports.
import { preuvesCalcul, preuvesPreparation, preuvesRefus } from "../../services/generation/timefold/preuvesGeneration.js";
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
