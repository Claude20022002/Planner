// Équipes complètes, accès d'un membre et correction motivée sous le verrou du projet.
import { EquipeProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere, Users } from "../../models/index.js";
import { avecLivrables, consignerProjet } from "./accesProjetFiliere.js";
import { lireJalonsLivrables, verifierCloture } from "./configurationLivrablesProjet.js";
import { jourEcole } from "./conservationProjetsFiliere.js";
import { conflitLivrable, encadrantGroupeActif, exigerLivrable, lireEligibles } from "./droitsLivrablesProjet.js";
import { estIdentifiant, invalide, projetAbsent } from "./reglesProjetsFiliere.js";

export const equipeDuMembre = async (id_projet, id_etudiant, transaction) => {
    const membre = await MembreEquipeProjetFiliere.findOne({ where: { id_projet, id_etudiant }, transaction });
    return membre && EquipeProjetFiliere.findOne({ where: { id_projet, id_equipe: membre.id_equipe }, transaction });
};

export const trouverEquipe = async (id_projet, id_equipe, transaction) => {
    const equipe = await EquipeProjetFiliere.findOne({ where: { id_projet, id_equipe }, transaction });
    if (!equipe) throw projetAbsent();
    return equipe;
};

const protegee = (equipe, transaction) => RenduProjetFiliere.count({
    where: { id_projet: equipe.id_projet, id_equipe: equipe.id_equipe }, transaction,
});

const verifierModifiable = async (equipe, transaction) => {
    if (equipe && await protegee(equipe, transaction)) throw conflitLivrable("Cette équipe a déjà un rendu.");
};

const verifierFormation = (projet) => {
    if (projet.mode_livrable !== "groupe" || !projet.taille_equipe || !projet.date_limite_equipes) {
        throw conflitLivrable("La formation des équipes n’est pas ouverte.");
    }
};

const equipePour = async (equipe, transaction) => {
    if (!equipe) return null;
    const { id_projet, id_equipe, id_responsable } = equipe;
    const membres = await MembreEquipeProjetFiliere.findAll({ where: { id_projet, id_equipe }, transaction });
    const personnes = await Users.findAll({
        where: { id_user: membres.map((m) => m.id_etudiant), actif: true, anonymise_le: null },
        attributes: ["id_user", "nom", "prenom"], order: [["nom", "ASC"], ["prenom", "ASC"], ["id_user", "ASC"]], transaction,
    });
    return { id_equipe, id_responsable, membres: personnes.map(({ id_user, nom, prenom }) => ({ id_etudiant: id_user, nom, prenom })) };
};

const exiger = ({ projet, droits, user, transaction }, accord) => exigerLivrable(accord, droits, user, projet, transaction);

const formationEtudiante = async (acces, equipe) => {
    const { projet, user, droits, transaction } = acces;
    await exiger(acces, droits.etudiant && (!equipe || equipe.id_responsable === user.id_user));
    verifierFormation(projet);
    if (!await encadrantGroupeActif(projet, transaction)) throw conflitLivrable("Le projet doit avoir un encadrant actif.");
    const jour = jourEcole();
    if (jour > projet.date_limite_equipes) throw conflitLivrable("La formation des équipes est close.");
    await verifierModifiable(equipe, transaction);
};

export const listerEligibles = (user, id, pagination) => avecLivrables(user, id, false, async (acces) => {
    const { projet, droits, transaction } = acces;
    let equipe;
    if (!droits.encadrant) {
        if (!droits.etudiant) await exiger(acces, false);
        equipe = await equipeDuMembre(id, user.id_user, transaction);
        await formationEtudiante(acces, equipe);
    }
    const liste = await lireEligibles(droits.groupes, transaction, {
        ...pagination, idProjet: projet.id_projet, sansEquipe: !droits.encadrant, idEquipe: equipe?.id_equipe,
    });
    return { ...liste, page: pagination.page, limite: pagination.limite };
});

