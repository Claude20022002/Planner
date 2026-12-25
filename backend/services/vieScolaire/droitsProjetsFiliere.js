// Portée VSC-15 : gestion par filière, lecture par inscription ou enseignement dans l'année.
import { Op } from "sequelize";
import {
    Affectation, AnneeUniversitaire, Appartenir, CibleProjetFiliere, CoursComposante, Enseignement, EnseignementEnseignant,
    Filiere, Groupe, Periode, ProjetFiliere, ResponsableFiliere,
} from "../../models/index.js";
import { droitSansPortee, porteesDuDroit } from "../habilitations/matrice.js";
import { aRole } from "../habilitations/roles.js";
import { STATUTS_ACTIFS } from "../planning/affectationRules.js";
import { ancetres, descendants } from "../planning/groupes.js";

const DROIT = "planning.ecrire";

// Une portée de niveau ne couvre pas la filière entière. Les portées de cycle la couvrent.
export const filieresGerees = async (user, transaction) => {
    if (!user?.actif) return { toutes: false, ids: new Set() };
    if (droitSansPortee(user, DROIT)) return { toutes: true, ids: new Set() };
    const portees = porteesDuDroit(user, DROIT);
    const ids = new Set(portees.filter((p) => p.type === "filiere").map((p) => p.id_filiere));
    const cycles = portees.filter((p) => p.type === "cycle").map((p) => p.cycle);
    if (cycles.length) {
        const filieres = await Filiere.findAll({ where: { cycle: cycles }, attributes: ["id_filiere"], transaction });
        for (const filiere of filieres) ids.add(filiere.id_filiere);
    }
    if (aRole(user, "enseignant")) {
        const liens = await ResponsableFiliere.findAll({ where: { id_user: user.id_user }, attributes: ["id_filiere"], transaction });
        for (const lien of liens) ids.add(lien.id_filiere);
    }
    return { toutes: false, ids };
};

export const gereFiliere = ({ toutes, ids }, idFiliere) => toutes || ids.has(idFiliere);

const servicesDe = async (idUser, transaction) => {
    const liens = await EnseignementEnseignant.findAll({
        where: { id_user: idUser, statut_service: { [Op.ne]: "refuse" } },
        attributes: ["id_enseignement"], transaction,
        include: [{
            model: Enseignement, as: "enseignement", required: true, attributes: ["id_enseignement", "id_periode"],
            include: [
                { model: CoursComposante, as: "composante", attributes: ["id_cours"], required: true },
                { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
                { model: Periode, as: "periode", attributes: ["id_annee"] },
            ],
        }],
    });
    return liens.flatMap(({ enseignement }) => enseignement.groupes.map(({ id_groupe }) => ({
        id_groupe, id_cours: enseignement.composante.id_cours, id_annee: enseignement.periode?.id_annee,
    })));
};

const seancesDe = (idUser, transaction) => Affectation.findAll({
    where: { id_user_enseignant: idUser, statut: STATUTS_ACTIFS },
    attributes: ["id_groupe", "id_cours", "date_seance"], raw: true, transaction,
});

const groupesInscrits = async (idUser, transaction) => {
    const liens = await Appartenir.findAll({ where: { id_user_etudiant: idUser }, attributes: ["id_groupe"], transaction });
    return liens.map((lien) => lien.id_groupe);
};

const cleCohorte = ({ id_filiere, id_annee }) => `${id_filiere}:${id_annee}`;

const droitsParGroupe = async (user, transaction) => {
    const enseignant = aRole(user, "enseignant");
    const [inscriptions, services, seances] = await Promise.all([
        aRole(user, "etudiant") ? groupesInscrits(user.id_user, transaction) : [],
        enseignant ? servicesDe(user.id_user, transaction) : [],
        enseignant ? seancesDe(user.id_user, transaction) : [],
    ]);
    const ids = [...new Set([...inscriptions, ...services.map((s) => s.id_groupe), ...seances.map((s) => s.id_groupe)].filter(Boolean))];
    const droits = new Map();
    if (!ids.length) return droits;

    const attributs = ["id_groupe", "id_filiere", "id_annee", "id_groupe_parent"];
    const directs = await Groupe.findAll({ where: { id_groupe: ids, id_annee: { [Op.ne]: null } }, attributes: attributs, transaction });
    if (!directs.length) return droits;
    const cohortes = [...new Map(directs.map((g) => [cleCohorte(g), { id_filiere: g.id_filiere, id_annee: g.id_annee }])).values()];
    const [groupes, annees] = await Promise.all([
        Groupe.findAll({ where: { [Op.or]: cohortes }, attributes: attributs, transaction }),
        seances.length ? AnneeUniversitaire.findAll({ where: { id_annee: cohortes.map((c) => c.id_annee) }, transaction }) : [],
    ]);
    const groupesParId = new Map(groupes.map((g) => [g.id_groupe, g]));
    const anneesParId = new Map(annees.map((a) => [a.id_annee, a]));
    const familles = new Map(cohortes.map((c) => {
        const cle = cleCohorte(c);
        const famille = groupes.filter((g) => cleCohorte(g) === cle);
        return [cle, { famille, parId: new Map(famille.map((g) => [g.id_groupe, g])) }];
    }));
    const droit = (groupe) => {
        if (!droits.has(groupe.id_groupe)) droits.set(groupe.id_groupe, { groupe, etudiant: false, cours: new Set() });
        return droits.get(groupe.id_groupe);
    };
    for (const id of inscriptions) {
        const groupe = groupesParId.get(id);
        if (!groupe) continue;
        const { parId } = familles.get(cleCohorte(groupe));
        for (const cible of [groupe, ...ancetres(groupe, parId)]) droit(cible).etudiant = true;
    }
    for (const source of [...services, ...seances]) {
        const groupe = groupesParId.get(source.id_groupe);
        if (!groupe || !source.id_cours || (source.id_annee != null && source.id_annee !== groupe.id_annee)) continue;
        if (source.date_seance) {
            const annee = anneesParId.get(groupe.id_annee);
            if (!annee || source.date_seance < annee.date_debut || source.date_seance > annee.date_fin) continue;
        }
        const { famille, parId } = familles.get(cleCohorte(groupe));
        for (const cible of [groupe, ...ancetres(groupe, parId), ...descendants(groupe, famille)]) droit(cible).cours.add(source.id_cours);
    }
    return droits;
};

export const projetsCibles = async (user, transaction, idProjet) => {
    const droits = await droitsParGroupe(user, transaction);
    if (!droits.size) return [];
    const cibles = await CibleProjetFiliere.findAll({
        where: { id_groupe: [...droits.keys()], ...(idProjet != null && { id_projet: idProjet }) },
        attributes: ["id_projet", "id_groupe"], transaction,
        include: [{
            model: ProjetFiliere, as: "projet", where: { etat: "publie" },
            attributes: ["id_projet", "id_filiere", "id_annee", "id_cours"],
        }],
    });
    const accessibles = cibles.filter(({ id_groupe, projet }) => {
        const { groupe, etudiant, cours } = droits.get(id_groupe);
        return cleCohorte(groupe) === cleCohorte(projet) && (etudiant || (projet.id_cours == null ? cours.size > 0 : cours.has(projet.id_cours)));
    });
    return [...new Set(accessibles.map((cible) => cible.id_projet))];
};
