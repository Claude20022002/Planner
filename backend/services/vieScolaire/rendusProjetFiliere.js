// Lecture et écriture atomiques du rendu courant, numérique ou attesté sur papier.
import { randomUUID } from "node:crypto";
import { QueryTypes } from "sequelize";
import { requete } from "../../models/acces.js";
import { FichierRenduProjetFiliere, RenduProjetFiliere, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { avecLivrables, consignerProjet } from "./accesProjetFiliere.js";
import { depotsOuverts, lireJalonsLivrables, verifierCloture } from "./configurationLivrablesProjet.js";
import { jourEcole } from "./conservationProjetsFiliere.js";
import { conflitLivrable, encadrantGroupeActif, exigerLivrable, lireEligibles } from "./droitsLivrablesProjet.js";
import { equipeDuMembre, trouverEquipe } from "./equipesProjetFiliere.js";
import { dateValide, estIdentifiant, invalide, projetAbsent } from "./reglesProjetsFiliere.js";

const CHAMPS_FICHIER = ["nom", "type_mime", "taille", "empreinte"];
const inclureFichier = () => [{ model: FichierRenduProjetFiliere, as: "fichier", attributes: CHAMPS_FICHIER }];
const exiger = ({ projet, droits, user, transaction }, accord) => exigerLivrable(accord, droits, user, projet, transaction);
const cibleJalon = async ({ projet, transaction }, id) => {
    const jalons = await lireJalonsLivrables(projet.id_projet, transaction);
    const jalon = jalons.find((j) => j.id_jalon === id && j.type_livrable);
    if (!projet.mode_livrable || !jalon) throw projetAbsent();
    return { jalons, jalon };
};

const proprietaireEquipe = (equipe) => ({ id_equipe: equipe.id_equipe, id_etudiant: null });
const proprietaireEtudiant = (id_etudiant) => ({ id_etudiant, id_equipe: null });

const cibleEtudiante = async (acces) => {
    const { projet, user, droits, transaction } = acces;
    await exiger(acces, droits.etudiant);
    if (projet.mode_livrable !== "groupe") return { proprietaire: proprietaireEtudiant(user.id_user), peutRendre: true };
    const equipe = await equipeDuMembre(projet.id_projet, user.id_user, transaction);
    return { proprietaire: equipe ? proprietaireEquipe(equipe) : null, peutRendre: equipe?.id_responsable === user.id_user };
};

const lireCourant = (jalon, proprietaire, transaction) => RenduProjetFiliere.findOne({
    where: { id_projet: jalon.id_projet, id_jalon: jalon.id_jalon, ...proprietaire }, include: inclureFichier(), transaction,
});

export const etagRendu = (rendu) => `"${rendu.version}"`;
const etatRendu = (rendu) => rendu.retard ? "en_retard" : "rendu";
const metadonnees = (rendu) => {
    const { fichier, ...champs } = rendu.get({ plain: true });
    return { ...champs, etat: etatRendu(rendu), fichier: fichier ?? null };
};

export const lireMonRendu = (user, id, idJalon) => avecLivrables(user, id, false, async (acces) => {
    const { proprietaire, peutRendre } = await cibleEtudiante(acces);
    const { jalon, jalons } = await cibleJalon(acces, idJalon);
    const rendu = proprietaire && await lireCourant(jalon, proprietaire, acces.transaction);
    const groupeActif = acces.projet.mode_livrable !== "groupe" || peutRendre && await encadrantGroupeActif(acces.projet, acces.transaction);
    return {
        etat: rendu ? etatRendu(rendu) : proprietaire ? "a_rendre" : "sans_equipe",
        peut_rendre: peutRendre && groupeActif && depotsOuverts(jalons), rendu: rendu ? metadonnees(rendu) : null,
    };
});

const verifierVersion = (courant, { siMatch, siAucun }) => {
    if (siMatch == null && siAucun == null) throw new ErreurMetier("Indiquez la version lue avant de déposer.", 428);
    if (siAucun != null ? siMatch == null && siAucun === "*" && !courant : courant && siMatch === etagRendu(courant)) return;
    throw new ErreurMetier("Le rendu courant a changé. Relisez-le avant de déposer.", 412);
};

const contexteDepot = async (acces, idJalon, condition) => {
    const { proprietaire, peutRendre } = await cibleEtudiante(acces);
    const { transaction } = acces;
    if (!proprietaire) throw conflitLivrable("Formez d’abord votre équipe.");
    await exiger(acces, peutRendre);
    if (acces.projet.mode_livrable === "groupe" && !await encadrantGroupeActif(acces.projet, transaction)) {
        throw conflitLivrable("Le projet doit avoir un encadrant actif.");
    }
    const { jalons, jalon } = await cibleJalon(acces, idJalon);
    verifierCloture(jalons);
    const courant = await lireCourant(jalon, proprietaire, transaction);
    verifierVersion(courant, condition);
    return { jalons, jalon, courant, proprietaire };
};

export const autoriserDepotRendu = (user, id, jalon, condition) => avecLivrables(user, id, false, async (acces) =>
    (await contexteDepot(acces, jalon, condition)).jalon.type_livrable);

const enregistrer = async ({ courant, jalon, proprietaire, transaction, ...champs }) => {
    const valeurs = {
        ...champs, ...proprietaire, id_projet: jalon.id_projet, id_jalon: jalon.id_jalon, version: randomUUID(),
        retard: (champs.remis_le ?? jourEcole(champs.confirme_le)) > jalon.date_jalon,
    };
    return courant ? courant.update(valeurs, { transaction }) : RenduProjetFiliere.create(valeurs, { transaction });
};

const enregistrerOctets = ({ id_rendu }, fichier, transaction) => requete(`
    INSERT INTO FichiersRenduProjetFiliere (id_rendu, nom, type_mime, taille, empreinte, contenu)
    VALUES ($id_rendu, $nom, $type_mime, $taille, $empreinte, $contenu) AS nouveau
    ON DUPLICATE KEY UPDATE nom = nouveau.nom, type_mime = nouveau.type_mime, taille = nouveau.taille,
        empreinte = nouveau.empreinte, contenu = nouveau.contenu`,
{ bind: { id_rendu, ...fichier }, transaction, type: QueryTypes.INSERT });

export const deposerRendu = (user, id, idJalon, condition, { typeAttendu, fichier, lien }, contexte) =>
    avecLivrables(user, id, true, async (acces) => {
        const { transaction } = acces;
        const depot = await contexteDepot(acces, idJalon, condition);
        if (depot.jalon.type_livrable !== typeAttendu) throw conflitLivrable("Le type de livrable attendu a changé.");
        const confirme_le = new Date();
        verifierCloture(depot.jalons, jourEcole(confirme_le));
        const rendu = await enregistrer({
            ...depot, transaction, id_deposant: user.id_user, canal: "numerique", confirme_le,
            remis_le: null, id_encadrant: null, lien: lien ?? null,
        });
        if (fichier) await enregistrerOctets(rendu, fichier, transaction);
        await consignerProjet(contexte, "projet_filiere_rendu_depose", user, id, transaction, { id_jalon: idJalon, id_rendu: rendu.id_rendu });
        return metadonnees(await lireCourant(depot.jalon, depot.proprietaire, transaction));
    });

export const autoriserRemisePapier = (user, id) => avecLivrables(user, id, false, (acces) => exiger(acces, acces.droits.encadrant));

export const attesterRendu = (user, id, idJalon, corps, contexte) => avecLivrables(user, id, true, async (acces) => {
    const { projet, droits, transaction } = acces;
    await exiger(acces, droits.encadrant);
    const { jalons, jalon } = await cibleJalon(acces, idJalon);
    const confirme_le = new Date();
    const jour = jourEcole(confirme_le);
    verifierCloture(jalons, jour);
    if (!droits.publie) throw projetAbsent();
    const { id_etudiant, id_equipe, remis_le } = corps ?? {};
    const groupe = projet.mode_livrable === "groupe";
    if (!dateValide(remis_le) || remis_le > jour || (groupe
        ? !estIdentifiant(id_equipe) || id_etudiant != null
        : !estIdentifiant(id_etudiant) || id_equipe != null)) throw invalide("Indiquez le destinataire et la date effective de remise.");
    const equipe = groupe ? await trouverEquipe(id, id_equipe, transaction) : null;
    const id_deposant = equipe?.id_responsable ?? id_etudiant;
    if (!(await lireEligibles(droits.groupes, transaction, { ids: [id_deposant] })).total) throw projetAbsent();
    const proprietaire = equipe ? proprietaireEquipe(equipe) : proprietaireEtudiant(id_etudiant);
    const courant = await lireCourant(jalon, proprietaire, transaction);
    if (courant) {
        if (courant.canal === "papier" && courant.remis_le === remis_le && courant.id_encadrant === user.id_user) return metadonnees(courant);
        throw conflitLivrable("Un rendu est déjà confirmé pour ce jalon.");
    }
    const rendu = await enregistrer({ jalon, proprietaire, transaction, id_deposant, id_encadrant: user.id_user, canal: "papier", confirme_le, remis_le });
    await consignerProjet(contexte, "projet_filiere_rendu_papier_atteste", user, id, transaction, { id_jalon: idJalon, id_rendu: rendu.id_rendu });
    return metadonnees(rendu);
});

const equipesSansRendu = async (idProjet, idJalon, { page, limite }, transaction) => {
    const base = `FROM EquipesProjetFiliere e WHERE e.id_projet = :idProjet
        AND NOT EXISTS (SELECT 1 FROM RendusProjetFiliere r WHERE r.id_jalon = :idJalon AND r.id_equipe = e.id_equipe)`;
    const options = { replacements: { idProjet, idJalon, limite, offset: (page - 1) * limite }, transaction, type: QueryTypes.SELECT };
    const [{ total }] = await requete(`SELECT COUNT(*) AS total ${base}`, options);
    const equipes = await requete(`SELECT e.id_equipe, e.id_responsable ${base} ORDER BY e.id_equipe LIMIT :limite OFFSET :offset`, options);
    return { total: Number(total), equipes };
};

const metadonneesSuivi = async (rendus, transaction) => {
    const ids = new Set();
    for (const rendu of rendus) {
        if (rendu.id_etudiant != null) ids.add(rendu.id_deposant);
        if (rendu.id_encadrant != null) ids.add(rendu.id_encadrant);
    }
    const personnes = ids.size ? await Users.findAll({
        where: { id_user: [...ids], anonymise_le: null }, attributes: ["id_user", "prenom", "nom"], raw: true, transaction,
    }) : [];
    const noms = new Map(personnes.map(({ id_user, prenom, nom }) => [id_user, { prenom, nom }]));
    return rendus.map((rendu) => ({
        ...metadonnees(rendu),
        ...(rendu.id_etudiant != null && { deposant: noms.get(rendu.id_deposant) ?? null }),
        ...(rendu.canal === "papier" && { attestant: noms.get(rendu.id_encadrant) ?? null }),
    }));
};

export const listerRendus = (user, id, idJalon, pagination) => avecLivrables(user, id, false, async (acces) => {
    await exiger(acces, acces.droits.suiviPrive);
    await cibleJalon(acces, idJalon);
    const { transaction, projet, droits } = acces;
    const { page, limite, etat } = pagination;
    const groupe = projet.mode_livrable === "groupe";
    if (etat === "sans_equipe" || etat === "a_rendre") {
        if (etat === "sans_equipe" && !groupe) return { page, limite, total: 0, etudiants: [] };
        const incomplets = groupe && etat === "a_rendre"
            ? await equipesSansRendu(id, idJalon, pagination, transaction)
            : await lireEligibles(droits.groupes, transaction, {
                page, limite, idProjet: id, sansEquipe: groupe, sansRendu: groupe ? undefined : idJalon,
            });
        return { page, limite, ...incomplets };
    }
    const { count, rows } = await RenduProjetFiliere.findAndCountAll({
        where: { id_projet: id, id_jalon: idJalon, ...(etat && { retard: etat === "en_retard" }) },
        include: inclureFichier(), order: [["id_rendu", "ASC"]], limit: limite, offset: (page - 1) * limite, transaction,
    });
    return { page, limite, total: count, rendus: await metadonneesSuivi(rows, transaction) };
});

export const lireOctetsRendu = (user, id, idJalon, idRendu, contexte) => avecLivrables(user, id, false, async (acces) => {
    const { droits, transaction } = acces;
    if (!droits.suiviPrive && !droits.etudiant) throw projetAbsent();
    const rendu = await RenduProjetFiliere.findOne({
        where: { id_projet: id, id_jalon: idJalon, id_rendu: idRendu }, transaction,
    });
    if (!rendu) throw projetAbsent();
    if (!droits.suiviPrive) {
        const { proprietaire } = await cibleEtudiante(acces);
        if (!proprietaire || rendu.id_etudiant !== proprietaire.id_etudiant || rendu.id_equipe !== proprietaire.id_equipe) throw projetAbsent();
    }
    const fichier = await FichierRenduProjetFiliere.findByPk(idRendu, { transaction });
    if (!fichier) throw projetAbsent();
    await consignerProjet(contexte, "projet_filiere_rendu_telecharge", user, id, transaction, { id_jalon: idJalon, id_rendu: idRendu });
    return fichier;
});
