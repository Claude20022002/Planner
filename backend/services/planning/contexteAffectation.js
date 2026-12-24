// Rôle : lire en base ce que les règles d'une séance demandent, sous la forme du verdict partagé.
import { Op } from "sequelize";
import { Affectation, Cours, CoursComposante, Creneau, Enseignant, Enseignement, Evenement, Filiere, Groupe, Salle, Users } from "../../models/index.js";
import { STATUTS_ACTIFS, duree, jourDe, pairesDeTrajet } from "../../../shared/planning/verdict/index.js";
import { plagesDeLaSeance } from "../moteur/contraintes/plagesDeLaSeance.js";
import { groupesLies, ligneesDe } from "./groupes.js";
import { lireParametre, minutesTrajet } from "./referentiel.js";
import { disponibiliteEnseignant } from "./enseignants.js";
import { occupationsDuJour } from "./occupations.js";
import { evaluerCapaciteSalle, lireMargeSalle } from "./capaciteSalle.js";
import { appliquerRamadan, creneauEffectif } from "./ramadan.js";
import { INCLUDE_EQUIPE, enAttente, enseignantsDe, groupesDe, memo, seancesDuJour, semaineDe } from "./seancesEnCache.js";

/**
 * Lit tout ce que les règles d'une séance demandent. Avec `cache`, une passe en série (déploiement)
 * ne relit pas ce qui ne change pas ; avec `verrouiller`, la salle, les enseignants et les groupes
 * sont verrouillés dans `transaction`.
 * @returns {Promise<{ regles: object, serveur: object }>} `regles` : le contexte du verdict partagé
 *   (`evaluerRegles`) ; `serveur` : les lignes lues, pour les messages et les preuves
 */
