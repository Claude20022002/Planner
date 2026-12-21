// Rôle : contrôler le catalogue fermé et les textes disponibles pour une explication EDT-03.
import { CATALOGUE_MOTIFS } from "../../services/generation/timefold/explications.js";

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
