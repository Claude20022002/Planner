import sequelize from "../../config/db.js";
import { Appartenir, ConventionStage, Filiere, Groupe, OffreStage, TuteurStage, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { filieresDuResponsable } from "../planning/droits.js";
import {
    STATUTS_CONVENTION,
    estModifiable,
    verifierConvention,
    verifierMotifRefus,
} from "../../../shared/conventionsStage.js";

/**
 * Conventions de stage (STA-02, lot 1 ; docs/conception/stages/sta-02-conventions.md).
 *
 * L'étudiant écrit sa convention et la dépose ; l'administration, ou le responsable de la filière,
 * la signe ou la refuse avec un motif. Une convention signée ne se modifie plus : c'est le critère
 * du module, et toutes les écritures le vérifient avant d'aller plus loin.
 *
 * Un tuteur appartient à l'entreprise, jamais à Planner : ses coordonnées sont facultatives et ne
 * sortent que par la convention. Une convention d'un autre étudiant répond 404, comme une offre
 * close de STA-01.
 */

const MESSAGES = {
    entreprise: "Le nom de l'entreprise : 2 à 150 caractères",
    ville: "La ville : 2 à 100 caractères",
    poste: "Le poste : 2 à 150 caractères",
    missions: "Les missions : 20 à 2 000 caractères",
    dates: "Les dates vont au format AAAA-MM-JJ, la fin ne précède pas le début et le stage dure 366 jours au plus",
    tuteur: "Le nom du tuteur : 2 à 100 caractères, et sa fonction 100 au plus",
    tuteur_email: "Le courriel du tuteur n'est pas valide",
    tuteur_telephone: "Le téléphone du tuteur n'est pas valide",
    motif_refus: "Le motif de refus : 5 à 300 caractères",
    offre: "L'offre de stage indiquée est introuvable",
};

const AVEC = [
    { model: Filiere, as: "filiere", attributes: ["id_filiere", "nom_filiere"] },
    { model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] },
    { model: TuteurStage, as: "tuteur" },
];

const introuvable = () => new ErreurMetier("Convention de stage introuvable", 404);
const enDate = (valeur) => (valeur ? String(valeur).slice(0, 10) : null);

// ── Droits ───────────────────────────────────────────────────────────────

/** Administration : tout. Enseignant : les filières dont il est responsable, et rien d'autre. */
const droitsDe = async (user) => {
    if (user.role === "admin") return { tout: true, filieres: null };
    if (user.role !== "enseignant") throw new ErreurMetier("Réservé à l'administration et aux enseignants", 403);
    const filieres = await filieresDuResponsable(user.id_user);
    if (!filieres.length) throw new ErreurMetier("Réservé à l'administration et aux responsables de filière", 403);
    return { tout: false, filieres: new Set(filieres) };
};

/** Le signataire voit-il cette filière ? L'administration, oui ; un responsable, seulement la sienne. */
const peutSigner = (droits, idFiliere) => droits.tout || (idFiliere !== null && droits.filieres.has(idFiliere));

/**
 * Filière de l'étudiant, figée à la création : celle du groupe le plus récent, comme un avis STA-03.
 * Nulle quand l'étudiant n'a pas encore de groupe.
 */
const filiereDeLEtudiant = async (user) => {
    const adhesions = await Appartenir.findAll({
        where: { id_user_etudiant: user.id_user },
        include: [{ model: Groupe, as: "groupe", attributes: ["id_filiere", "annee_scolaire"] }],
    });
    return (
        adhesions
            .filter((adhesion) => adhesion.groupe?.id_filiere)
            .sort((a, b) => String(b.groupe.annee_scolaire ?? "").localeCompare(String(a.groupe.annee_scolaire ?? "")))[0]?.groupe.id_filiere ?? null
    );
};

// ── Vues ─────────────────────────────────────────────────────────────────

