// Ce que le tuteur lit et peut écrire par son lien, sans base.
import { presencePourTuteur, refuserAVenir, refuserNoteeParEcole, refuserSemainePassee, semaineEnCours, semainePourTuteur } from "../../services/stages/vueTuteur.js";

const ligne = (plus = {}) => ({
    id_presence_stage: 12, id_convention: 3, date: "2099-03-02", demi_journee: "matin", statut: "present",
    motif: null, source: "referent", saisi_par: 7, createdAt: new Date(), updatedAt: new Date(), ...plus,
});
const refus = (action) => {
    try {
        action();
        return null;
    } catch (erreur) {
        return [erreur.status ?? erreur.statut, erreur.code];
    }
};

describe("la vue du tuteur", () => {
    test("trois champs, et rien d'autre", () => {
        expect(presencePourTuteur(ligne())).toStrictEqual({ date: "2099-03-02", demi_journee: "matin", statut: "present" });
    });

    test("une absence justifiée se lit « absent », sans son motif", () => {
        const vue = presencePourTuteur(ligne({ statut: "justifie", motif: "Motif privé" }));
        expect(vue).toStrictEqual({ date: "2099-03-02", demi_journee: "matin", statut: "absent" });
    });

    test("le taux suit ce que la page montre", () => {
        const { presences, taux } = semainePourTuteur([ligne(), ligne({ demi_journee: "apres_midi", statut: "justifie", motif: "Motif privé" })]);
        expect(presences.map((p) => p.statut)).toEqual(["present", "absent"]);
        expect(taux).toEqual({ declarees: 2, presentes: 1, absences: 1, taux: 50 });
        expect(semainePourTuteur([])).toMatchObject({ presences: [], taux: { taux: null } });
    });
});

describe("les refus au tuteur", () => {
    test("une demi-journée à venir ; hier et aujourd'hui passent", () => {
        expect(refus(() => refuserAVenir("2099-03-03", "2099-03-02"))).toEqual([400, "PRESENCE_A_VENIR"]);
        expect(refus(() => refuserAVenir("2099-03-02", "2099-03-02"))).toBeNull();
        expect(refus(() => refuserAVenir("2099-02-28", "2099-03-02"))).toBeNull();
    });

    // Semaine du lundi 2 au dimanche 8 mars 2099
    test.each(["2099-03-02", "2099-03-05", "2099-03-08"])("la semaine en cours, vue le %s : du lundi au jour même", (jour) => {
        const lire = (date) => refus(() => {
            refuserAVenir(date, jour);
            refuserSemainePassee(date, jour);
        });
        expect(semaineEnCours(jour)).toEqual({ debut: "2099-03-02", fin: "2099-03-08" });
        expect([lire("2099-03-02"), lire(jour)]).toEqual([null, null]);
        expect(["2099-03-01", "2098-03-02"].map(lire)).toEqual([[400, "PRESENCE_HORS_SEMAINE"], [400, "PRESENCE_HORS_SEMAINE"]]);
        expect(["2099-03-09", "2100-03-02"].map(lire)).toEqual([[400, "PRESENCE_A_VENIR"], [400, "PRESENCE_A_VENIR"]]);
    });

    test.each(["referent", "admin"])("une demi-journée notée par l'école (%s) ; la sienne se corrige", (source) => {
        expect(refus(() => refuserNoteeParEcole(ligne({ source })))).toEqual([409, "PRESENCE_NOTEE_PAR_ECOLE"]);
        expect(refus(() => refuserNoteeParEcole(ligne({ source: "tuteur" })))).toBeNull();
    });
});
