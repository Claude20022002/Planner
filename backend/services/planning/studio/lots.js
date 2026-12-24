// Rôle : contrôler, revalider et appliquer un lot du studio dans une transaction.
import { randomUUID } from "node:crypto";
import { Op, Transaction, literal } from "sequelize";
import { enTransaction } from "../../../models/acces.js";
import {
    Affectation, Cours, CoursComposante, Creneau, Enseignant, Enseignement, EnvoiEdt, Filiere, Groupe, HistoriqueAffectation, Salle, Users,
} from "../../../models/index.js";
import { evaluerPose, indexerJeu, jourDe } from "../../../../shared/planning/verdict/index.js";
import { CATALOGUE_MOTIFS } from "../../generation/timefold/explications.js";
import { lignesPubliees } from "../../calendrier/versionPubliee.js";
import { aDroit } from "../../habilitations/matrice.js";
import { objetDansPortee } from "../../habilitations/portee.js";
import { ErreurMetier } from "../enseignements.js";
import { creneauEffectif } from "../ramadan.js";
import { INCLUDE_EQUIPE } from "../seancesEnCache.js";
import { enregistrerSeance, resoudreConflitsObsoletes } from "../seances.js";
import { jeuCompletDeLaSemaine } from "./jeuComplet.js";
import { datesDeLaSemaine } from "./semaine.js";

export const DROIT_ECRITURE = "planning.ecrire";
export const LIMITE_OCTETS_LOT = 256 * 1024;
export const LIMITE_CARTES = 200;
const DROIT_FORCAGE = "planning.forcer";
const TYPES = ["deplacer", "changer_salle", "changer_enseignant"];
const CHAMPS = ["date_seance", "id_creneau", "id_salle", "id_user_enseignant"];
const placementDe = (s) => Object.fromEntries(CHAMPS.map((c) => [c, s[c]]));
const iso = (date) => date == null ? null : new Date(date).toISOString();
const avantDe = (s) => ({ ...placementDe(s), maj: iso(s.updatedAt) });
const projetDe = (carte, s) => ({
    id_affectation: s.id_affectation, id_enseignement: s.id_enseignement, id_cours: s.id_cours, id_groupe: s.id_groupe, statut: s.statut,
    ...placementDe(s), ...carte.apres,
});
const parId = (lignes, cle) => new Map(lignes.map((l) => [l[cle], l]));
const uniques = (ids) => [...new Set(ids.filter((id) => id != null))];
const objet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const identifiant = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647;
export const dateValide = (v) => typeof v === "string" && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(v)
    && !Number.isNaN(Date.parse(v)) && iso(v).slice(0, 10) === v;
const valeurValide = (c, v) => c === "date_seance" ? dateValide(v) : (c === "id_salle" && v === null) || identifiant(v);

const refus = (status, code, details = {}, message = "Le lot de changements a été refusé") =>
    Object.assign(new ErreurMetier(message, status, code), { details });
const invalide = (champ) => refus(400, "lot_invalide", { champ });
export const lotTropGrand = () => refus(413, "lot_trop_grand");
const horsPortee = () => refus(404, "hors_portee", {}, "Ressource introuvable");
const droitManquant = () => refus(403, "DROIT_REQUIS", {}, "Accès refusé");

export const validerCartes = (corps) => {
    if (!Array.isArray(corps?.cartes) || !corps.cartes.length) throw invalide("cartes");
    if (corps.cartes.length > LIMITE_CARTES) throw lotTropGrand();
    const seances = new Set();
    return corps.cartes.map((carte) => {
        if (!objet(carte) || typeof carte.id !== "string" || !carte.id.trim()) throw invalide("id");
        if (typeof carte.type !== "string" || typeof carte.objet !== "string") throw invalide("type");
        if (carte.objet !== "seance" || !TYPES.includes(carte.type)) {
            throw refus(422, "type_pas_encore_pris_en_charge", { carte: carte.id });
        }
        const { seance, apres, forcer = false } = carte;
        if (!objet(seance) || !identifiant(seance.id) || seances.has(seance.id)) throw invalide("seance.id");
        seances.add(seance.id);
        if (!objet(seance.avant) || CHAMPS.some((c) => !valeurValide(c, seance.avant[c]))) throw invalide("seance.avant");
        const { maj } = seance.avant;
        if (typeof maj !== "string" || !dateValide(maj.slice(0, 10)) || Number.isNaN(Date.parse(maj)) || iso(maj) !== maj) {
            throw invalide("seance.avant.maj");
        }
        if (!objet(apres) || !Object.keys(apres).length || Object.entries(apres).some(([c, v]) => !CHAMPS.includes(c) || !valeurValide(c, v))) {
            throw invalide("apres");
        }
        if (typeof forcer !== "boolean") throw invalide("forcer");
        const justification = typeof carte.justification === "string" ? carte.justification.trim() : "";
        if (forcer && (justification.length < 3 || justification.length > 500)) throw invalide("justification");
        return { id: carte.id, seance, apres, forcer, justification };
    });
};

