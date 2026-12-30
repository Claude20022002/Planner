import crypto from "node:crypto";
import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { ConventionStage, Filiere, JalonStage, PresenceStage, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { filieresDuResponsable } from "../planning/droits.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { JALONS_STAGE, tauxPresenceStage, verifierJalon, verifierPresence } from "../../../shared/presenceStage.js";
import { presencePourTuteur, refuserAVenir, refuserNoteeParEcole, refuserSemainePassee, semaineEnCours, semainePourTuteur } from "./vueTuteur.js";

/**
 * Suivi d'un stage (STA-02, lot 2 ; docs/conception/stages/sta-02-presence-jalons.md).
 *
 * La présence en entreprise est autonome : elle ne s'accroche à aucune séance d'emploi du temps, et
 * c'est ce qui a sorti ce lot de sa dépendance à FOR-01 (décision du 6 décembre 2026). Trois chemins
 * d'écriture, une seule table : le tuteur par son lien, le référent enseignant, l'administration. La
 * contrainte d'unicité (convention, date, demi-journée) porte la règle « une demi-journée ne se
 * déclare qu'une fois » ; ce service la complète en mettant à jour au lieu de doubler. Le tuteur ne
 * corrige que ses propres déclarations : ce qu'il lit et peut écrire est dans vueTuteur.js.
 *
 * Rien n'est figé comme une convention signée : une déclaration fausse se corrige, et la ligne garde
 * son auteur. Le jeton de suivi ne vaut que pour une convention, ne donne que la présence, et se
 * révoque en un geste ; un jeton inconnu et un jeton révoqué rendent la même 404.
 */

const MESSAGES = {
    date: "La date de la demi-journée se lit au format AAAA-MM-JJ",
    demi_journee: "La demi-journée vaut « matin » ou « apres_midi »",
    statut: "Le statut vaut « present », « absent » ou « justifie »",
    motif_presence: "Une absence justifiée demande un motif de 3 à 200 caractères",
    date_jalon: "La date prévue du jalon se lit au format AAAA-MM-JJ",
    commentaire: "Le commentaire du jalon fait 500 caractères au plus",
    date_hors_stage: "Cette date ne tombe pas dans les dates du stage",
    jalon: "Le jalon demandé n'existe pas : démarrage, mi_parcours ou bilan",
    referent: "Le référent indiqué doit être un enseignant de l'établissement",
};

const JETON = /^[0-9a-f]{32}$/;

const AVEC = [
    { model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] },
    { model: Users, as: "referent", attributes: ["id_user", "nom", "prenom"] },
    { model: Filiere, as: "filiere", attributes: ["id_filiere", "nom_filiere"] },
];

const introuvable = () => new ErreurMetier("Convention de stage introuvable", 404);
const enDate = (valeur) => (valeur ? String(valeur).slice(0, 10) : null);
const nomComplet = (compte) => (compte ? `${compte.prenom} ${compte.nom}`.trim() : null);
/** Le nom que la page publique peut montrer : un prénom et une initiale, comme l'annuaire. */
const abrege = (compte) => (compte ? `${compte.prenom} ${(compte.nom ?? "").charAt(0).toUpperCase()}.` : null);

// ── Droits ───────────────────────────────────────────────────────────────

/**
 * Qui voit quoi : l'apprenant lit la sienne et rien d'autre ; l'administration écrit partout ; un
 * enseignant écrit quand il est le référent de cette convention ou le responsable de sa filière.
 * Hors de ces cas, la convention n'existe pas : 404, jamais 403 qui avouerait son existence.
 */
const accesConvention = async (user, id) => {
    const convention = await ConventionStage.findByPk(id, { include: AVEC });
    if (!convention) throw introuvable();

    if (user.role === "etudiant") {
        if (convention.id_user_etudiant !== user.id_user) throw introuvable();
        return { convention, ecriture: false };
    }
    if (user.role === "admin") return { convention, ecriture: true };
    if (user.role !== "enseignant") throw new ErreurMetier("Réservé à l'administration et aux enseignants", 403);

    if (convention.referent_id_user && convention.referent_id_user === user.id_user) return { convention, ecriture: true };
    const filieres = await filieresDuResponsable(user.id_user);
    if (convention.id_filiere !== null && filieres.includes(convention.id_filiere)) return { convention, ecriture: true };
    throw introuvable();
};

