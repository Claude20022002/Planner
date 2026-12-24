/**
 * Jeu de données d'une semaine pour le studio de planification (EDT-09, étape 1) : ce que lit le
 * verdict partagé (`shared/planning/verdict`), et rien d'autre. Ni nom, ni coordonnée, ni texte
 * libre : des identifiants, des horaires et des statuts. Le jeu porte un numéro de version
 * (empreinte des séances, des occupations et des enseignements : groupes réunis et co-enseignants)
 * qui servira au contrôle de concurrence d'« Appliquer ».
 *
 * Toute l'école pour la semaine : un déplacement peut viser n'importe quelle salle, et un
 * enseignant ou un groupe peut avoir cours ailleurs. Le poids est mesuré par le banc
 * (`bench/studio/`) ; au-delà du seuil écrit avec la mesure, chargement par vue.
 */
import { createHash } from "node:crypto";
import { Op } from "sequelize";
import { Affectation, Creneau, Enseignement, EnseignementEnseignant, Groupe, Periode } from "../../../models/index.js";
import { STATUTS_ACTIFS } from "../../../../shared/planning/verdict/index.js";
import { horairesSurPlage } from "../ramadan.js";
import { occupationsDuJour } from "../occupations.js";

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const hhmm = (heure) => String(heure).slice(0, 5);
const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);

