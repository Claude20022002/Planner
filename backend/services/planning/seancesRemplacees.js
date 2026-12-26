// Rôle : retirer d'un emploi du temps les séances annulées parce qu'une autre les remplace, et garder les vraies annulations.
import { literal } from "sequelize";
import { HistoriqueAffectation } from "../../models/index.js";

/**
 * Une régénération (deploiement.js) ou un changement de version (SnapshotService.js) annule en
 * masse les séances générées, sans historique : la nouvelle séance s'affichait à côté de l'ancienne,
 * « Annulée ». Une vraie annulation (à la main, imprévu, départ) passe par enregistrerSeance, qui
 * écrit toujours l'historique : elle reste visible.
 */

const HORS_COURS = ["annule", "a_reprogrammer"];
const estAnnulee = (s) => s.statut === "annule";

/** Parmi ces séances, celles que la dernière ligne d'historique laisse annulées (une seule requête). */
const annuleesParDecision = async (ids) => {
    const traces = await HistoriqueAffectation.findAll({
        where: { id_affectation: ids },
        // Le statut laissé, et non l'action : annuler une séance « à reprogrammer » s'écrit « modification ». literal() et non fn(), qui double le « $ »
        attributes: ["id_affectation", [literal("JSON_UNQUOTE(JSON_EXTRACT(nouveaux_donnees, '$.statut'))"), "statut"]],
        order: [["id_historique", "ASC"]],
        raw: true,
    });
    const dernier = new Map(traces.map((t) => [t.id_affectation, t.statut]));
    return new Set(ids.filter((id) => dernier.get(id) === "annule"));
};

/** Même enseignement, même date, même heure de début ; null sans enseignement : rien ne dit que c'est la même. */
const placeDe = (s) => s.id_enseignement ? `${s.id_enseignement}|${String(s.date_seance).slice(0, 10)}|${String(s.getDataValue("creneau")?.heure_debut).slice(0, 5)}` : null;

/**
 * À appeler après la version publiée : une régénération pas encore publiée laisse l'ancienne séance
 * active. Retire aussi une vraie annulation dont la place est reprise par une séance active du même
 * enseignement. Ne change aucune donnée.
 */
export const retirerRemplacees = async (seances) => {
    if (!seances.some(estAnnulee)) return seances;
    const generees = seances.filter((s) => estAnnulee(s) && s.is_generated).map((s) => s.id_affectation);
    const decidees = generees.length ? await annuleesParDecision(generees) : new Set();
    const reprises = new Set(seances.filter((s) => !HORS_COURS.includes(s.statut)).map(placeDe).filter(Boolean));
    return seances.filter((s) => !estAnnulee(s) || ((!s.is_generated || decidees.has(s.id_affectation)) && !reprises.has(placeDe(s))));
};
