// Contrat partagé du catalogue et décisions de délivrance avant et après FIN-01.
import { CODES_CATALOGUE, limiteCatalogue, modePermis, reprisePermise } from "../../../shared/catalogueDemandes.js";
import { decisionFrais, fraisEchusRegles } from "../../services/documents/fraisDemande.js";

test("six codes, bulletin et ancien modèle générés, autres entrées sur PDF ou au guichet", () => {
    expect(CODES_CATALOGUE).toEqual([
        "convention_stage", "attestation_inscription", "attestation_scolarite", "homologation", "bulletin", "attestation_reussite",
    ]);
    for (const code_catalogue of CODES_CATALOGUE) {
        expect(modePermis({ code_catalogue }, "genere")).toBe(code_catalogue === "bulletin");
        expect(modePermis({ code_catalogue }, "fichier")).toBe(code_catalogue !== "bulletin");
        expect(modePermis({ code_catalogue }, "guichet")).toBe(code_catalogue !== "bulletin");
    }
    expect(modePermis({ id_modele: 1 }, "genere")).toBe(true);
    expect(modePermis({ id_modele: 1 }, "guichet")).toBe(false);
    expect(modePermis({ libelle_libre: "Attestation" }, "fichier")).toBe(true);
});

test("la reprise est réservée à un PDF ou guichet prêt", () => {
    expect(reprisePermise("prete", "fichier")).toBe(true);
    expect(reprisePermise("prete", "guichet")).toBe(true);
    expect(reprisePermise("prete", "genere")).toBe(false);
    expect(reprisePermise("bloquee", "guichet")).toBe(false);
});

test("le plafond compte tous les ancrages, le doublon compare les valeurs du même ancrage", () => {
    const ouvertes = [
        { id_modele: 4 }, { code_catalogue: "bulletin" }, { libelle_libre: "Équivalence" },
        { code_catalogue: "convention_stage" }, { libelle_libre: "Justificatif" },
    ];
    expect(limiteCatalogue(ouvertes, { id_modele: 4 })).toBe("doublon");
    expect(limiteCatalogue(ouvertes, { code_catalogue: "bulletin" })).toBe("doublon");
    expect(limiteCatalogue(ouvertes, { libelle_libre: "Équivalence" })).toBe("doublon");
    expect(limiteCatalogue(ouvertes, { code_catalogue: "homologation" })).toBe("trop");
    expect(limiteCatalogue(ouvertes.slice(0, 3), { libelle_libre: "Bulletin" })).toBeNull();
});

test.each([
    ["inconnu", false, "bloquee"],
    ["inconnu", true, "confirmee"],
    ["regles", false, "autorisee"],
    ["non_regles", true, "bloquee"],
])("frais %s, confirmation %s, décision %s", (solde, confirmation, attendu) => {
    expect(fraisEchusRegles(1)).toBe("inconnu");
    expect(decisionFrais(solde, confirmation)).toBe(attendu);
});
