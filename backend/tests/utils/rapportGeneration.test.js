/** Vérifie les chiffres et les explications du rapport de génération. */
import { DUREE_CALCUL, aCorriger, bilanCalcul, dureeAutomatique, origineCalcul, resume } from "../../services/generation/timefold/rapport.js";

// Rapport de génération lisible (recette du 20 octobre, M-3) et durée du calcul choisie par le serveur (R-4)

describe("dureeAutomatique", () => {
    test("bornée, et plus longue pour un problème plus grand", () => {
        expect(dureeAutomatique(4)).toBe(DUREE_CALCUL.min);
        expect(dureeAutomatique(200)).toBe(100);
        expect(dureeAutomatique(5000)).toBe(DUREE_CALCUL.max);
    });
});

describe("resume", () => {
    test("des chiffres positifs, aucun conflit à l'arrivée", () => {
        const enseignements = [{ complet: true }, { complet: false }, { complet: true }];
        expect(resume({ enseignements, exclus: [{}], creees: 42 })).toEqual({ seances_creees: 42, enseignements_complets: 2, enseignements_incomplets: 1, enseignements_exclus: 1, conflits: 0 });
    });
});

describe("bilanCalcul", () => {
    const bilan = (etat, autres = {}) => bilanCalcul({ calcul: origineCalcul(etat), etat, ...autres });

    test("nomme le moteur utilisé et reconnaît une réponse de l'ancien service", () => {
        expect(bilan({ moteur: { demande: "noyau", utilise: "noyau" } })).toEqual({ message_calcul: "Le moteur Noyau Planner a calculé la semaine type." });
        expect(origineCalcul({})).toEqual({ demande: "timefold", utilise: "timefold" });
        expect(bilan({})).toEqual({ message_calcul: "Le moteur Timefold a calculé la semaine type." });
    });

    test("explique pourquoi Timefold a repris le calcul", () => {
        const moteur = { demande: "noyau", utilise: "timefold", raisonRelais: "Le noyau n’a placé aucune nouvelle leçon." };
        expect(origineCalcul({ moteur })).toEqual(moteur);
        expect(bilan({ moteur }).message_calcul).toBe("Le calcul a été repris par le moteur de secours (Timefold). Le noyau n’a placé aucune nouvelle leçon.");
    });

    test("affiche à part les fautes héritées, avec les raisons et séances concernées", () => {
        const probleme = {
            groupes: [{ id: "2", nom: "TD Bleu" }],
            enseignants: [{ id: "7", nom: "Camille Martin" }],
            creneaux: [{ id: 5, jour: 2, debut: 570 }],
            lecons: [{ id: "occ-3", epinglee: true, groupesDirects: [2], enseignants: [7], creneau: { id: 5 } }],
        };
        const etat = { fautesHeritees: { dur: -1, violations: [{ contrainte: "Salle déjà occupée", nombre: 1 }], leconsEnConflit: ["occ-3"] } };
        expect(bilan(etat, { probleme }).fautes_heritees).toEqual({ titre: "Conflits déjà présents dans le planning", points: [
            { texte: "salle déjà prise (1 cas).", lien: "/emploi-du-temps/mensuel" },
            { texte: "Séances concernées. TD Bleu, Camille Martin, mardi à 9 h 30.", lien: "/emploi-du-temps/mensuel" },
        ] });
        expect(bilan({ fautesHeritees: { dur: 0, violations: [], leconsEnConflit: [] } })).not.toHaveProperty("fautes_heritees");
    });

    test("liste les séances non placées du partiel par enseignement", () => {
        const info = { id_enseignement: 4, module: "Réseaux", type: "TP" };
        const index = { "e4-1": info, "e4-2": info, "e5-1": { id_enseignement: 5, module: "Design", type: "CM" } };
        const etat = { partiel: true, leconsNonPlacees: ["e4-1", "e4-2"] };
        expect(bilan(etat, { index }).semaine_partielle).toEqual({ titre: "Semaine type partielle", points: [
            { texte: "Réseaux (TP) : 2 séances non placées.", lien: "/gestion/enseignements?enseignement=4" },
        ] });
        expect(bilan({ partiel: false, leconsNonPlacees: [] })).not.toHaveProperty("semaine_partielle");
    });
});

describe("aCorriger", () => {
    test("chaque point dit quoi faire et mène à l'écran qui le corrige", () => {
        const points = aCorriger({
            avertissements: [
                { type: "plafond_hebdomadaire", id_user: 7, enseignant: "Nadia Sefrioui", plafond_heures: 20, heures_semaine: 27.5, seances: 9 },
                { type: "disponibilites_insuffisantes", id_user: 8, enseignant: "Adil Benkirane", seances: 6, creneaux_libres: 4 },
            ],
            exclus: [{ id_enseignement: 3, module: "Réseaux", type: "TD", raison: "sans_enseignant" }],
            enseignements: [{ id_enseignement: 4, module: "Python", type: "CM", complet: false, heures_prevues: 21, heures_planifiees: 17.5, sautees: [{ raisons: ["evenement"] }, { raisons: ["conflit_salle", "evenement"] }] }],
            leconsEnConflit: ["Python", "Python", "Big Data"],
        });
        expect(points.map((p) => p.type)).toEqual(["plafond_hebdomadaire", "disponibilites_insuffisantes", "sans_enseignant", "incomplet", "semaine_type"]);
        expect(points[0]).toMatchObject({ lien: "/gestion/enseignants?enseignant=7", texte: expect.stringContaining("27.5 h par semaine pour un plafond de 20 h") });
        expect(points[2]).toMatchObject({ lien: "/gestion/enseignements?enseignement=3", texte: expect.stringContaining("aucun enseignant") });
        expect(points[3].texte).toBe("Python (CM) : 3.5 h non planifiées sur 21 h (jour bloqué (férié, vacances ou événement), salle déjà prise).");
        expect(points[4].texte).toContain("2 modules");
        // Ni jargon ni nombre négatif
        expect(points.map((p) => p.texte).join(" ")).not.toMatch(/règle(s)? dure|−|séance\(s\)/);
    });

    test("rien à corriger : liste vide", () => {
        expect(aCorriger({ enseignements: [{ complet: true }] })).toEqual([]);
    });
});
