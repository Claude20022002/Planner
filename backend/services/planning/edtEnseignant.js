import { Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, Groupe, Salle, Users } from "../../models/index.js";
import { peutFaireAppel } from "../presences/appel.js";
import { ErreurMetier } from "./enseignements.js";
import { JOURS_MAX, ajouterJours, dateValide, evenementsDesGroupes, examensDesGroupes, seanceApi } from "./monEmploiDuTemps.js";
import { seancesDeLEnseignant } from "./seancesDeLEnseignant.js";
import { retirerRemplacees } from "./seancesRemplacees.js";

/**
 * Emploi du temps de l'enseignant connecté (MOB-02) : la **même forme** que celui de l'étudiant
 * (`/emplois-du-temps/moi`, monEmploiDuTemps.js), pour que l'application l'affiche avec les mêmes
 * composants et la même normalisation (`shared/session.js`), plus deux champs
 * par séance : `peut_appeler`, et `id_groupes`, les groupes réunis par l'enseignement (l'appel les attend
 * tous ; sans lui, la page du second groupe ne retrouvait pas la séance).
 *
 * La sélection des séances suit le publié et les services affectés à l'enseignant ; une séance
 * remplacée par une régénération n'y est pas (seancesRemplacees.js).
 * Le droit d'ouvrir l'appel vient de peutFaireAppel.
 */

export const edtEnseignantMobile = async (user, { du, au, aujourdhui }) => {
    const invalide = () => new ErreurMetier("Période invalide (du et au au format AAAA-MM-JJ)", 400);
    // Une chaîne seulement (?du=a&du=b donnerait un tableau), validée avant tout calcul
    const debut = du ?? aujourdhui;
    if (!dateValide(debut)) throw invalide();
    const fin = au ?? ajouterJours(debut, 14);
    if (!dateValide(fin) || fin < debut) throw invalide();
    if ((new Date(fin) - new Date(debut)) / 864e5 > JOURS_MAX) throw new ErreurMetier(`Période trop longue (${JOURS_MAX} jours au plus)`, 400);

    const affectations = await retirerRemplacees(await seancesDeLEnseignant({
        idUser: user.id_user, du: debut, au: fin, coEnseignement: "services",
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
                    { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] }, required: false },
                ],
            },
        ],
    }));

    const groupesReunis = (a) => [...new Set([a.id_groupe, ...(a.enseignement?.groupes ?? []).map((g) => g.id_groupe)].filter(Boolean))];
    const ids = [...new Set(affectations.map((a) => a.id_groupe).filter(Boolean))];
    const groupes = ids.length
        ? await Groupe.findAll({ where: { id_groupe: ids }, attributes: ["id_groupe", "nom_groupe", "id_filiere", "niveau"] })
        : [];
    const [evenements, examens] = await Promise.all([evenementsDesGroupes(groupes, debut, fin), examensDesGroupes(ids, debut, fin)]);

    return {
        du: debut,
        au: fin,
        groupes: groupes.map((g) => ({ id_groupe: g.id_groupe, nom_groupe: g.nom_groupe })),
        seances: affectations.map((a) => ({ ...seanceApi(a), peut_appeler: peutFaireAppel(user, a), id_groupes: groupesReunis(a) })),
        evenements,
        examens,
    };
};