/** Les sept dates de la semaine d'une date, du lundi au dimanche (comme le plafond hebdomadaire). */
export const datesDeLaSemaine = (date) => {
    const d = new Date(`${date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => new Date(d.getTime() + i * 86400000).toISOString().slice(0, 10));
};
const jourDe = (date) => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay()];

const trie = (ids) => [...ids].sort((a, b) => a - b).join(",");

/**
 * Empreinte du jeu : change dès qu'une séance, une occupation ou un enseignement de la semaine
 * change (un co-enseignant ou un groupe réuni ajouté ou retiré ne touche pas la séance).
 */
const versionDe = (seances, occupations, enseignements) => {
    const lignes = [
        ...seances.map((s) => `s|${s.id_affectation}|${s.statut}|${s.maj ?? ""}`),
        ...occupations.map((o) => `o|${o.source}|${o.id}|${o.date}|${o.heure_debut}|${o.heure_fin}`),
        ...enseignements.map((e) => `e|${e.id_enseignement}|${trie(e.groupes)}|${trie(e.co_enseignants)}`),
    ].sort();
    return createHash("sha256").update(lignes.join("\n")).digest("hex").slice(0, 16);
};

/**
 * Partie pure : assemble le jeu à partir des lignes lues. Utilisée par `jeuDeLaSemaine` et par le banc.
 * @param {object} l dates, seances (avec `creneau`), creneaux, groupes, enseignements (avec `groupes`
 *   et `services`), occupations ({ date, liste }), horaireDe (créneau, date) → créneau effectif
 */
export const construireJeu = ({ dates, seances, creneaux, groupes, enseignements, occupations, horaireDe = (c) => c }) => {
    const horaires = {};
    for (const c of creneaux) {
        for (const date of dates.filter((d) => jourDe(d) === c.jour_semaine)) {
            const effectif = horaireDe(c, date);
            if (!effectif || effectif === c) continue;
            horaires[`${c.id_creneau}|${date}`] = { heure_debut: hhmm(effectif.heure_debut), heure_fin: hhmm(effectif.heure_fin) };
        }
    }
    const lignesSeances = seances.map((a) => {
        const effectif = horaireDe(a.creneau, a.date_seance) ?? a.creneau;
        return {
            id_affectation: a.id_affectation,
            date_seance: a.date_seance,
            statut: a.statut,
            id_creneau: a.id_creneau,
            heure_debut: hhmm(effectif.heure_debut),
            heure_fin: hhmm(effectif.heure_fin),
            id_salle: a.id_salle ?? null,
            id_groupe: a.id_groupe,
            id_user_enseignant: a.id_user_enseignant,
            id_enseignement: a.id_enseignement ?? null,
            id_cours: a.id_cours,
            maj: a.updatedAt ? new Date(a.updatedAt).toISOString() : null,
        };
    });
    const lignesOccupations = occupations.flatMap(({ date, liste }) =>
        liste.map((o) => ({
            source: o.source,
            id: o.id,
            date,
            heure_debut: hhmm(o.heure_debut),
            heure_fin: hhmm(o.heure_fin),
            salles: o.salles.map((s) => s.id_salle),
            personnes: o.personnes,
            groupes: o.groupes,
        }))
    );
    const lignesEnseignements = enseignements.map((e) => ({
        id_enseignement: e.id_enseignement,
        groupes: (e.groupes ?? []).map((g) => g.id_groupe),
        co_enseignants: (e.services ?? []).map((s) => s.id_user),
    }));
    return {
        version: versionDe(lignesSeances, lignesOccupations, lignesEnseignements),
        semaine: { lundi: dates[0], dimanche: dates[6] },
        creneaux: creneaux.map((c) => ({
            id_creneau: c.id_creneau,
            jour_semaine: c.jour_semaine,
            heure_debut: hhmm(c.heure_debut),
            heure_fin: hhmm(c.heure_fin),
            regime: c.regime,
        })),
        horaires,
        groupes: groupes.map((g) => ({ id_groupe: g.id_groupe, id_groupe_parent: g.id_groupe_parent ?? null, id_filiere: g.id_filiere })),
        enseignements: lignesEnseignements,
        seances: lignesSeances,
        occupations: lignesOccupations,
    };
};

/**
 * Lit la semaine d'une date et rend son jeu de données : six lectures en bloc, puis deux par jour
 * pour les réservations et les examens (les mêmes que celles de `validerAffectation`).
 * Enseignements : ceux des séances de la semaine et ceux des périodes qui la chevauchent, pour
 * qu'une pose d'un enseignement sans séance cette semaine garde ses co-enseignants et ses groupes.
 */
export const jeuDeLaSemaine = async (date, { transaction } = {}) => {
    const dates = datesDeLaSemaine(date);
    const [seances, creneaux, groupes, horaireDe, occupations, periodes] = await Promise.all([
        Affectation.findAll({
            where: { date_seance: { [Op.between]: [dates[0], dates[6]] }, statut: STATUTS_ACTIFS },
            attributes: [
                "id_affectation", "date_seance", "statut", "id_creneau", "id_salle",
                "id_groupe", "id_user_enseignant", "id_enseignement", "id_cours", "updatedAt",
            ],
            include: [{ model: Creneau, as: "creneau", attributes: ["id_creneau", "jour_semaine", "heure_debut", "heure_fin", "regime", "rang", "variante"] }],
            order: [["date_seance", "ASC"], ["id_affectation", "ASC"]],
            transaction,
        }),
        Creneau.findAll({ where: { variante: { [Op.ne]: "ramadan" } }, order: [["id_creneau", "ASC"]], transaction }),
        Groupe.findAll({ attributes: ["id_groupe", "id_groupe_parent", "id_filiere"], order: [["id_groupe", "ASC"]], transaction }),
        horairesSurPlage(dates[0], dates[6], { transaction }),
        Promise.all(dates.map(async (d) => ({ date: d, liste: await occupationsDuJour(d, { transaction, sources: ["reservation", "examen"] }) }))),
        Periode.findAll({ where: { date_debut: { [Op.lte]: dates[6] }, date_fin: { [Op.gte]: dates[0] } }, attributes: ["id_periode"], transaction }),
    ]);
    const idsEnseignements = [...new Set(seances.map((s) => s.id_enseignement).filter(Boolean))];
    const idsPeriodes = periodes.map((p) => p.id_periode);
    const portee = [
        ...(idsEnseignements.length ? [{ id_enseignement: idsEnseignements }] : []),
        ...(idsPeriodes.length ? [{ id_periode: idsPeriodes }] : []),
    ];
    const enseignements = portee.length
        ? await Enseignement.findAll({
              where: { [Op.or]: portee },
              attributes: ["id_enseignement"],
              include: [
                  { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
                  {
                      model: EnseignementEnseignant,
                      as: "services",
                      attributes: ["id_user"],
                      where: { role: "co_enseignant", statut_service: { [Op.ne]: "refuse" } },
                      required: false,
                  },
              ],
              order: [["id_enseignement", "ASC"]],
              transaction,
          })
        : [];
    return construireJeu({
        dates,
        seances: seances.map(plat),
        creneaux: creneaux.map(plat),
        groupes: groupes.map(plat),
        enseignements: enseignements.map(plat),
        occupations,
        horaireDe: (c, d) => plat(horaireDe(c, d)),
    });
};
