import { Op } from "sequelize";
import { Affectation, Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, Groupe, Salle, Users } from "../../models/index.js";
import { peutFaireAppel } from "../presences/appel.js";
import { ErreurMetier } from "./enseignements.js";
import { JOURS_MAX, ajouterJours, dateValide, evenementsDesGroupes, examensDesGroupes, seanceApi } from "./monEmploiDuTemps.js";
import { appliquerRamadan } from "./ramadan.js";

/**
 * Emploi du temps de l'enseignant connecté (MOB-02) : la **même forme** que celui de l'étudiant
 * (`/emplois-du-temps/moi`, monEmploiDuTemps.js), pour que l'application l'affiche avec les mêmes
 * composants et la même normalisation (`shared/session.js`), plus un champ `peut_appeler` par séance.
 *
 * Trois différences voulues avec l'étudiant :
 * - il voit l'état **réel**, non la version publiée : un enseignant n'attend pas la publication d'un mois ;
 * - ses séances annulées restent visibles, marquées, comme celles de l'étudiant (le web de
 *   l'enseignant les masque aujourd'hui : défaut à ne pas recopier) ;
 * - il voit aussi les séances où il est **co-enseignant** (service non refusé).
 *
 * `peut_appeler` vient de `peutFaireAppel` (services/presences/appel.js), la règle qui décide déjà
 * qui ouvre un appel : l'application ne réécrit aucune règle de droits, elle lit ce champ.
 *
 * Le nom `edtEnseignantMobile` laisse libre celui de `seancesDeLEnseignant`, réservé au module
 * unique d'EDT-09 (question 25) qui basculera le site et l'application vers la version publiée.
 */

export const edtEnseignantMobile = async (user, { du, au, aujourdhui }) => {
    const invalide = () => new ErreurMetier("Période invalide (du et au au format AAAA-MM-JJ)", 400);
    // Une chaîne seulement (?du=a&du=b donnerait un tableau), validée avant tout calcul
    const debut = du ?? aujourdhui;
    if (!dateValide(debut)) throw invalide();
    const fin = au ?? ajouterJours(debut, 14);
    if (!dateValide(fin) || fin < debut) throw invalide();
    if ((new Date(fin) - new Date(debut)) / 864e5 > JOURS_MAX) throw new ErreurMetier(`Période trop longue (${JOURS_MAX} jours au plus)`, 400);

    // Co-enseignement : les enseignements qui lui sont confiés sans refus, comme « Mes classes »
    const services = await EnseignementEnseignant.findAll({
        where: { id_user: user.id_user, statut_service: { [Op.ne]: "refuse" } },
        attributes: ["id_enseignement"],
    });
    const siennes = [{ id_user_enseignant: user.id_user }];
    if (services.length) siennes.push({ id_enseignement: { [Op.in]: [...new Set(services.map((s) => s.id_enseignement))] } });

    const affectations = await Affectation.findAll({
        where: { date_seance: { [Op.between]: [debut, fin] }, [Op.or]: siennes },
        include: [
            { model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours", "type_cours", "id_filiere"] },
            { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe", "id_filiere"] },
            // Le nom de l'enseignant seulement (ni email ni téléphone)
            { model: Users, as: "enseignant", attributes: ["id_user", "nom", "prenom"] },
            { model: Salle, as: "salle" },
            { model: Creneau, as: "creneau" },
            { model: Creneau, as: "creneauInitial", attributes: ["heure_debut", "heure_fin"], required: false },
            {
                model: Enseignement,
                as: "enseignement",
                attributes: ["id_enseignement"],
                include: [
                    { model: CoursComposante, as: "composante", attributes: ["type", "modalite", "mention"] },
                    // Nécessaires à `peutFaireAppel` : qui est principal, qui est co-enseignant
                    { model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role", "statut_service"], required: false },
                ],
            },
        ],
        order: [["date_seance", "ASC"], [{ model: Creneau, as: "creneau" }, "heure_debut", "ASC"]],
    });
    // Horaires de ramadan (EDT-02) : l'enseignant voit l'état réel, comme sur le web
    await appliquerRamadan(affectations);

    const ids = [...new Set(affectations.map((a) => a.id_groupe).filter(Boolean))];
    const groupes = ids.length
        ? await Groupe.findAll({ where: { id_groupe: ids }, attributes: ["id_groupe", "nom_groupe", "id_filiere", "niveau"] })
        : [];
    const [evenements, examens] = await Promise.all([evenementsDesGroupes(groupes, debut, fin), examensDesGroupes(ids, debut, fin)]);

    return {
        du: debut,
        au: fin,
        groupes: groupes.map((g) => ({ id_groupe: g.id_groupe, nom_groupe: g.nom_groupe })),
        seances: affectations.map((a) => ({ ...seanceApi(a), peut_appeler: peutFaireAppel(user, a) })),
        evenements,
        examens,
    };
};
