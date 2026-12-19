// Configuration des attentes, échéances civiles et protection des jalons référencés.
import { Op } from "sequelize";
import { EquipeProjetFiliere, JalonProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere } from "../../models/index.js";
import { avecLivrables, consignerProjet } from "./accesProjetFiliere.js";
import { dateClotureLivrables, jourEcole } from "./conservationProjetsFiliere.js";
import { conflitLivrable, exigerLivrable } from "./droitsLivrablesProjet.js";
import { dateValide, estIdentifiant, invalide, projetAbsent, verifierEncadrant } from "./reglesProjetsFiliere.js";

const MODES = [null, "individuel", "groupe"];
const TYPES = [null, "fichier", "presentation", "lien"];
const CHAMPS = ["mode_livrable", "jalons", "taille_equipe", "date_limite_equipes"];
const AUCUNE = new Set();

export const lireJalonsLivrables = (id_projet, transaction) => JalonProjetFiliere.findAll({
    where: { id_projet }, order: [["date_jalon", "ASC"], ["id_jalon", "ASC"]], transaction,
});

export const clotureProjet = (jalons) => dateClotureLivrables(jalons.at(-1)?.date_jalon);
export const depotsOuverts = (jalons, jour = jourEcole()) => {
    const cloture = clotureProjet(jalons);
    return Boolean(cloture && jour <= cloture);
};
export const verifierCloture = (jalons, jour) => {
    if (!depotsOuverts(jalons, jour)) throw conflitLivrable("Les dépôts de ce projet sont clos.");
};

const rendusDesJalons = async (id_projet, transaction) => new Set((await RenduProjetFiliere.findAll({
    // Sans GROUP BY (refusé par only_full_group_by de MySQL 8) : le Set retire les doublons
    where: { id_projet }, attributes: ["id_jalon"], raw: true, transaction,
})).map(({ id_jalon }) => id_jalon));

export const verifierDateEquipes = (projet, jalons) => {
    const premiere = jalons.filter((jalon) => jalon.type_livrable)
        .map((jalon) => jalon.date_jalon).sort()[0];
    if (projet.date_limite_equipes && (!premiere || projet.date_limite_equipes > premiere)) {
        throw invalide("La formation des équipes doit finir au plus tard à la première échéance de rendu.");
    }
};

export const configPour = async (projet, jalons, droits, transaction) => {
    const { id_projet, mode_livrable, taille_equipe, date_limite_equipes } = projet;
    const equipe = droits.etudiant && mode_livrable === "groupe"
        ? await MembreEquipeProjetFiliere.findOne({ where: { id_projet, id_etudiant: droits.idActeur }, transaction }) : null;
    const configuration = {
        mode_livrable, taille_equipe, date_limite_equipes, date_cloture: clotureProjet(jalons),
        capacites: {
            configurer: droits.gere, regler_equipes: droits.encadrant && mode_livrable === "groupe",
            suivre_rendus: droits.suiviPrive, corriger_equipes: droits.encadrant && mode_livrable === "groupe",
            attester_papier: droits.encadrant && droits.publie, etudiant_cible: droits.etudiant,
        },
        ...(droits.encadrant && !droits.publie && { motif_attestation_papier: "projet_non_publie" }),
        ...(droits.etudiant && mode_livrable === "groupe" && { id_equipe: equipe?.id_equipe ?? null }),
    };
    if (droits.gere) {
        const [rendus, equipes, retards, papier] = await Promise.all([
            RenduProjetFiliere.count({ where: { id_projet }, transaction }),
            EquipeProjetFiliere.count({ where: { id_projet }, transaction }),
            RenduProjetFiliere.count({ where: { id_projet, retard: true }, transaction }),
            RenduProjetFiliere.count({ where: { id_projet, canal: "papier" }, transaction }),
        ]);
        configuration.suivi = { rendus, equipes, retards, papier };
    }
    return configuration;
};

const lireAttentes = (liste, jalons, proteges) => {
    if (!Array.isArray(liste)) throw invalide("Les attentes doivent être une liste.");
    const parId = new Map(jalons.map((j) => [j.id_jalon, j]));
    const vus = new Set();
    return liste.map((attente) => {
        const id = attente?.id_jalon;
        if (!estIdentifiant(id) || vus.has(id) || !TYPES.includes(attente.type_livrable)) throw invalide("L’attente du jalon est invalide.");
        const jalon = parId.get(id);
        if (!jalon) throw projetAbsent();
        if (proteges.has(id) && jalon.type_livrable !== attente.type_livrable) throw conflitLivrable("Ce jalon contient déjà un rendu.");
        vus.add(id);
        jalon.type_livrable = attente.type_livrable;
        return jalon;
    });
};

