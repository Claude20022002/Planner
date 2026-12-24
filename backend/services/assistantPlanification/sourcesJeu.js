/**
 * Sources du jeu complet de la semaine, pour le cache de l'assistant (IAG-02 étape 3, avenant § 4).
 * Chaque source refait les lectures du studio (`studio/semaine.js`, `jeuComplet.js`,
 * `semaineRegles.js`, `semainePersonnes.js`), mêmes filtres et mêmes attributs, et déclare sa règle :
 * - `lignes` (les séances) : version ligne par ligne, relecture des seules lignes qui ont bougé ;
 * - `version` : empreinte de la liste (clé, updatedAt) sous le filtre de la lecture, source relue en entier ;
 * - `relireToujours` : modèle sans horodatage (q. 4), relu à chaque usage.
 * `dependDe` : sources dont le changement fait relire celle-ci en entier. `portee` : identifiants
 * tirés des sources déjà lues (ils entrent dans la version). Le test de cohérence compare le jeu
 * assemblé ici à `jeuCompletDeLaSemaine` : si le studio change une lecture, il échoue.
 * Aucun nom, aucune coordonnée, aucun texte libre n'est gardé : libellés et titres sont retirés à la lecture.
 */
import { Op } from "sequelize";
import {
    Affectation, Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, EnseignementGroupe, Evenement,
    Filiere, Groupe, Periode, Reservation, ReservationParticipant, SessionExamen, SessionExamenGroupe, SessionExamenSalle,
    Surveillance,
} from "../../models/index.js";
import { STATUTS_ACTIFS } from "../../../shared/planning/verdict/index.js";
import { occupationsDuJour } from "../planning/occupations.js";
import { horairesSurPlage } from "../planning/ramadan.js";
import { INCLUDE_EQUIPE } from "../planning/seancesEnCache.js";
import { SOURCES_REFERENTIEL, chevauche, horodatees, plat, plats } from "./sourcesReferentiel.js";

const uniques = (valeurs) => [...new Set(valeurs.filter((v) => v != null))].sort((a, b) => a - b);
/** La portée elle-même entre dans la version : un identifiant couvert en plus ou en moins la change. */
const marquePortee = (nom, ids) => ({ cle: `${nom}|${ids.join(",")}`, maj: 0 });

const filtreSeances = (dates) => ({ date_seance: { [Op.between]: [dates[0], dates[6]] }, statut: STATUTS_ACTIFS });
const ATTRIBUTS_CRENEAU = ["id_creneau", "jour_semaine", "heure_debut", "heure_fin", "regime", "rang", "variante"];

/** Les séances : la seule source relue ligne par ligne (`semaine.js`, `jeuDeLaSemaine`). */
export const SEANCES = {
    nom: "seances",
    regle: "lignes",
    modeles: ["Affectation", "Creneau"],
    dependDe: ["creneaux"],
    version: async (dates) =>
        (await horodatees(Affectation, "seance", ["id_affectation"], filtreSeances(dates))).map((v) => ({ ...v, id: Number(v.cle.split("|")[1]) })),
    /** @param {number[]} [ids] les seules séances à relire ; toutes sans liste */
    lire: async (dates, ids) =>
        plats(
            await Affectation.findAll({
                where: { ...filtreSeances(dates), ...(ids ? { id_affectation: ids } : {}) },
                attributes: [
                    "id_affectation", "date_seance", "statut", "id_creneau", "id_salle",
                    "id_groupe", "id_user_enseignant", "id_enseignement", "id_cours", "updatedAt",
                ],
                include: [{ model: Creneau, as: "creneau", attributes: ATTRIBUTS_CRENEAU }],
                order: [["date_seance", "ASC"], ["id_affectation", "ASC"]],
            }),
        ),
    /** Même ordre que la lecture du studio, après une relecture partielle. */
    trier: (seances) => [...seances].sort((a, b) => (a.date_seance < b.date_seance ? -1 : a.date_seance > b.date_seance ? 1 : a.id_affectation - b.id_affectation)),
};


/** Occupations d'un jour réduites à ce que lit `construireJeu` : ni libellé, ni titre. */
const occupationReduite = (o) => ({
    source: o.source, id: o.id, heure_debut: o.heure_debut, heure_fin: o.heure_fin,
    salles: o.salles.map((s) => ({ id_salle: s.id_salle })), personnes: o.personnes, groupes: o.groupes,
});

