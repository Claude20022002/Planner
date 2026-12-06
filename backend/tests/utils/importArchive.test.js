import JSZip from "jszip";
import { lireEntree, parcourirArchive } from "../../services/bibliotheque/import/archive.js";

/**
 * BIB-11 (plan § 6.4 et § 10) : la mémoire d'un import. Les entrées sont rendues une à une, jamais
 * empilées : au dépôt de la première, seule la première a été lue. Sur la version d'avant la
 * relecture du coordinateur, `lireArchive` lisait toutes les entrées avant le premier dépôt et ce
 * fichier échoue. Module pur : ni base ni disque.
 */

const PDF = (texte) => Buffer.from(`%PDF-1.7\n${texte}\n`);

/** Archive ZIP à partir d'une liste [chemin, contenu]. */
const archive = async (fichiers) => {
    const zip = new JSZip();
    for (const [chemin, contenu] of fichiers) zip.file(chemin, contenu);
    return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
};

describe("entrée par entrée", () => {
    test("la deuxième entrée n'est lue qu'après le dépôt de la première", async () => {
        const serie1 = PDF("série 1");
        const serie2 = PDF("série 2");
        const serie3 = PDF("série 3");
        const corps = await archive([
            ["iia/INF101/td/serie-1.pdf", serie1],
            ["iia/INF101/td/serie-2.pdf", serie2],
            ["iia/INF101/td/serie-3.pdf", serie3],
        ]);

        const journal = [];
        let octetsLus = 0;
        const lire = async (entree) => {
            const lu = await lireEntree(entree);
            octetsLus += lu.contenu.length;
            journal.push({ etape: "lire", chemin: entree.name, octetsLus });
            return lu;
        };
        const traiter = async ({ chemin }) => {
            journal.push({ etape: "deposer", chemin, octetsLus });
            return null;
        };

        const { refus } = await parcourirArchive(corps, traiter, lire);

        expect(refus).toEqual([]);
        expect(journal.map(({ etape, chemin }) => `${etape}:${chemin}`)).toEqual([
            "lire:iia/INF101/td/serie-1.pdf",
            "deposer:iia/INF101/td/serie-1.pdf",
            "lire:iia/INF101/td/serie-2.pdf",
            "deposer:iia/INF101/td/serie-2.pdf",
            "lire:iia/INF101/td/serie-3.pdf",
            "deposer:iia/INF101/td/serie-3.pdf",
        ]);
        // Au dépôt de chaque entrée, le total lu ne couvre que les entrées déjà dépôtées : la mémoire
        // ne suit jamais la taille de l'archive entière
        const auDepot = journal.filter(({ etape }) => etape === "deposer").map(({ octetsLus: total }) => total);
        expect(auDepot).toEqual([serie1.length, serie1.length + serie2.length, serie1.length + serie2.length + serie3.length]);
    });

    test("une entrée refusée à la lecture n'est pas confiée au dépôt, et la suivante passe", async () => {
        const corps = await archive([
            ["iia/INF101/td/enorme.pdf", PDF("enorme")],
            ["iia/INF101/td/serie.pdf", PDF("série")],
        ]);
        const depots = [];
        const lire = async (entree) => (entree.name.endsWith("enorme.pdf") ? { motif: "Fichier trop volumineux : 20 Mo au plus" } : lireEntree(entree));

        const { refus } = await parcourirArchive(
            corps,
            async ({ chemin }) => {
                depots.push(chemin);
            },
            lire
        );

        expect(depots).toEqual(["iia/INF101/td/serie.pdf"]);
        expect(refus).toEqual([{ chemin: "iia/INF101/td/enorme.pdf", motif: "Fichier trop volumineux : 20 Mo au plus" }]);
    });

    test("le motif rendu par le dépôt devient un refus, sans arrêter les autres", async () => {
        const corps = await archive([
            ["iia/INF101/td/a.pdf", PDF("a")],
            ["iia/INF101/td/b.pdf", PDF("b")],
        ]);
        let lectures = 0;
        const lire = async (entree) => {
            lectures += 1;
            return lireEntree(entree);
        };

        const { refus } = await parcourirArchive(
            corps,
            async ({ chemin }) => (chemin.endsWith("a.pdf") ? "Module inconnu dans cette filière : INF999" : null),
            lire
        );

        expect(lectures).toBe(2);
        expect(refus).toEqual([{ chemin: "iia/INF101/td/a.pdf", motif: "Module inconnu dans cette filière : INF999" }]);
    });
});

describe("refus en bloc", () => {
    test("archive vide, sans fichier utile ou illisible : refusée avant la première lecture", async () => {
        let lectures = 0;
        const compter = async () => {
            lectures += 1;
            return { motif: "jamais lu" };
        };

        await expect(parcourirArchive(Buffer.alloc(0), async () => {}, compter)).rejects.toThrow("L'archive est vide");
        await expect(parcourirArchive(await archive([["iia/INF101/.DS_Store", "x"]]), async () => {}, compter)).rejects.toThrow(
            "L'archive ne contient aucun fichier utile"
        );
        await expect(parcourirArchive(Buffer.from("pas un zip"), async () => {}, compter)).rejects.toThrow(
            "Archive illisible : un fichier ZIP est attendu"
        );
        expect(lectures).toBe(0);
    });

    test("301 entrées sont refusées en bloc, avant toute lecture", async () => {
        const fichiers = Array.from({ length: 301 }, (_, i) => [`iia/INF101/td/f${i}.pdf`, PDF(`f${i}`)]);
        let lectures = 0;
        const compter = async () => {
            lectures += 1;
            return { motif: "jamais lu" };
        };

        await expect(parcourirArchive(await archive(fichiers), async () => {}, compter)).rejects.toThrow(
            "Import limité à 300 fichiers par archive : 301 trouvés"
        );
        expect(lectures).toBe(0);
    });
});
