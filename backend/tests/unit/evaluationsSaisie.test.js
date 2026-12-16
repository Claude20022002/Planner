// Cas limites de la maquette, du périmètre de remise et de la saisie.
import { verifierSemestre } from "../../services/evaluations/contextes.js";
import { dedoublonnerEtudiants } from "../../services/evaluations/groupesEffectif.js";
import { validerMaquette } from "../../services/evaluations/maquettes.js";
import { validerNote } from "../../services/evaluations/notes.js";
import { dossierRemis } from "../../services/evaluations/remises.js";

test("rattache S3 au premier semestre de la deuxième année d'études", () => {
    expect(() => verifierSemestre("2A", "S3", "S1")).not.toThrow();
    expect(() => verifierSemestre("2A", "S3", "S2")).toThrow();
    expect(() => verifierSemestre("3A", "S3", "S1")).toThrow();
});

test("conserve au plus une inscription par étudiant et remonte aux groupes parents", () => {
    const groupes = new Map([
        [1, { id_groupe: 1 }], [2, { id_groupe: 2, id_groupe_parent: 1 }], [3, { id_groupe: 3, id_groupe_parent: 2 }],
    ]);
    expect([...dedoublonnerEtudiants([
        { id_user_etudiant: 10, id_groupe: 2 }, { id_user_etudiant: 10, id_groupe: 3 },
    ], groupes)]).toEqual([[10, [1, 2, 3]]]);
});

test("rejette une exclusion étrangère à la maquette", () => {
    const maquette = {
        echelle: 20, regles: { seuil_module: 10, compensation: { active: true, seuil: 10, plancher: 6, exclusions: [2] } },
        modules: [{ id_cours: 1, coefficient: 1, credits: 2, epreuves: [{ libelle: "Épreuve fictive", coefficient: 1, bareme: 20 }] }],
    };
    expect(() => validerMaquette(maquette)).toThrow(/exclusions/);
    maquette.regles.compensation.exclusions = [1];
    expect(validerMaquette(maquette).regles.compensation.exclusions).toEqual([1]);
});

test("distingue 0, absence et note hors barème", () => {
    const epreuve = { bareme: "20" };
    expect(validerNote({ tentative: 1, etat: "note", valeur: 0 }, epreuve)).toMatchObject({ etat: "note", valeur: "0" });
    expect(validerNote({ tentative: 1, etat: "absent" }, epreuve)).toMatchObject({ etat: "absent", valeur: null });
    expect(() => validerNote({ tentative: 1, etat: "note", valeur: "20.000001" }, epreuve)).toThrow();
    expect(() => validerNote({ tentative: 2, etat: "absent" }, epreuve)).toThrow();
    expect(() => validerNote({ tentative: 1, etat: "a_saisir", valeur: 0 }, epreuve)).toThrow();
});

test("une remise couvre son épreuve et son groupe, y compris un rattrapage ouvert", () => {
    const dossiers = {
        maquette: { modules: [{ id_module: 1, epreuves: [{ id_epreuve: 7, obligatoire: true }] }] },
        inscriptions: [{ id_module: 1, id_inscription_module: 3, groupes: [10, 11] }],
        tentatives: new Map([["3:7:1", { etat: "absent" }]]),
    };
    expect(dossierRemis(dossiers, [{ id_epreuve: 7, id_groupe: 15 }])).toBe(false);
    expect(dossierRemis(dossiers, [{ id_epreuve: 7, id_groupe: 11 }])).toBe(true);
    dossiers.tentatives.set("3:7:2", { etat: "a_saisir" });
    expect(dossierRemis(dossiers, [{ id_epreuve: 7, id_groupe: 11 }])).toBe(false);
});
