// Lecture des projets visibles et gestion atomique de leur contenu et de leurs cibles.
import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { CibleProjetFiliere, Cours, Enseignant, FichierProjetFiliere, Filiere, JalonProjetFiliere, ProjetFiliere, Users } from "../../models/index.js";
import { ATTRIBUTS_PIECE_JOINTE, metadonneesPieceJointe } from "../../utils/piecesJointesPrivees.js";
import { aRole } from "../habilitations/roles.js";
import { acteurActuel, consignerProjet, enLectureProjet as enLecture, trouverProjet as trouver } from "./accesProjetFiliere.js";
import { appliquerJalonsStables, configPour, lireJalonsLivrables } from "./configurationLivrablesProjet.js";
import { datePurgeProjet, effacerProjet, jourEcole } from "./conservationProjetsFiliere.js";
import { compteActif, droitsLivrables, encadreProjet } from "./droitsLivrablesProjet.js";
import { filieresGerees, gereFiliere, projetsCibles } from "./droitsProjetsFiliere.js";
import { gestionInterdite, invalide, lireProjet, projetAbsent, verifierEncadrant, verifierLiens } from "./reglesProjetsFiliere.js";

export { consignerProjet };

const ATTRIBUTS_LISTE = ["id_projet", "id_filiere", "titre", "id_cours", "nom_projet_annuel", "etat"];
const ORDRE_JALONS = [["date_jalon", "ASC"], ["id_jalon", "ASC"]];
const ATTRIBUTS_JALON = ["id_jalon", "titre", "description", "date_jalon", "type_livrable"];

const projetVisible = async (user, projet, transaction) =>
    compteActif(user) && (projet.mode_livrable && await encadreProjet(user, projet, transaction)
        || projet.etat === "publie" && (await projetsCibles(user, transaction, projet.id_projet)).length > 0);

export const avecProjetVisible = (user, id, operation) => enLecture(async (transaction) => {
    const projet = await trouver(id, transaction);
    const gerable = gereFiliere(await filieresGerees(user, transaction), projet.id_filiere);
    if (!gerable && !(await projetVisible(user, projet, transaction))) throw projetAbsent();
    return operation(projet, gerable, transaction);
});

const verifierGestion = async (user, projet, transaction) => {
    if (gereFiliere(await filieresGerees(user, transaction), projet.id_filiere)) return;
    if (await projetVisible(user, projet, transaction)) throw gestionInterdite();
    throw projetAbsent();
};

export const autoriserGestionProjet = (user, id) => enLecture(async (transaction) => {
    await verifierGestion(user, await trouver(id, transaction), transaction);
});

export const avecProjetGere = (user, id, operation) => enTransaction(async (transaction) => {
    const projet = await trouver(id, transaction, true);
    await verifierGestion(await acteurActuel(user, transaction), projet, transaction);
    return operation(projet, transaction);
});

const rattachement = (projet, cours) => projet.id_cours == null
    ? { nom_projet_annuel: projet.nom_projet_annuel }
    : { id_cours: projet.id_cours, nom_cours: cours?.nom_cours ?? null };

const groupesDuProjet = async (id_projet, transaction) => {
    const groupes = await CibleProjetFiliere.findAll({
        where: { id_projet }, attributes: ["id_groupe"], order: [["id_groupe", "ASC"]], transaction,
    });
    return groupes.map((g) => g.id_groupe);
};

const jalonsDuProjet = (id_projet, transaction) => JalonProjetFiliere.findAll({
    where: { id_projet }, attributes: ATTRIBUTS_JALON, order: ORDRE_JALONS, raw: true, transaction,
});

const resumer = (projet, cours, gerable) => ({
    id_projet: projet.id_projet, titre: projet.titre, rattachement: rattachement(projet, cours), gerable,
    ...(gerable && { etat: projet.etat }),
});

const conditionVisibilite = async (user, gestion, transaction) => {
    if (gestion.toutes) return {};
    const cibles = await projetsCibles(user, transaction);
    const encadrantActif = compteActif(user) && aRole(user, "enseignant")
        && await Enseignant.findByPk(user.id_user, { attributes: ["id_user"], transaction });
    return { [Op.or]: [
        { id_filiere: [...gestion.ids] }, { etat: "publie", id_projet: cibles },
        ...(encadrantActif ? [{
            mode_livrable: { [Op.ne]: null }, id_encadrant_principal: user.id_user,
        }] : []),
    ] };
};

const prochainsJalons = async (projets, transaction) => {
    const parProjet = new Map();
    if (!projets.length) return parProjet;
    const aVenir = await JalonProjetFiliere.findAll({
        where: { id_projet: projets.map((p) => p.id_projet), date_jalon: { [Op.gte]: jourEcole() } },
        order: ORDRE_JALONS, attributes: ["id_projet", "id_jalon", "titre", "date_jalon"], raw: true, transaction,
    });
    for (const { id_projet, ...jalon } of aVenir) {
        if (!parProjet.has(id_projet)) parProjet.set(id_projet, jalon);
    }
    return parProjet;
};

