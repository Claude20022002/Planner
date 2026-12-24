// Rôle : lire les séances du jour pour les règles, et tenir le cache d'une passe de validation en série.
import { Op } from "sequelize";
import { Affectation, Cours, Creneau, Enseignement, EnseignementEnseignant, Groupe, Salle } from "../../models/index.js";
import { STATUTS_ACTIFS } from "../../../shared/planning/verdict/index.js";
import { appliquerRamadan } from "./ramadan.js";

/**
 * Cache d'une passe de validation en série (déploiement d'une semaine type) : les lectures qui
 * ne changent pas pendant la passe (créneaux, groupes, salles, paramètres, événements,
 * réservations, disponibilités…) sont faites une fois. Les séances du jour et la charge de la
 * semaine changent à chaque écriture : `retenirDansCache` les complète. Sans cache, chaque
 * appel relit tout (cas des enregistrements unitaires).
 */
export const memo = (cache, cle, charger) => {
    if (!cache) return charger();
    if (!cache.has(cle)) cache.set(cle, charger());
    return cache.get(cle);
};

/** Lundi et dimanche de la semaine d'une date (pour le plafond hebdomadaire). */
export const semaineDe = (date) => {
    const d = new Date(`${date}T12:00:00Z`);
    const decalage = (d.getUTCDay() + 6) % 7;
    const lundi = new Date(d);
    lundi.setUTCDate(d.getUTCDate() - decalage);
    const dimanche = new Date(lundi);
    dimanche.setUTCDate(lundi.getUTCDate() + 6);
    return [lundi.toISOString().slice(0, 10), dimanche.toISOString().slice(0, 10)];
};

// Équipe d'un enseignement : enseignants proposés ou acceptés (un refus libère l'enseignant)
export const INCLUDE_EQUIPE = {
    model: EnseignementEnseignant,
    as: "services",
    attributes: ["id_user", "role", "statut_service"],
    where: { statut_service: { [Op.ne]: "refuse" } },
    required: false,
};

/** Enseignants qu'une séance occupe : le titulaire et les co-enseignants de son enseignement. */
export const enseignantsDe = (seance, enseignement) =>
    [...new Set([seance.id_user_enseignant, ...(enseignement?.services ?? []).filter((s) => s.role === "co_enseignant").map((s) => s.id_user)])].filter(
        Boolean,
    );

/** Groupes qu'une séance réunit : ceux de son enseignement (mutualisation), sinon son groupe. */
export const groupesDe = (seance, enseignement) => [...new Set([seance.id_groupe, ...(enseignement?.groupes ?? []).map((g) => g.id_groupe)])].filter(Boolean);

/** Séances retenues pendant la passe mais pas encore écrites (voir `retenirDansCache`). */
export const enAttente = (cache) => cache?.get("enAttente") ?? [];

/** Séances avec ce dont les règles ont besoin (créneau, salle, module, équipe, groupes), horaires Ramadan appliqués. */
const chargerSeances = async (where, transaction) => {
    const liste = await Affectation.findAll({
        where: { statut: STATUTS_ACTIFS, ...where },
        include: [
            { model: Creneau, as: "creneau" },
            { model: Salle, as: "salle" },
            { model: Cours, as: "cours", attributes: ["nom_cours"] },
            {
                model: Enseignement,
                as: "enseignement",
                include: [{ model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } }, INCLUDE_EQUIPE],
            },
        ],
        transaction,
    });
    await appliquerRamadan(liste, { transaction });
    return liste;
};

/** Séances actives d'une date, avec celles retenues dans la passe ; en cache, la liste est lue une fois. */
export const seancesDuJour = (date, { lu, cache, transaction }) =>
    lu(`duJour|${date}`, async () => [
        ...(await chargerSeances({ date_seance: date }, transaction)),
        ...enAttente(cache).filter((a) => a.date_seance === date),
    ]);

/**
 * Retient une séance que l'on vient de valider avec `cache` et que l'on écrira plus tard (en lot) :
 * les validations suivantes de la passe la voient comme déjà posée. Elle est reconstruite à partir
 * de ce que sa validation a mis en cache (créneau effectif, salle, module, enseignement).
 */
export const retenirDansCache = async (cache, seance) => {
    const date = seance.date_seance;
    const entree = {
        ...seance,
        id_affectation: null,
        statut: "planifie",
        creneau: await cache.get(`effectif|${seance.id_creneau}|${date}`),
        salle: seance.id_salle ? await cache.get(`salle|${seance.id_salle}`) : null,
        cours: await cache.get(`cours|${seance.id_cours}`),
        enseignement: seance.id_enseignement ? await cache.get(`enseignement|${seance.id_enseignement}`) : null,
    };
    if (!entree.creneau || !entree.cours) throw new Error("retenirDansCache : la séance doit d'abord être validée avec ce cache");
    if (!cache.has("enAttente")) cache.set("enAttente", []);
    cache.get("enAttente").push(entree);
    if (cache.has(`duJour|${date}`)) (await cache.get(`duJour|${date}`)).push(entree);
    const [lundi] = semaineDe(date);
    if (cache.has(`semaine|${seance.id_user_enseignant}|${lundi}`)) (await cache.get(`semaine|${seance.id_user_enseignant}|${lundi}`)).push(entree);
};