/** Une convention non signée ne se suit pas : on ne constate pas un stage qui n'a pas commencé. */
const exigerSignee = (convention) => {
    if (convention.statut !== "signee") {
        throw new ErreurMetier("La convention doit être signée avant tout suivi", 409, "CONVENTION_NON_SIGNEE");
    }
};

/** Une demi-journée hors des dates du stage est une faute de saisie, pas une déclaration. */
const exigerDansLeStage = (convention, date) => {
    const debut = enDate(convention.date_debut);
    const fin = enDate(convention.date_fin);
    if (date < debut || date > fin) throw new ErreurMetier(MESSAGES.date_hors_stage, 400, "PRESENCE_STAGE_INVALIDE");
};

// ── Vues ─────────────────────────────────────────────────────────────────

const presenterPresence = (presence) => ({
    id: presence.id_presence_stage,
    date: enDate(presence.date),
    demi_journee: presence.demi_journee,
    statut: presence.statut,
    motif: presence.motif,
    source: presence.source,
    saisi_par: presence.saisi_par,
    saisi_le: presence.createdAt,
    modifie_le: presence.updatedAt,
});

const presenterJalon = (jalon) => ({
    type: jalon.type,
    prevu_le: enDate(jalon.prevu_le),
    fait_le: jalon.fait_le,
    commentaire: jalon.commentaire,
    valide_par: jalon.valide_par,
    // Un jalon en retard s'affiche en retard ; il ne bloque ni la convention ni la saisie
    en_retard: Boolean(jalon.prevu_le && !jalon.fait_le && enDate(jalon.prevu_le) < aujourdhui()),
});

const presenterEntete = (convention) => ({
    id: convention.id_convention,
    entreprise: convention.entreprise,
    ville: convention.ville,
    poste: convention.poste,
    date_debut: enDate(convention.date_debut),
    date_fin: enDate(convention.date_fin),
    statut: convention.statut,
    filiere: convention.filiere?.nom_filiere ?? null,
    etudiant: nomComplet(convention.etudiant),
    referent: convention.referent ? { id: convention.referent.id_user, nom: nomComplet(convention.referent) } : null,
});

/** Le suivi complet : la convention en bref, les demi-journées, les jalons et les deux lectures du taux. */
const suiviDe = async (convention, ecriture) => {
    const [presences, jalons] = await Promise.all([
        PresenceStage.findAll({ where: { id_convention: convention.id_convention }, order: [["date", "ASC"], ["demi_journee", "ASC"]] }),
        JalonStage.findAll({ where: { id_convention: convention.id_convention }, order: [["type", "ASC"]] }),
    ]);
    const lignes = presences.map((presence) => ({ statut: presence.statut }));
    return {
        convention: presenterEntete(convention),
        presences: presences.map(presenterPresence),
        jalons: jalons.map(presenterJalon),
        taux: tauxPresenceStage({ presences: lignes }),
        // Le lien du tuteur ne sort que pour ceux qui peuvent l'écrire : l'apprenant n'en a pas besoin
        lien: ecriture ? { actif: Boolean(convention.jeton_suivi), jeton: convention.jeton_suivi, revoque_le: convention.jeton_revoque_le } : null,
    };
};

// ── Écriture d'une demi-journée, trois chemins, une règle ────────────────

/**
 * Déclare ou corrige une demi-journée. L'unicité est celle de la table : la seconde déclaration met
 * à jour la première, elle n'ajoute pas de ligne. Rend { ligne, creee }.
 */
const poserPresence = async (convention, contenu, { source, saisiPar }) => {
    const { presence } = contenu;
    exigerDansLeStage(convention, presence.date);
    const [ligne, creee] = await PresenceStage.findOrCreate({
        where: { id_convention: convention.id_convention, date: presence.date, demi_journee: presence.demi_journee },
        defaults: { ...presence, source, saisi_par: saisiPar },
    });
    if (creee) return { ligne, creee };
    // Verrouillée : l'école et le tuteur peuvent déclarer la même demi-journée au même moment
    const corrigee = await enTransaction(async (transaction) => {
        const actuelle = await PresenceStage.findByPk(ligne.id_presence_stage, { transaction, lock: transaction.LOCK.UPDATE });
        if (!actuelle) throw new ErreurMetier("Cette demi-journée vient d'être retirée : déclarez-la de nouveau", 409, "PRESENCE_RETIREE");
        if (source === "tuteur") refuserNoteeParEcole(actuelle);
        return actuelle.update({ statut: presence.statut, motif: presence.motif, source, saisi_par: saisiPar }, { transaction });
    });
    return { ligne: corrigee, creee };
};