/** Projets visibles par le compte ; `cours` restreint la liste, sans rien ajouter à ce qu'il voit. */
export const listerProjets = (user, { page, limite, cours: idCours = null }) => enLecture(async (transaction) => {
    const gestion = await filieresGerees(user, transaction);
    const where = { ...(await conditionVisibilite(user, gestion, transaction)), ...(idCours && { id_cours: idCours }) };
    const { count, rows } = await ProjetFiliere.findAndCountAll({
        where, attributes: ATTRIBUTS_LISTE, order: [["id_projet", "DESC"]], limit: limite, offset: (page - 1) * limite, transaction,
    });
    const idsCours = [...new Set(rows.map((p) => p.id_cours).filter(Boolean))];
    const [prochains, cours] = await Promise.all([
        prochainsJalons(rows, transaction),
        idsCours.length ? Cours.findAll({ where: { id_cours: idsCours }, attributes: ["id_cours", "nom_cours"], transaction }) : [],
    ]);
    const coursParId = new Map(cours.map((c) => [c.id_cours, c]));
    return {
        page, limite, total: count,
        projets: rows.map((p) => ({
            ...resumer(p, coursParId.get(p.id_cours), gereFiliere(gestion, p.id_filiere)),
            prochain_jalon: prochains.get(p.id_projet) ?? null,
        })),
    };
});

const detail = async (projet, gerable, transaction, user) => {
    const id_projet = projet.id_projet;
    const { id_cours, id_encadrant_principal, id_filiere, id_annee, garder } = projet;
    const [jalons, fichiers, cours, encadrant] = await Promise.all([
        jalonsDuProjet(id_projet, transaction),
        FichierProjetFiliere.findAll({ where: { id_projet }, attributes: ATTRIBUTS_PIECE_JOINTE, order: [["rang", "ASC"]], transaction }),
        id_cours == null ? null : Cours.findByPk(id_cours, { attributes: ["nom_cours"], transaction }),
        id_encadrant_principal == null ? null : Users.findOne({
            where: { id_user: id_encadrant_principal, anonymise_le: null }, attributes: ["id_user", "nom", "prenom"], raw: true, transaction,
        }),
    ]);
    const resultat = {
        ...resumer(projet, cours, gerable), description: projet.description, jalons,
        encadrant_principal: encadrant ? { nom: encadrant.nom, prenom: encadrant.prenom } : null,
        pieces_jointes: fichiers.map(metadonneesPieceJointe),
    };
    if (gerable) {
        const fin_projet = jalons.at(-1)?.date_jalon ?? null;
        resultat.gestion = {
            id_filiere, id_annee, id_encadrant_principal: encadrant?.id_user ?? null,
            groupes: await groupesDuProjet(id_projet, transaction), garder, fin_projet, date_purge: datePurgeProjet(garder, fin_projet),
        };
    }
    if (projet.mode_livrable) resultat.livrables = await configPour(projet, jalons, await droitsLivrables(user, projet, transaction, gerable), transaction);
    else for (const jalon of jalons) delete jalon.type_livrable;
    return resultat;
};

export const lireDetailProjet = (user, id) => avecProjetVisible(user, id, (projet, gerable, transaction) => detail(projet, gerable, transaction, user));

const insererGroupes = (id_projet, groupes, transaction) => CibleProjetFiliere.bulkCreate(groupes.map((id_groupe) => ({ id_projet, id_groupe })), { transaction });
const insererJalons = (id_projet, jalons, transaction) => JalonProjetFiliere.bulkCreate(jalons.map(({ id_jalon: _id, ...jalon }) => ({
    ...jalon, id_projet,
})), { transaction });

export const creerProjet = (user, corps, contexte) => enTransaction(async (transaction) => {
    const { champs, groupes = [], jalons = [] } = lireProjet(corps, true);
    const filiere = await Filiere.findByPk(champs.id_filiere, { attributes: ["id_filiere"], transaction });
    if (!filiere) throw projetAbsent();
    const actuel = await acteurActuel(user, transaction);
    if (!gereFiliere(await filieresGerees(actuel, transaction), champs.id_filiere)) throw gestionInterdite();
    await verifierLiens(champs, groupes, jalons, transaction);
    await verifierEncadrant(champs.id_encadrant_principal, transaction);
    const projet = await ProjetFiliere.create(champs, { transaction });
    await insererGroupes(projet.id_projet, groupes, transaction);
    await insererJalons(projet.id_projet, jalons, transaction);
    await consignerProjet(contexte, "projet_filiere_cree", user, projet.id_projet, transaction);
    return detail(projet, true, transaction, actuel);
});

export const modifierProjet = (user, id, corps, contexte) => avecProjetGere(user, id, async (projet, transaction) => {
    const { champs, groupes, jalons } = lireProjet(corps, false);
    projet.set(champs);
    await verifierLiens(projet, groupes ?? await groupesDuProjet(id, transaction), jalons ?? await jalonsDuProjet(id, transaction), transaction);
    if (Object.hasOwn(champs, "id_encadrant_principal")) {
        if (projet.mode_livrable === "groupe" && !projet.id_encadrant_principal) throw invalide("Assignez un encadrant au projet de groupe.");
        await verifierEncadrant(champs.id_encadrant_principal, transaction);
    }
    await projet.save({ transaction });
    if (groupes !== undefined) {
        await CibleProjetFiliere.destroy({ where: { id_projet: id }, transaction });
        await insererGroupes(id, groupes, transaction);
    }
    if (jalons !== undefined) {
        if (projet.mode_livrable) await appliquerJalonsStables(projet, await lireJalonsLivrables(id, transaction), jalons, transaction);
        else {
            await JalonProjetFiliere.destroy({ where: { id_projet: id }, transaction });
            await insererJalons(id, jalons, transaction);
        }
    }
    await consignerProjet(contexte, "projet_filiere_modifie", user, id, transaction);
    return detail(projet, true, transaction, await acteurActuel(user, transaction));
});

export const retirerProjet = (user, id, contexte) => avecProjetGere(user, id, async (projet, transaction) => {
    await effacerProjet(projet, transaction);
    await consignerProjet(contexte, "projet_filiere_retire", user, id, transaction);
});
