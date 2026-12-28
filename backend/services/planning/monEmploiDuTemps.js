import { Op } from "sequelize";
import { Affectation, Appartenir, Cours, CoursComposante, Creneau, Enseignement, Evenement, Groupe, Salle, SessionExamen, SessionExamenGroupe, SessionExamenSalle, Users } from "../../models/index.js";
import { ErreurMetier } from "./enseignements.js";
import { ancetres } from "./groupes.js";
import { campusDesGroupes } from "./campusDesSeances.js";
import { appliquerVersionPubliee, lignesDesClasses } from "../calendrier/versionPubliee.js";
import { retirerRemplacees } from "./seancesRemplacees.js";
import { filtrerParAnnee } from "../annees/annees.js";

/**
 * Emploi du temps de l'étudiant connecté (application mobile, phase D2) : les séances de ses
 * groupes ET de leurs groupes parents (le CM de la promotion d'un étudiant de TD), y compris
 * celles mutualisées avec d'autres groupes. Les séances annulées restent visibles : le panneau
 * les affiche comme telles. Avec `sansRemplacees` (la route `/moi`), celles qu'une régénération ou un
 * changement de version a remplacées sont retirées ; l'agenda (ics.js) ne le demande pas. Rien d'autre
 * que ce que l'étudiant voit sur le web.
 *
 * L'étudiant voit la version publiée par l'administration (« Publier et envoyer » de l'EDT du mois,
 * qui garde un EnvoiEdt par classe) : rien d'un mois jamais publié, et les changements en masse
 * seulement après la publication suivante (décisions du chef de projet, 21 octobre 2026). Les
 * événements et examens publiés restent visibles.
 */

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Période d'une lecture d'emploi du temps (l'étudiant comme l'enseignant)
export const JOURS_MAX = 62;