const controles = (corps) => {
    const { motif, presence } = verifierPresence(corps);
    if (motif) {
        throw new ErreurMetier(MESSAGES[motif], 400, motif === "motif_presence" ? "MOTIF_REQUIS" : "PRESENCE_STAGE_INVALIDE");
    }
    return { presence };
};

// ── Service authentifié ──────────────────────────────────────────────────

/** Le suivi d'une convention : ce que voit l'apprenant, ce que voit son référent. */
export const suiviStage = async (user, id) => {
    const { convention, ecriture } = await accesConvention(user, id);
    return suiviDe(convention, ecriture);
};

/** Déclaration par le référent, le responsable de filière ou l'administration. */
export const declarerPresence = async (user, id, corps = {}) => {
    const { convention, ecriture } = await accesConvention(user, id);
    if (!ecriture) throw new ErreurMetier("La présence se déclare par le référent ou l'administration", 403);
    exigerSignee(convention);
    const { ligne, creee } = await poserPresence(convention, controles(corps), {
        source: user.role === "admin" ? "admin" : "referent",
        saisiPar: user.id_user,
    });
    return { presence: presenterPresence(ligne), creee, suivi: await suiviDe(convention, true) };
};

/** Retire une déclaration fausse ; la ligne disparaît, l'auteur reste dans le journal applicatif. */
export const retirerPresence = async (user, id, idPresence) => {
    const { convention, ecriture } = await accesConvention(user, id);
    if (!ecriture) throw new ErreurMetier("La présence se corrige par le référent ou l'administration", 403);
    const presence = await PresenceStage.findOne({ where: { id_presence_stage: idPresence, id_convention: convention.id_convention } });
    if (!presence) throw new ErreurMetier("Demi-journée introuvable", 404);
    await presence.destroy();
    return suiviDe(convention, true);
};

/** Valide un jalon : le serveur pose la date de fait et le validateur. Un type, un jalon. */
export const validerJalon = async (user, id, type, corps = {}) => {
    if (!JALONS_STAGE.includes(type)) throw new ErreurMetier(MESSAGES.jalon, 400, "JALON_INVALIDE");
    const { convention, ecriture } = await accesConvention(user, id);
    if (!ecriture) throw new ErreurMetier("Le jalon se valide par le référent ou l'administration", 403);
    exigerSignee(convention);

    const { motif, jalon } = verifierJalon(corps);
    if (motif) throw new ErreurMetier(MESSAGES[motif], 400, "JALON_INVALIDE");

    const [ligne, creee] = await JalonStage.findOrCreate({
        where: { id_convention: convention.id_convention, type },
        defaults: { prevu_le: jalon.prevu_le, commentaire: jalon.commentaire, fait_le: new Date(), valide_par: user.id_user },
    });
    if (!creee) {
        await ligne.update({
            prevu_le: jalon.prevu_le ?? ligne.prevu_le,
            commentaire: jalon.commentaire ?? ligne.commentaire,
            fait_le: new Date(),
            valide_par: user.id_user,
        });
    }
    return { jalon: presenterJalon(ligne), suivi: await suiviDe(convention, true) };
};

/**
 * Le référent enseignant : posé par l'administration, corrigeable ensuite (décision du 6 décembre).
 * En changer coupe le lien du tuteur : l'administration en crée un nouveau et l'envoie (`lien_coupe`).
 */
export const choisirReferent = async (user, id, valeur) => {
    if (user.role !== "admin") throw new ErreurMetier("Le référent est choisi par l'administration", 403);
    const { convention } = await accesConvention(user, id);
    const idReferent = valeur === null || valeur === undefined || valeur === "" ? null : Number(valeur);
    let referent = null;
    if (idReferent !== null) {
        if (!Number.isInteger(idReferent) || idReferent <= 0) throw new ErreurMetier(MESSAGES.referent, 400, "REFERENT_INVALIDE");
        referent = await Users.findByPk(idReferent, { attributes: ["id_user", "nom", "prenom", "role"] });
        if (!referent || referent.role !== "enseignant") throw new ErreurMetier(MESSAGES.referent, 400, "REFERENT_INVALIDE");
    }
    const ancien = convention.referent_id_user;
    const lienCoupe = Boolean(convention.jeton_suivi && ancien && ancien !== idReferent);
    await convention.update({ referent_id_user: idReferent, ...(lienCoupe ? { jeton_suivi: null, jeton_revoque_le: new Date() } : {}) });
    return { lien_coupe: lienCoupe, referent: referent ? { id: referent.id_user, nom: nomComplet(referent) } : null, suivi: await suiviDe(convention, true) };
};

