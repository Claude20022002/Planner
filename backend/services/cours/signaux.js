// Rôle : COU-20 : « Je suis perdu ». L'étudiant signale pendant la séance ; l'enseignant de la séance lit un nombre, jamais un nom, et reçoit un avis (avisPerdus.js).
import { createHmac } from "node:crypto";
import { Op } from "sequelize";
import { contexteCourant } from "../../contexte/etablissement.js";
import { SignalSeance } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { resumeErreur } from "../../utils/erreurJournal.js";
import { avecAncetres, avecDescendants } from "../planning/groupes.js";
import { etudiantsAttendus, peutFaireAppel } from "../presences/appel.js";
import { prevenirProfs } from "./avisPerdus.js";
import { classeAutorisee } from "./droits.js";
import { groupesDeLaSeance, seancesEnCours } from "./seanceEnCours.js";

export const DUREE_SIGNAL_MS = 5 * 60 * 1000;
/** Sous ce nombre, l'enseignant lit « moins de 3 », zéro compris : voir le nombre bouger à l'appui désignerait quelqu'un. */
export const SEUIL_AFFICHE = 3;

const RIEN = { en_cours: false };
// Des durées et non des heures : un téléphone mal réglé compte juste quand même
const secondes = (fin, maintenant) => Math.max(0, Math.ceil((fin - maintenant) / 1000));

/** Empreinte de l'étudiant pour cette séance seulement : elle empêche de le compter deux fois. */
export const jetonDuSignal = (idSeance, idUser) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new ErreurMetier("Cette action est indisponible sur ce serveur", 503);
    return createHmac("sha256", secret).update("planner-signal-seance-v1\0").update(`${contexteCourant().nom}.${idSeance}.${idUser}`).digest("base64url");
};

/** Dit si une séance concerne ce groupe : lui, la promotion qui le contient, ou l'un de ses sous-groupes. */
const concerne = async (idGroupe) => {
    const lies = new Set([...(await avecAncetres([idGroupe])), ...(await avecDescendants([idGroupe]))]);
    return ({ seance }) => groupesDeLaSeance(seance).some((id) => lies.has(id));
};

/** Inscrit dans deux groupes du même module, l'étudiant signale d'abord dans la séance de la classe ouverte, sinon dans celle où il est. */
const seanceDeLEtudiant = async (user, idCours, idGroupe, maintenant) => {
    const seances = await seancesEnCours(idCours, maintenant);
    if (!seances.length) return null;
    const ici = await concerne(idGroupe);
    for (const enCours of [...seances.filter(ici), ...seances.filter((s) => !ici(s))]) {
        if ((await etudiantsAttendus(enCours.seance)).some((e) => e.id_user === user.id_user)) return enCours;
    }
    return null;
};

const seanceDuProf = async (user, idCours, idGroupe, maintenant) => {
    const siennes = (await seancesEnCours(idCours, maintenant)).filter(({ seance }) => peutFaireAppel(user, seance));
    if (!siennes.length) return null;
    return siennes.find(await concerne(idGroupe)) ?? null;
};

const vifs = (idSeance, maintenant) => ({ id_affectation: idSeance, expire_le: { [Op.gt]: maintenant } });

const vueEtudiant = async (user, enCours, maintenant) => {
    if (!enCours) return RIEN;
    const id = enCours.seance.id_affectation;
    const signal = await SignalSeance.findOne({ where: { ...vifs(id, maintenant), jeton: jetonDuSignal(id, user.id_user) } });
    return { en_cours: true, reste_s: secondes(enCours.fin, maintenant), signale_s: signal ? secondes(signal.expire_le, maintenant) : null };
};

/**
 * « 4 perdus sur 4 » désigne toute la classe à qui a la liste d'appel : le nombre s'arrête à un de moins
 * que l'effectif, et l'écran dit alors « au moins ». Jusqu'à 3 étudiants, aucun nombre ne sort.
 */
