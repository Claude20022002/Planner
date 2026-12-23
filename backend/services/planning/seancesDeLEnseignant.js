// Rôle : choisir la version de chaque séance avant de vérifier l'enseignant et la période.
import { Op, col, fn, where as condition } from "sequelize";
import { Affectation, Campus, Creneau, EnseignementEnseignant, EnseignementGroupe, EnvoiEdt, Groupe, Salle, Users } from "../../models/index.js";
import { anneeCourante } from "../annees/annees.js";
import { lignesPubliees } from "../calendrier/versionPubliee.js";
import { ancetres, avecDescendants } from "./groupes.js";
import { appliquerRamadan } from "./ramadan.js";

const heureSql = (heure) => heure?.length === 5 ? `${heure}:00` : heure;
const moisDe = (date) => String(date).slice(0, 7);
const dateDe = (seance) => String(seance.date_seance).slice(0, 10);
const dansLaPlage = (date, du, au) => (!du || date >= du) && (!au || date <= au);
const dansLeChamp = (du, au) => ({
    ...(du && { [Op.gte]: du }),
    ...(au && { [Op.lte]: au }),
});

const racines = (seance, reunis) => [seance.id_groupe, ...(reunis.get(seance.id_enseignement) ?? [])];

const groupesMutualises = async (seances, transaction) => {
    const ids = [...new Set(seances.map((s) => s.id_enseignement).filter(Boolean))];
    const resultat = new Map();
    if (!ids.length) return resultat;
    const liens = await EnseignementGroupe.findAll({
        where: { id_enseignement: ids }, attributes: ["id_enseignement", "id_groupe"], transaction,
    });
    for (const lien of liens) {
        if (!resultat.has(lien.id_enseignement)) resultat.set(lien.id_enseignement, []);
        resultat.get(lien.id_enseignement).push(lien.id_groupe);
    }
    return resultat;
};

/** Classes suivies par cette séance, y compris les groupes mutualisés et leurs descendants. */
export const classesDeLaSeance = async (seance, transaction) =>
    avecDescendants(racines(seance, await groupesMutualises([seance], transaction)), transaction);

/** Recherche aussi dans les mois précédents ou suivants, où une séance déplacée peut figurer. */
const envoisDesSeances = async (ids, transaction) => {
    const envois = new Map();
    for (let debut = 0; debut < ids.length; debut += 100) {
        const lot = ids.slice(debut, debut + 100);
        const correspondances = lot.map((id) => condition(fn("JSON_CONTAINS", col("seances"), JSON.stringify({ id })), 1));
        const trouves = await EnvoiEdt.findAll({ where: { [Op.or]: correspondances }, transaction });
        for (const envoi of trouves) envois.set(envoi.id_envoi, envoi);
    }
    return [...envois.values()];
};

const ligneComplete = (ligne) => ligne?.id_user_enseignant != null && ligne.id_creneau != null && Object.hasOwn(ligne, "id_salle");

const charger = async (Modele, ids, transaction, options = {}) => {
    const uniques = [...new Set(ids.filter(Boolean))];
    if (!uniques.length) return new Map();
    const cle = Modele.primaryKeyAttribute;
    const objets = await Modele.findAll({ where: { [cle]: uniques }, transaction, ...options });
    return new Map(objets.map((objet) => [objet[cle], objet]));
};

const appliquerLignes = async (couples, transaction) => {
    const [creneaux, salles, enseignants] = await Promise.all([
        charger(Creneau, couples.filter(([s, l]) => !s.creneau || s.id_creneau !== l.id_creneau).map(([, l]) => l.id_creneau), transaction),
        charger(Salle, couples.filter(([s, l]) => s.id_salle !== l.id_salle).map(([, l]) => l.id_salle), transaction, { include: [{ model: Campus, as: "campus" }] }),
        charger(Users, couples.filter(([s, l]) => s.id_user_enseignant !== l.id_user_enseignant).map(([, l]) => l.id_user_enseignant), transaction, { attributes: ["id_user", "nom", "prenom"] }),
    ]);
    for (const [s, l] of couples) {
        const creneau = (s.id_creneau === l.id_creneau ? s.creneau : null) ?? creneaux.get(l.id_creneau);
        const creneauPublie = Creneau.build({
            ...creneau?.get({ plain: true }), id_creneau: l.id_creneau,
            heure_debut: heureSql(l.debut), heure_fin: heureSql(l.fin),
        }, { isNewRecord: false });
        s.creneau = creneauPublie;
        s.setDataValue("creneau", creneauPublie);
        const salle = (s.id_salle === l.id_salle ? s.salle : null) ?? salles.get(l.id_salle);
        const donneesSalle = salle?.get({ plain: true }) ?? {};
        const nomSalle = l.salle === "Distanciel" ? donneesSalle.nom_salle : l.salle;
        s.salle = l.id_salle == null ? null : { ...donneesSalle, id_salle: l.id_salle, nom_salle: nomSalle };
        s.setDataValue("salle", s.salle);
        if (s.id_user_enseignant !== l.id_user_enseignant) {
            s.enseignant = enseignants.get(l.id_user_enseignant) ?? null;
            s.setDataValue("enseignant", s.enseignant);
        }
        s.setDataValue("date_seance", l.date);
        s.setDataValue("id_creneau", l.id_creneau);
        s.setDataValue("id_salle", l.id_salle);
        s.setDataValue("id_user_enseignant", l.id_user_enseignant);
        s.statutTravail = s.statut;
        if (l.statut && (s.statut !== "realise" || ["annule", "a_reprogrammer"].includes(l.statut))) s.setDataValue("statut", l.statut);
        s.source = "publie";
        s.setDataValue("source", s.source);
    }
};

