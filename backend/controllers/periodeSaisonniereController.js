import { Evenement } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { apercuHoraire, confirmerHoraire } from "../services/planning/apercuHoraire.js";
import { estSaisonnier } from "../services/planning/periodesSaisonnieres.js";

/**
 * Périodes saisonnières du calendrier (EDT-02) : aperçu des effets d'une période, confirmation
 * (seule une période confirmée change les heures) et suppression. Réservé à l'administration
 * (routes). Les autres événements gardent leur contrôleur (evenementController.js).
 */

const introuvable = (res, id) => res.status(404).json({ message: "Événement non trouvé", error: `Aucun événement avec l'ID ${id}` });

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
    const evenement = await Evenement.findByPk(req.params.id);
    if (!evenement) return introuvable(res, req.params.id);
    if (!estSaisonnier(evenement.type_evenement)) {
        return res.status(400).json({ message: "Erreur de validation", error: "Cet événement ne change pas les horaires : il n'a pas d'aperçu." });
    }
    res.json(await apercuHoraire(evenement.id_evenement));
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
    res.json({ message: "Période confirmée", decale: false, ...resultat });
};

// 🗑️ Supprimer une période : les séances reprennent leurs heures normales
export const supprimerPeriode = async (req, res) => {
    await req.evenement.destroy();
    res.json({ message: "Événement supprimé" });
};
