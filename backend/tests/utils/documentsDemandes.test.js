import {
    ETATS_DEMANDE,
    ETATS_DEMANDE_OUVERTS,
    LIMITES_DEMANDE,
    MOTIFS_BLOCAGE,
    demandeOuverte,
    limiteDemande,
    transitionPermise,
    verifierModele,
} from "../../../shared/documents.js";
import { alerteDe, lienDemande, presenterDemande } from "../../services/documents/demandesVues.js";

/**
 * Règles pures des demandes de documents (DOC-03, plan § 8, « serveur, unitaires ») : chaque couple
 * d'états, les limites (une demande ouverte par modèle, 5 au plus), le délai indicatif d'un modèle,
 * et ce que l'étudiant lit d'une demande. Aucune base ici.
 */

// Le schéma des états du plan (§ 4), avec la précision du chef sur le retrait (§ 3)
const PERMIS = new Set([
    "envoyee>en_cours",
    "envoyee>bloquee",
    "envoyee>refusee",
    "envoyee>retiree",
    "en_cours>bloquee",
    "en_cours>prete",
    "en_cours>refusee",
    "bloquee>en_cours",
    "bloquee>refusee",
    "bloquee>retiree",
]);

describe("transitions d'une demande", () => {
    test("six états, dont trois ouverts", () => {
        expect(ETATS_DEMANDE).toEqual(["envoyee", "en_cours", "bloquee", "prete", "refusee", "retiree"]);
        expect(ETATS_DEMANDE_OUVERTS).toEqual(["envoyee", "en_cours", "bloquee"]);
        for (const etat of ETATS_DEMANDE) expect(demandeOuverte(etat)).toBe(ETATS_DEMANDE_OUVERTS.includes(etat));
    });

    const couples = ETATS_DEMANDE.flatMap((de) => ETATS_DEMANDE.map((vers) => [de, vers]));
    test.each(couples)("%s → %s", (de, vers) => {
        expect(transitionPermise(de, vers)).toBe(PERMIS.has(`${de}>${vers}`));
    });

    test("une demande bloquée reprend en cours, jamais à zéro", () => {
        expect(transitionPermise("bloquee", "en_cours")).toBe(true);
        expect(transitionPermise("bloquee", "envoyee")).toBe(false);
    });

    test("une demande prise en charge ne se retire plus (précision du chef)", () => {
        expect(transitionPermise("en_cours", "retiree")).toBe(false);
    });

    test("les états finaux ne mènent nulle part, et un état inconnu non plus", () => {
        for (const final of ["prete", "refusee", "retiree"]) {
            for (const vers of ETATS_DEMANDE) expect(transitionPermise(final, vers)).toBe(false);
        }
        expect(transitionPermise("inconnu", "en_cours")).toBe(false);
        expect(transitionPermise(undefined, "en_cours")).toBe(false);
    });
});

describe("limites des demandes", () => {
    const ouvertes = (...modeles) => modeles.map((id_modele) => ({ id_modele }));

    test("une seule demande ouverte par modèle", () => {
        expect(limiteDemande(ouvertes(1, 2), 2)).toBe("doublon");
        expect(limiteDemande(ouvertes(1, 2), "2")).toBe("doublon");
        expect(limiteDemande(ouvertes(1, 2), 3)).toBeNull();
    });

    test("5 demandes ouvertes au plus", () => {
        expect(LIMITES_DEMANDE.ouvertesMax).toBe(5);
        expect(limiteDemande(ouvertes(1, 2, 3, 4), 5)).toBeNull();
        expect(limiteDemande(ouvertes(1, 2, 3, 4, 5), 6)).toBe("trop");
        expect(limiteDemande([], 1)).toBeNull();
    });

    test("le doublon se dit avant la limite", () => {
        expect(limiteDemande(ouvertes(1, 2, 3, 4, 5), 3)).toBe("doublon");
    });

    test("usage de 300 caractères, texte de la scolarité de 5 à 500", () => {
        expect(LIMITES_DEMANDE).toMatchObject({ usageMax: 300, texteMin: 5, texteMax: 500 });
        expect(MOTIFS_BLOCAGE).toEqual(["situation_administrative", "situation_financiere", "piece_manquante", "autre"]);
    });
});

describe("délai indicatif d'un modèle", () => {
    const modele = { code_type: "attestation", titre: "Attestation", corps_modele: "Attestation pour {{nom}} {{prenom}}, année {{annee}}." };

    test("vide, ou un nombre de jours entre 1 et 365", () => {
        for (const delai of [undefined, null, "", 1, 3, 365]) expect(verifierModele({ ...modele, delai_jours: delai })).toBeNull();
        for (const delai of [0, -1, 366, 2.5, "trois"]) expect(verifierModele({ ...modele, delai_jours: delai })).toBe("delai");
    });
});

describe("ce que lit l'étudiant", () => {
    const demande = {
        id_demande: 7,
        id_user: 3,
        id_modele: 2,
        etat: "bloquee",
        usage: "stage",
        motif_code: "situation_financiere",
        motif_texte: "Passez à la scolarité régulariser votre dossier.",
        creee_par: 3,
        modele: { id_modele: 2, code_type: "attestation", titre: "Attestation", delai_jours: 3 },
        etapes: [
            { id_etape: 2, etat: "bloquee", motif_code: "situation_financiere", motif_texte: "Passez à la scolarité.", par: 1, le: "2026-12-09T10:00:00Z" },
            { id_etape: 1, etat: "envoyee", par: 3, le: "2026-12-09T09:00:00Z" },
        ],
        etudiant: { nom: "Nom", prenom: "Prenom" },
    };

    test("la frise dans l'ordre, sans dire qui a fait le geste ni nommer la personne", () => {
        const vue = presenterDemande(demande);
        expect(vue.etapes.map((etape) => etape.etat)).toEqual(["envoyee", "bloquee"]);
        expect(vue.etapes[1]).toMatchObject({ motif_libelle: "Situation financière" });
        expect(vue.etapes.some((etape) => "par" in etape)).toBe(false);
        expect(vue).not.toHaveProperty("etudiant");
        expect(vue).not.toHaveProperty("id_user");
        expect(vue).toMatchObject({ guichet: false, modele: { titre: "Attestation", delai_jours: 3 } });
    });

    test("l'administration voit qui a fait chaque geste, et pour qui", () => {
        const vue = presenterDemande({ ...demande, creee_par: 1 }, { admin: true });
        expect(vue.etapes[0].par).toBe(3);
        expect(vue).toMatchObject({ id_user: 3, etudiant: { nom: "Nom" }, guichet: true });
    });

    test("l'alerte d'un blocage dit le motif et le texte, rien d'autre ; elle ouvre la demande", () => {
        const alerte = alerteDe("bloquer", demande, "Attestation");
        expect(alerte).toMatchObject({ titre: "Demande bloquée", type_notification: "warning" });
        expect(alerte.message).toBe("« Attestation » : Situation financière. Passez à la scolarité régulariser votre dossier.");
        expect(lienDemande(7)).toBe("/demandes/7");
    });

    test("un retrait ne prévient personne : l'étudiant l'a fait lui-même", () => {
        expect(alerteDe("retirer", demande, "Attestation")).toBeNull();
        expect(alerteDe("guichet", demande, "Attestation").titre).toBe("Demande enregistrée au guichet");
    });
});