const visiblesAuTravail = async (seances, transaction) => {
    if (!seances.length) return [];
    const mois = [...new Set(seances.map((s) => moisDe(s.date_seance)))];
    const publications = await EnvoiEdt.findAll({ where: { mois }, attributes: ["id_groupe", "mois"], transaction });
    if (!publications.length) return seances;
    const reunis = await groupesMutualises(seances, transaction);
    const racinesDistinctes = [...new Set(seances.flatMap((s) => racines(s, reunis)))];
    // Pour chaque classe publiée, remonter aux groupes dont elle suit les séances.
    const classes = await avecAncetresParClasse(publications, racinesDistinctes, transaction);
    return seances.filter((s) => !racines(s, reunis).some((id) => classes.has(`${moisDe(s.date_seance)}:${id}`)));
};

const avecAncetresParClasse = async (publications, racinesDistinctes, transaction) => {
    const ids = [...new Set(publications.map((p) => p.id_groupe))];
    const groupesPublies = await Groupe.findAll({ where: { id_groupe: ids }, attributes: ["id_filiere"], transaction });
    const groupes = await Groupe.findAll({
        where: { id_filiere: [...new Set(groupesPublies.map((g) => g.id_filiere))] },
        attributes: ["id_groupe", "id_groupe_parent"], transaction,
    });
    const parId = new Map(groupes.map((g) => [g.id_groupe, g]));
    const racinesVisees = new Set(racinesDistinctes);
    const classes = new Set();
    for (const p of publications) {
        const groupe = parId.get(p.id_groupe);
        if (!groupe) continue;
        for (const parent of [groupe, ...ancetres(groupe, parId)]) {
            if (racinesVisees.has(parent.id_groupe)) classes.add(`${p.mois}:${parent.id_groupe}`);
        }
    }
    return classes;
};

/** Résout le publié pour des séances déjà chargées, par exemple avant le contrôle d'un appel. */
export const versionsPourEnseignant = async (seances, { transaction, envois } = {}) => {
    if (!seances.length) return [];
    const lignes = lignesPubliees(envois ?? await envoisDesSeances(seances.map((s) => s.id_affectation), transaction));
    const couples = seances.filter((s) => ligneComplete(lignes.get(s.id_affectation))).map((s) => [s, lignes.get(s.id_affectation)]);
    const travail = seances.filter((s) => lignes.has(s.id_affectation) && !ligneComplete(lignes.get(s.id_affectation)));
    travail.push(...await visiblesAuTravail(seances.filter((s) => !lignes.has(s.id_affectation)), transaction));
    await Promise.all([appliquerLignes(couples, transaction), appliquerRamadan(travail, { transaction })]);
    for (const s of travail) {
        s.source = "travail";
        s.setDataValue("source", s.source);
    }
    return [...couples.map(([s]) => s), ...travail];
};

const chargerServices = async (idUser, coEnseignement) => {
    if (!coEnseignement || !idUser) return [];
    const services = await EnseignementEnseignant.findAll({
        where: { id_user: idUser, statut_service: { [Op.ne]: "refuse" }, ...(coEnseignement === "co_enseignant" && { role: coEnseignement }) },
        attributes: ["id_enseignement"],
    });
    return services.map((s) => s.id_enseignement);
};

/** Les dates et le principal sont filtrés après la résolution. Les statuts restent au choix de l'appelant. */
export const seancesDeLEnseignant = async ({ idUser, du, au, include, coEnseignement }) => {
    if (!du && !au) {
        const annee = await anneeCourante();
        if (!annee) return [];
        du = annee.date_debut;
        au = annee.date_fin;
    }
    const services = await chargerServices(idUser, coEnseignement);
    const propriete = [{ id_user_enseignant: idUser }, ...(services.length ? [{ id_enseignement: services }] : [])];
    const where = {
        ...(idUser != null && { [Op.or]: propriete }),
        date_seance: dansLeChamp(du, au),
    };
    const [travail, envoisDansLaPlage] = await Promise.all([
        Affectation.findAll({ where, include }),
        EnvoiEdt.findAll({ where: { mois: dansLeChamp(du && moisDe(du), au && moisDe(au)) } }),
    ]);
    const idsTravail = new Set(travail.map((s) => s.id_affectation));
    const lignesDansLaPlage = [...lignesPubliees(envoisDansLaPlage).values()]
        .filter((l) => !idsTravail.has(l.id) && ligneComplete(l) && dansLaPlage(l.date, du, au));
    const idsDuPrincipal = lignesDansLaPlage.filter((l) => l.id_user_enseignant === idUser).map((l) => l.id);
    const idsPublies = (idUser == null || services.length) ? lignesDansLaPlage.map((l) => l.id) : idsDuPrincipal;
    const publie = idsPublies.length ? await Affectation.findAll({
        where: { id_affectation: idsPublies, ...(idUser != null && {
            [Op.or]: [{ id_affectation: idsDuPrincipal }, ...(services.length ? [{ id_enseignement: services }] : [])],
        }) },
        include,
    }) : [];
    const autresEnvois = await envoisDesSeances([...idsTravail, ...publie.map((s) => s.id_affectation)]);
    const envois = new Map([...envoisDansLaPlage, ...autresEnvois].map((e) => [e.id_envoi, e]));
    const service = new Set(services);
    return (await versionsPourEnseignant([...travail, ...publie], { envois: [...envois.values()] }))
        .filter((s) => dansLaPlage(dateDe(s), du, au) && (idUser == null || s.id_user_enseignant === idUser || service.has(s.id_enseignement)))
        .sort((a, b) => dateDe(a).localeCompare(dateDe(b))
            || String(a.creneau?.heure_debut ?? "").localeCompare(String(b.creneau?.heure_debut ?? ""))
            || a.id_affectation - b.id_affectation);
};
