import {
    DEMI_JOURNEES,
    JALONS_STAGE,
    PRESENCE_STAGE,
    STATUTS_PRESENCE_STAGE,
    semaineDe,
    tauxPresenceStage,
    verifierJalon,
    verifierPresence,
} from "../../../shared/presenceStage.js";

/**
 * Présence en entreprise et jalons (STA-02, lot 2) : les mêmes règles au serveur, au site et sur la
 * page du tuteur. Une demi-journée refusée ici l'est partout, avec le même motif.
 */
const demiJournee = { date: "2026-03-03", demi_journee: "matin", statut: "present" };

describe("contenu d'une demi-journée (STA-02, lot 2)", () => {
    test("acceptée, nettoyée : un présent ne garde aucun motif", () => {
        expect(verifierPresence({ ...demiJournee, motif: "  oubli  " })).toEqual({
            presence: { date: "2026-03-03", demi_journee: "matin", statut: "present", motif: null },
        });
    });

    test("une absence justifiée garde son motif", () => {
        const { presence } = verifierPresence({ ...demiJournee, statut: "justifie", motif: "  Rendez-vous médical  " });
        expect(presence).toMatchObject({ statut: "justifie", motif: "Rendez-vous médical" });
    });

    test("une absence justifiée sans motif est refusée", () => {
        expect(verifierPresence({ ...demiJournee, statut: "justifie" })).toEqual({ motif: "motif_presence" });
        expect(verifierPresence({ ...demiJournee, statut: "justifie", motif: "  a " })).toEqual({ motif: "motif_presence" });
    });

    test("un motif trop long est refusé, quelle que soit l'absence", () => {
        expect(verifierPresence({ ...demiJournee, statut: "justifie", motif: "x".repeat(PRESENCE_STAGE.motifMax + 1) })).toEqual({ motif: "motif_presence" });
        expect(verifierPresence({ ...demiJournee, statut: "absent", motif: "x".repeat(PRESENCE_STAGE.motifMax + 1) })).toEqual({ motif: "motif_presence" });
    });

    test("une date impossible, une demi-journée ou un statut inconnus sont refusés", () => {
        expect(verifierPresence({ ...demiJournee, date: "2026-02-30" })).toEqual({ motif: "date" });
        expect(verifierPresence({ ...demiJournee, date: "" })).toEqual({ motif: "date" });
        expect(verifierPresence({ ...demiJournee, demi_journee: "soir" })).toEqual({ motif: "demi_journee" });
        expect(verifierPresence({ ...demiJournee, statut: "retard" })).toEqual({ motif: "statut" });
    });

    test("les listes fermées sont celles du module", () => {
        expect(DEMI_JOURNEES).toEqual(["matin", "apres_midi"]);
        expect(STATUTS_PRESENCE_STAGE).toEqual(["present", "absent", "justifie"]);
        expect(JALONS_STAGE).toEqual(["demarrage", "mi_parcours", "bilan"]);
    });
});

describe("contenu d'un jalon (STA-02, lot 2)", () => {
    test("sans date prévue, il existe quand même", () => {
        expect(verifierJalon({})).toEqual({ jalon: { prevu_le: null, commentaire: null } });
        expect(verifierJalon({ prevu_le: "" })).toEqual({ jalon: { prevu_le: null, commentaire: null } });
    });

    test("une date prévue, un commentaire nettoyé", () => {
        expect(verifierJalon({ prevu_le: "2026-04-15", commentaire: "  Visite sur place  " })).toEqual({
            jalon: { prevu_le: "2026-04-15", commentaire: "Visite sur place" },
        });
    });

    test("une date impossible et un commentaire trop long sont refusés", () => {
        expect(verifierJalon({ prevu_le: "2026-04-31" })).toEqual({ motif: "date_jalon" });
        expect(verifierJalon({ commentaire: "x".repeat(PRESENCE_STAGE.commentaireMax + 1) })).toEqual({ motif: "commentaire" });
    });
});

describe("taux du stage (STA-02, lot 2)", () => {
    test("sans déclaration, aucun taux : zéro pour cent serait un mensonge", () => {
        expect(tauxPresenceStage({ presences: [] })).toEqual({ declarees: 0, presentes: 0, absences: 0, taux: null });
        expect(tauxPresenceStage({})).toEqual({ declarees: 0, presentes: 0, absences: 0, taux: null });
    });

    test("une justification compte comme une présence, comme le retard en classe", () => {
        expect(tauxPresenceStage({ presences: [{ statut: "present" }, { statut: "justifie" }, { statut: "absent" }, { statut: "present" }] })).toEqual({
            declarees: 4,
            presentes: 3,
            absences: 1,
            taux: 75,
        });
    });

    test("le taux est arrondi au dixième", () => {
        expect(tauxPresenceStage({ presences: [{ statut: "absent" }, { statut: "absent" }, { statut: "present" }] }).taux).toBe(33.3);
    });
});

describe("semaine de saisie (STA-02, lot 2)", () => {
    test("du lundi au dimanche, en AAAA-MM-JJ", () => {
        // Un mercredi : la semaine commence le lundi 2 mars
        expect(semaineDe(new Date("2026-03-04T12:00:00Z"))).toEqual({ debut: "2026-03-02", fin: "2026-03-08" });
    });

    test("un dimanche appartient à la semaine qui l'a précédé", () => {
        expect(semaineDe(new Date("2026-03-08T23:30:00Z"))).toEqual({ debut: "2026-03-02", fin: "2026-03-08" });
    });

    test("un lundi ouvre sa propre semaine", () => {
        expect(semaineDe(new Date("2026-03-09T06:00:00Z"))).toEqual({ debut: "2026-03-09", fin: "2026-03-15" });
    });
});
