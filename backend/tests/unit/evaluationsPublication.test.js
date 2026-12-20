// Raccordement du moteur aux dossiers et validation des décisions du jury.
import { calculerDossiers, validerDecisions } from "../../services/evaluations/deliberation.js";

test("calcule un instantané par étudiant, avec exclusions de compensation liées aux cours de la maquette", () => {
    const modules = [1, 2, 3].map((id) => ({
        id_module: id, id_cours: 10 + id, libelle: `Module fictif ${id}`, coefficient: "1", credits: "3",
        epreuves: [{ id_epreuve: id, coefficient: "1", bareme: "20", obligatoire: true }],
    }));
    const inscriptions = modules.map(({ id_module }) => ({
        id_module, id_inscription_module: id_module, inscription: { id_inscription: 1, id_etudiant: 2 },
    }));
    const tentatives = new Map(["8", "12", "1"].map((valeur, pos) => [
        `${pos + 1}:${pos + 1}:1`, { etat: "note", valeur },
    ]));
    const [resultat] = calculerDossiers({
        maquette: {
            echelle: "20", modules, regles: {
                seuil_module: "10", compensation: { active: true, seuil: "10", plancher: "8", exclusions: [13] },
            },
        },
        inscriptions, tentatives,
    });
    expect(resultat).toMatchObject({
        id_inscription: 1, id_etudiant: 2, moyenne_semestre: "7.00", credits_acquis: "6",
        lignes_modules: [{ libelle: "Module fictif 1", motif: "compensation" }, { motif: "seuil" }, { motif: "sous_seuil" }],
    });
});

test("le jury couvre tous les dossiers et ajourne les dossiers incomplets", () => {
    const dossiers = [{ id_inscription: 2, etat: "incomplet" }, { id_inscription: 1, etat: "complet" }];
    const valide = { id_inscription: 1, decision: "valide" };
    const ajourne = { id_inscription: 2, decision: "ajourne" };
    expect(validerDecisions([ajourne, valide], dossiers)).toEqual([valide, ajourne]);
    expect(() => validerDecisions([valide], dossiers)).toThrow(/chaque dossier/);
    expect(() => validerDecisions([valide, valide], dossiers)).toThrow(/une seule décision/);
    expect(() => validerDecisions([valide, { ...ajourne, decision: "non_valide" }], dossiers)).toThrow(/ajourné/);
});
