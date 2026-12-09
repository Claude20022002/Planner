import { DocumentDelivre, Etudiant, ModeleDocument, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { identite } from "../etablissement/identite.js";
import { LIMITES_DOCUMENT, anneeScolaire, champsImprimes, rendre, verifierModele } from "../../../shared/documents.js";
import { sceller } from "./empreinte.js";
import { tirerCodeLibre } from "./numerotation.js";
import { documentIntrouvable, enDate, exigerAdmin, presenterDocument } from "./commun.js";
import { archiverSansBloquer } from "./archive.js";
import { assurerModelesDeDepart } from "./modelesDeDepart.js";

/**
 * Délivrance et registre des documents (DOC-01, docs/conception/documents/doc-01-certificats.md ;
 * étendus par DOC-02, docs/conception/documents/doc-02-diplomes.md). L'administration écrit les
 * modèles et délivre ; l'étudiant relit ses documents ; la vérification publique est dans
 * verification.js, la révocation dans revocation.js, l'archive dans archive.js.
 *
 * Un document délivré ne se modifie pas : son contenu est figé et scellé au moment de la délivrance
 * (plan, Q7). Le nom de la personne est copié dans le contenu — après une anonymisation, le document
 * reste vérifiable sous le nom qu'il porte (plan, Q14).
 *
 * Les droits et l'erreur vivent ici, comme dans services/bibliotheque/ : les routes ne font que
 * traduire. Un 404 ne distingue jamais « inexistant » de « pas à vous » (plan, § 5).
 */

const MESSAGES_MODELE = {
    type: "Le type du modèle : certificat de scolarité, attestation, relevé ou diplôme",
    titre: `Le titre : ${LIMITES_DOCUMENT.titreMin} à ${LIMITES_DOCUMENT.titreMax} caractères`,
    corps: `Le corps du modèle : ${LIMITES_DOCUMENT.corpsMin} à ${LIMITES_DOCUMENT.corpsMax} caractères`,
    validite: `La validité : un nombre de jours entre 1 et ${LIMITES_DOCUMENT.validiteJoursMax}, ou vide`,
    delai: `Le délai indicatif : un nombre de jours entre 1 et ${LIMITES_DOCUMENT.delaiJoursMax}, ou vide`,
    champs: "Les champs publics : des clés connues, sans doublon",
};

const dansNJours = (date, jours) => {
    const fin = new Date(date);
    fin.setDate(fin.getDate() + jours);
    return enDate(fin);
};

const dateEnFrancais = (date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(date);

/** Un texte libre borné, ou null s'il est vide. */
const texteLibre = (valeur, { max, champ }) => {
    const propre = String(valeur ?? "").replace(/\s+/g, " ").trim();
    if (propre.length > max) throw new ErreurMetier(`${champ} : ${max} caractères au plus`, 400, "DOCUMENT_INVALIDE");
    return propre || null;
};

// ── Vues ─────────────────────────────────────────────────────────────────

const presenterModele = (modele) => ({
    id: modele.id_modele,
    type: modele.code_type,
    titre: modele.titre,
    corps: modele.corps_modele,
    demandable: modele.demandable,
    validite_jours: modele.validite_jours,
    // Délai indicatif affiché à l'étudiant qui demande (DOC-03, Q8)
    delai_jours: modele.delai_jours ?? null,
    // Liste blanche de la page publique ; absente en base : ce que le papier imprime (DOC-02, Q6)
    champs_publics: Array.isArray(modele.champs_publics) ? modele.champs_publics : champsImprimes({ corps: modele.corps_modele }),
    actif: modele.actif,
    cree_le: modele.createdAt,
    modifie_le: modele.updatedAt,
});

/** Un nombre de jours facultatif : vide, null ou absent donnent null. */
const joursOuNull = (valeur) => (valeur === null || valeur === undefined || valeur === "" ? null : Number(valeur));

/** Liste blanche retenue à l'écriture : celle du formulaire, sinon les clés imprimées par le papier. */
const listeBlanche = (valeur, corps) => (Array.isArray(valeur) ? valeur.map(String) : champsImprimes({ corps }));

// ── Modèles ──────────────────────────────────────────────────────────────

/**
 * Les modèles de l'école ; l'administration seule les lit (elle seule délivre). La première lecture
 * pose le jeu de départ (plan DOC-01 § 6 : « seedés ou créés à la première ouverture admin »).
 */
export const listeModeles = async (user) => {
    exigerAdmin(user);
    await assurerModelesDeDepart();
    const modeles = await ModeleDocument.findAll({ order: [["code_type", "ASC"], ["titre", "ASC"]] });
    return modeles.map(presenterModele);
};

/** Crée un modèle après contrôle des règles partagées (shared/documents.js). */
export const creerModele = async (user, donnees = {}) => {
    exigerAdmin(user);
    const verdict = verifierModele(donnees);
    if (verdict) throw new ErreurMetier(MESSAGES_MODELE[verdict], 400, "MODELE_INVALIDE");
    const modele = await ModeleDocument.create({
        code_type: donnees.code_type,
        titre: String(donnees.titre).trim(),
        corps_modele: String(donnees.corps_modele).trim(),
        demandable: donnees.demandable === true,
        validite_jours: joursOuNull(donnees.validite_jours),
        delai_jours: joursOuNull(donnees.delai_jours),
        // Liste blanche de la page publique ; absente du formulaire : les clés que le papier imprime
        champs_publics: listeBlanche(donnees.champs_publics, String(donnees.corps_modele).trim()),
        actif: donnees.actif !== false,
    });
    return presenterModele(modele);
};

/** Modifie un modèle ; seuls les champs fournis changent, le résultat est revalidé. */
export const modifierModele = async (user, id, donnees = {}) => {
    exigerAdmin(user);
    const modele = await ModeleDocument.findByPk(id);
    if (!modele) throw new ErreurMetier("Modèle introuvable", 404);
    const champs = {};
    for (const cle of ["code_type", "titre", "corps_modele", "validite_jours", "delai_jours", "demandable", "actif", "champs_publics"]) {
        if (cle in donnees) champs[cle] = donnees[cle];
    }
    // Validité vidée : plus d'expiration (plan, Q13)
    if (champs.validite_jours === "") champs.validite_jours = null;
    if (champs.delai_jours === "") champs.delai_jours = null;
    // Liste blanche remise à vide : l'école ne publie aucun champ, la page ne montre que le statut.
    // Une liste absente du formulaire retombe, elle, sur les clés que le papier imprime ; une liste
    // qui n'est pas touchée reste celle de l'école, même si le corps change — l'intersection avec le
    // papier protège la page publique (DOC-02, Q6).
    if ("champs_publics" in champs) {
        const corps = champs.corps_modele === undefined ? modele.corps_modele : String(champs.corps_modele).trim();
        // Une liste fournie est gardée telle quelle (validée plus bas) ; absente, elle revient au papier
        champs.champs_publics = listeBlanche(donnees.champs_publics, corps);
    }
    const fusion = { ...modele.get({ plain: true }), ...champs };
    const verdict = verifierModele(fusion);
    if (verdict) throw new ErreurMetier(MESSAGES_MODELE[verdict], 400, "MODELE_INVALIDE");
    if ("validite_jours" in champs) champs.validite_jours = joursOuNull(champs.validite_jours);
    if ("delai_jours" in champs) champs.delai_jours = joursOuNull(champs.delai_jours);
    if (champs.titre !== undefined) champs.titre = String(champs.titre).trim();
    if (champs.corps_modele !== undefined) champs.corps_modele = String(champs.corps_modele).trim();
    if (!Object.keys(champs).length) throw new ErreurMetier("Rien à modifier", 400);
    await modele.update(champs);
    return presenterModele(modele);
};

// ── Registre ─────────────────────────────────────────────────────────────

/**
 * Les documents de l'utilisateur : l'administration voit tout le registre, l'étudiant ses seuls
 * documents. Filtres facultatifs : id_user, statut, type, code.
 */
export const listeDocuments = async (user, filtres = {}) => {
    if (!["admin", "etudiant"].includes(user?.role)) throw new ErreurMetier("Réservé à l'administration et aux étudiants", 403);
    const where = {};
    if (user.role === "admin") {
        if (filtres.id_user) where.id_user = Number(filtres.id_user);
    } else {
        where.id_user = user.id_user;
    }
    if (filtres.statut) where.statut = String(filtres.statut);
    if (filtres.code) where.code_verification = String(filtres.code).toUpperCase();
    const documents = await DocumentDelivre.findAll({ where, order: [["delivre_le", "DESC"], ["id_document", "DESC"]], limit: 200 });
    const vus = filtres.type ? documents.filter((document) => document.contenu_fige?.type === filtres.type) : documents;
    // Le motif de révocation et l'archive ne sortent que vers l'administration (DOC-02, Q4)
    return vus.map((document) => presenterDocument(document, { admin: user.role === "admin" }));
};

/** Un document du registre : l'administration, ou la personne à qui il a été délivré. */
export const detailDocument = async (user, id) => {
    const document = await DocumentDelivre.findByPk(id);
    if (!document) throw documentIntrouvable();
    if (user?.role !== "admin" && document.id_user !== user?.id_user) throw documentIntrouvable();
    return presenterDocument(document, { admin: user?.role === "admin" });
};

// ── Délivrance ───────────────────────────────────────────────────────────

/**
 * Délivre un document à un étudiant depuis un modèle actif. Le contenu est figé (identité, école,
 * texte rendu, date, code), scellé, puis écrit ; le code est unique dans la base de l'école.
 *
 * `transaction` (facultative, DOC-03) : la délivrance d'une demande passe la sienne. Toutes les
 * lectures et l'écriture s'y font, sur sa seule connexion : le document et son lien à la demande
 * sont validés ensemble ou pas du tout. L'archive attend alors la validation (MinIO ne retient ni la
 * demande verrouillée ni la connexion). Sans transaction, rien ne change.
 */
export const emettreDocument = async (user, donnees = {}, { transaction = null } = {}) => {
    exigerAdmin(user);
    const dans = transaction ? { transaction } : {};
    const modele = await ModeleDocument.findByPk(Number(donnees.id_modele), dans);
    if (!modele || !modele.actif) throw new ErreurMetier("Modèle introuvable ou désactivé", 404);

    const personne = await Users.findByPk(Number(donnees.id_user), { include: [{ model: Etudiant, as: "etudiant" }], ...dans });
    if (!personne) throw new ErreurMetier("Étudiant introuvable", 404);
    if (personne.role !== "etudiant") throw new ErreurMetier("Un document se délivre à un étudiant", 400, "DOCUMENT_INVALIDE");
    // Compte anonymisé (plan, Q14) : le nom n'existe plus, rien ne se délivre à nouveau
    if (personne.anonymise_le) throw new ErreurMetier("Ce compte a été anonymisé : aucun document ne peut plus lui être délivré", 409, "COMPTE_ANONYMISE");

    const filiere = texteLibre(donnees.filiere, { max: LIMITES_DOCUMENT.filiereMax, champ: "La filière" });
    const mention = texteLibre(donnees.mention, { max: LIMITES_DOCUMENT.mentionMax, champ: "La mention" });
    const ecole = await identite();

    const delivreLe = new Date();
    const jour = enDate(delivreLe);
    const annee = anneeScolaire(delivreLe);
    const texte = rendre(modele.corps_modele, {
        nom: personne.nom,
        prenom: personne.prenom,
        numero_etudiant: personne.etudiant?.numero_etudiant ?? "",
        niveau: personne.etudiant?.niveau ?? "",
        filiere: filiere ?? "",
        mention: mention ?? "",
        annee,
        date_delivrance: dateEnFrancais(delivreLe),
        ecole: ecole.nom,
        titre: modele.titre,
    });

    const code = await tirerCodeLibre({
        existe: async (essai) => Boolean(await DocumentDelivre.findOne({ where: { code_verification: essai }, attributes: ["id_document"], ...dans })),
    });
    if (!code) throw new ErreurMetier("Aucun code de vérification n'a pu être attribué, réessayez", 503, "CODE_INDISPONIBLE");

    const contenu = {
        type: modele.code_type,
        ecole: { nom: ecole.nom, nom_court: ecole.nom_court },
        personne: {
            nom: personne.nom,
            prenom: personne.prenom,
            numero_etudiant: personne.etudiant?.numero_etudiant ?? null,
            niveau: personne.etudiant?.niveau ?? null,
        },
        titre: modele.titre,
        filiere,
        mention,
        annee,
        texte,
        delivre_le: jour,
        code,
        // Ce que ce papier montre : la vérification ne publiera jamais davantage (DOC-02, Q6)
        champs: champsImprimes({ corps: modele.corps_modele }),
    };

    try {
        const document = await DocumentDelivre.create({
            id_modele: modele.id_modele,
            id_user: personne.id_user,
            code_verification: code,
            contenu_fige: contenu,
            empreinte: sceller(contenu),
            delivre_le: delivreLe,
            delivre_par: user.id_user,
            statut: "delivre",
            expire_le: modele.validite_jours ? dansNJours(delivreLe, modele.validite_jours) : null,
        }, dans);
        // Archive HTML figée du papier (DOC-02, Q8) : un stockage muet ne défait pas un document
        // déjà scellé ; l'administration le réarchive quand MinIO répond.
        if (transaction) transaction.afterCommit(() => archiverSansBloquer(document));
        else await archiverSansBloquer(document);
        return presenterDocument(document, { admin: true });
    } catch (erreur) {
        // Course avec un autre guichet sur le même code : la contrainte UNIQUE tranche
        if (erreur.name === "SequelizeUniqueConstraintError") throw new ErreurMetier("Aucun code de vérification n'a pu être attribué, réessayez", 503, "CODE_INDISPONIBLE");
        throw erreur;
    }
};