const presenter = (convention) => ({
    id: convention.id_convention,
    entreprise: convention.entreprise,
    ville: convention.ville,
    poste: convention.poste,
    missions: convention.missions,
    date_debut: enDate(convention.date_debut),
    date_fin: enDate(convention.date_fin),
    statut: convention.statut,
    motif_refus: convention.motif_refus,
    id_filiere: convention.id_filiere,
    filiere: convention.filiere?.nom_filiere ?? null,
    id_offre_stage: convention.id_offre_stage,
    tuteur: convention.tuteur
        ? {
              nom: convention.tuteur.nom,
              fonction: convention.tuteur.fonction,
              email: convention.tuteur.email,
              telephone: convention.tuteur.telephone,
          }
        : null,
    etudiant: convention.etudiant ? `${convention.etudiant.prenom} ${convention.etudiant.nom}`.trim() : null,
    id_user_etudiant: convention.id_user_etudiant,
    deposee_le: convention.deposee_le,
    signee_le: convention.signee_le,
    refusee_le: convention.refusee_le,
    creee_le: convention.createdAt,
    modifiee_le: convention.updatedAt,
});

const relire = (id) => ConventionStage.findByPk(id, { include: AVEC });

// ── Lecture ──────────────────────────────────────────────────────────────

/**
 * Liste : l'étudiant ne voit que les siennes ; l'administration toutes ; un responsable de filière,
 * celles de ses filières. Filtres : `statut`.
 */
export const conventionsVisibles = async (user, { statut } = {}) => {
    const where = {};
    if (user.role === "etudiant") {
        where.id_user_etudiant = user.id_user;
    } else {
        const droits = await droitsDe(user);
        if (!droits.tout) where.id_filiere = [...droits.filieres];
    }
    if (statut) {
        if (!STATUTS_CONVENTION.includes(statut)) throw new ErreurMetier("Statut inconnu", 400, "CONVENTION_INVALIDE");
        where.statut = statut;
    }
    const conventions = await ConventionStage.findAll({
        where,
        include: AVEC,
        order: [
            ["createdAt", "DESC"],
            ["id_convention", "DESC"],
        ],
    });
    return conventions.map(presenter);
};

/** Une convention : son auteur, ou un signataire de sa filière. Tout autre répond 404. */
export const detailConvention = async (user, id) => {
    const convention = await ConventionStage.findByPk(id, { include: AVEC });
    if (!convention) throw introuvable();
    if (convention.id_user_etudiant !== user.id_user) {
        // Un étudiant ne lit jamais la convention d'un autre : même réponse qu'une convention absente
        if (user.role === "etudiant") throw introuvable();
        const droits = await droitsDe(user);
        if (!peutSigner(droits, convention.id_filiere)) throw introuvable();
    }
    return presenter(convention);
};

// ── Écriture ─────────────────────────────────────────────────────────────

/** L'offre rapprochée doit exister ; une offre fermée reste acceptable (le stage a pu en sortir). */
const offreRapprochee = async (valeur) => {
    if (valeur === null || valeur === undefined || valeur === "") return null;
    const id = Number(valeur);
    if (!Number.isInteger(id) || id <= 0) throw new ErreurMetier(MESSAGES.offre, 400, "CONVENTION_INVALIDE");
    if (!(await OffreStage.findByPk(id))) throw new ErreurMetier(MESSAGES.offre, 404);
    return id;
};

const controles = (corps) => {
    const { motif, convention, tuteur } = verifierConvention(corps);
    if (motif) throw new ErreurMetier(MESSAGES[motif], 400, "CONVENTION_INVALIDE");
    return { convention, tuteur };
};

export const creerConvention = async (user, corps = {}) => {
    if (user.role !== "etudiant") throw new ErreurMetier("Une convention se crée depuis un compte étudiant", 403);
    const { convention, tuteur } = controles(corps);
    const idOffre = await offreRapprochee(corps.id_offre_stage);
    const idFiliere = await filiereDeLEtudiant(user);

    const creee = await sequelize.transaction(async (transaction) => {
        const ligneTuteur = await TuteurStage.create(tuteur, { transaction });
        return ConventionStage.create(
            { ...convention, id_filiere: idFiliere, id_offre_stage: idOffre, id_tuteur: ligneTuteur.id_tuteur, id_user_etudiant: user.id_user, statut: "brouillon" },
            { transaction }
        );
    });
    return presenter(await relire(creee.id_convention));
};

/**
 * Modification par son auteur : brouillon, ou refusée (qui redevient brouillon et perd son motif).
 * Une déposée attend la revue ; une signée ne bouge plus.
 */