/** Date réelle au format AAAA-MM-JJ (pas de 31 février : la date relue doit être la même). */
export const dateValide = (v) => typeof v === "string" && DATE.test(v) && !Number.isNaN(Date.parse(v)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

export const ajouterJours = (iso, n) => {
    const d = new Date(`${iso}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

// Événements internes au personnel : pas dans l'agenda des étudiants
const TYPES_EVENEMENT_ETUDIANT = ["vacances", "examen", "ferie", "ramadan", "stage", "autre"];

/**
 * Événements du calendrier qui concernent des groupes (vacances, jours fériés, examens, stage…) :
 * ceux de l'établissement, des campus où ces groupes ont cours sur la période, de leur filière, de
 * leur niveau ou des groupes eux-mêmes. Même lecture pour l'étudiant et pour l'enseignant.
 */
export const evenementsDesGroupes = async (groupes, debut, fin) => {
    const filieres = [...new Set(groupes.map((g) => g.id_filiere))];
    const campus = await campusDesGroupes(groupes.map((g) => g.id_groupe), debut, fin);
    const niveaux = [...new Set(groupes.map((g) => g.niveau).filter(Boolean))];
    const evenements = await Evenement.findAll({
        where: {
            date_debut: { [Op.lte]: fin },
            date_fin: { [Op.gte]: debut },
            type_evenement: TYPES_EVENEMENT_ETUDIANT,
            [Op.or]: [
                { portee: "etablissement" },
                ...(campus.length ? [{ portee: "campus", id_cible: campus }] : []),
                { portee: "filiere", id_cible: filieres },
                ...(niveaux.length ? [{ portee: "niveau", id_cible: filieres, niveau: niveaux }] : []),
                { portee: "groupe", id_cible: groupes.map((g) => g.id_groupe) },
            ],
        },
        order: [["date_debut", "ASC"]],
    });
    return evenements.map((e) => ({
        id: e.id_evenement,
        titre: e.titre,
        type: e.type_evenement,
        date_debut: e.date_debut,
        date_fin: e.date_fin,
        heure_debut: e.heure_debut ?? null,
        heure_fin: e.heure_fin ?? null,
        date_confirmee: e.date_confirmee,
    }));
};

/** Examens publiés des groupes (et de leurs parents) sur la période. */
export const examensDesGroupes = async (ids, debut, fin) => {
    const liens = await SessionExamenGroupe.findAll({ where: { id_groupe: ids }, attributes: ["id_session"] });
    if (!liens.length) return [];
    const examens = await SessionExamen.findAll({
        where: { id_session: [...new Set(liens.map((l) => l.id_session))], statut: "publiee", date: { [Op.between]: [debut, fin] } },
        include: [
            { model: Cours, as: "cours", attributes: ["code_cours", "nom_cours"] },
            { model: SessionExamenSalle, as: "salles", include: [{ model: Salle, as: "salle", attributes: ["nom_salle"] }] },
        ],
        order: [["date", "ASC"], ["heure_debut", "ASC"]],
    });
    return examens.map((x) => ({
        id: x.id_session,
        titre: x.titre,
        date: x.date,
        heure_debut: x.heure_debut,
        heure_fin: x.heure_fin,
        cours: x.cours ? { code: x.cours.code_cours, nom: x.cours.nom_cours } : null,
        salles: (x.salles ?? []).map((s) => s.salle?.nom_salle).filter(Boolean),
    }));
};

export const seancesDeLEtudiant = async (idUser, { du, au, aujourdhui, sansRemplacees = false }) => {
    const invalide = () => new ErreurMetier("Période invalide (du et au au format AAAA-MM-JJ)", 400);
    // Une chaîne seulement (?du=a&du=b donnerait un tableau), validée avant tout calcul
    const debut = du ?? aujourdhui;
    if (!dateValide(debut)) throw invalide();
    const fin = au ?? ajouterJours(debut, 14);
    if (!dateValide(fin) || fin < debut) throw invalide();
    if ((new Date(fin) - new Date(debut)) / 864e5 > JOURS_MAX) throw new ErreurMetier(`Période trop longue (${JOURS_MAX} jours au plus)`, 400);

    const appartenances = await Appartenir.findAll({ where: { id_user_etudiant: idUser }, include: [{ model: Groupe, as: "groupe" }] });
    // Les groupes des années qui recouvrent ces dates (lot ME-18) : l'an passé reste consultable,
    // sans mélanger une année avec la suivante
    const directs = await filtrerParAnnee(appartenances.map((a) => a.groupe).filter(Boolean), { du: debut, au: fin });
    if (!directs.length) return { du: debut, au: fin, groupes: [], seances: [], evenements: [], examens: [] };

    // Groupes de l'étudiant et leurs ancêtres (TP → TD → promotion), dans leurs filières
    const tous = await Groupe.findAll({ where: { id_filiere: [...new Set(directs.map((g) => g.id_filiere))] } });
    const parId = new Map(tous.map((g) => [g.id_groupe, g]));
    const ids = [...new Set(directs.flatMap((g) => [g.id_groupe, ...ancetres(g, parId).map((a) => a.id_groupe)]))];

    // Ce que l'administration a publié pour ses classes (versionPubliee.js) : un mois jamais publié
    // ne montre rien, et un changement en masse non publié ne se voit pas encore
    const lignes = await lignesDesClasses(directs.map((g) => g.id_groupe), debut, fin);
    const chargees = !lignes.size ? [] : await Affectation.findAll({
        where: { id_affectation: [...lignes.keys()] },
        include: [
            { model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours", "type_cours", "id_filiere"] },
            { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe", "id_filiere"] },
            // Le nom de l'enseignant seulement (ni email ni téléphone)
            { model: Users, as: "enseignant", attributes: ["id_user", "nom", "prenom"] },
            { model: Salle, as: "salle" },
            { model: Creneau, as: "creneau" },
            { model: Creneau, as: "creneauInitial", attributes: ["heure_debut", "heure_fin"], required: false },
            { model: Enseignement, as: "enseignement", attributes: ["id_enseignement"], include: [{ model: CoursComposante, as: "composante", attributes: ["type", "modalite", "mention"] }] },
        ],
    });
    // Date, heure, salle et enseignant publiés ; triées par date puis heure (horaires du Ramadan compris)
    const publiees = await appliquerVersionPubliee(chargees, lignes);
    const seances = sansRemplacees ? await retirerRemplacees(publiees) : publiees;
    const [evenements, examens] = await Promise.all([evenementsDesGroupes(ids.map((id) => parId.get(id)).filter(Boolean), debut, fin), examensDesGroupes(ids, debut, fin)]);

    return {
        du: debut,
        au: fin,
        groupes: directs.map((g) => ({ id_groupe: g.id_groupe, nom_groupe: g.nom_groupe })),
        // Même forme pour l'étudiant et pour l'enseignant (`seanceApi`)
        seances: seances.map(seanceApi),
        evenements,
        examens,
    };
};

/**
 * Une séance telle que le web et l'application la lisent (`shared/session.js`) : ni commentaire
 * interne, ni identifiants de génération, ni dates techniques (≈ 3 fois moins lourd). La même
 * fonction sert à l'étudiant et à l'enseignant, pour que les deux emplois du temps se lisent avec
 * les mêmes composants. Le cours et le groupe gardent leur identifiant : l'application en tire la
 * classe de la séance (devoirs, supports, questions, avis de retard au groupe).
 */
export const seanceApi = (s) => {
    const json = s.toJSON ? s.toJSON() : s;
    const { salle, cours, groupe, enseignant, creneau, creneauInitial } = json;
    const composante = json.enseignement?.composante;
    return {
        id_affectation: json.id_affectation,
        date_seance: json.date_seance,
        date_seance_initiale: json.date_seance_initiale ?? null,
        statut: json.statut,
        id_user_enseignant: json.id_user_enseignant,
        cours: cours ? { id_cours: cours.id_cours, code_cours: cours.code_cours, nom_cours: cours.nom_cours, type_cours: cours.type_cours, id_filiere: cours.id_filiere } : null,
        groupe: groupe ? { id_groupe: groupe.id_groupe, nom_groupe: groupe.nom_groupe, id_filiere: groupe.id_filiere } : null,
        enseignant: enseignant ? { id_user: enseignant.id_user, nom: enseignant.nom, prenom: enseignant.prenom } : null,
        salle: salle ? { id_salle: salle.id_salle, nom_salle: salle.nom_salle, etage: salle.etage ?? null, type_salle: salle.type_salle, batiment: salle.batiment ?? null, campus: salle.campus ? { code: salle.campus.code, nom: salle.campus.nom } : null } : null,
        creneau: creneau ? { heure_debut: creneau.heure_debut, heure_fin: creneau.heure_fin } : null,
        creneauInitial: creneauInitial ? { heure_debut: creneauInitial.heure_debut, heure_fin: creneauInitial.heure_fin } : null,
        enseignement: composante ? { composante: { type: composante.type, modalite: composante.modalite, mention: composante.mention } } : null,
        // Lien de visio d'une séance à distance (lot EC-11) : hors version publiée, il se voit tout de suite
        lien_visio: json.lien_visio ?? null,
    };
};
