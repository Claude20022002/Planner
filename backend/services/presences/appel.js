/** Appel ordinaire, liste des attendus et contrôles de la séance. */
import { FUSEAU_ECOLE as FUSEAU } from "../../config/fuseau.js";
import crypto from "crypto";
import { Affectation, AppareilEtudiant, AppelSeance, Appartenir, Cours, Creneau, Enseignement, EnseignementEnseignant, Groupe, Presence, Salle, SignalementPresence, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { versionsPourEnseignant } from "../planning/seancesDeLEnseignant.js";
import { avecDescendants } from "../planning/groupes.js";
import { journaliser } from "../journalSecurite.js";
import { justifieesParmi } from "../absences/etatAbsence.js";
import { avecAppelVerrouille, avancerRevision } from "./transactionAppel.js";

/**
 * Appel par QR code en séance (phase I1). L'enseignant ouvre l'appel le jour de la séance et
 * affiche un QR code qui change toutes les 30 secondes : « id.fenêtre.signature », signé par un
 * secret propre à l'appel (HMAC-SHA256). Un code reste valable une minute (fenêtre courante et
 * précédente) : une photo du QR envoyée à un absent ne sert plus longtemps. L'étudiant le scanne
 * depuis l'application (ou l'appareil photo du téléphone : le QR est une adresse du site). Seuls
 * les étudiants des groupes de la séance sont acceptés. L'enseignant peut cocher à la main ; en
 * fermant l'appel, la séance est marquée réalisée (suivi du réalisé, P7).
 *
 * Anti-fraude : le scan ne passe que par l'application (identifiant d'installation), et un même
 * téléphone ne pointe qu'un seul étudiant par séance (sinon refus et signalement des deux). Un
 * compte = un téléphone : au premier scan, le compte est lié au téléphone ; ensuite un scan depuis
 * un autre téléphone, ou depuis le téléphone lié à un autre compte, est refusé et signalé
 * (l'administration délie en cas de changement de téléphone). Si
 * l'enseignant le souhaite (facultatif), une vérification surprise tire quelques présents au
 * hasard : il les appelle, un absent perd sa présence et est signalé.
 */

export const FENETRE_MS = 30 * 1000;
export const CODE = /^(\d{1,10})\.(\d{1,12})\.([A-Za-z0-9_-]{22})$/;
export const STATUTS_FERMABLES = ["planifie", "confirme", "reporte"];
export const VERIFICATION_MAX = 5;

const aujourdhui = (maintenant = new Date()) => maintenant.toLocaleDateString("en-CA", { timeZone: FUSEAU });
export const fenetreDe = (maintenant = new Date()) => Math.floor(maintenant.getTime() / FENETRE_MS);
export const signature = (secret, idSeance, fenetre) => crypto.createHmac("sha256", secret).update(`${idSeance}.${fenetre}`).digest("base64url").slice(0, 22);
const nomComplet = (u) => (u ? `${u.prenom} ${u.nom}` : null);
export const adresseDuCode = (code) => `${(process.env.FRONTEND_URL || "").replace(/\/$/, "")}/presence?c=${encodeURIComponent(code)}`;

export const seanceOuErreur = async (id, transaction) => {
    const n = Number(id);
    const seance = Number.isInteger(n) && n > 0
        ? await Affectation.findByPk(n, {
              transaction,
              include: [
                  { model: Cours, as: "cours", attributes: ["nom_cours"] },
                  { model: Creneau, as: "creneau", attributes: ["heure_debut", "heure_fin"] },
                  { model: Salle, as: "salle" },
                  { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe"] },
                  {
                      model: Enseignement,
                      as: "enseignement",
                      attributes: ["id_enseignement"],
                      include: [
                          { model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role", "statut_service"], required: false },
                          { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
                      ],
                  },
              ],
          })
        : null;
    if (!seance) throw new ErreurMetier("Séance introuvable", 404);
    return seance;
};

/**
 * Enseignant principal ou co-enseignant de la séance, ou administration.
 * Exportée : l'emploi du temps de l'enseignant (MOB-02) en tire `peut_appeler` par séance, plutôt
 * que de recopier la règle dans une seconde fonction.
 */
export const peutFaireAppel = (user, seance) =>
    user.role === "admin" ||
    (user.role === "enseignant" &&
        (seance.id_user_enseignant === user.id_user || (seance.enseignement?.services ?? []).some((s) => s.id_user === user.id_user && s.role === "co_enseignant" && s.statut_service !== "refuse")));

/** Enseignant de la séance et co-enseignants (ceux qui peuvent faire l'appel). */
export const enseignantsDe = (seance) => [
    ...new Set(
        [seance.id_user_enseignant, ...(seance.enseignement?.services ?? []).filter((s) => s.role === "co_enseignant" && s.statut_service !== "refuse").map((s) => s.id_user)].filter(Boolean)
    ),
];

export const seanceDeLEnseignant = async (user, id, transaction) => {
    const travail = await seanceOuErreur(id, transaction);
    const [seance] = user.role === "enseignant" ? await versionsPourEnseignant([travail], { transaction }) : [travail];
    if (!seance) throw new ErreurMetier("Séance introuvable", 404);
    if (!peutFaireAppel(user, seance)) throw new ErreurMetier("Réservé aux enseignants de la séance", 403);
    return seance;
};

/** Étudiants attendus : ceux des groupes de la séance (et des enseignements mutualisés) et de leurs sous-groupes. */
export const etudiantsAttendus = async (seance, transaction) => {
    const racines = [seance.id_groupe, ...(seance.enseignement?.groupes ?? []).map((g) => g.id_groupe)].filter(Boolean);
    const groupes = await avecDescendants([...new Set(racines)], transaction);
    if (!groupes.length) return [];
    const ids = [...new Set((await Appartenir.findAll({ where: { id_groupe: groupes }, attributes: ["id_user_etudiant"], transaction })).map((a) => a.id_user_etudiant))];
    return ids.length ? Users.findAll({ where: { id_user: ids, actif: true, role: "etudiant" }, attributes: ["id_user", "nom", "prenom"], order: [["nom", "ASC"], ["prenom", "ASC"]], transaction }) : [];
};

const codeCourant = (appel, maintenant = new Date()) => {
    const fenetre = fenetreDe(maintenant);
    return {
        code: `${appel.id_affectation}.${fenetre}.${signature(appel.secret, appel.id_affectation, fenetre)}`,
        expire_dans_ms: (fenetre + 1) * FENETRE_MS - maintenant.getTime(),
    };
};

export const resume = (seance) => ({
    id: seance.id_affectation,
    cours: seance.cours?.nom_cours ?? "Séance",
    date: String(seance.date_seance).slice(0, 10),
    heure_debut: String(seance.creneau?.heure_debut ?? "").slice(0, 5),
    heure_fin: String(seance.creneau?.heure_fin ?? "").slice(0, 5),
    salle: seance.salle?.nom_salle ?? null,
    groupe: seance.groupe?.nom_groupe ?? null,
});

// ── Enseignant ───────────────────────────────────────────────────────────

/** Ouvrir (ou rouvrir) l'appel, le jour de la séance seulement. */
export const ouvrirAppel = (user, id, maintenant = new Date()) => avecAppelVerrouille(id, async (transaction) => {
    const seance = await seanceDeLEnseignant(user, id, transaction);
    if (seance.statut === "annule") throw new ErreurMetier("Séance reportée", 409);
    if (String(seance.date_seance).slice(0, 10) !== aujourdhui(maintenant)) throw new ErreurMetier("L'appel se fait le jour de la séance", 409);
    const existant = await AppelSeance.findByPk(seance.id_affectation, { transaction });
    const change = !existant || Boolean(existant.ferme_le);
    const appel = existant
        ? await existant.update({ ferme_le: null }, { transaction })
        : await AppelSeance.create({ id_affectation: seance.id_affectation, secret: crypto.randomBytes(32).toString("base64url"), ouvert_le: maintenant, id_user_ouverture: user.id_user }, { transaction });
    if (change) await avancerRevision(seance.id_affectation, transaction);
    return { seance: resume(seance), ...codeCourant(appel, maintenant), url: adresseDuCode(codeCourant(appel, maintenant).code) };
});

/**
 * Code à afficher maintenant (l'écran de l'enseignant le redemande avant expiration), avec la
 * séance et les nombres de présents et d'attendus. Aucun nom d'étudiant ici : les présents affichés
 * sur l'écran projeté viennent de la liste d'appel.
 */
export const codeDeLAppel = async (user, id, maintenant = new Date()) => {
    const seance = await seanceDeLEnseignant(user, id);
    const appel = await AppelSeance.findByPk(seance.id_affectation);
    if (!appel || appel.ferme_le) throw new ErreurMetier("L'appel n'est pas ouvert", 409);
    const courant = codeCourant(appel, maintenant);
    const [presents, attendus] = await Promise.all([Presence.count({ where: { id_affectation: seance.id_affectation } }), etudiantsAttendus(seance)]);
    return { ...courant, url: adresseDuCode(courant.code), presents, attendus: attendus.length, seance: resume(seance) };
};

/** Liste d'appel : attendus, présents (et comment), état de l'appel. */
export const listeDAppel = async (user, id) => {
    const seance = await seanceDeLEnseignant(user, id);
    const [attendus, presences, appel, signalements, justifiees] = await Promise.all([
        etudiantsAttendus(seance),
        Presence.findAll({ where: { id_affectation: seance.id_affectation } }),
        AppelSeance.findByPk(seance.id_affectation),
        SignalementPresence.findAll({
            where: { id_affectation: seance.id_affectation },
            include: [{ model: Users, as: "lie", attributes: ["nom", "prenom"] }],
            order: [["createdAt", "ASC"], ["id_signalement", "ASC"]],
        }),
        // Absences que la scolarité a justifiées (VSC-03a) : l'enseignant ne voit que cet état
        justifieesParmi([seance.id_affectation]),
    ]);
    const parEtudiant = new Map(presences.map((p) => [p.id_user, p]));
    const signalesDe = (idUser) => signalements.filter((s) => s.id_user === idUser).map((s) => ({ motif: s.motif, lie: nomComplet(s.lie) }));
    return {
        seance: resume(seance),
        appel: appel ? { ouvert: !appel.ferme_le, ouvert_le: appel.ouvert_le, ferme_le: appel.ferme_le, ...(appel.provenance && { provenance: appel.provenance, recu_le: appel.hors_ligne_recu_le }) } : null,
        // « Présents » compte aussi les retards (ils sont dans la salle) ; les retards à part
        presents: presences.length,
        retards: presences.filter((p) => p.statut === "retard").length,
        etudiants: attendus.map((e) => ({
            id_user: e.id_user,
            nom: e.nom,
            prenom: e.prenom,
            present: parEtudiant.has(e.id_user),
            statut: parEtudiant.get(e.id_user)?.statut ?? "absent",
            justifiee: !parEtudiant.has(e.id_user) && justifiees.has(`${seance.id_affectation}:${e.id_user}`),
            motif: parEtudiant.get(e.id_user)?.motif ?? null,
            source: parEtudiant.get(e.id_user)?.source ?? null,
            marque_le: parEtudiant.get(e.id_user)?.marque_le ?? null,
            verifie: Boolean(parEtudiant.get(e.id_user)?.verifie_le),
            signalements: signalesDe(e.id_user),
        })),
    };
};

// Statut d'un étudiant (présent, en retard, absent) : services/presences/statuts.js

/**
 * Vérification surprise, facultative (l'enseignant la lance s'il le souhaite) : tire au hasard des
 * étudiants présents par scan et pas encore vérifiés, qu'il appelle à voix haute.
 */
export const tirerVerification = async (user, id, nombre = 3) => {
    const seance = await seanceDeLEnseignant(user, id);
    const n = Math.min(VERIFICATION_MAX, Math.max(1, Number.parseInt(nombre, 10) || 3));
    const candidats = await Presence.findAll({
        where: { id_affectation: seance.id_affectation, source: "qr", verifie_le: null },
        include: [{ model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] }],
    });
    // Mélange de Fisher-Yates avec un hasard non prévisible
    for (let i = candidats.length - 1; i > 0; i -= 1) {
        const j = crypto.randomInt(i + 1);
        [candidats[i], candidats[j]] = [candidats[j], candidats[i]];
    }
    return {
        etudiants: candidats.slice(0, n).map((p) => ({ id_user: p.id_user, nom: p.etudiant?.nom, prenom: p.etudiant?.prenom })),
        restants: Math.max(0, candidats.length - n),
    };
};

/** Résultat de la vérification : vu dans la salle (présence confirmée) ou absent (présence retirée, signalement). */
export const verifierEtudiant = (user, id, idEtudiant, present, maintenant = new Date()) => avecAppelVerrouille(id, async (transaction) => {
    const seance = await seanceDeLEnseignant(user, id, transaction);
    const presence = await Presence.findOne({ where: { id_affectation: seance.id_affectation, id_user: idEtudiant }, transaction });
    if (!presence) throw new ErreurMetier("Cet étudiant n'est pas marqué présent", 404);
    if (present) {
        await presence.update({ verifie_le: maintenant }, { transaction });
        await avancerRevision(seance.id_affectation, transaction);
        return { present: true };
    }
    await presence.destroy({ transaction });
    await SignalementPresence.create({ id_affectation: seance.id_affectation, id_user: idEtudiant, motif: "absent_verification", id_user_auteur: user.id_user }, { transaction });
    await avancerRevision(seance.id_affectation, transaction);
    return { present: false };
});

/** La clôture conserve un changement de statut de travail qui attend sa publication. */
export const marquerSeanceRealisee = async (seance, transaction) => {
    if (STATUTS_FERMABLES.includes(seance.statut) && STATUTS_FERMABLES.includes(seance.statutTravail ?? seance.statut)) {
        await seance.update({ statut: "realise" }, { transaction });
    }
};

/** Fermer l'appel : les codes ne passent plus, la séance est marquée réalisée. */
export const fermerAppel = (user, id, maintenant = new Date()) => avecAppelVerrouille(id, async (transaction) => {
    const seance = await seanceDeLEnseignant(user, id, transaction);
    const appel = await AppelSeance.findByPk(seance.id_affectation, { transaction });
    if (!appel) throw new ErreurMetier("Aucun appel pour cette séance", 404);
    await appel.update({ ferme_le: maintenant }, { transaction });
    await marquerSeanceRealisee(seance, transaction);
    await avancerRevision(seance.id_affectation, transaction);
    return { presents: await Presence.count({ where: { id_affectation: seance.id_affectation }, transaction }), statut: seance.statut };
});

// ── Étudiant ─────────────────────────────────────────────────────────────

export { scannerCode, mesPresences } from "./scanAppel.js";

// ── Administration ───────────────────────────────────────────────────────

/** Signalements récents (administration) : téléphones partagés et absents à une vérification. */
export const signalementsRecents = async (user, limite = 200) => {
    if (user.role !== "admin") throw new ErreurMetier("Réservé à l'administration", 403);
    const lignes = await SignalementPresence.findAll({
        include: [
            { model: Users, as: "etudiant", attributes: ["nom", "prenom"] },
            { model: Users, as: "lie", attributes: ["nom", "prenom"] },
            {
                model: Affectation,
                as: "seance",
                attributes: ["id_affectation", "date_seance"],
                include: [
                    { model: Cours, as: "cours", attributes: ["nom_cours"] },
                    { model: Groupe, as: "groupe", attributes: ["nom_groupe"] },
                ],
            },
        ],
        order: [["createdAt", "DESC"], ["id_signalement", "DESC"]],
        limit: limite,
    });
    const telephones = await AppareilEtudiant.findAll({ where: { id_user: [...new Set(lignes.map((l) => l.id_user))] }, attributes: ["id_user", "lie_le"] });
    const lieLe = new Map(telephones.map((t) => [t.id_user, t.lie_le]));
    return lignes.map((l) => ({
        id: l.id_signalement,
        motif: l.motif,
        le: l.createdAt,
        id_user: l.id_user,
        etudiant: nomComplet(l.etudiant),
        // Téléphone lié au compte de l'étudiant signalé (date de la liaison), null s'il n'en a pas
        telephone_lie_le: lieLe.get(l.id_user) ?? null,
        lie: nomComplet(l.lie),
        seance: { id: l.id_affectation, date: String(l.seance?.date_seance ?? "").slice(0, 10), cours: l.seance?.cours?.nom_cours ?? null, groupe: l.seance?.groupe?.nom_groupe ?? null },
    }));
};

const etudiantOuErreur = async (idEtudiant) => {
    const etudiant = Number.isInteger(idEtudiant) && idEtudiant > 0 ? await Users.findByPk(idEtudiant, { attributes: ["id_user", "role"] }) : null;
    if (etudiant?.role !== "etudiant") throw new ErreurMetier("Étudiant introuvable", 404);
    return etudiant;
};

/** Téléphone lié au compte d'un étudiant (administration) : { lie, lie_le }. */
export const telephoneDeLEtudiant = async (user, idEtudiant) => {
    if (user.role !== "admin") throw new ErreurMetier("Réservé à l'administration", 403);
    await etudiantOuErreur(idEtudiant);
    const telephone = await AppareilEtudiant.findByPk(idEtudiant);
    return { lie: Boolean(telephone), lie_le: telephone?.lie_le ?? null };
};

/** Délier le téléphone d'un étudiant (nouveau téléphone) : son prochain scan liera le nouveau. */
export const delierTelephone = async (user, idEtudiant, contexte = null) => {
    if (user.role !== "admin") throw new ErreurMetier("Réservé à l'administration", 403);
    await etudiantOuErreur(idEtudiant);
    const supprimes = await AppareilEtudiant.destroy({ where: { id_user: idEtudiant } });
    if (supprimes) await journaliser(contexte, { evenement: "appareil_delie", id_user: Number(idEtudiant), acteur: user });
    return { delie: supprimes > 0 };
};
