import { texteAccepte } from "./correction.js";
import { nuageDeMots } from "./direct.js";

/**
 * Ce que la classe a réussi ou manqué, pour les types sans barres par choix (QJE-19, lot 2) :
 * association, texte à trous, zone sur image. Fonctions pures, sur les réponses gardées en base.
 * Rien ici ne porte le nom ni l'identifiant d'un étudiant.
 */

const ERREURS_MAX = 5;

/** Éléments à juger un par un : lignes d'une association, trous d'un texte. */
const ELEMENTS = {
    association: (d) => d.paires.map((p) => ({ id: p.id, juste: (choix) => choix === p.id })),
    texte_trous: (d) => d.trous.map((t) => ({ id: t.id, juste: (saisie) => texteAccepte(saisie, t.acceptees, d) })),
};

const parElement = (question, reponses) =>
    ELEMENTS[question.type]?.(question.donnees).map(({ id, juste }) => ({ id, justes: reponses.filter((r) => juste(r?.[id])).length })) ?? null;

/** Points posés sur l'image, à l'unité, triés par position : l'ordre d'arrivée n'est pas montré. */
const pointsPoses = (question, reponses) => {
    if (question.type !== "zone_image") return null;
    return reponses
        .filter((r) => Number.isFinite(r?.x) && Number.isFinite(r?.y))
        .map((r) => ({ x: Math.round(r.x), y: Math.round(r.y) }))
        .sort((a, b) => a.x - b.x || a.y - b.y);
};

/**
 * Détail montré à la correction et dans les résultats ; null pour un type qui n'est pas concerné.
 * @returns {{ par_element: { id: string, justes: number }[] | null, points: { x: number, y: number }[] | null }}
 */
export const detailDirect = (question, reponses) => ({ par_element: parElement(question, reponses), points: pointsPoses(question, reponses) });

/**
 * Textes faux les plus fréquents de chaque trou, pour les résultats de l'enseignant seulement :
 * jamais au tableau ni sur un téléphone d'étudiant.
 * @returns {{ id: string, textes: { texte: string, nombre: number }[] }[] | null}
 */
export const erreursFrequentes = (question, reponses) => {
    if (question.type !== "texte_trous") return null;
    return ELEMENTS.texte_trous(question.donnees).map(({ id, juste }) => ({ id, textes: nuageDeMots(reponses.map((r) => r?.[id]).filter((texte) => !juste(texte)), ERREURS_MAX) }));
};
