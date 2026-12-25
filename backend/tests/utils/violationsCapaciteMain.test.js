/** Parité à marge nulle. Les mêmes assertions sont rejouées avec affectationRules.js de main. */
import { validerAffectation } from "../../services/planning/affectationRules.js";

const date = "2035-01-01";
const seance = { date_seance: date, id_creneau: 1, id_groupe: 2, id_salle: 3, id_cours: 4, id_user_enseignant: 5 };
const creneau = { id_creneau: 1, heure_debut: "09:00", heure_fin: "10:00", jour_semaine: "lundi", regime: "initiale" };
const salle = { id_salle: 3, nom_salle: "Salle A", capacite: 40, disponible: false };
const evenement = { id_evenement: 10, titre: "Jour bloqué", portee: "etablissement" };

const cacheDe = (effectif, marge = { active: false }) => new Map([
    ["creneau|1", creneau],
    [`effectif|1|${date}`, creneau],
    ["groupe|2", { id_groupe: 2, effectif }],
    ["salle|3", salle],
    ["cours|4", { id_cours: 4 }],
    ["lies|2", [2]],
    ["lignees|2", [{ feuille: 2, lignee: [2] }]],
    ["enseignants|5", [{ id_user: 5, prenom: "Prénom", nom: "Nom" }]],
    [`plages|${date}`, []],
    [`margeSalle|${date}`, marge],
    [`duJour|${date}`, []],
    [`horsCours|${date}`, []],
    ["parametre|max_heures_jour_groupe", 8],
    ["parametre|max_heures_jour_enseignant", 8],
    [`evenements|${date}`, [evenement]],
    ["fiche|5", { statut: "permanent" }],
    ["declarations|5", [{ id_creneau: 1, date_debut: date, date_fin: date, preference: "eviter" }]],
]);

const salleIndisponible = { code: "salle_indisponible", bloquant: true, message: "La salle Salle A est hors service" };
const dateBloquee = { code: "evenement", bloquant: true, message: "Jour bloqué", id_evenement: 10 };
const voeu = { code: "voeu_eviter", bloquant: false, message: "Prénom Nom préfère éviter ce créneau", id_user: 5 };

test.each([
    [40, []],
    [41, [{ code: "capacite", bloquant: true, message: "41 étudiants pour 40 places en Salle A" }]],
])("à marge nulle, toutes les violations de main sont égales pour un effectif de %i", async (effectif, capacite) => {
    expect(await validerAffectation(seance, { cache: cacheDe(effectif) })).toEqual({
        violations: [salleIndisponible, ...capacite, dateBloquee, voeu],
        bloquant: true,
    });
});

test.each([
    [40, []],
    [41, [{ code: "marge_capacite", bloquant: false, message: "Salle A : 1 place de trop (2 %).", id_salle: 3, nom_salle: "Salle A", exces: 1, exces_pct: 2 }]],
    [42, [{ code: "capacite", bloquant: true, message: "42 étudiants pour 41 places en Salle A" }]],
])("marge active, liste exacte des violations pour un effectif de %i", async (effectif, capacite) => {
    const cache = cacheDe(effectif, { active: true });
    cache.set("salle|3", { ...salle, marge_places: 1 });
    const { violations } = await validerAffectation(seance, { cache });
    expect(violations).toEqual([salleIndisponible, ...capacite, dateBloquee, voeu]);
});

test("le déploiement peut lire la preuve de capacité et conserve les mêmes violations", async () => {
    const { violations } = await validerAffectation(seance, { cache: cacheDe(41), avecPreuves: true });
    expect(violations.map((v) => v.code)).toEqual(["salle_indisponible", "capacite", "evenement", "voeu_eviter"]);
    expect(violations.find((v) => v.code === "capacite").preuve).toEqual({
        cibles: [{ type: "salle", id: 3, libelle: "Salle A" }], effectif: 41, limite: 40,
    });
});
