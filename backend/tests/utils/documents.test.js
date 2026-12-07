import {
    ALPHABET_CODE,
    CODE_CARACTERES,
    STATUTS_DOCUMENT,
    TYPES_DOCUMENT,
    anneeScolaire,
    champsImprimes,
    champsPublies,
    codeValide,
    normaliserCode,
    rendre,
    serialiserCanonique,
    statutDeVerification,
    verifierChampsPublics,
    verifierModele,
} from "../../../shared/documents.js";
import { tirerCode, tirerCodeLibre } from "../../services/documents/numerotation.js";

/**
 * Règles pures des documents vérifiables (DOC-01, plan § 8 ; DOC-02, plan § 8) : format et unicité
 * du code de vérification, champs publiés et liste blanche, état de la vérification. Aucune base
 * ici : ce qui se règle sans elle se teste sans elle.
 */

describe("code de vérification", () => {
    test("douze caractères de l'alphabet sans I, O, 0 ni 1, en trois groupes de quatre", () => {
        for (let essai = 0; essai < 500; essai += 1) {
            const code = tirerCode();
            expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
            expect(code).toHaveLength(14);
            const lettres = code.replace(/-/g, "");
            expect(lettres).toHaveLength(CODE_CARACTERES);
            for (const caractere of lettres) expect(ALPHABET_CODE).toContain(caractere);
            expect(lettres).not.toMatch(/[IO01]/);
            expect(codeValide(code)).toBe(true);
        }
    });

    test("deux tirages ne se répètent pas (32^12 combinaisons)", () => {
        const codes = new Set(Array.from({ length: 2000 }, () => tirerCode()));
        expect(codes.size).toBe(2000);
    });

    test("la saisie est ramenée à sa forme imprimée", () => {
        expect(normaliserCode("xk7m2plq9r4c")).toBe("XK7M-2PLQ-9R4C");
        expect(normaliserCode(" XK7M 2PLQ 9R4C ")).toBe("XK7M-2PLQ-9R4C");
        expect(normaliserCode("XK7M-2PLQ-9R4C")).toBe("XK7M-2PLQ-9R4C");
        expect(normaliserCode("XK7M-2PLQ")).toBeNull();
        expect(normaliserCode("XK7M-2PLQ-9R4C-EXTRA")).toBeNull();
        expect(normaliserCode("")).toBeNull();
        expect(normaliserCode(null)).toBeNull();
    });

    test("un code déjà attribué est écarté, et l'épuisement des essais rend null", async () => {
        const pris = new Set(["AAAA-AAAA-AAAA", "BBBB-BBBB-BBBB"]);
        const suite = ["AAAA-AAAA-AAAA", "BBBB-BBBB-BBBB", "CCCC-CCCC-CCCC"];
        let rang = 0;
        const code = await tirerCodeLibre({ existe: async (essai) => pris.has(essai), tirer: () => suite[rang++] });
        expect(code).toBe("CCCC-CCCC-CCCC");
        expect(rang).toBe(3);

        expect(await tirerCodeLibre({ existe: async () => true, tirer: () => "AAAA-AAAA-AAAA", essais: 4 })).toBeNull();
    });
});

describe("état de la vérification", () => {
    const maintenant = new Date("2026-12-06T10:00:00.000Z");

    test("délivré, révoqué, remplacé, expiré, valide", () => {
        expect(statutDeVerification({ statut: "delivre", expire_le: null }, maintenant)).toBe("valide");
        expect(statutDeVerification({ statut: "revoque", expire_le: null }, maintenant)).toBe("revoque");
        expect(statutDeVerification({ statut: "remplace", expire_le: null }, maintenant)).toBe("remplace");
        expect(statutDeVerification({ statut: "delivre", expire_le: "2026-12-05" }, maintenant)).toBe("expire");
        expect(statutDeVerification({ statut: "delivre", expire_le: "2026-12-06" }, maintenant)).toBe("valide");
        expect(statutDeVerification({ statut: "delivre", expire_le: "2027-06-30" }, maintenant)).toBe("valide");
    });
});

describe("champs publiés", () => {
    const contenu = {
        type: "certificat_scolarite",
        ecole: { nom: "École Exemple", nom_court: "EX" },
        personne: { nom: "El Amrani", prenom: "Karim", numero_etudiant: "E-2099-014", niveau: "3A" },
        titre: "Certificat de scolarité",
        filiere: "Gestion des organisations",
        mention: null,
        annee: "2098/2099",
        texte: "L'établissement École Exemple atteste que Karim El Amrani…",
        delivre_le: "2099-03-15",
        code: "AB12-CD34-EF56",
        champs: champsImprimes({ corps: "{{prenom}} {{nom}} — numéro {{numero_etudiant}}, niveau {{niveau}}, année {{annee}}" }),
    };

    test("ce que le corps imprime se publie, et rien d'autre", () => {
        const champs = champsPublies(contenu);
        expect(champs["personne.nom"]).toBe("El Amrani");
        expect(champs["personne.numero_etudiant"]).toBe("E-2099-014");
        expect(champs.niveau).toBeUndefined();
        expect(champs["personne.niveau"]).toBe("3A");
        expect(champs.filiere).toBeUndefined();
        expect(champs.mention).toBeUndefined();
        expect(champs.annee).toBe("2098/2099");
        expect(champs.code).toBe("AB12-CD34-EF56");
        expect(champs.statut).toBeUndefined();
    });

    test("une variable absente du corps ne s'imprime pas, donc ne se publie pas", () => {
        const sansNumero = { ...contenu, champs: champsImprimes({ corps: "{{prenom}} {{nom}}" }) };
        expect(champsPublies(sansNumero, ["personne.numero_etudiant", "personne.nom"])).toEqual({ "personne.nom": "El Amrani" });
    });

    test("une clé de la liste autorisée mais absente du papier n'est pas émise", () => {
        expect(champsPublies(contenu, ["filiere", "titre", "id_document", "empreinte"])).toEqual({
            titre: "Certificat de scolarité",
        });
    });

    test("une liste autorisée vide ne publie rien", () => {
        expect(champsPublies(contenu, [])).toEqual({});
    });
});

