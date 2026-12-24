// Rôle : contrôler le catalogue fermé et les textes disponibles pour une explication EDT-03.
import { readFileSync } from "node:fs";
import { Linter } from "eslint";
import { CATALOGUE_MOTIFS } from "../../services/generation/timefold/explications.js";
import { plagesDeLaSeance } from "../../services/moteur/contraintes/plagesDeLaSeance.js";

const codes = [
    "requiert_manquant", "borne_depassee", "exclusion_mutuelle", "place_insuffisante",
    "sans_enseignant", "sans_groupe", "aucune_salle", "aucun_creneau",
    "salles_insuffisantes", "enseignant_surcharge", "groupe_surcharge", "doubles_insuffisantes",
    "plafond_hebdomadaire", "disponibilites_insuffisantes", "conflit_salle", "conflit_enseignant",
    "conflit_groupe", "capacite", "type_salle", "equipements",
    "salle_requise", "grille_regime", "creneaux_consecutifs", "enseignant_indisponible",
    "max_heures_groupe", "max_heures_enseignant", "trajet_campus", "plage_interdite",
    "plafond_par_jour", "repartition", "ensemble_ou_separe", "evenement",
    "date_passee", "jour_creneau", "salle_indisponible", "introuvable",
    "placement_a_verifier", "motif_non_etabli",
];

test("les 38 codes du plan forment un catalogue fermé", () => {
    expect(Object.keys(CATALOGUE_MOTIFS).sort()).toEqual([...codes].sort());
});

test("une même clé d'action garde le même texte", () => {
    const parCle = new Map();
    for (const { solution } of Object.values(CATALOGUE_MOTIFS)) {
        if (parCle.has(solution.cle)) expect(solution).toEqual(parCle.get(solution.cle));
        parCle.set(solution.cle, solution);
    }
});

test.each(codes)("%s possède une règle et une action en français et en anglais", (code) => {
    const { libelle, solution } = CATALOGUE_MOTIFS[code];
    expect(libelle).toEqual({ fr: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) });
    expect(solution.cle).toMatch(/^[a-z_]+$/);
    expect(solution.fr).toMatch(/\S/);
    expect(solution.en).toMatch(/\S/);
});

test("chaque code bloquant que peut émettre validerAffectation est dans le catalogue bilingue", async () => {
    const bloquants = new Set();
    let gabarits = [];
    const relever = {
        create: () => ({
            "CallExpression[callee.name='signaler']"(appel) {
                const [code, , , niveau] = appel.arguments;
                if (niveau?.type === "Literal" && niveau.value === false) return;
                // Ce relais est couvert ci-dessous en appelant plagesDeLaSeance.
                if (code.type === "MemberExpression" && code.object.name === "p" && code.property.name === "code"
                    && niveau?.object?.name === "p" && niveau.property?.name === "bloquant") return;
                expect(code.value).toEqual(expect.any(String));
                bloquants.add(code.value);
            },
            "ObjectExpression"(objet) {
                const propriete = (nom) => objet.properties.find((p) => p.key?.name === nom || p.key?.value === nom)?.value;
                const code = propriete("code");
                if (code && propriete("bloquant")?.value === true) {
                    expect(code.value).toEqual(expect.any(String));
                    bloquants.add(code.value);
                }
            },
            "VariableDeclarator[id.name='PLAGES']"(declaration) {
                gabarits = declaration.init.elements.map((e) => e.value);
            },
        }),
    };
    const linter = new Linter();
    // Depuis EDT-09 (lot D1), les règles de validerAffectation sont dans le verdict partagé ; depuis E2, les plages aussi
    const verdict = ["calendrier", "salle", "conflits", "charges", "regles", "plages"].map((f) => `../../../shared/planning/verdict/${f}.js`);
    const services = ["planning/affectationRules.js", "planning/violationsAffectation.js", "moteur/contraintes/plagesDeLaSeance.js"].map((m) => `../../services/${m}`);
    for (const module of [...services, ...verdict]) {
        const source = readFileSync(new URL(module, import.meta.url), "utf8");
        expect(linter.verify(source, { plugins: { edt: { rules: { relever } } }, rules: { "edt/relever": "error" } })).toEqual([]);
    }
    const creneau = { heure_debut: "09:00", heure_fin: "10:00" };
    const contraintes = gabarits.map((gabarit, i) => ({
        gabarit, id_contrainte: i + 1, cibles: [{ type: "salle", id: 1 }],
        parametres: { jours: ["lundi"], debut: "09:00", fin: "10:00" },
    }));
    const plages = await plagesDeLaSeance({ creneau, jour: "lundi", idSalle: 1 }, {
        lu: (cle) => cle.startsWith("plages|") ? contraintes : new Map(),
    });
    for (const { code, bloquant } of plages) if (bloquant) bloquants.add(code);
    expect([...bloquants]).toEqual(expect.arrayContaining(["introuvable", "conflit_salle", "plage_interdite"]));
    for (const code of bloquants) {
        expect(Object.hasOwn(CATALOGUE_MOTIFS, code)).toBe(true);
        expect(CATALOGUE_MOTIFS[code]).toMatchObject({
            libelle: { fr: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) },
            solution: { fr: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) },
        });
    }
});
