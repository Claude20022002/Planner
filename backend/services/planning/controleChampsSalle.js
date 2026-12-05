/** Bornes de marge_places et de capacite_max à la fiche et à l'import (MOT-14). Absent : on ne touche pas. Vide : null. */
import { pick } from "../../utils/validationHelper.js";
import { normaliserTypeSalle } from "../../config/referentiel.js";

const CHAMPS = ["nom_salle", "type_salle", "capacite", "capacite_examen", "id_campus", "etage", "equipements", "reservable_par", "disponible"];

const entierOuVide = (valeur, min) => {
    if (valeur === undefined) return { absent: true };
    if (valeur === null || valeur === "") return { valeur: null };
    const texte = String(typeof valeur === "number" ? valeur : String(valeur).trim());
    if (!/^-?\d+$/.test(texte) || Number(texte) < min) return { erreur: true };
    return { valeur: Number(texte) };
};

/** Problèmes des deux champs, et les clés à écrire. Une colonne absente n'est pas dans `data`. */
export const problemesMarge = (ligne) => {
    const problemes = [];
    const data = {};
    const places = entierOuVide(ligne.marge_places, 0);
    if (!places.absent) {
        if (places.erreur) problemes.push("marge_places doit être un entier positif ou nul, ou vide");
        else data.marge_places = places.valeur;
    }
    const plafond = entierOuVide(ligne.capacite_max, 1);
    if (!plafond.absent) {
        if (plafond.erreur) problemes.push("capacite_max doit être un entier supérieur ou égal à 1, ou vide");
        else data.capacite_max = plafond.valeur;
    }
    return { problemes, data };
};

/** Liste d'équipements à partir d'un tableau ou d'un texte « a, b ; c ». */
export const normaliserEquipements = (valeur) => {
    if (valeur === undefined) return undefined;
    if (valeur === null || valeur === "") return [];
    const liste = Array.isArray(valeur) ? valeur : String(valeur).split(/[,;]/);
    return [...new Set(liste.map((item) => String(item).trim()).filter(Boolean))];
};

/** Corps d'une salle prêt à enregistrer, ou une erreur de borne sur les deux champs de marge. */
export const preparerCorpsSalle = (body) => {
    const { problemes, data: marge } = problemesMarge(body);
    if (problemes.length) return { erreur: problemes.join(" ; ") };
    const data = { ...pick(body, CHAMPS), ...marge };
    if (data.type_salle !== undefined) data.type_salle = normaliserTypeSalle(data.type_salle);
    if (data.equipements !== undefined) data.equipements = normaliserEquipements(data.equipements);
    if (typeof data.nom_salle === "string") data.nom_salle = data.nom_salle.trim();
    return { data };
};
