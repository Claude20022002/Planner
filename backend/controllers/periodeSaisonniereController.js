import { Evenement } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { apercuHoraire, confirmerHoraire, propositionHoraire } from "../services/planning/apercuHoraire.js";
import { avisConfirmation } from "../services/planning/avisHoraire.js";
import { estSaisonnier, retirerPeriode } from "../services/planning/periodesSaisonnieres.js";
import { garderSeance, mettreAReprogrammer } from "../services/planning/traitementHoraire.js";
import { planification } from "../utils/erreursPlanning.js";

/**
 * Périodes saisonnières du calendrier (EDT-02) : aperçu des effets d'une période, confirmation
 * (seule une période confirmée change les heures) et suppression, chacune avec son avis ; après la
 * confirmation, traitement des conflits (« à reprogrammer » par lot, « garder »). Réservé à
 * l'administration (routes). Les autres événements gardent leur contrôleur (evenementController.js).
 */

const introuvable = (res, id) => res.status(404).json({ message: "Événement non trouvé", error: `Aucun événement avec l'ID ${id}` });
const pasSaisonniere = (res) => res.status(400).json({ message: "Erreur de validation", error: "Cet événement ne change pas les horaires : il n'a pas d'aperçu." });

/** La période saisonnière de la route, ou null après avoir répondu 404 ou 400. */
const periodeDeLaRoute = async (req, res) => {
    const evenement = await Evenement.findByPk(req.params.id);
    if (!evenement) introuvable(res, req.params.id);
    else if (!estSaisonnier(evenement.type_evenement)) pasSaisonniere(res);
    else return evenement;
    return null;
};

/** Passe la main au gestionnaire d'une période saisonnière, ou à la route suivante pour un autre événement. */
export const siPeriodeSaisonniere = (gestionnaire) =>
    asyncHandler(async (req, res, next) => {
        const evenement = await Evenement.findByPk(req.params.id);
        if (!evenement || !estSaisonnier(evenement.type_evenement)) return next();
        req.evenement = evenement;
        return gestionnaire(req, res, next);
    });

// 🔍 Ce que la période changerait (ou change, si elle est confirmée) : séances, sans correspondance, conflits
export const apercuPeriode = asyncHandler(async (req, res) => {
    const evenement = await periodeDeLaRoute(req, res);
    if (evenement) res.json(await apercuHoraire(evenement.id_evenement));
});

// 💡 Une place pour une séance en conflit, le même jour, aux heures de la période (à la demande)
export const propositionPeriode = asyncHandler(async (req, res) => {
    const evenement = await periodeDeLaRoute(req, res);
    if (!evenement) return;
    const resultat = await propositionHoraire(evenement.id_evenement, Number(req.query.id_affectation));
    if (!resultat) return res.status(400).json({ message: "Erreur de validation", error: "Cette séance n'a pas lieu pendant la période." });
    res.json(resultat);
});

// ✔️ Confirmer une période : ses heures s'appliquent, publiés compris
export const confirmerPeriode = async (req, res) => {
    const { evenement } = req;
    const dateDebut = req.body.date_debut ?? evenement.date_debut;
    const dateFin = req.body.date_fin ?? evenement.date_fin;
    if (dateDebut !== evenement.date_debut || dateFin !== evenement.date_fin) {
        return res.status(400).json({
            message: "Erreur de validation",
            error: "Pour changer les dates d'une période saisonnière, modifiez la période, puis voyez son aperçu avant de la confirmer.",
        });
    }
    if (evenement.date_confirmee) {
        return res.status(409).json({ message: "Période déjà confirmée", error: "Cette période est déjà confirmée : son aperçu reste consultable." });
    }
    const resultat = await confirmerHoraire(evenement.id_evenement);
    const avis = await avisConfirmation(resultat.evenement, resultat.apercu.seances_changees);
    res.json({ message: "Période confirmée", decale: false, ...resultat, avis });
};

// 🗑️ Supprimer une période : les séances reprennent leurs heures normales (avis si elle était confirmée)
export const supprimerPeriode = async (req, res) => {
    const { avis } = await retirerPeriode(req.evenement);
    res.json({ message: "Événement supprimé", avis });
};

// 📌 Mettre des séances de la période confirmée « à reprogrammer » : un avis par personne pour le lot
export const aReprogrammerPeriode = planification(async (req, res) => {
    const evenement = await periodeDeLaRoute(req, res);
    if (evenement) res.json(await mettreAReprogrammer(evenement, req.body?.ids_affectation, req.user));
});

// 🔒 Garder une séance en conflit, par un forçage justifié et tracé
export const garderPeriode = planification(async (req, res) => {
    const evenement = await periodeDeLaRoute(req, res);
    if (evenement) res.json(await garderSeance(evenement, req.body?.id_affectation, req.body?.justification, req.user));
});