describe("texte et sérialisation", () => {
    test("les variables du modèle se remplacent, les inconnues disparaissent", () => {
        expect(rendre("{{prenom}} {{nom}} — {{niveau}}", { prenom: "Karim", nom: "El Amrani", niveau: "3A" })).toBe("Karim El Amrani — 3A");
        expect(rendre("Année {{annee}} {{inconnue}}", { annee: "2098/2099" })).toBe("Année 2098/2099 ");
        expect(rendre("{{nom}}", { nom: null })).toBe("");
    });

    test("l'empreinte ne dépend pas de l'ordre des clés", () => {
        expect(serialiserCanonique({ b: 2, a: { d: 4, c: [3, { f: 6, e: 5 }] } })).toBe(serialiserCanonique({ a: { c: [3, { e: 5, f: 6 }], d: 4 }, b: 2 }));
    });

    test("l'année scolaire change en septembre", () => {
        expect(anneeScolaire(new Date("2026-08-31T12:00:00.000Z"))).toBe("2025/2026");
        expect(anneeScolaire(new Date("2026-09-01T12:00:00.000Z"))).toBe("2026/2027");
    });

    test("un modèle est validé avant écriture, champ par champ", () => {
        const bon = { code_type: "attestation", titre: "Attestation d'assiduité", corps_modele: "Atteste que {{prenom}} {{nom}} a suivi l'année.", validite_jours: null };
        expect(verifierModele(bon)).toBeNull();
        expect(verifierModele({ ...bon, code_type: "doctorat" })).toBe("type");
        expect(verifierModele({ ...bon, titre: "  " })).toBe("titre");
        expect(verifierModele({ ...bon, corps_modele: "trop court" })).toBe("corps");
        expect(verifierModele({ ...bon, validite_jours: 4000 })).toBe("validite");
    });
});

describe("diplôme, révocation et liste blanche (DOC-02)", () => {
    const diplome = { code_type: "diplome", titre: "Diplôme de fin de cycle", corps_modele: "L'établissement {{ecole}} certifie que {{prenom}} {{nom}} a accompli le parcours.", validite_jours: null };

    test("le diplôme est un type, la révocation un statut", () => {
        expect(TYPES_DOCUMENT).toContain("diplome");
        expect(STATUTS_DOCUMENT).toContain("revoque");
        expect(verifierModele(diplome)).toBeNull();
        expect(verifierModele({ ...diplome, validite_jours: 365 })).toBeNull();
    });

    test("une liste blanche ne retient que des clés connues, sans doublon", () => {
        expect(verifierModele({ ...diplome, champs_publics: null })).toBeNull();
        expect(verifierModele({ ...diplome, champs_publics: [] })).toBeNull();
        expect(verifierModele({ ...diplome, champs_publics: ["titre", "personne.nom", "delivre_le"] })).toBeNull();
        expect(verifierChampsPublics(["titre", "titre"])).toBe("champs");
        expect(verifierChampsPublics(["id_document"])).toBe("champs");
        expect(verifierChampsPublics(["titre", 3])).toBe("champs");
        expect(verifierChampsPublics("titre")).toBe("champs");
        // Une clé de la liste absente du papier : refusée à l'écriture du modèle, jamais à l'affichage
        expect(verifierModele({ ...diplome, champs_publics: ["empreinte"] })).toBe("champs");
    });

    test("la liste blanche retire un champ du papier sans l'inventer", () => {
        const contenu = {
            type: "diplome",
            ecole: { nom: "École Exemple" },
            personne: { nom: "El Amrani", prenom: "Karim" },
            titre: "Diplôme de fin de cycle",
            mention: "Bien",
            texte: "L'établissement École Exemple certifie…",
            delivre_le: "2099-06-20",
            code: "XY98-WK21-LM04",
            champs: champsImprimes({ corps: "{{titre}} {{prenom}} {{nom}} {{mention}}" }),
        };
        const sansMention = champsPublies(contenu, ["type", "titre", "personne.nom", "delivre_le", "code"]);
        expect(sansMention).toEqual({ type: "diplome", titre: "Diplôme de fin de cycle", "personne.nom": "El Amrani", delivre_le: "2099-06-20", code: "XY98-WK21-LM04" });
        expect(champsPublies(contenu, ["mention"])).toEqual({ mention: "Bien" });
        // Sans liste blanche, le papier fait foi
        expect(champsPublies(contenu).mention).toBe("Bien");
    });
});
