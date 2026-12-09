// Rôle : le fichier d'emploi du temps de démonstration est contrôlé avant toute écriture (dates, heures, salle ou distanciel, jour, code des cours).
import { codeCours, dureeMinutes, erreursFichier, jourDe, periode } from "../../demo/edtFichier.js";

const seance = (extra = {}) => ({ date: "2026-12-10", debut: "09:00", fin: "10:45", cours: "Cours d'essai", enseignant: "M. ESSAI", salle: "Salle 1", ...extra });

describe("fichier d'emploi du temps de démonstration", () => {
    test("jour de la semaine et durée", () => {
        expect(jourDe("2026-12-10")).toBe("jeudi");
        expect(jourDe("2026-11-30")).toBe("lundi");
        expect(dureeMinutes("13:30", "15:15")).toBe(105);
    });

    test("un fichier correct ne donne aucune erreur ; la période va de la première à la dernière date", () => {
        const donnees = { groupe: "Groupe d'essai", seances: [seance(), seance({ date: "2026-12-01" }), seance({ salle: null, distanciel: true })] };
        expect(erreursFichier(donnees)).toEqual([]);
        expect(periode(donnees.seances)).toEqual({ du: "2026-12-01", au: "2026-12-10" });
    });

    test("chaque défaut est nommé, avec le numéro de la séance", () => {
        const erreurs = erreursFichier({
            seances: [seance({ date: "10/12/2026" }), seance({ fin: "08:00" }), seance({ salle: null }), seance({ date: "2026-12-13" }), seance({ enseignant: "" })],
        });
        expect(erreurs.join("\n")).toMatch(/groupe/);
        expect(erreurs.join("\n")).toMatch(/séance 1 : date/);
        expect(erreurs.join("\n")).toMatch(/séance 2 : la fin doit suivre le début/);
        expect(erreurs.join("\n")).toMatch(/séance 3 : une « salle »/);
        expect(erreurs.join("\n")).toMatch(/séance 4 : un dimanche/);
        expect(erreurs.join("\n")).toMatch(/séance 5 : « enseignant »/);
        expect(erreursFichier(null)).toHaveLength(1);
    });

    test("le code d'un cours est court, stable et sans accent", () => {
        expect(codeCours("Bases de données NoSQL")).toBe("DEMO-BDN");
        expect(codeCours("Théorie des langages et Compilation")).toBe(codeCours("Théorie des langages et Compilation"));
        expect(codeCours("Théorie des langages et Compilation")).toMatch(/^DEMO-[A-Z0-9]{1,10}$/);
    });
});

describe("report d'une séance (modèle du courriel de la planification)", () => {
    // eslint-disable-next-line global-require
    test("une alerte par cours et par jour, avec le jour, l'heure, l'enseignant et le motif", async () => {
        const { messageReport } = await import("../../demo/edtFichier.js");
        const reportee = { date: "2026-12-15", debut: "09:00", cours: "Cours d'essai", enseignant: "Mme ESSAI", statut: "a_reprogrammer", motif: "enseignante malade" };
        const messages = messageReport([reportee, { ...reportee, debut: "11:00" }]);
        expect(messages).toEqual([{ titre: "Séance reportée : Cours d'essai", message: "La séance du mardi 15 décembre, 09 h 00 avec Mme ESSAI est reportée à une date ultérieure (enseignante malade)." }]);
        expect(messageReport([{ ...reportee, statut: "annule", motif: undefined }])[0].titre).toMatch(/^Séance annulée/);
    });

    test("un statut inconnu est refusé", () => {
        expect(erreursFichier({ groupe: "G", seances: [seance({ statut: "perdu" })] }).join()).toMatch(/statut parmi/);
    });
});