export const lireMonEquipe = (user, id) => avecLivrables(user, id, false, async (acces) => {
    await exiger(acces, acces.droits.etudiant);
    const { projet, transaction } = acces;
    if (projet.mode_livrable !== "groupe") throw projetAbsent();
    const equipe = await equipeDuMembre(id, user.id_user, transaction);
    const peut_modifier = Boolean(projet.taille_equipe && projet.date_limite_equipes >= jourEcole()
        && (!equipe || equipe.id_responsable === user.id_user && !await protegee(equipe, transaction))
        && await encadrantGroupeActif(projet, transaction));
    return { equipe: await equipePour(equipe, transaction), peut_modifier };
});

export const lireEquipe = (user, id, idEquipe) => avecLivrables(user, id, false, async (acces) => {
    await exiger(acces, acces.droits.suiviPrive);
    const equipe = await trouverEquipe(id, idEquipe, acces.transaction);
    return equipePour(equipe, acces.transaction);
});

const MOTIFS = ["correction_composition", "etudiant_sorti", "changement_responsable"];

export const autoriserEditionEquipe = (user, id, idEquipe) => avecLivrables(user, id, false, async (acces) => {
    if (idEquipe != null) return exiger(acces, acces.droits.encadrant);
    await exiger(acces, acces.droits.etudiant);
    await formationEtudiante(acces, await equipeDuMembre(id, user.id_user, acces.transaction));
});

export const enregistrerEquipe = (user, id, idEquipe, corps, contexte) => avecLivrables(user, id, true, async (acces) => {
    const { projet, droits, transaction } = acces;
    const correction = idEquipe != null;
    await exiger(acces, correction ? droits.encadrant : droits.etudiant);
    const equipe = correction ? await trouverEquipe(id, idEquipe, transaction) : await equipeDuMembre(id, user.id_user, transaction);
    const idResponsable = correction ? corps?.id_responsable : user.id_user;
    if (correction) {
        verifierFormation(projet);
        verifierCloture(await lireJalonsLivrables(id, transaction));
        await verifierModifiable(equipe, transaction);
        if (!MOTIFS.includes(corps?.motif)) throw invalide("Choisissez le motif de la correction.");
    } else {
        await formationEtudiante(acces, equipe);
    }
    const membres = corps?.membres;
    if (!Array.isArray(membres) || membres.length !== projet.taille_equipe || new Set(membres).size !== membres.length
        || !membres.every(estIdentifiant) || !membres.includes(idResponsable)) {
        throw invalide("Indiquez la composition complète à la taille requise, responsable compris.");
    }
    const { total } = await lireEligibles(droits.groupes, transaction, { ids: membres });
    if (total !== membres.length) throw invalide("Choisissez seulement des étudiants éligibles au projet.");
    const occupations = await MembreEquipeProjetFiliere.findAll({ where: { id_projet: id, id_etudiant: membres }, transaction });
    if (occupations.some((m) => m.id_equipe !== equipe?.id_equipe)) throw conflitLivrable("Un membre est déjà dans une autre équipe.");
    const resultat = equipe ?? await EquipeProjetFiliere.create({ id_projet: id, id_responsable: idResponsable }, { transaction });
    const id_equipe = resultat.id_equipe;
    if (equipe) {
        await equipe.update({ id_responsable: idResponsable, updatedAt: new Date() }, { transaction });
        await MembreEquipeProjetFiliere.destroy({ where: { id_projet: id, id_equipe }, transaction });
    }
    await MembreEquipeProjetFiliere.bulkCreate(membres.map((id_etudiant) => ({ id_projet: id, id_equipe, id_etudiant })), { transaction });
    await consignerProjet(contexte, correction ? "projet_filiere_equipe_corrigee" : "projet_filiere_equipe_enregistree",
        user, id, transaction, { id_equipe, ...(correction && { motif: corps.motif }) });
    return equipePour(resultat, transaction);
});