export const chargerContexte = async (seance, { transaction, verrouiller = false, cache = null }) => {
    const lu = (cle, charger) => memo(cache, cle, charger);
    const parametre = (cle) => lu(`parametre|${cle}`, () => lireParametre(cle));

    const [creneauNormal, groupe, salle, cours, enseignement] = await Promise.all([
        lu(`creneau|${seance.id_creneau}`, () => Creneau.findByPk(seance.id_creneau, { transaction })),
        lu(`groupe|${seance.id_groupe}`, () => Groupe.findByPk(seance.id_groupe, { transaction, include: [{ model: Filiere, as: "filiere" }] })),
        seance.id_salle ? lu(`salle|${seance.id_salle}`, () => Salle.findByPk(seance.id_salle, { transaction })) : null,
        lu(`cours|${seance.id_cours}`, () => Cours.findByPk(seance.id_cours, { transaction })),
        seance.id_enseignement
            ? lu(`enseignement|${seance.id_enseignement}`, () =>
                  Enseignement.findByPk(seance.id_enseignement, {
                      transaction,
                      include: [{ model: Groupe, as: "groupes", through: { attributes: [] } }, { model: CoursComposante, as: "composante" }, INCLUDE_EQUIPE],
                  }),
              )
            : null,
    ]);
    const manquants = [
        !creneauNormal && { type: "creneau", id: seance.id_creneau },
        !groupe && { type: "groupe", id: seance.id_groupe },
        seance.id_salle && !salle && { type: "salle", id: seance.id_salle },
        !cours && { type: "cours", id: seance.id_cours },
        seance.id_enseignement && !enseignement && { type: "enseignement", id: seance.id_enseignement },
    ].filter(Boolean);
    if (manquants.length) return { regles: { manquants }, serveur: {} };

    const date = seance.date_seance;
    // Pendant le Ramadan, même rang mais horaires réduits (variante de la grille)
    const creneau = await lu(`effectif|${creneauNormal.id_creneau}|${date}`, () => creneauEffectif(creneauNormal, date, { transaction, cache }));
    const idsEnseignants = enseignantsDe(seance, enseignement);
    const idsGroupes = groupesDe(seance, enseignement);
    const groupesOccupes = new Set((await Promise.all(idsGroupes.map((id) => lu(`lies|${id}`, () => groupesLies(id, transaction))))).flat());
    // Lignées des étudiants concernés (chaque groupe le plus fin et ses ancêtres) : plages et heures par jour
    const lignees = (await Promise.all(idsGroupes.map((id) => lu(`lignees|${id}`, () => ligneesDe(id, transaction))))).flat();

    if (verrouiller) {
        const lock = transaction.LOCK.UPDATE;
        if (salle) await Salle.findByPk(salle.id_salle, { transaction, lock });
        await Users.findAll({ where: { id_user: idsEnseignants }, transaction, lock });
        await Groupe.findAll({ where: { id_groupe: [...groupesOccupes] }, transaction, lock });
    }
    const enseignants = await lu(`enseignants|${[...idsEnseignants].sort().join(",")}`, () =>
        Users.findAll({
            where: { id_user: idsEnseignants },
            attributes: ["id_user", "nom", "prenom"],
            include: [{ model: Enseignant, as: "enseignant" }],
            transaction,
        }),
    );
    const parIdEnseignant = new Map(enseignants.map((u) => [u.id_user, u]));
    const regime = groupe.filiere?.regime ?? "initiale";

    // Plages déclarées par l'école (MOT-13b), retenues par le moteur des contraintes
    const plages = await plagesDeLaSeance(
        {
            date,
            jour: jourDe(date),
            creneau,
            regime,
            idCours: cours.id_cours,
            idFiliere: cours.id_filiere,
            feuilles: lignees.map((l) => l.feuille),
            enseignants: idsEnseignants,
            idSalle: salle?.id_salle ?? null,
        },
        { lu, transaction },
    );
    const composante = enseignement?.composante ?? null;
    const effectif = enseignement ? enseignement.groupes.reduce((total, g) => total + (g.effectif || 0), 0) : groupe.effectif || 0;
    const capacite = salle ? evaluerCapaciteSalle(salle, effectif, await lu(`margeSalle|${date}`, () => lireMargeSalle({ date, transaction }))) : null;

    // Séances du jour (la séance validée exclue) ; en cache, la liste du jour suit les écritures
    const duJour = (await seancesDuJour(date, { lu, cache, transaction })).filter(
        (a) => !seance.id_affectation || a.id_affectation !== Number(seance.id_affectation),
    );
    const autres = duJour.map((a) => ({
        id_affectation: a.id_affectation,
        heure_debut: a.creneau.heure_debut,
        heure_fin: a.creneau.heure_fin,
        id_salle: a.id_salle,
        salle: a.salle ? { id_campus: a.salle.id_campus } : null,
        enseignants: enseignantsDe(a, a.enseignement),
        groupes: groupesDe(a, a.enseignement),
        ligne: a,
    }));
    const horsCours = await lu(`horsCours|${date}`, () => occupationsDuJour(date, { transaction, sources: ["reservation", "examen"] }));
    const occupations = horsCours.map((o) => ({ ...o, salles: o.salles.map((x) => x.id_salle) }));

    const regles = {
        manquants: [],
        date,
        regime,
        creneau,
        plages,
        salle,
        capacite,
        effectif,
        composante,
        groupe,
        groupesOccupes,
        lignees,
        autres,
        occupations,
        enseignants: idsEnseignants,
        titulaire: seance.id_user_enseignant,
        equipe: enseignement ? enseignement.services.map((s) => s.id_user) : null,
    };
    // Trajet entre campus : seulement les paires que les règles vont comparer
    regles.trajets = {};
    for (const [depart, arrivee] of pairesDeTrajet(regles)) {
        regles.trajets[`${depart}|${arrivee}`] = await lu(`trajet|${depart}|${arrivee}`, () => minutesTrajet(depart, arrivee));
    }
    regles.maxHeures = { groupe: await parametre("max_heures_jour_groupe"), enseignant: await parametre("max_heures_jour_enseignant") };
    regles.evenements = await lu(`evenements|${date}`, () =>
        Evenement.findAll({ where: { bloque_affectations: true, date_debut: { [Op.lte]: date }, date_fin: { [Op.gte]: date } }, transaction }),
    );

    // Enseignants : disponibilité et vœux, charge de la semaine si un plafond est fixé
    const [lundi, dimanche] = semaineDe(date);
    const dispos = new Map();
    regles.personnes = [];
    for (const idUser of idsEnseignants) {
        const dispo = await disponibiliteEnseignant({ idUser, date, idCreneau: creneau.id_creneau }, { cache });
        dispos.set(idUser, dispo);
        const plafond = parIdEnseignant.get(idUser)?.enseignant?.max_heures_semaine;
        let minutesSemaine = 0;
        if (plafond) {
            const chargerSemaine = async () => {
                const liste = await Affectation.findAll({
                    where: { id_user_enseignant: idUser, statut: STATUTS_ACTIFS, date_seance: { [Op.between]: [lundi, dimanche] } },
                    include: [{ model: Creneau, as: "creneau" }],
                    transaction,
                });
                await appliquerRamadan(liste, { transaction });
                return [...liste, ...enAttente(cache).filter((a) => a.id_user_enseignant === idUser && a.date_seance >= lundi && a.date_seance <= dimanche)];
            };
            const semaine = (await lu(`semaine|${idUser}|${lundi}`, chargerSemaine)).filter(
                (a) => !seance.id_affectation || a.id_affectation !== Number(seance.id_affectation),
            );
            minutesSemaine = semaine.reduce((t, a) => t + duree(a.creneau), 0);
        }
        regles.personnes.push({ id_user: idUser, disponible: dispo.disponible, preference: dispo.preference, plafond: plafond || null, minutesSemaine });
    }

    return { regles, serveur: { date, salle, composante, parIdEnseignant, plages, dispos, groupesOccupes } };
};
