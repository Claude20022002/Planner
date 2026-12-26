import { Affectation, Cours, DemandeReport } from "../../models/index.js";
import { avisAReprogrammer } from "./avisHoraire.js";
import { ErreurMetier } from "./enseignements.js";
import { STATUTS_SEANCE_ACTIFS } from "./occupations.js";
import { reporterPlusTard } from "./reportPlusTard.js";
import { enregistrerSeance, verifierSeance } from "./seances.js";

/**
 * Traitement des conflits d'une période saisonnière confirmée (EDT-02, plan § 4 ; réponse 15 :
 * avant la confirmation, l'aperçu est en lecture seule). La proposition s'applique par la route
 * de déplacement existante ; ce fichier fait les deux autres choix :
 * - « à reprogrammer » par lot (question 8, décision du coordinateur ; questions 16 et 17) : une demande
 *   de report créée par l'administration, motif « Horaire saisonnier », puis le circuit R-1 sans avis
 *   par séance ; un avis par personne pour tout le lot ;
 * - « garder » (question 18) : la séance est revérifiée aux heures de la période et enregistrée par un
 *   forçage justifié, tracé dans l'historique, comme tout forçage (EP-14).
 */

export const MOTIF_SAISONNIER = "Horaire saisonnier";
// Une demande en cours bloque une nouvelle demande sur la même séance (comme demandeReportController.js)
const DEMANDES_EN_COURS = ["en_attente", "a_confirmer", "a_reprogrammer"];
const HORS_PERIODE = "Cette séance n'a pas lieu pendant la période.";

const exigerConfirmee = (evenement) => {
    if (!evenement.date_confirmee) throw new ErreurMetier("Confirmez d'abord la période : avant, son aperçu est en lecture seule.", 400);
};
/** Pourquoi la séance ne peut pas être traitée dans cette période, ou null. */
const horsDeLaPeriode = (seance, evenement) => {
    if (!seance || seance.date_seance < evenement.date_debut || seance.date_seance > evenement.date_fin) return HORS_PERIODE;
    return STATUTS_SEANCE_ACTIFS.includes(seance.statut) ? null : "Cette séance n'est plus active : elle est déjà reportée ou à reprogrammer.";
};

/** Met une séance « à reprogrammer » ; rend la raison du refus, ou null. Sa demande est retirée si le report échoue. */
const reporterUne = async (seance, user) => {
    if (await DemandeReport.findOne({ where: { id_affectation: seance.id_affectation, statut_demande: DEMANDES_EN_COURS } })) {
        return "Une demande de report est déjà en cours pour cette séance.";
    }
    // Question 17 : la date de la séance tient lieu de nouvelle date jusqu'à ce que l'administration la fixe
    const demande = await DemandeReport.create({
        motif: MOTIF_SAISONNIER,
        nouvelle_date: seance.date_seance,
        id_user_enseignant: seance.id_user_enseignant,
        statut_demande: "en_attente",
        date_seance_origine: seance.date_seance,
        id_creneau_origine: seance.id_creneau,
        id_affectation: seance.id_affectation,
    });
    try {
        await reporterPlusTard(demande, user, { avis: false });
        return null;
    } catch (error) {
        await demande.destroy();
        if (error instanceof ErreurMetier) return error.message;
        throw error;
    }
};

/**
 * Lot « à reprogrammer » : chaque séance de la période, active et sans demande en cours, passe « à
 * reprogrammer ». Rend { reprogrammees: [id_affectation], refus: [{ id_affectation, raison }], avis }.
 */
export const mettreAReprogrammer = async (evenement, ids, user) => {
    exigerConfirmee(evenement);
    const liste = [...new Set((Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger))];
    if (!liste.length) throw new ErreurMetier("Choisissez au moins une séance à reprogrammer.", 400);

    const reprogrammees = [];
    const refus = [];
    for (const id of liste) {
        const seance = await Affectation.findByPk(id, { include: [{ model: Cours, as: "cours", attributes: ["nom_cours"] }] });
        const raison = horsDeLaPeriode(seance, evenement) ?? (await reporterUne(seance, user));
        if (raison) refus.push({ id_affectation: id, raison });
        else reprogrammees.push({ id_affectation: id, id_user_enseignant: seance.id_user_enseignant, id_groupe: seance.id_groupe, cours: seance.cours?.nom_cours ?? null, date: seance.date_seance });
    }
    const avis = await avisAReprogrammer(evenement, reprogrammees);
    return { reprogrammees: reprogrammees.map((s) => s.id_affectation), refus, avis };
};

/** « Garder » une séance en conflit : forçage justifié, tracé ; refusé si elle n'enfreint plus aucune règle. */
export const garderSeance = async (evenement, idAffectation, justification, user) => {
    exigerConfirmee(evenement);
    if (!String(justification ?? "").trim()) throw new ErreurMetier("Indiquez pourquoi la séance est gardée malgré le conflit.", 400);
    const seance = await Affectation.findByPk(Number(idAffectation));
    const hors = horsDeLaPeriode(seance, evenement);
    if (hors) throw new ErreurMetier(hors, 400);
    const { violations } = await verifierSeance(seance.get({ plain: true }));
    if (!violations.some((v) => v.bloquant)) throw new ErreurMetier("Cette séance n'enfreint plus aucune règle : il n'y a rien à garder.", 400);
    const { affectation, violations: forcees } = await enregistrerSeance({ id: seance.id_affectation, donnees: {}, user, forcer: true, justification, revalider: true });
    return { id_affectation: affectation.id_affectation, violations: forcees.filter((v) => v.bloquant) };
};