const nombreAffiche = (perdus, effectif) => {
    const nombre = Math.min(perdus, effectif - 1);
    return nombre >= SEUIL_AFFICHE ? nombre : null;
};

const compter = async (seance, maintenant, transaction = undefined) => {
    const [perdus, attendus] = await Promise.all([
        SignalSeance.count({ where: vifs(seance.id_affectation, maintenant), transaction }),
        etudiantsAttendus(seance, transaction),
    ]);
    return { perdus: nombreAffiche(perdus, attendus.length), effectif: attendus.length };
};

const vueProf = async (enCours, maintenant) => {
    if (!enCours) return RIEN;
    const { perdus, effectif } = await compter(enCours.seance, maintenant);
    return { en_cours: true, reste_s: secondes(enCours.fin, maintenant), effectif, seuil: SEUIL_AFFICHE, perdus };
};

const assezDePerdus = async (...args) => (await compter(...args)).perdus !== null;
/** L'avis part quand le nombre s'affiche. Un avis manqué ne fait pas échouer le signal, et l'étudiant n'en sait rien. */
const prevenirSiBesoin = (seance, cours, maintenant) =>
    prevenirProfs(seance, cours, assezDePerdus, maintenant)
        .catch((erreur) => console.error("[perdus] avis au prof impossible :", resumeErreur(erreur)));

const reserve = () => new ErreurMetier("Réservé aux étudiants et à l'enseignant de la séance", 403);

/** Ce que voit le compte : son propre signal, ou le nombre s'il enseigne la séance. */
export const lireSignaux = async (user, idCours, idGroupe, maintenant = new Date()) => {
    if (!["etudiant", "enseignant"].includes(user.role)) throw reserve();
    const { cours, groupe } = await classeAutorisee(user, idCours, idGroupe);
    return user.role === "etudiant"
        ? vueEtudiant(user, await seanceDeLEtudiant(user, cours.id_cours, groupe.id_groupe, maintenant), maintenant)
        : vueProf(await seanceDuProf(user, cours.id_cours, groupe.id_groupe, maintenant), maintenant);
};

const seancePourSignaler = async (user, idCours, idGroupe, maintenant) => {
    if (user.role !== "etudiant") throw new ErreurMetier("Réservé aux étudiants", 403);
    const { cours, groupe } = await classeAutorisee(user, idCours, idGroupe);
    const enCours = await seanceDeLEtudiant(user, cours.id_cours, groupe.id_groupe, maintenant);
    if (!enCours) throw new ErreurMetier("Vous n'avez pas ce cours en ce moment", 409, "HORS_SEANCE");
    return { ...enCours, cours };
};

/** Signaler : cinq minutes, sans dépasser la fin du cours. Un second appui repart pour cinq minutes et ne compte pas deux fois. */
export const signalerPerdu = async (user, idCours, idGroupe, maintenant = new Date()) => {
    const enCours = await seancePourSignaler(user, idCours, idGroupe, maintenant);
    const id = enCours.seance.id_affectation;
    const expire = new Date(Math.min(maintenant.getTime() + DUREE_SIGNAL_MS, enCours.fin.getTime()));
    await SignalSeance.upsert({ id_affectation: id, jeton: jetonDuSignal(id, user.id_user), expire_le: expire });
    await prevenirSiBesoin(enCours.seance, enCours.cours, maintenant);
    return vueEtudiant(user, enCours, maintenant);
};

export const retirerPerdu = async (user, idCours, idGroupe, maintenant = new Date()) => {
    const enCours = await seancePourSignaler(user, idCours, idGroupe, maintenant);
    const id = enCours.seance.id_affectation;
    await SignalSeance.destroy({ where: { id_affectation: id, jeton: jetonDuSignal(id, user.id_user) } });
    return vueEtudiant(user, enCours, maintenant);
};

/** Rien n'est gardé après le cours : un signal n'expire jamais après la fin de sa séance. */
export const purgerSignaux = (maintenant = new Date()) => SignalSeance.destroy({ where: { expire_le: { [Op.lte]: maintenant } } });
