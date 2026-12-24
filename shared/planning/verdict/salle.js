/**
 * Règles de la salle d'une séance (EDT-09) : hors service, capacité et sa marge (MOT-14), type de
 * salle et équipements demandés par la composante, salle inutile en distanciel, salle requise en
 * présentiel. Fonction pure.
 */

/**
 * @param {object} c salle ({ id_salle, disponible, capacite_max, type_salle, equipements }) ou null,
 *   capacite (évaluation de la salle pour l'effectif : { limite, admis, exces, exces_pct }),
 *   effectif, composante ({ type, type_salle_requis, equipements_requis, modalite }) ou null
 */
export const reglesSalle = ({ salle, capacite, effectif, composante }) => {
    const violations = [];
    if (!salle) {
        if (!composante || composante.modalite === "presentiel") violations.push({ code: "salle_requise", bloquant: true });
        return violations;
    }
    if (salle.disponible === false) violations.push({ code: "salle_indisponible", bloquant: true });
    const { limite, admis, exces, exces_pct } = capacite;
    if (!admis) {
        violations.push({
            code: "capacite",
            bloquant: true,
            ...(salle.capacite_max != null && effectif > salle.capacite_max && { forceable: false }),
            faits: { effectif, limite },
        });
    } else if (exces > 0) {
        violations.push({ code: "marge_capacite", bloquant: false, id_salle: salle.id_salle, exces, exces_pct });
    }
    if (composante?.type_salle_requis && salle.type_salle !== composante.type_salle_requis) {
        violations.push({
            code: "type_salle",
            bloquant: true,
            faits: { typeComposante: composante.type, typeRequis: composante.type_salle_requis, typeSalle: salle.type_salle },
        });
    }
    const manquants = (composante?.equipements_requis ?? []).filter((e) => !(salle.equipements ?? []).includes(e));
    if (manquants.length) violations.push({ code: "equipements", bloquant: true, faits: { equipementsManquants: manquants } });
    if (composante?.modalite === "distanciel") violations.push({ code: "salle_distanciel", bloquant: false });
    return violations;
};
