/**
 * La feuille imprimée montre les questions et cache la correction (EP-18, M-2a).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { contenuFeuille } from "../../../../shared/quiz/studio/feuille.js";
import { htmlFeuille } from "./feuilleQuiz.js";

const SECRET = "reponse-secrete-ne-pas-imprimer";

test("un choix unique liste les options et oublie laquelle est bonne", () => {
    const feuille = contenuFeuille({
        type: "choix_unique",
        enonce: "Quelle commande liste les fichiers ?",
        points: 1,
        explication: SECRET,
        donnees: { options: [{ id: "o1", texte: "pwd" }, { id: "o2", texte: "ls" }], bonne: "o2" },
    }, () => 0.99);
    const brut = JSON.stringify(feuille);
    assert.deepEqual(feuille.choix, ["pwd", "ls"]);
    assert.equal(brut.includes(SECRET), false);
    assert.equal(brut.includes("bonne"), false);
});

test("une réponse courte ne montre pas les mots acceptés", () => {
    const brut = JSON.stringify(contenuFeuille({
        type: "reponse_courte",
        enonce: "Nommez la commande.",
        points: 2,
        donnees: { acceptees: [SECRET], casse: false },
    }));
    assert.equal(brut.includes(SECRET), false);
    assert.equal(brut.includes("ligne"), true);
});

test("un texte à trous montre les pointillés et cache les mots acceptés", () => {
    const feuille = contenuFeuille({
        type: "texte_trous",
        enonce: "Complétez.",
        points: 1,
        explication: SECRET,
        donnees: { texte: "La commande {{1}} liste.", trous: [{ id: "1", acceptees: [SECRET] }] },
    });
    assert.equal(feuille.texte.includes("________"), true);
    assert.equal(JSON.stringify(feuille).includes(SECRET), false);
});

/** Deux tirages : ni l'ordre juste, ni son inverse (Fisher-Yates sur trois éléments). */
const aleatoireFixe = () => {
    const suite = [0.5, 0];
    let i = 0;
    return () => (i < suite.length ? suite[i++] : 0);
};

const niJusteNiInverse = (imprime, juste) => {
    assert.notDeepEqual(imprime, juste);
    assert.notDeepEqual(imprime, [...juste].reverse());
};

test("la colonne de droite n'est ni la solution ni son inverse", () => {
    const juste = ["cat", "dog", "bird"];
    const feuille = contenuFeuille({
        type: "association",
        enonce: "Reliez.",
        points: 1,
        donnees: {
            paires: [
                { id: "p1", gauche: "chat", droite: "cat" },
                { id: "p2", gauche: "chien", droite: "dog" },
                { id: "p3", gauche: "oiseau", droite: "bird" },
            ],
            distracteurs: [],
        },
    }, aleatoireFixe());
    assert.deepEqual(feuille.gauches, ["chat", "chien", "oiseau"]);
    niJusteNiInverse(feuille.droites, juste);
});

test("l'ordre imprimé n'est ni l'ordre juste ni son inverse", () => {
    const juste = ["un", "deux", "trois"];
    const feuille = contenuFeuille({
        type: "ordre",
        enonce: "Remettez dans l'ordre.",
        points: 1,
        donnees: { elements: [{ id: "e1", texte: "un" }, { id: "e2", texte: "deux" }, { id: "e3", texte: "trois" }] },
    }, aleatoireFixe());
    niJusteNiInverse(feuille.elements, juste);
});

test("le HTML de la feuille ne contient pas la correction", () => {
    const html = htmlFeuille({
        titre: "Contrôle",
        questions: [{
            type: "numerique",
            enonce: "Combien ?",
            points: 1,
            explication: SECRET,
            donnees: { valeur: 42, tolerance: 0, unite: "m" },
        }],
    }, {
        langue: "fr", nom: "Nom", vrai: "Vrai", faux: "Faux", nombre: (n) => `Cochez ${n}`,
        ligne: "Réponse", ordre: "Numérotez", associer: "Reliez", image: "Marquez", points: (n) => `${n} pt`,
    });
    assert.equal(html.includes("Combien ?"), true);
    assert.equal(html.includes(SECRET), false);
    assert.equal(html.includes("42"), false);
    assert.equal(html.includes("(m)"), true);
});

test("une question avec média porte la mention, sans l'image", () => {
    const question = {
        type: "choix_unique",
        enonce: "Que montre l'image ?",
        points: 1,
        id_media: 7,
        explication: SECRET,
        donnees: { options: [{ id: "o1", texte: "pwd" }, { id: "o2", texte: "ls" }], bonne: "o2" },
    };
    const feuille = contenuFeuille(question, () => 0.99);
    assert.equal(feuille.media, true);
    assert.equal(JSON.stringify(feuille).includes(SECRET), false);
    const html = htmlFeuille({ titre: "Contrôle", questions: [question] }, {
        langue: "fr", nom: "Nom", vrai: "Vrai", faux: "Faux", nombre: (n) => `Cochez ${n}`,
        ligne: "Réponse", ordre: "Numérotez", associer: "Reliez", image: "Marquez",
        media: "Média montré en classe", points: (n) => `${n} pt`,
    }, () => 0.99);
    assert.equal(html.includes("Média montré en classe"), true);
    assert.equal(html.includes("<img"), false);
    assert.equal(html.includes(SECRET), false);
    assert.equal(html.includes("bonne"), false);
});