/** Les autres sources, dans l'ordre où le cache les lit : une portée ou une dépendance ne vise qu'une source déjà vue. */
export const SOURCES = [
    {
        nom: "creneaux",
        regle: "version",
        modeles: ["Creneau"],
        // Tous les créneaux, ramadan compris : les séances et la grille du Ramadan en dépendent aussi
        version: () => horodatees(Creneau, "creneau", ["id_creneau"]),
        lire: async () => plats(await Creneau.findAll({ where: { variante: { [Op.ne]: "ramadan" } }, attributes: ATTRIBUTS_CRENEAU, order: [["id_creneau", "ASC"]] })),
    },
    // Le référentiel avant les sources qui en dépendent (`dependDe` vise une source déjà vue)
    ...SOURCES_REFERENTIEL,
    {
        nom: "ramadan",
        regle: "version",
        modeles: ["Evenement", "Creneau"],
        dependDe: ["creneaux"],
        version: (dates) =>
            horodatees(Evenement, "ramadan", ["id_evenement"], { type_evenement: "ramadan", date_confirmee: true, ...chevauche(dates) }),
        // Une fonction (créneau, date) → créneau effectif, comme dans `jeuDeLaSemaine`
        lire: async (dates) => {
            const horaireDe = await horairesSurPlage(dates[0], dates[6]);
            return (c, d) => plat(horaireDe(c, d));
        },
    },
    {
        nom: "groupes",
        regle: "version",
        modeles: ["Groupe", "Filiere"],
        version: async () => [...(await horodatees(Groupe, "groupe", ["id_groupe"])), ...(await horodatees(Filiere, "filiere", ["id_filiere"]))],
        lire: async () => {
            const [d1, complement] = await Promise.all([
                Groupe.findAll({ attributes: ["id_groupe", "id_groupe_parent", "id_filiere"], order: [["id_groupe", "ASC"]] }),
                Groupe.findAll({ attributes: ["id_groupe", "effectif", "niveau", "annee"], include: [{ model: Filiere, as: "filiere", attributes: ["regime"] }] }),
            ]);
            return { d1: plats(d1), complement: plats(complement) };
        },
        lignes: (v) => v.d1.length + v.complement.length,
    },
    {
        nom: "occupations",
        regle: "version",
        modeles: ["Reservation", "ReservationParticipant", "SessionExamen", "SessionExamenSalle", "Surveillance", "SessionExamenGroupe"],
        dependDe: ["salles"],
        version: async (dates) => {
            const jours = { [Op.between]: [dates[0], dates[6]] };
            const reservations = await horodatees(Reservation, "reservation", ["id_reservation"], { date: jours, statut: "validee" });
            const sessions = await horodatees(SessionExamen, "examen", ["id_session"], { date: jours, statut: { [Op.ne]: "annulee" } });
            const idsR = reservations.map((r) => Number(r.cle.split("|")[1]));
            const idsS = sessions.map((s) => Number(s.cle.split("|")[1]));
            const liees = await Promise.all([
                idsR.length ? horodatees(ReservationParticipant, "participant", ["id_participant"], { id_reservation: idsR }) : [],
                idsS.length ? horodatees(SessionExamenSalle, "examen_salle", ["id_session", "id_salle"], { id_session: idsS }) : [],
                idsS.length ? horodatees(Surveillance, "surveillance", ["id_surveillance"], { id_session: idsS }) : [],
                idsS.length ? horodatees(SessionExamenGroupe, "examen_groupe", ["id_session", "id_groupe"], { id_session: idsS }) : [],
            ]);
            return [...reservations, ...sessions, ...liees.flat()];
        },
        lire: (dates) =>
            Promise.all(
                dates.map(async (date) => ({ date, liste: (await occupationsDuJour(date, { sources: ["reservation", "examen"] })).map(occupationReduite) })),
            ),
        lignes: (v) => v.reduce((n, j) => n + j.liste.length, 0),
    },
    {
        nom: "periodes",
        regle: "version",
        modeles: ["Periode"],
        version: (dates) => horodatees(Periode, "periode", ["id_periode"], chevauche(dates)),
        lire: async (dates) => plats(await Periode.findAll({ where: chevauche(dates), attributes: ["id_periode"] })),
    },
    {
        nom: "enseignements",
        regle: "version",
        modeles: ["Enseignement", "EnseignementGroupe", "EnseignementEnseignant", "CoursComposante"],
        // Ceux des séances de la semaine et ceux des périodes qui la chevauchent (`jeuDeLaSemaine`)
        portee: ({ seances, periodes }) => ({
            enseignements: uniques(seances.map((s) => s.id_enseignement)),
            periodes: uniques(periodes.map((p) => p.id_periode)),
        }),
        version: async (_dates, portee) => {
            const where = filtrePortee(portee);
            if (!where) return [marquePortee("enseignements", [])];
            const lus = await Enseignement.findAll({ where, attributes: ["id_enseignement", "id_composante", "updatedAt"], raw: true });
            const ids = lus.map((e) => e.id_enseignement);
            const composantes = uniques(lus.map((e) => e.id_composante));
            const liees = await Promise.all([
                ids.length ? horodatees(EnseignementGroupe, "ens_groupe", ["id_enseignement", "id_groupe"], { id_enseignement: ids }) : [],
                ids.length ? horodatees(EnseignementEnseignant, "ens_service", ["id_enseignement", "id_user"], { id_enseignement: ids }) : [],
                composantes.length ? horodatees(CoursComposante, "composante", ["id_composante"], { id_composante: composantes }) : [],
            ]);
            return [
                marquePortee("enseignements", [...portee.enseignements, "p", ...portee.periodes]),
                ...lus.map((e) => ({ cle: `enseignement|${e.id_enseignement}`, maj: new Date(e.updatedAt).getTime() })),
                ...liees.flat(),
            ];
        },
        lire: async (_dates, portee) => {
            const where = filtrePortee(portee);
            const d1 = where
                ? plats(
                      await Enseignement.findAll({
                          where,
                          attributes: ["id_enseignement"],
                          include: [
                              { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
                              {
                                  model: EnseignementEnseignant, as: "services", attributes: ["id_user"],
                                  where: { role: "co_enseignant", statut_service: { [Op.ne]: "refuse" } }, required: false,
                              },
                          ],
                          order: [["id_enseignement", "ASC"]],
                      }),
                  )
                : [];
            const ids = d1.map((e) => e.id_enseignement);
            const complement = ids.length
                ? plats(
                      await Enseignement.findAll({
                          where: { id_enseignement: ids },
                          attributes: ["id_enseignement"],
                          include: [
                              { model: CoursComposante, as: "composante", attributes: ["id_cours", "type", "type_salle_requis", "equipements_requis", "modalite"] },
                              INCLUDE_EQUIPE,
                          ],
                      }),
                  )
                : [];
            return { d1, complement };
        },
        lignes: (v) => v.d1.length + v.complement.length,
    },
    {
        nom: "cours",
        regle: "version",
        modeles: ["Cours"],
        // Les cours des séances et ceux des composantes des enseignements (`jeuCompletDeLaSemaine`)
        portee: ({ seances, enseignements }) => ({
            cours: uniques([...seances.map((s) => s.id_cours), ...enseignements.complement.map((e) => e.composante?.id_cours)]),
        }),
        version: async (_dates, { cours }) => [
            marquePortee("cours", cours),
            ...(cours.length ? await horodatees(Cours, "cours", ["id_cours"], { id_cours: cours }) : []),
        ],
        lire: async (_dates, { cours }) => (cours.length ? plats(await Cours.findAll({ where: { id_cours: cours }, attributes: ["id_cours", "id_filiere"] })) : []),
    },
];

/** Filtre des enseignements de la portée, ou null s'il n'y en a aucun (`jeuDeLaSemaine`). */
const filtrePortee = ({ enseignements, periodes }) => {
    const ou = [...(enseignements.length ? [{ id_enseignement: enseignements }] : []), ...(periodes.length ? [{ id_periode: periodes }] : [])];
    return ou.length ? { [Op.or]: ou } : null;
};

/** Nombre de lignes d'une valeur lue, pour le compteur du cache. */
export const lignesDe = (source, valeur) => (source.lignes ? source.lignes(valeur) : Array.isArray(valeur) ? valeur.length : 1);

/**
 * Lecture complète de toutes les sources, sans cache : celle d'une entrée neuve, et celle du test de
 * cohérence. Les sources sans portée sont lues ensemble, puis celles à portée, dans l'ordre de la liste.
 * @returns {Promise<{ lus: object, lignesLues: number }>} `lus` : la valeur de chaque source, par nom
 */
export const lireToutesLesSources = async (dates) => {
    const libres = SOURCES.filter((s) => !s.portee);
    const [seances, ...valeurs] = await Promise.all([SEANCES.lire(dates), ...libres.map((s) => s.lire(dates))]);
    const lus = { seances };
    let lignesLues = seances.length;
    libres.forEach((s, i) => {
        lus[s.nom] = valeurs[i];
        lignesLues += lignesDe(s, valeurs[i]);
    });
    for (const s of SOURCES.filter((x) => x.portee)) {
        lus[s.nom] = await s.lire(dates, s.portee(lus));
        lignesLues += lignesDe(s, lus[s.nom]);
    }
    return { lus, lignesLues };
};
