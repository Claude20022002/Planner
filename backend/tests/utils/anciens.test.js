import { champsInconnus, filtrerAnciens, lienAutorise, nomAfficheAncien, verifierAncien } from "../../../shared/anciens.js";

/**
 * Règles partagées de l'annuaire des anciens (STA-04, plan § 6) : le serveur et le site refusent la
 * même fiche pour le même motif, et le nom s'affiche de la même façon.
 */

const FICHE = {
    promotion: 2024,
    id_filiere: 3,
    niveau_atteint: "Licence 3",
    situation: "en_poste",
    entreprise: "Société Exemple",
    ville: "Casablanca",
    secteur: "Données",
    presentation: "Deux ans en data, toujours partante pour échanger avec les promotions suivantes.",
    lien_externe: "https://exemple.example/amina",
    nom_complet: false,
    consent: true,
};

const valide = (corps = {}) => verifierAncien({ ...FICHE, ...corps }, { anneeCourante: 2026 });

describe("fiche d'ancien", () => {
    test("une fiche complète passe et prend les noms des colonnes", () => {
        expect(valide()).toEqual({
            fiche: {
                promotion: 2024,
                id_filiere: 3,
                niveau_atteint: "Licence 3",
                situation: "en_poste",
                entreprise: "Société Exemple",
                ville: "Casablanca",
                secteur: "Données",
                presentation: "Deux ans en data, toujours partante pour échanger avec les promotions suivantes.",
                lien_externe: "https://exemple.example/amina",
                nom_complet: false,
            },
        });
    });

    test("le consentement est la seule condition d'existence : faux ou absent, refusé", () => {
        expect(valide({ consent: false })).toEqual({ motif: "consentement" });
        expect(valide({ consent: undefined })).toEqual({ motif: "consentement" });
    });

    test("l'année de sortie reste entre 2000 et l'année en cours", () => {
        expect(valide({ promotion: 1999 })).toEqual({ motif: "promotion" });
        expect(valide({ promotion: 2027 })).toEqual({ motif: "promotion" });
        expect(valide({ promotion: "2024" })).toMatchObject({ fiche: { promotion: 2024 } });
        expect(valide({ promotion: undefined })).toEqual({ motif: "promotion" });
        expect(valide({ promotion: 2024.5 })).toEqual({ motif: "promotion" });
    });

    test("la filière est facultative, mais un identifiant qui n'en est pas un est refusé", () => {
        expect(valide({ id_filiere: undefined })).toMatchObject({ fiche: { id_filiere: null } });
        expect(valide({ id_filiere: "" })).toMatchObject({ fiche: { id_filiere: null } });
        expect(valide({ id_filiere: "trois" })).toEqual({ motif: "filiere" });
    });

    test("la situation vient d'une liste fermée", () => {
        expect(valide({ situation: "en_poste" })).toMatchObject({ fiche: { situation: "en_poste" } });
        for (const situation of ["poursuite_etudes", "en_recherche", "autre"]) {
            expect(valide({ situation })).toMatchObject({ fiche: { situation } });
        }
        expect(valide({ situation: "entre deux" })).toEqual({ motif: "situation" });
        expect(valide({ situation: undefined })).toEqual({ motif: "situation" });
    });

    test("un lien externe n'est accepté que s'il est déjà une adresse web complète", () => {
        expect(lienAutorise("https://exemple.example")).toBe(true);
        expect(lienAutorise("http://exemple.example/profil")).toBe(true);
        expect(lienAutorise("exemple.example")).toBe(false);
        expect(lienAutorise("javascript:alert(1)")).toBe(false);
        expect(valide({ lien_externe: "javascript:alert(1)" })).toEqual({ motif: "lien" });
        expect(valide({ lien_externe: undefined })).toMatchObject({ fiche: { lien_externe: null } });
    });

    test("une présentation trop courte est refusée, une présentation absente tolérée", () => {
        expect(valide({ presentation: "Trop court" })).toEqual({ motif: "presentation" });
        expect(valide({ presentation: undefined })).toMatchObject({ fiche: { presentation: null } });
        expect(valide({ presentation: "x".repeat(1001) })).toEqual({ motif: "presentation" });
    });

    test("un champ inconnu est refusé plutôt qu'ignoré", () => {
        expect(champsInconnus({ promotion: 2024, email: "a@b.c" }, ["promotion"])).toEqual(["email"]);
        expect(valide({ email: "amina@exemple.example" })).toEqual({ motif: "champ" });
        expect(valide({ telephone: "+212600000000" })).toEqual({ motif: "champ" });
    });
});

describe("nom affiché", () => {
    test("prénom et initiale par défaut", () => {
        expect(nomAfficheAncien({ prenom: "Amina", nom: "Benali" })).toBe("Amina B.");
        expect(nomAfficheAncien({ prenom: "Amina", nom: "benali" })).toBe("Amina B.");
    });

    test("le nom complet seulement si la personne l'a demandé", () => {
        expect(nomAfficheAncien({ prenom: "Amina", nom: "Benali", nom_complet: true })).toBe("Amina Benali");
    });

    test("un compte sans nom ne rend rien : la fiche reste visible sans nom", () => {
        expect(nomAfficheAncien({ prenom: "", nom: "" })).toBeNull();
        expect(nomAfficheAncien({})).toBeNull();
        expect(nomAfficheAncien({ prenom: "Amina", nom: "" })).toBe("Amina");
    });
});

describe("recherche", () => {
    const fiches = [
        { entreprise: "Société Exemple", ville: "Casablanca", secteur: "Données", niveau_atteint: "Licence 3", presentation: "Data et produits." },
        { entreprise: "Atelier Démo", ville: "Rabat", secteur: "Réseaux", niveau_atteint: "Master 1", presentation: "Infrastructure et support." },
    ];

    test("une recherche vide ne filtre rien", () => {
        expect(filtrerAnciens(fiches, {})).toHaveLength(2);
        expect(filtrerAnciens(undefined, {})).toEqual([]);
    });

    test("la recherche ignore la casse", () => {
        expect(filtrerAnciens(fiches, { recherche: "données" })).toHaveLength(1);
        expect(filtrerAnciens(fiches, { recherche: "RÉSEAUX" })).toHaveLength(1);
        expect(filtrerAnciens(fiches, { recherche: "casablanca" }).map((f) => f.entreprise)).toEqual(["Société Exemple"]);
    });

    test("la présentation est fouillée aussi", () => {
        expect(filtrerAnciens(fiches, { recherche: "infrastructure" }).map((f) => f.entreprise)).toEqual(["Atelier Démo"]);
    });
});