export const modifierConvention = async (user, id, corps = {}) => {
    const convention = await ConventionStage.findByPk(id, { include: [{ model: TuteurStage, as: "tuteur" }] });
    if (!convention || convention.id_user_etudiant !== user.id_user) throw introuvable();
    if (!estModifiable(convention.statut)) {
        throw new ErreurMetier(
            convention.statut === "signee" ? "Une convention signée ne se modifie plus" : "Une convention déposée n'est plus modifiable ; attendez la revue",
            409,
            convention.statut === "signee" ? "CONVENTION_SIGNEE" : "CONVENTION_DEPOSEE"
        );
    }
    const { convention: contenu, tuteur } = controles(corps);
    const idOffre = corps.id_offre_stage === undefined ? convention.id_offre_stage : await offreRapprochee(corps.id_offre_stage);

    await sequelize.transaction(async (transaction) => {
        await convention.tuteur.update(tuteur, { transaction });
        await convention.update({ ...contenu, id_offre_stage: idOffre, statut: "brouillon", motif_refus: null, refusee_le: null }, { transaction });
    });
    return presenter(await relire(id));
};

/** Dépôt : un brouillon devient `deposee` et attend la revue. La date est posée ici. */
export const deposerConvention = async (user, id) => {
    const convention = await ConventionStage.findByPk(id);
    if (!convention || convention.id_user_etudiant !== user.id_user) throw introuvable();
    if (convention.statut === "signee") throw new ErreurMetier("Une convention signée ne se redépose pas", 409, "CONVENTION_SIGNEE");
    if (convention.statut !== "brouillon") throw new ErreurMetier("Seule une convention en brouillon se dépose", 409, "CONVENTION_DEPOSEE");
    await convention.update({ statut: "deposee", deposee_le: new Date() });
    return presenter(await relire(id));
};

/** Signature : un signataire de la filière, sur une convention déposée. La date est posée ici. */
export const signerConvention = async (user, id) => {
    const convention = await ConventionStage.findByPk(id);
    if (!convention) throw introuvable();
    const droits = await droitsDe(user);
    if (!peutSigner(droits, convention.id_filiere)) throw introuvable();
    if (convention.statut === "signee") return presenter(await relire(id));
    if (convention.statut !== "deposee") throw new ErreurMetier("Seule une convention déposée se signe", 409, "CONVENTION_NON_DEPOSEE");
    await convention.update({ statut: "signee", signee_le: new Date(), motif_refus: null, refusee_le: null });
    return presenter(await relire(id));
};

/** Refus : un motif est obligatoire, la convention redevient corrigeable par son auteur. */
export const refuserConvention = async (user, id, motif) => {
    const convention = await ConventionStage.findByPk(id);
    if (!convention) throw introuvable();
    const droits = await droitsDe(user);
    if (!peutSigner(droits, convention.id_filiere)) throw introuvable();
    if (convention.statut === "signee") throw new ErreurMetier("Une convention signée ne se refuse plus", 409, "CONVENTION_SIGNEE");
    if (convention.statut !== "deposee") throw new ErreurMetier("Seule une convention déposée se refuse", 409, "CONVENTION_NON_DEPOSEE");
    const { motif: invalide, texte } = verifierMotifRefus(motif);
    if (invalide) throw new ErreurMetier(MESSAGES.motif_refus, 400, "MOTIF_REQUIS");
    await convention.update({ statut: "refusee", motif_refus: texte, refusee_le: new Date() });
    return presenter(await relire(id));
};

/** Suppression : l'auteur, tant que rien n'est déposé. Une signée reste. */
export const supprimerConvention = async (user, id) => {
    const convention = await ConventionStage.findByPk(id);
    if (!convention || convention.id_user_etudiant !== user.id_user) throw introuvable();
    if (convention.statut === "signee") throw new ErreurMetier("Une convention signée ne se supprime pas", 409, "CONVENTION_SIGNEE");
    if (convention.statut === "deposee") throw new ErreurMetier("Une convention déposée ne se supprime pas ; elle se refuse", 409, "CONVENTION_DEPOSEE");
    await sequelize.transaction(async (transaction) => {
        const idTuteur = convention.id_tuteur;
        await convention.destroy({ transaction });
        // Le tuteur appartient à la convention : il part avec elle, sans laisser d'orphelin
        await TuteurStage.destroy({ where: { id_tuteur: idTuteur }, transaction });
    });
};
