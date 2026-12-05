import { conservationEchue, effacerUneLigne, purgerLignes } from "../../services/devoirs/conservation.js";

/**
 * Q18 et Q19, sans base : l'objet part avant la ligne, une panne laisse la ligne.
 */

const panne = async () => {
    throw new Error("MinIO");
};

describe("conservation des fichiers de devoir", () => {
    test("deux ans calendaires, pas un jour avant", () => {
        const limite = new Date("2024-03-15T10:00:00Z");
        expect(conservationEchue(limite, new Date("2026-03-15T09:59:59Z"))).toBe(false);
        expect(conservationEchue(limite, new Date("2026-03-15T10:00:00Z"))).toBe(true);
        expect(conservationEchue("pas une date", new Date())).toBe(false);
    });

    test("Q18 : une panne MinIO laisse la ligne, la suivante part", async () => {
        const effacees = [];
        const n = await purgerLignes(
            [
                { id: 1, cle_objet: "a" },
                { id: 2, cle_objet: "b" },
            ],
            {
                supprimerObjet: async (cle) => {
                    if (cle === "a") throw new Error("MinIO");
                },
                effacerLigne: async (ligne) => {
                    effacees.push(ligne.id);
                },
            }
        );
        expect(n).toBe(1);
        expect(effacees).toEqual([2]);
    });

    test("Q19 : si l'objet ne part pas, la ligne n'est pas effacée", async () => {
        const effacees = [];
        await expect(
            effacerUneLigne(
                { cle_objet: "copie" },
                {
                    supprimerObjet: panne,
                    effacerLigne: async (ligne) => {
                        effacees.push(ligne);
                    },
                }
            )
        ).rejects.toThrow(/MinIO/);
        expect(effacees).toEqual([]);
    });

    test("sans clé d'objet, seule la ligne part", async () => {
        const effacees = [];
        await effacerUneLigne(
            { cle_objet: null },
            {
                supprimerObjet: panne,
                effacerLigne: async (ligne) => {
                    effacees.push(ligne);
                },
            }
        );
        expect(effacees).toHaveLength(1);
    });
});