/** Tire un lien de suivi, ou le renouvelle : l'ancien cesse de valoir au même instant. */
export const tirerLienSuivi = async (user, id) => {
    const { convention, ecriture } = await accesConvention(user, id);
    if (!ecriture) throw new ErreurMetier("Le lien du tuteur se tire par le référent ou l'administration", 403);
    exigerSignee(convention);

    // 128 bits : une collision est improbable, mais une collision silencieuse donnerait deux stagiaires
    let jeton = crypto.randomBytes(16).toString("hex");
    for (let essai = 0; essai < 5 && (await ConventionStage.count({ where: { jeton_suivi: jeton } })); essai += 1) {
        jeton = crypto.randomBytes(16).toString("hex");
    }
    await convention.update({ jeton_suivi: jeton, jeton_revoque_le: null });
    return { jeton, lien: `/suivi-stage/p/${jeton}`, suivi: await suiviDe(convention, true) };
};

/** Révoque le lien : la page du tuteur rend la même 404 qu'un jeton inventé. */
export const revoquerLienSuivi = async (user, id) => {
    const { convention, ecriture } = await accesConvention(user, id);
    if (!ecriture) throw new ErreurMetier("Le lien du tuteur se révoque par le référent ou l'administration", 403);
    await convention.update({ jeton_suivi: null, jeton_revoque_le: new Date() });
    return suiviDe(convention, true);
};

// ── Service public, par le jeton ─────────────────────────────────────────

/**
 * Retrouve la convention d'un jeton, ou lève la même 404 qu'il soit inventé, révoqué ou effacé.
 * Aucune énumération possible : le jeton fait 32 caractères hexadécimaux, et rien d'autre.
 */
const conventionDuJeton = async (jeton) => {
    const valeur = typeof jeton === "string" ? jeton.trim() : "";
    if (!JETON.test(valeur)) throw new ErreurMetier("Lien de suivi invalide", 404, "JETON_INVALIDE");
    const convention = await ConventionStage.findOne({
        where: { jeton_suivi: valeur },
        include: [{ model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] }],
    });
    if (!convention || convention.jeton_revoque_le) throw new ErreurMetier("Lien de suivi invalide", 404, "JETON_INVALIDE");
    exigerSignee(convention);
    return convention;
};

/**
 * Ce que voit le tuteur : de quoi reconnaître son stagiaire, et la semaine en cours. Ni courriel, ni
 * téléphone, ni identifiant de compte — ni de l'apprenant, ni de quiconque.
 */
export const suiviPublique = async (jeton) => {
    const convention = await conventionDuJeton(jeton);
    // Les jours que la page montre sont ceux que le tuteur peut déclarer
    const semaine = semaineEnCours(aujourdhui());
    const presences = await PresenceStage.findAll({
        where: { id_convention: convention.id_convention, date: { [Op.between]: [semaine.debut, semaine.fin] } },
        order: [["date", "ASC"], ["demi_journee", "ASC"]],
    });
    return {
        convention: {
            etudiant: abrege(convention.etudiant),
            entreprise: convention.entreprise,
            ville: convention.ville,
            poste: convention.poste,
            date_debut: enDate(convention.date_debut),
            date_fin: enDate(convention.date_fin),
        },
        semaine,
        ...semainePourTuteur(presences),
    };
};

/** Déclaration du tuteur, avec la source « tuteur » et aucun compte : dans la semaine en cours, ni à venir, ni sur une demi-journée notée par l'école. */
export const declarerPublique = async (jeton, corps = {}) => {
    const convention = await conventionDuJeton(jeton);
    const contenu = controles(corps);
    const jour = aujourdhui();
    refuserAVenir(contenu.presence.date, jour);
    refuserSemainePassee(contenu.presence.date, jour);
    const { ligne, creee } = await poserPresence(convention, contenu, { source: "tuteur", saisiPar: null });
    return { presence: presencePourTuteur(ligne), creee };
};
