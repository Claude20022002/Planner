import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { Affectation, Cours, Creneau, Evenement, Groupe, HistoriqueAffectation, Users } from "../../models/index.js";
import { aujourdhui } from "./affectationRules.js";
import { proposerCreneauxSeance } from "./assistant.js";
import { conflitsCrees, conflitsDuJour, preparerContexte } from "./conflitsHoraire.js";
import { STATUTS_SEANCE_ACTIFS, occupationsDuJour } from "./occupations.js";
import { appliquerRamadan, horairesSurPlage } from "./ramadan.js";

/**
 * Aperçu et confirmation d'une période saisonnière (EDT-02, plan § 4). Dans une transaction,
 * la période est lue sans elle (non confirmée), puis avec elle (confirmée), par les fonctions
 * qui servent déjà aux vues (`occupationsDuJour`, `appliquerRamadan`) : les heures montrées sont
 * celles que donneront les vues après la confirmation. L'aperçu annule la transaction ; la
 * confirmation la valide. Rien n'est gardé : l'aperçu se recalcule à chaque ouverture.
 * La proposition de l'assistant se demande séance par séance (réponse 12 du chef : ~80 ms par
 * conflit, près d'une minute pour 560 conflits si l'aperçu les calculait toutes).
 * Un conflit dont la séance a un forçage tracé depuis la confirmation est marqué « gardé » (question 18).
 */

// Réponse 3 du chef (5 déc.) : avertissement si la période commence dans moins de 14 jours
export const DELAI_AVERTISSEMENT_JOURS = 14;

const JOUR_MS = 86400000;
const hhmm = (h) => String(h).slice(0, 5);
const joursEntre = (debut, fin) => {
    const jours = [];
    for (let t = Date.parse(`${debut}T12:00:00Z`); t <= Date.parse(`${fin}T12:00:00Z`); t += JOUR_MS) jours.push(new Date(t).toISOString().slice(0, 10));
    return jours;
};
const ecartJours = (de, a) => Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / JOUR_MS);
const nom = (u) => (u ? `${u.prenom ?? ""} ${u.nom ?? ""}`.trim() : null);