export const versionChangee = (avant, seance) => {
    const actuelle = avantDe(seance);
    return Object.keys(actuelle).some((c) => avant[c] !== actuelle[c]);
};

const idsEnseignants = (e, role) => (e?.services ?? []).filter((s) => !role || s.role === role).map((s) => s.id_user);
const groupesDe = (s, e) => uniques([s.id_groupe, ...(e?.groupes ?? []).map((g) => g.id_groupe)]);

const lire = (modele, ids, transaction, options = {}) => ids.length
    ? modele.findAll({ where: { [modele.primaryKeyAttribute]: ids }, transaction, ...options })
    : [];
const sousVerrou = (modele, ids, transaction) => lire(modele, ids, transaction, {
    order: [[modele.primaryKeyAttribute, "ASC"]], lock: transaction.LOCK.UPDATE,
});
const chargerEnseignements = (seances, transaction) => lire(Enseignement, uniques(seances.map((s) => s.id_enseignement)), transaction, {
    include: [{ model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
        { model: CoursComposante, as: "composante" }, INCLUDE_EQUIPE],
});

const refuserVersions = async (changees, transaction) => {
    const historiques = await HistoriqueAffectation.findAll({
        where: { id_affectation: changees.map((s) => s.id_affectation) },
        include: [{ model: Users, as: "user_modificateur", attributes: ["nom", "prenom"] }],
        order: [["id_historique", "ASC"]], transaction,
    });
    const derniers = parId(historiques, "id_affectation");
    const seances = changees.map((s) => {
        const h = derniers.get(s.id_affectation);
        const modifiee_le = iso(s.updatedAt);
        const auteur = h && [iso(h.createdAt), iso(h.date_action)].includes(modifiee_le)
            && CHAMPS.every((c) => h.nouveaux_donnees?.[c] === s[c]) ? h.user_modificateur : null;
        return { id: s.id_affectation, modifiee_le, modifiee_par: auteur ? [auteur.prenom, auteur.nom].filter(Boolean).join(" ") || null : null };
    });
    throw refus(409, "version_changee", { seances });
};

export const jeuFinal = (jeu, idsDuLot, poses) => indexerJeu({
    ...jeu,
    seances: [...jeu.seances.filter((s) => !idsDuLot.has(s.id_affectation)), ...poses],
});

const referenceAbsente = (type, id) => ({ code: "introuvable", bloquant: true, forceable: false, faits: { reference: { type, id } } });
export const estForcable = (v) => v.code !== "introuvable" && v.forceable !== false;
const ressource = (v, pose) => v.faits?.reference ?? v.faits?.cibles?.[0]
    ?? (v.id_user ? { type: "enseignant", id: v.id_user } : null)
    ?? (v.code === "conflit_salle" ? { type: "salle", id: pose.id_salle } : { type: "seance", id: pose.id_affectation });
const detailsViolation = (v, pose) => ({
    code: v.code, ressource: ressource(v, pose), solution: CATALOGUE_MOTIFS[v.code]?.solution.fr ?? "Vérifiez la place choisie.",
    forcable: v.bloquant && estForcable(v),
});

const jeuxDesDestinations = async (poses, idsDuLot, ressources, transaction) => {
    const parSemaine = new Map();
    for (const pose of poses) {
        const [lundi] = datesDeLaSemaine(pose.date_seance);
        if (!parSemaine.has(lundi)) parSemaine.set(lundi, []);
        parSemaine.get(lundi).push(pose);
    }
    const indexParSeance = new Map();
    for (const [lundi, nouvelles] of parSemaine) {
        const jeu = await jeuCompletDeLaSemaine(lundi, { transaction });
        jeu.cours = [...parId([...jeu.cours, ...ressources.cours], "id_cours").values()];
        jeu.enseignements = [...parId([...jeu.enseignements, ...ressources.enseignements], "id_enseignement").values()];
        const creneaux = parId(jeu.creneaux, "id_creneau");
        const cacheHoraires = new Map();
        for (const pose of nouvelles) {
            const c = ressources.creneaux.get(pose.id_creneau);
            if (!c) continue;
            if (!creneaux.has(c.id_creneau)) {
                jeu.creneaux.push(c);
                creneaux.set(c.id_creneau, c);
            }
            const cle = `${c.id_creneau}|${pose.date_seance}`;
            if (!jeu.horaires[cle] && c.jour_semaine !== jourDe(pose.date_seance)) {
                jeu.horaires[cle] = await creneauEffectif(c, pose.date_seance, { transaction, cache: cacheHoraires });
            }
            const horaire = jeu.horaires[cle] ?? c;
            Object.assign(pose, { heure_debut: horaire.heure_debut, heure_fin: horaire.heure_fin });
        }
        const index = jeuFinal(jeu, idsDuLot, nouvelles);
        for (const pose of nouvelles) indexParSeance.set(pose.id_affectation, index);
    }
    return indexParSeance;
};

const bilanEnseignant = async (seances, poses, groupes, enseignements, transaction) => {
    const enfants = new Map();
    for (const g of groupes) {
        if (!enfants.has(g.id_groupe_parent)) enfants.set(g.id_groupe_parent, []);
        enfants.get(g.id_groupe_parent).push(g.id_groupe);
    }
    const classes = seances.map((s) => {
        const ids = new Set(groupesDe(s, enseignements.get(s.id_enseignement)));
        for (const id of ids) for (const enfant of enfants.get(id) ?? []) ids.add(enfant);
        return ids;
    });
    const mois = (s) => s.date_seance.slice(0, 7);
    const envois = await EnvoiEdt.findAll({
        where: {
            id_groupe: uniques(classes.flatMap((ids) => [...ids])),
            [Op.or]: [{ mois: uniques([...seances, ...poses].map(mois)) }, literal("JSON_OVERLAPS(JSON_EXTRACT(seances, '$[*].id'), $ids) = 1")],
        },
        bind: { ids: JSON.stringify(seances.map((s) => s.id_affectation)) },
        attributes: ["mois", "id_groupe", "seances", "envoye_le"], transaction,
    });
    const publies = new Set(envois.map((e) => `${e.mois}:${e.id_groupe}`));
    const lignes = lignesPubliees(envois);
    const publie = (s, i) => [...classes[i]].some((id) => publies.has(`${mois(s)}:${id}`));
    const avaitUnePublication = (s, i) => lignes.has(s.id_affectation) || publie(s, i);
    return {
        modifiees_mois_publie: seances.filter(avaitUnePublication).length,
        vers_mois_publie: poses.filter((s, i) => !avaitUnePublication(seances[i], i) && publie(s, i)).length,
    };
};

export const appliquerLot = async (cartes, user) => enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (transaction) => {
    const ids = cartes.map((c) => c.seance.id);
    const verrouillees = parId(await sousVerrou(Affectation, ids, transaction), "id_affectation");
    const seances = ids.map((id) => verrouillees.get(id));
    if (seances.some((s) => !s)) throw horsPortee();
    const groupes = await Groupe.findAll({ attributes: ["id_groupe", "id_groupe_parent", "id_filiere", "niveau"],
        include: [{ model: Filiere, as: "filiere", attributes: ["cycle"] }], transaction });
    const couples = parId(groupes.map((g) => ({ ...g.get({ plain: true }), cycle: g.filiere?.cycle ?? null })), "id_groupe");
    const enseignements = parId(await chargerEnseignements(seances, transaction), "id_enseignement");
    const portees = seances.map((s) => groupesDe(s, enseignements.get(s.id_enseignement)).map((id) => couples.get(id)).filter(Boolean));
    if (portees.some((p) => !objetDansPortee(user, p, DROIT_ECRITURE))) throw horsPortee();
    if (cartes.some((c, i) => c.forcer && (!aDroit(user, DROIT_FORCAGE) || !objetDansPortee(user, portees[i], DROIT_FORCAGE)))) {
        throw droitManquant();
    }
    const changees = seances.filter((s, i) => versionChangee(cartes[i].seance.avant, s));
    if (changees.length) await refuserVersions(changees, transaction);
    if (cartes.some((c, i) => Object.entries(c.apres).every(([cle, v]) => seances[i][cle] === v))) throw invalide("apres");
    const poses = cartes.map((c, i) => projetDe(c, seances[i]));
    const indexGroupes = indexerJeu({ groupes });
    // Même ordre que l'écriture individuelle. Les lectures du verdict suivent ces verrous.
    await sousVerrou(Salle, uniques([...seances, ...poses].map((s) => s.id_salle)), transaction);
    await sousVerrou(Users, uniques([...seances, ...poses].flatMap((s) =>
        [s.id_user_enseignant, ...idsEnseignants(enseignements.get(s.id_enseignement), "co_enseignant")])), transaction);
    await sousVerrou(Groupe, uniques(portees.flatMap((p) => p.flatMap((g) => indexGroupes.groupesLies(g.id_groupe)))), transaction);
    const ressources = {
        creneaux: parId(await lire(Creneau, uniques(poses.map((s) => s.id_creneau)), transaction), "id_creneau"),
        cours: await lire(Cours, uniques(poses.map((s) => s.id_cours)), transaction, { attributes: ["id_cours", "id_filiere"] }),
        enseignants: parId(await lire(Enseignant, uniques(poses.map((s) => s.id_user_enseignant)), transaction), "id_user"),
        enseignements: [...enseignements.values()].map((e) => ({
            id_enseignement: e.id_enseignement, composante: e.composante, groupes: e.groupes.map((g) => g.id_groupe),
            equipe: idsEnseignants(e), co_enseignants: idsEnseignants(e, "co_enseignant"),
        })),
    };
    const jeux = await jeuxDesDestinations(poses, new Set(ids), ressources, transaction);
    const violations = poses.map((pose, i) => {
        const index = jeux.get(pose.id_affectation);
        const trouvees = !ressources.enseignants.has(pose.id_user_enseignant)
            ? [referenceAbsente("enseignant", pose.id_user_enseignant)] : evaluerPose(index, pose).violations;
        const bloquantes = trouvees.filter((v) => v.bloquant);
        if (bloquantes.length && (!cartes[i].forcer || bloquantes.some((v) => !estForcable(v)))) {
            throw refus(422, "lot_refuse", { carte: cartes[i].id, seance: ids[i], violations: trouvees.map((v) => detailsViolation(v, pose)) });
        }
        return trouvees.map(({ faits: _faits, ...v }) => ({ ...v, forceable: estForcable(v), message: CATALOGUE_MOTIFS[v.code]?.libelle.fr ?? v.code }));
    });
    const lot = randomUUID();
    const enseignant = await bilanEnseignant(seances, poses, groupes, enseignements, transaction);
    const avant = seances.map(avantDe);
    for (const [i, carte] of cartes.entries()) {
        const { apres: donnees, forcer, justification } = carte;
        await enregistrerSeance({ donnees, id: ids[i], user, forcer, justification, transaction,
            lot: { id: lot, seance: seances[i], violations: violations[i] } });
    }
    for (const id of ids) await resoudreConflitsObsoletes(id, transaction, { horairesEffectifs: true });
    const actualisees = parId(await lire(Affectation, ids, transaction, { attributes: ["id_affectation", "updatedAt"] }), "id_affectation");
    return { lot, seances: ids.map((id, i) => ({ id, avant: avant[i], apres: placementDe(poses[i]), maj: iso(actualisees.get(id).updatedAt) })), enseignant };
});
