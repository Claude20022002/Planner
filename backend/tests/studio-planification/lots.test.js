// Rôle : vérifier le contrat des cartes, les droits de forçage et la revalidation d'un lot.
import { evaluer, indexerJeu } from "../../../shared/planning/verdict/index.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { appliquerLot, estForcable, jeuFinal, validerCartes, versionChangee } from "../../services/planning/studio/lots.js";
import { compte } from "../habilitations/compte.js";

const date = "2027-01-11";
const maj = "2026-12-20T10:00:00.000Z";
const avant = { date_seance: date, id_creneau: 2, id_salle: 3, id_user_enseignant: 4, maj };
const carte = {
    id: "c-1", objet: "seance", type: "deplacer", forcer: false,
    seance: { id: 1, avant }, apres: { id_creneau: 5 },
};

test("un lot réduit les cartes aux champs d'écriture et conserve une salle nulle", () => {
    expect(validerCartes({ cartes: [{ ...carte, apres: { id_salle: null }, forcer: true, justification: "  Exception temporaire  " }] }))
        .toEqual([{ id: "c-1", seance: carte.seance, apres: { id_salle: null }, forcer: true, justification: "Exception temporaire" }]);
});

test.each([
    [{ cartes: [] }, "cartes"],
    [{ cartes: [carte, carte] }, "seance.id"],
    [{ cartes: [{ ...carte, apres: { id_groupe: 2 } }] }, "apres"],
    [{ cartes: [{ ...carte, apres: { date_seance: "2027-02-29" } }] }, "apres"],
    [{ cartes: [{ ...carte, apres: { id_user_enseignant: null } }] }, "apres"],
    [{ cartes: [{ ...carte, seance: { id: 0, avant } }] }, "seance.id"],
    [{ cartes: [{ ...carte, seance: { id: 1, avant: { ...avant, maj: "hier" } } }] }, "seance.avant.maj"],
    [{ cartes: [{ ...carte, forcer: true, justification: "  ab " }] }, "justification"],
    [{ cartes: [{ ...carte, forcer: true, justification: "a".repeat(501) }] }, "justification"],
])("un lot mal formé précise le champ", (corps, champ) => {
    expect(() => validerCartes(corps)).toThrow(expect.objectContaining({ status: 400, code: "lot_invalide", details: { champ } }));
});

test("un lot de plus de 200 cartes et une carte d'étape ultérieure ont des réponses distinctes", () => {
    expect(() => validerCartes({ cartes: Array(201).fill(carte) })).toThrow(expect.objectContaining({ status: 413, code: "lot_trop_grand" }));
    expect(() => validerCartes({ cartes: [{ ...carte, type: "retirer" }] }))
        .toThrow(expect.objectContaining({ status: 422, code: "type_pas_encore_pris_en_charge", details: { carte: "c-1" } }));
});

test.each(["date_seance", "id_creneau", "id_salle", "id_user_enseignant", "maj"])(
    "un changement de %s suffit à périmer la carte", (champ) => {
        const ligne = { ...avant, updatedAt: new Date(maj) };
        expect(versionChangee(avant, ligne)).toBe(false);
        expect(versionChangee({ ...avant, [champ]: null }, ligne)).toBe(true);
    },
);

test("la place est libre après un échange et les deux poses se voient dans le nouveau jeu", () => {
    const creneaux = [
        { id_creneau: 2, heure_debut: "09:00", heure_fin: "10:00" },
        { id_creneau: 5, heure_debut: "10:00", heure_fin: "11:00" },
    ];
    const commune = { date_seance: date, id_salle: 3, id_user_enseignant: 4, id_groupe: 8, statut: "planifie" };
    const [a, b] = creneaux.map((c, i) => ({ ...commune, ...c, id_affectation: i + 1 }));
    const jeu = { seances: [a, b], creneaux };
    const echange = [{ ...a, ...creneaux[1] }, { ...b, ...creneaux[0] }];
    expect(evaluer(indexerJeu(jeu), echange[0]).verdict).toBe("impossible");
    expect(evaluer(jeuFinal(jeu, new Set([1, 2]), echange), echange[0]).verdict).toBe("possible");
    expect(evaluer(jeuFinal(jeu, new Set([1, 2]), [echange[0], b]), echange[0]).verdict).toBe("impossible");
});

test("le studio applique la forçabilité du verdict et exclut toute référence introuvable", () => {
    expect(estForcable({ code: "conflit_salle" })).toBe(true);
    expect(estForcable({ code: "salle_requise", forceable: false })).toBe(false);
    expect(estForcable({ code: "introuvable" })).toBe(false);
});

test("un planificateur limité à une filière reçoit 403 s'il force une séance de sa filière", async () => {
    const planificateur = compte(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: 9 }]);
    const seance = { ...avant, updatedAt: new Date(maj), id_affectation: carte.seance.id, id_groupe: 8 };
    const contexte = {
        sequelize: { transaction: async (_options, executer) => executer({ LOCK: { UPDATE: "UPDATE" } }) },
        modeles: {
            Affectation: { primaryKeyAttribute: "id_affectation", findAll: async () => [seance] },
            Groupe: { findAll: async () => [{ get: () => ({ id_groupe: 8, id_filiere: 9 }) }] },
        },
    };
    const cartes = validerCartes({ cartes: [{ ...carte, forcer: true, justification: "Exception temporaire" }] });
    await expect(dansEtablissement(contexte, () => appliquerLot(cartes, planificateur)))
        .rejects.toMatchObject({ status: 403, code: "DROIT_REQUIS" });
});
