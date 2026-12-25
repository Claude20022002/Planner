/**
 * Sources du référentiel pour le cache de l'assistant (IAG-02 étape 3) : salles, trajets, événements
 * bloquants, enseignants, disponibilités et vœux (`semaineRegles.js`, `semainePersonnes.js`), puis les
 * sources sans horodatage, relues à chaque usage (q. 4) : plages déclarées, paramètres d'heures,
 * marges de capacité. Mêmes filtres et mêmes attributs que le studio ; ni nom, ni raison
 * d'indisponibilité, ni phrase de plage. Règles et champs : voir `sourcesJeu.js`.
 */
import { Op } from "sequelize";
import { Disponibilite, Enseignant, Evenement, Salle, TrajetCampus } from "../../models/index.js";
import { lireLignesDeContraintes } from "../moteur/contraintes/enVigueur.js";
import { lireMargeSalle } from "../planning/capaciteSalle.js";
import { lireParametre } from "../planning/referentiel.js";

export const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);
export const plats = (liste) => liste.map(plat);
export const chevauche = (dates) => ({ date_debut: { [Op.lte]: dates[6] }, date_fin: { [Op.gte]: dates[0] } });

/** Liste (clé, updatedAt) d'un modèle sous un filtre : la matière de la version d'une source. */
export const horodatees = async (Modele, table, cles, where = {}) => {
    const lignes = await Modele.findAll({ where, attributes: [...cles, "updatedAt"], raw: true });
    return lignes.map((l) => ({ cle: `${table}|${cles.map((c) => l[c]).join("|")}`, maj: new Date(l.updatedAt).getTime() }));
};

export const PLAGES = ["plage_interdite", "plage_a_eviter"];
const CHAMPS_SALLE = ["id_salle", "id_campus", "disponible", "capacite", "capacite_max", "marge_places", "type_salle", "equipements"];

export const SOURCES_REFERENTIEL = [
    {
        nom: "salles",
        regle: "version",
        modeles: ["Salle"],
        version: () => horodatees(Salle, "salle", ["id_salle"]),
        // La portée par défaut de Salle joint le campus et son nom : on ne garde que les champs lus
        lire: async () =>
            (
                await Salle.findAll({
                    attributes: CHAMPS_SALLE,
                    order: [["id_salle", "ASC"]],
                })
            ).map((salle) => Object.fromEntries(CHAMPS_SALLE.map((champ) => [champ, salle[champ]]))),
    },
    {
        nom: "trajets",
        regle: "version",
        modeles: ["TrajetCampus"],
        version: () => horodatees(TrajetCampus, "trajet", ["id_trajet"]),
        lire: async () => plats(await TrajetCampus.findAll({ attributes: ["id_campus_a", "id_campus_b", "minutes"] })),
    },
    {
        nom: "evenements",
        regle: "version",
        modeles: ["Evenement"],
        version: (dates) => horodatees(Evenement, "evenement", ["id_evenement"], { bloque_affectations: true, ...chevauche(dates) }),
        lire: async (dates) =>
            plats(
                await Evenement.findAll({
                    where: { bloque_affectations: true, ...chevauche(dates) },
                    attributes: ["id_evenement", "date_debut", "date_fin", "heure_debut", "heure_fin", "portee", "id_cible", "niveau"],
                    order: [["id_evenement", "ASC"]],
                }),
            ),
    },
    {
        nom: "enseignants",
        regle: "version",
        modeles: ["Enseignant"],
        version: () => horodatees(Enseignant, "enseignant", ["id_user"]),
        lire: async () => plats(await Enseignant.findAll({ attributes: ["id_user", "statut", "max_heures_semaine"], order: [["id_user", "ASC"]] })),
    },
    {
        nom: "declarations",
        regle: "version",
        modeles: ["Disponibilite"],
        version: (dates) => horodatees(Disponibilite, "disponibilite", ["id_disponibilite"], chevauche(dates)),
        // Jamais la raison d'une indisponibilité (texte libre)
        lire: async (dates) =>
            plats(
                await Disponibilite.findAll({
                    where: chevauche(dates),
                    attributes: ["id_user_enseignant", "id_creneau", "date_debut", "date_fin", "disponible", "preference"],
                    order: [["id_user_enseignant", "ASC"], ["id_creneau", "ASC"], ["date_debut", "ASC"]],
                }),
            ),
    },
    {
        nom: "plages",
        regle: "relireToujours",
        modeles: ["ContrainteDeclaree"],
        // Les lignes appliquées, gardées réduites (`semaineRegles.js`) : ni nature, ni phrase
        lire: async () =>
            (await lireLignesDeContraintes()).map((l) => ({
                id_contrainte: l.id_contrainte, gabarit: l.gabarit, retire_id: l.retire_id, statut: l.statut, date_effet: l.date_effet,
                cibles: (l.cibles ?? []).map(({ type, id }) => (id === undefined ? { type } : { type, id })),
                parametres: PLAGES.includes(l.gabarit) ? { jours: l.parametres.jours, debut: l.parametres.debut, fin: l.parametres.fin } : {},
            })),
    },
    {
        nom: "parametres",
        regle: "relireToujours",
        modeles: ["ValeurParametre"],
        lire: async () => {
            const [defaut, groupe, enseignant] = await Promise.all(
                ["trajet_inter_campus_defaut_minutes", "max_heures_jour_groupe", "max_heures_jour_enseignant"].map((cle) => lireParametre(cle)),
            );
            return { defaut, groupe, enseignant };
        },
        lignes: () => 3,
    },
    {
        nom: "marges",
        regle: "relireToujours",
        modeles: ["ValeurParametre"],
        lire: (dates) => Promise.all(dates.map((date) => lireMargeSalle({ date }))),
    },
];
