import {
    CONVENTION_STAGE,
    STATUTS_CONVENTION,
    dateValide,
    dureeEnJours,
    estModifiable,
    filtrerConventions,
    verifierConvention,
    verifierMotifRefus,
} from "../../../shared/conventionsStage.js";

// Conventions de stage (STA-02, lot 1) : mêmes règles au serveur et au site
const valide = {
    entreprise: "Hestim Digital",
    ville: "Casablanca",
    poste: "Développeur web",
    missions: "Maintenance d'une plateforme de planning scolaire, du back-office à l'API.",
    date_debut: "2026-03-02",
    date_fin: "2026-08-31",
    tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique", email: "n.alaoui@entreprise.ma", telephone: "+212 6 12 34 56 78" },
};

describe("contenu d'une convention (STA-02)", () => {
    test("acceptée, nettoyée : espaces retirés, coordonnées vides → null", () => {
        const { convention, tuteur } = verifierConvention({
            ...valide,
            entreprise: "  Hestim Digital  ",
            tuteur: { nom: "  Nadia Alaoui  ", fonction: " ", email: "", telephone: null },
        });
        expect(convention).toEqual({
            entreprise: "Hestim Digital",
            ville: "Casablanca",
            poste: "Développeur web",
            missions: valide.missions,
            date_debut: "2026-03-02",
            date_fin: "2026-08-31",
        });
        expect(tuteur).toEqual({ nom: "Nadia Alaoui", fonction: null, email: null, telephone: null });
    });

    test.each([
        ["entreprise", { entreprise: "A" }],
        ["ville", { ville: "" }],
        ["poste", { poste: "X" }],
        ["missions", { missions: "Trop court." }],
        ["tuteur", { tuteur: { nom: "" } }],
        ["tuteur_email", { tuteur: { nom: "Nadia", email: "pas-un-courriel" } }],
        ["tuteur_telephone", { tuteur: { nom: "Nadia", telephone: "abc" } }],
    ])("refusée par le motif « %s »", (motif, surcharge) => {
        expect(verifierConvention({ ...valide, ...surcharge })).toEqual({ motif });
    });

    test("les dates doivent exister, se suivre et tenir dans 366 jours", () => {
        expect(verifierConvention({ ...valide, date_debut: "2026-02-30" }).motif).toBe("dates");
        expect(verifierConvention({ ...valide, date_debut: "2026-09-01" }).motif).toBe("dates");
        // 366 jours passent (deux années de suite), 367 non
        expect(verifierConvention({ ...valide, date_debut: "2028-01-01", date_fin: "2028-12-31" }).convention).toBeTruthy();
        expect(verifierConvention({ ...valide, date_debut: "2027-01-01", date_fin: "2028-01-02" }).motif).toBe("dates");
    });

    test("le téléphone tolère la forme lue, mais exige six chiffres", () => {
        expect(verifierConvention({ ...valide, tuteur: { nom: "Nadia", telephone: "06.12.34.56.78" } }).motif).toBeUndefined();
        expect(verifierConvention({ ...valide, tuteur: { nom: "Nadia", telephone: "12-34" } }).motif).toBe("tuteur_telephone");
    });
});

describe("outils de la convention (STA-02)", () => {
    test("dateValide refuse une date qui n'existe pas et accepte un jour réel", () => {
        expect(dateValide("2026-02-28")).toBe(true);
        expect(dateValide("2026-02-29")).toBe(false);
        expect(dateValide("2028-02-29")).toBe(true);
        expect(dateValide("03/02/2026")).toBe(false);
    });

    test("dureeEnJours compte la fin comprise et rend null sur une entrée fausse", () => {
        expect(dureeEnJours("2026-03-02", "2026-03-02")).toBe(1);
        expect(dureeEnJours("2026-03-02", "2026-03-08")).toBe(7);
        expect(dureeEnJours("2026-03-08", "2026-03-02")).toBeNull();
        expect(dureeEnJours("2026-02-30", "2026-03-02")).toBeNull();
    });

    test("seuls le brouillon et le refus se corrigent", () => {
        expect(STATUTS_CONVENTION).toEqual(["brouillon", "deposee", "signee", "refusee"]);
        expect(estModifiable("brouillon")).toBe(true);
        expect(estModifiable("refusee")).toBe(true);
        expect(estModifiable("deposee")).toBe(false);
        expect(estModifiable("signee")).toBe(false);
    });

    test("le motif de refus est borné", () => {
        expect(verifierMotifRefus("Trop court")).toEqual({ texte: "Trop court" });
        expect(verifierMotifRefus("  Dates à revoir  ")).toEqual({ texte: "Dates à revoir" });
        expect(verifierMotifRefus("non")).toEqual({ motif: "motif_refus" });
        expect(verifierMotifRefus("x".repeat(CONVENTION_STAGE.motifRefusMax + 1))).toEqual({ motif: "motif_refus" });
    });

    test("la liste se filtre par recherche et par statut, sans casse", () => {
        const liste = [
            { entreprise: "Hestim Digital", poste: "Développeur", ville: "Casablanca", statut: "brouillon" },
            { entreprise: "Atlas Data", poste: "Analyste", ville: "Rabat", statut: "signee" },
        ];
        expect(filtrerConventions(liste, { recherche: "atlas" })).toHaveLength(1);
        expect(filtrerConventions(liste, { statut: "brouillon" })[0].entreprise).toBe("Hestim Digital");
        expect(filtrerConventions(liste, { recherche: "Développeur", statut: "signee" })).toHaveLength(0);
    });
});
