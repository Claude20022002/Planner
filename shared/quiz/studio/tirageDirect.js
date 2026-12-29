import { melanger, vueEtudiant } from "./vueEtudiant.js";

/**
 * Tirage d'une question du quiz en direct (QJE-19, lot 2). Fonctions pures.
 *
 * Au lancement, le serveur tire une fois l'ordre d'affichage et le garde avec la copie de la question
 * (`question.tirage`) : le tableau et les téléphones montrent tous la même chose. Les éléments à
 * placer portent un repère propre à la partie (« r1 », « r2 »…, leur rang d'affichage). La base garde
 * les réponses avec les identifiants de la question : on traduit à l'arrivée, puis à l'affichage.
 *
 * Une question sans tirage (partie lancée avant, ou type qui n'en a pas besoin) passe telle quelle.
 *
 * Un quiz fait seul suit la même règle avec le tirage de chaque copie (`ordre.options`, vueEtudiant.js).
 */

const repere = (rang) => `r${rang + 1}`;
const rangDe = (r) => Number(String(r).slice(1)) - 1;
const pareil = (a, b) => a.every((e, i) => e === b[i]);

/**
 * Mélange qui évite l'ordre d'origine à partir de trois éléments. À deux, il n'existe qu'un autre
 * ordre : l'imposer le rendrait prévisible, le tirage reste donc libre.
 */
const tirer = (liste, aleatoire) => {
    let tire = melanger(liste, aleatoire);
    if (liste.length < 3) return tire;
    for (let essai = 0; essai < 5 && pareil(tire, liste); essai += 1) tire = melanger(liste, aleatoire);
    return pareil(tire, liste) ? [...liste.slice(1), liste[0]] : tire;
};

const TIRAGES = {
    association: (d, aleatoire) => ({ droites: tirer([...d.paires.map((p) => p.id), ...d.distracteurs.map((_, i) => `d${i + 1}`)], aleatoire) }),
    ordre: (d, aleatoire) => ({ elements: tirer(d.elements.map((e) => e.id), aleatoire) }),
    texte_trous: (d, aleatoire) => ({ trous: Object.fromEntries(d.trous.filter((t) => t.options).map((t) => [t.id, tirer(t.options, aleatoire)])) }),
};

/** Copie de la question avec son tirage ; la question elle-même si son type n'en demande pas. */
export const avecTirage = (question, aleatoire = Math.random) => {
    const tirage = TIRAGES[question.type]?.(question.donnees, aleatoire);
    return tirage ? { ...question, tirage } : question;
};

/**
 * Question telle que le tableau et les téléphones la reçoivent, avec les repères de la partie.
 * @param {{ corrigee?: boolean }} options `corrigee` : une remise en ordre s'affiche dans l'ordre attendu
 */
export const montrerQuestion = (question, { corrigee = false } = {}) => {
    const { tirage } = question;
    const vue = vueEtudiant(question, tirage ?? {});
    if (tirage?.droites) return { ...vue, droites: vue.droites.map((e) => ({ ...e, id: repere(tirage.droites.indexOf(e.id)) })) };
    if (!tirage?.elements) return vue;
    const elements = corrigee ? question.donnees.elements : vue.elements;
    return { ...vue, elements: elements.map((e) => ({ ...e, id: repere(tirage.elements.indexOf(e.id)) })) };
};

/** Applique `traduire` à chaque élément placé d'une réponse ; les autres types ne changent pas. */
const convertir = (question, reponse, traduire) => {
    const { tirage } = question;
    if (reponse === null || reponse === undefined) return reponse;
    if (tirage?.elements) return reponse.map((id) => traduire(tirage.elements, id));
    if (tirage?.droites) return Object.fromEntries(Object.entries(reponse).map(([gauche, id]) => [gauche, traduire(tirage.droites, id)]));
    return reponse;
};

/** Réponse reçue (repères de la partie) → réponse à corriger et à garder. Sa forme est déjà contrôlée. */
export const traduireReponse = (question, reponse) => convertir(question, reponse, (tires, r) => tires[rangDe(r)]);

/** Réponse gardée, ou bonne réponse → la même, avec les repères de la partie. */
export const montrerReponse = (question, reponse) => convertir(question, reponse, (tires, id) => repere(tires.indexOf(id)));