export const configurerLivrables = (user, id, corps, contexte) => avecLivrables(user, id, true, async (acces) => {
    const { projet, droits, transaction } = acces;
    const exiger = (accord) => exigerLivrable(accord, droits, acces.user, projet, transaction);
    await exiger(droits.gere || droits.encadrant);
    if (!corps || Array.isArray(corps) || typeof corps !== "object" || !Object.keys(corps).length
        || Object.keys(corps).some((cle) => !CHAMPS.includes(cle))) throw invalide("Configuration de livrables invalide.");
    const jalons = await lireJalonsLivrables(id, transaction);
    let modifies = [];
    const compteEquipes = () => EquipeProjetFiliere.count({ where: { id_projet: id }, transaction });
    if (Object.hasOwn(corps, "mode_livrable") || Object.hasOwn(corps, "jalons")) {
        await exiger(droits.gere);
        if (Object.hasOwn(corps, "mode_livrable")) {
            const mode = corps.mode_livrable;
            if (!MODES.includes(mode)) throw invalide("Mode de livrable invalide.");
            if (mode !== projet.mode_livrable && (await compteEquipes() || (await rendusDesJalons(id, transaction)).size)) {
                throw conflitLivrable("Le mode est figé dès la première équipe ou le premier rendu.");
            }
            projet.mode_livrable = mode;
            if (mode !== "groupe") projet.set({ taille_equipe: null, date_limite_equipes: null });
            if (mode === "groupe") {
                if (!projet.id_encadrant_principal) throw invalide("Assignez un encadrant actif pour ouvrir les projets de groupe.");
                await verifierEncadrant(projet.id_encadrant_principal, transaction);
            }
        }
        if (Object.hasOwn(corps, "jalons")) modifies = lireAttentes(corps.jalons, jalons, await rendusDesJalons(id, transaction));
        if (!projet.mode_livrable && jalons.some((j) => j.type_livrable)) throw invalide("Choisissez un mode pour les jalons avec un livrable.");
    }
    if (Object.hasOwn(corps, "taille_equipe") || Object.hasOwn(corps, "date_limite_equipes")) {
        await exiger(droits.encadrant);
        if (projet.mode_livrable !== "groupe" || !estIdentifiant(corps.taille_equipe) || !dateValide(corps.date_limite_equipes)) {
            throw invalide("Indiquez une taille positive et une date civile de formation pour le projet de groupe.");
        }
        verifierCloture(jalons);
        if (projet.taille_equipe !== corps.taille_equipe && await compteEquipes()) throw conflitLivrable("Des équipes ont déjà la taille précédente.");
        if (projet.date_limite_equipes && projet.date_limite_equipes < jourEcole() && projet.date_limite_equipes !== corps.date_limite_equipes) {
            throw conflitLivrable("La formation est close. Corrigez l’équipe concernée.");
        }
        projet.set({ taille_equipe: corps.taille_equipe, date_limite_equipes: corps.date_limite_equipes });
    }
    verifierDateEquipes(projet, jalons);
    await projet.save({ transaction });
    for (const jalon of modifies) await jalon.save({ transaction });
    await consignerProjet(contexte, "projet_filiere_livrables_configures", user, id, transaction);
    return { ...await configPour(projet, jalons, droits, transaction),
        jalons: jalons.map(({ id_jalon, type_livrable }) => ({ id_jalon, type_livrable })) };
});

export const appliquerJalonsStables = async (projet, anciens, nouveaux, transaction) => {
    const id_projet = projet.id_projet;
    const parId = new Map(anciens.map((j) => [j.id_jalon, j]));
    const gardes = nouveaux.map((j) => j.id_jalon).filter((id) => id != null);
    if (gardes.some((id) => !parId.has(id)) || new Set(gardes).size !== gardes.length) throw invalide("Identifiants de jalons invalides.");
    if (anciens.length && nouveaux.length && !gardes.length) throw conflitLivrable("Conservez les identifiants des jalons existants.");
    const retires = anciens.filter((j) => !gardes.includes(j.id_jalon)).map((j) => j.id_jalon);
    const proteges = retires.length ? await rendusDesJalons(id_projet, transaction) : AUCUNE;
    if (retires.some((id) => proteges.has(id))) throw conflitLivrable("Un jalon retiré contient déjà un rendu.");
    verifierDateEquipes(projet, nouveaux.map((j) => ({ ...j, type_livrable: parId.get(j.id_jalon)?.type_livrable })));
    if (retires.length) await JalonProjetFiliere.destroy({ where: { id_projet, id_jalon: { [Op.in]: retires } }, transaction });
    for (const { id_jalon, ...champs } of nouveaux) {
        if (id_jalon != null) await parId.get(id_jalon).update(champs, { transaction });
        else await JalonProjetFiliere.create({ id_projet, ...champs }, { transaction });
    }
};

export const autoriserConfiguration = (user, id) => avecLivrables(user, id, false, ({ projet, droits, user: acteur, transaction }) =>
    exigerLivrable(droits.gere || droits.encadrant, droits, acteur, projet, transaction));