const INCLUDE_SEANCE = [
    { model: Creneau, as: "creneau" },
    { model: Cours, as: "cours", attributes: ["nom_cours"] },
    { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe"] },
    { model: Users, as: "enseignant", attributes: ["id_user", "nom", "prenom"] },
];

/** Séances actives de la période, avec leurs heures, la période confirmée ou non dans `transaction`. */
const lireSeances = async (evenement, confirmee, transaction) => {
    await evenement.update({ date_confirmee: confirmee }, { transaction });
    const seances = await Affectation.findAll({
        where: { date_seance: { [Op.between]: [evenement.date_debut, evenement.date_fin] }, statut: STATUTS_SEANCE_ACTIFS },
        include: INCLUDE_SEANCE,
        order: [["date_seance", "ASC"], ["id_affectation", "ASC"]],
        transaction,
    });
    await appliquerRamadan(seances, { transaction });
    return seances;
};

/** Séances de la période et occupations de chaque jour, la période confirmée ou non dans `transaction`. */
const lireEtat = async (evenement, confirmee, { jours, horsPeriode, transaction }) => {
    const seances = await lireSeances(evenement, confirmee, transaction);
    const occupations = new Map();
    for (const jour of jours) occupations.set(jour, await occupationsDuJour(jour, { transaction }));
    const dates = horsPeriode.map((s) => s.date_seance).sort();
    const horaires = await horairesSurPlage(dates[0], dates[dates.length - 1], { transaction });
    return { seances: new Map(seances.map((s) => [s.id_affectation, s])), occupations, horaires };
};

const decrire = (s, avant = null) => ({
    id_affectation: s.id_affectation,
    date: s.date_seance,
    cours: s.cours?.nom_cours ?? null,
    id_groupe: s.id_groupe,
    groupe: s.groupe?.nom_groupe ?? null,
    id_user_enseignant: s.id_user_enseignant,
    enseignant: nom(s.enseignant),
    ...(avant ? { avant: { heure_debut: hhmm(avant.creneau.heure_debut), heure_fin: hhmm(avant.creneau.heure_fin) } } : {}),
    apres: { heure_debut: hhmm(s.creneau.heure_debut), heure_fin: hhmm(s.creneau.heure_fin) },
});

/** Séance à déplacer dans un conflit : celle sans correspondance, sinon celle qui a changé, sinon la première. */
const aDeplacer = (conflit, sansCorrespondance, changees) => {
    const seances = conflit.occupations.filter((o) => o.source === "seance").map((o) => o.id);
    return seances.find((id) => sansCorrespondance.has(id)) ?? seances.find((id) => changees.has(id)) ?? seances[0] ?? null;
};

/** Séances dont l'horaire change avec la période, et séances sans correspondance (heures normales gardées). */
const comparer = (sans, avec) => {
    const changees = [];
    const sansCorrespondance = [];
    for (const [id, s] of avec) {
        const avant = sans.get(id);
        if (hhmm(avant.creneau.heure_debut) !== hhmm(s.creneau.heure_debut) || hhmm(avant.creneau.heure_fin) !== hhmm(s.creneau.heure_fin)) changees.push(decrire(s, avant));
        else if (s.creneau.variante === "normale" && !s.creneau.get("variante_appliquee")) sansCorrespondance.push(decrire(s));
    }
    return { changees, sansCorrespondance };
};

/** Séances à déplacer gardées par un forçage tracé depuis `depuis` : id → justification. */
const gardees = async (ids, depuis, transaction) => {
    if (!ids.length) return new Map();
    const traces = await HistoriqueAffectation.findAll({
        where: { id_affectation: ids, force: true, date_action: { [Op.gte]: depuis } },
        order: [["date_action", "ASC"]],
        transaction,
    });
    return new Map(traces.map((h) => [h.id_affectation, String(h.commentaire ?? "").replace(/^Forcé : /, "")]));
};

/** Compare la période sans elle et avec elle ; laisse la période confirmée dans `transaction`. */
const analyser = async (evenement, transaction) => {
    const etaitConfirmee = evenement.date_confirmee;
    // Date de la confirmation, lue avant que l'analyse ne touche la période
    const confirmeeLe = evenement.updatedAt;
    const jours = joursEntre(evenement.date_debut, evenement.date_fin);
    const horsPeriode = await Affectation.findAll({
        where: { statut: STATUTS_SEANCE_ACTIFS, [Op.or]: [{ date_seance: { [Op.lt]: evenement.date_debut } }, { date_seance: { [Op.gt]: evenement.date_fin } }] },
        attributes: ["id_affectation", "date_seance"],
        include: [{ model: Creneau, as: "creneau" }],
        transaction,
    });
    const options = { jours, horsPeriode, transaction };
    const sans = await lireEtat(evenement, false, options);
    const avec = await lireEtat(evenement, true, options);

    const { changees, sansCorrespondance } = comparer(sans.seances, avec.seances);
    const memeHeures = (a, b) => a === b || (a && b && hhmm(a.heure_debut) === hhmm(b.heure_debut) && hhmm(a.heure_fin) === hhmm(b.heure_fin));
    const horsChangees = horsPeriode.filter((s) => !memeHeures(sans.horaires(s.creneau, s.date_seance), avec.horaires(s.creneau, s.date_seance))).length;

    const toutes = jours.flatMap((j) => [...sans.occupations.get(j), ...avec.occupations.get(j)]);
    const contexte = await preparerContexte(toutes, transaction);
    const idsSans = new Set(sansCorrespondance.map((s) => s.id_affectation));
    const idsChangees = new Set(changees.map((s) => s.id_affectation));
    const conflits = [];
    for (const jour of jours) {
        const crees = conflitsCrees(conflitsDuJour(sans.occupations.get(jour), contexte), conflitsDuJour(avec.occupations.get(jour), contexte));
        for (const c of crees) {
            const id = aDeplacer(c, idsSans, idsChangees);
            conflits.push({
                date: jour,
                regle: c.regle,
                ...(c.id_user ? { id_user: c.id_user } : {}),
                ...(c.id_salle ? { id_salle: c.id_salle } : {}),
                ...(c.regle === "trajet" ? { ecart: c.ecart, necessaire: c.necessaire } : {}),
                occupations: c.occupations.map((o) => ({ source: o.source, id: o.id, libelle: o.libelle, heure_debut: hhmm(o.heure_debut), heure_fin: hhmm(o.heure_fin), groupe: o.source === "seance" ? avec.seances.get(o.id)?.groupe?.nom_groupe ?? null : null })),
                a_deplacer: id,
            });
        }
    }
    const noms = new Map((await Users.findAll({ where: { id_user: [...new Set(conflits.map((c) => c.id_user).filter(Boolean))] }, attributes: ["id_user", "nom", "prenom"], transaction })).map((u) => [u.id_user, nom(u)]));
    conflits.forEach((c) => c.id_user && (c.enseignant = noms.get(c.id_user) ?? null));
    const garde = etaitConfirmee ? await gardees([...new Set(conflits.map((c) => c.a_deplacer).filter(Boolean))], confirmeeLe, transaction) : new Map();
    conflits.forEach((c) => garde.has(c.a_deplacer) && (c.garde = { justification: garde.get(c.a_deplacer) }));

    const debutDans = ecartJours(aujourdhui(), evenement.date_debut);
    return {
        periode: { id_evenement: evenement.id_evenement, titre: evenement.titre, type_evenement: evenement.type_evenement, date_debut: evenement.date_debut, date_fin: evenement.date_fin, date_confirmee: etaitConfirmee },
        aujourdhui: aujourdhui(),
        commence_dans_jours: debutDans,
        avertissement_delai: debutDans < DELAI_AVERTISSEMENT_JOURS,
        chiffres: { seances_changees: changees.length, sans_correspondance: sansCorrespondance.length, conflits: conflits.length, hors_periode: horsChangees },
        seances_changees: changees,
        sans_correspondance: sansCorrespondance,
        conflits,
    };
};

/** Aperçu : la période est confirmée puis annulée dans une transaction ; rien n'est écrit. */
export const apercuHoraire = async (idEvenement) => {
    const transaction = await enTransaction();
    try {
        const evenement = await Evenement.findByPk(idEvenement, { transaction, lock: transaction.LOCK.UPDATE });
        return await analyser(evenement, transaction);
    } finally {
        await transaction.rollback();
    }
};

/**
 * Une place pour une séance de la période, le même jour, aux heures de la période : l'assistant
 * lit la base avec la période confirmée, puis tout est annulé. Null si la séance n'est pas dans la période.
 */
export const propositionHoraire = async (idEvenement, idAffectation) => {
    const transaction = await enTransaction();
    try {
        const evenement = await Evenement.findByPk(idEvenement, { transaction, lock: transaction.LOCK.UPDATE });
        const seance = await Affectation.findByPk(idAffectation, { transaction });
        const jour = seance?.date_seance;
        if (!seance || !STATUTS_SEANCE_ACTIFS.includes(seance.statut) || jour < evenement.date_debut || jour > evenement.date_fin) return null;
        await evenement.update({ date_confirmee: true }, { transaction });
        const { id_affectation, id_groupe, id_user_enseignant, id_cours, id_enseignement, id_salle } = seance;
        const { propositions, refus } = await proposerCreneauxSeance({
            seance: { id_affectation, id_groupe, id_user_enseignant, id_cours, id_enseignement, id_salle },
            date_debut: jour,
            date_fin: jour,
            limite: 1,
            transaction,
        });
        return { id_affectation, date: jour, proposition: propositions[0] ?? null, refus: propositions.length ? [] : refus };
    } finally {
        await transaction.rollback();
    }
};

/**
 * Retrait d'une période confirmée (dates changées ou suppression) : dans une transaction, les séances
 * dont l'horaire change sont lues, puis `appliquer(evenement, transaction)` modifie ou supprime la
 * période. Rend { evenement, changees } ; une période à confirmer ne change rien (changees vide).
 */
export const retirerHoraire = (idEvenement, appliquer) =>
    enTransaction(async (transaction) => {
        const evenement = await Evenement.findByPk(idEvenement, { transaction, lock: transaction.LOCK.UPDATE });
        let changees = [];
        if (evenement.date_confirmee) {
            const sans = await lireSeances(evenement, false, transaction);
            const avec = await lireSeances(evenement, true, transaction);
            ({ changees } = comparer(new Map(sans.map((x) => [x.id_affectation, x])), new Map(avec.map((x) => [x.id_affectation, x]))));
        }
        await appliquer(evenement, transaction);
        return { evenement, changees };
    });

/** Confirmation : le même calcul, puis la période reste confirmée. */
export const confirmerHoraire = (idEvenement) =>
    enTransaction(async (transaction) => {
        const evenement = await Evenement.findByPk(idEvenement, { transaction, lock: transaction.LOCK.UPDATE });
        const apercu = await analyser(evenement, transaction);
        return { evenement, apercu };
    });
