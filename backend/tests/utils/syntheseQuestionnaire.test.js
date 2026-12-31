import { resumer, SEUIL_ANONYMAT } from "../../services/studio/syntheseQuestionnaire.js";

/** QJE-14c, § 4.4 : calcul de la synthèse et seuils d'anonymat, sans base. */

const OPTIONS = [{ id: "o1", texte: "Oui" }, { id: "o2", texte: "Non" }];
const LIGNES = [{ id: "l1", texte: "Salle" }, { id: "l2", texte: "Matériel" }];
const COLONNES = [{ id: "c1", texte: "Bien" }, { id: "c2", texte: "Mal" }];
const question = (id_question, type, donnees) => ({ id_question, type, enonce: `Question ${id_question}`, donnees });
const questions = [
    question(1, "choix_unique", { options: OPTIONS }),
    question(2, "choix_multiple", { options: OPTIONS }),
    question(3, "echelle_lineaire", { minimum: 0, maximum: 2, libelle_min: "Peu", libelle_max: "Très" }),
    question(4, "grille_choix", { lignes: LIGNES, colonnes: COLONNES }),
    question(5, "numerique", { unite: "h" }),
];
const reponses = [
    { 1: "o1", 2: ["o1", "o2"], 3: 0, 4: { l1: "c1", l2: "c2" }, 5: 10 },
    { 1: "o1", 2: ["o1"], 3: 2, 4: { l1: "c1", l2: "c2" }, 5: 2 },
    { 1: "o2", 2: ["o2"], 3: 2, 4: { l1: "c2", l2: "c2" }, 5: 2 },
    { 1: "o1", 3: 2, 4: { l1: "c1", l2: "c1" }, 5: 5 },
];
const synthese = (options) => resumer({ questions, anonyme: true, ouverte: false, reponses, ...options });
const de = (resultat, id) => resultat.questions.find((q) => q.id_question === id);

test("un nombre par option, note, ligne et colonne ; minimum, médiane et maximum", () => {
    const s = synthese();
    expect(s).toMatchObject({ reponses: 4, etat: "visible" });
    expect(de(s, 1)).toEqual({ id_question: 1, type: "choix_unique", enonce: "Question 1", etat: "visible", reponses: 4, options: [{ id: "o1", texte: "Oui", nombre: 3 }, { id: "o2", texte: "Non", nombre: 1 }] });
    expect(de(s, 2)).toMatchObject({ reponses: 3, options: [{ nombre: 2 }, { nombre: 2 }] });
    expect(de(s, 3)).toMatchObject({ libelle_min: "Peu", notes: [{ note: 0, nombre: 1 }, { note: 1, nombre: 0 }, { note: 2, nombre: 3 }] });
    expect(de(s, 4).lignes[0]).toMatchObject({ id: "l1", etat: "visible", colonnes: [{ id: "c1", nombre: 3 }, { id: "c2", nombre: 1 }] });
    expect(de(s, 5)).toMatchObject({ unite: "h", minimum: 2, mediane: 3.5, maximum: 10, valeurs: [{ valeur: 2, nombre: 2 }, { valeur: 5, nombre: 1 }, { valeur: 10, nombre: 1 }] });
});

test("anonyme : rien avant la fermeture ni sous le seuil, hors le nombre de réponses", () => {
    expect(synthese({ ouverte: true })).toEqual({ reponses: 4, etat: "apres_fermeture" });
    expect(synthese({ reponses: reponses.slice(0, SEUIL_ANONYMAT - 1) })).toEqual({ reponses: 2, etat: "pas_assez" });
    expect(synthese({ reponses: reponses.slice(0, SEUIL_ANONYMAT) }).etat).toBe("visible");
});

test("anonyme : une question à une ou deux réponses n'a aucun chiffre", () => {
    const s = synthese({ reponses: [...reponses.slice(0, 2), {}, {}] });
    for (const q of s.questions) expect(q).toEqual({ id_question: q.id_question, type: q.type, enonce: q.enonce, etat: "pas_assez" });
    // Aucune réponse ne désigne personne : zéro peut s'afficher
    expect(de(synthese({ reponses: [{}, {}, {}] }), 1)).toMatchObject({ etat: "visible", reponses: 0 });
});

test("anonyme : le seuil vaut aussi pour une ligne de grille", () => {
    const partielle = [{ 4: { l1: "c1", l2: "c1" } }, { 4: { l1: "c1" } }, { 4: { l1: "c2" } }];
    const [salle, materiel] = de(synthese({ reponses: partielle }), 4).lignes;
    expect(salle.etat).toBe("visible");
    expect(materiel).toEqual({ id: "l2", texte: "Matériel", etat: "pas_assez" });
});

test("nominatif : lisible aussitôt, sans seuil, avec les textes mais sans nom", () => {
    const texte = question(6, "reponse_libre", {});
    const s = resumer({ questions: [questions[0], texte], anonyme: false, ouverte: true, reponses: [{ 1: "o1", 6: "Plus d'exercices" }] });
    expect(s).toMatchObject({ reponses: 1, etat: "visible" });
    expect(de(s, 1).options[0].nombre).toBe(1);
    expect(de(s, 6)).toEqual({ id_question: 6, type: "reponse_libre", enonce: "Question 6", etat: "visible", reponses: 1, textes: ["Plus d'exercices"] });
    // Un texte ne sort jamais en anonyme, même si une question rédigée s'y trouvait
    expect(de(resumer({ questions: [texte], anonyme: true, ouverte: false, reponses: [{ 6: "a" }, { 6: "b" }, { 6: "c" }] }), 6).textes).toEqual([]);
});
