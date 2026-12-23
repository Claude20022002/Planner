// Rôle : publier les emplois du temps mensuels et prévenir les personnes concernées.
import { FUSEAU_ECOLE as FUSEAU } from "../../config/fuseau.js";
import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { passage } from "../taches/periodiques.js";
import { Affectation, Appartenir, EnseignementGroupe, EnvoiEdt, Filiere, Groupe, Notification, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { ancetres } from "../planning/groupes.js";
import { classesDeLaSeance } from "../planning/seancesDeLEnseignant.js";
import { appliquerRamadan } from "../planning/ramadan.js";
import { filieresDuResponsable } from "../planning/droits.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { creerNotificationsMultiples, notifierAdministrateurs, notifierNouvelleAffectation } from "../../utils/notificationHelper.js";
import { INCLUDES_LIGNE, ligneDe, lignesPubliees, publierSeance } from "./versionPubliee.js";
import { accorder } from "../../../shared/accords.js";

// Les annulations et les reports sans date figurent aussi dans l'instantané.
const STATUTS_PUBLIES = ["planifie", "confirme", "reporte", "realise", "annule", "a_reprogrammer"];
const annulee = (l) => l.statut === "annule";
const aReprogrammer = (l) => l.statut === "a_reprogrammer";
// Une séance qui n'aura pas lieu à cette date
const horsCours = (l) => annulee(l) || aReprogrammer(l);
const MOIS = /^\d{4}-(0[1-9]|1[0-2])$/;
const CHANGEMENTS_MAX_MESSAGE = 12;

export const libelleMois = (mois) => new Date(`${mois}-15T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const libelleJour = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
export const moisCourant = (maintenant = new Date()) => maintenant.toLocaleDateString("en-CA", { timeZone: FUSEAU }).slice(0, 7);
const lienEdt = (idGroupe, mois) => `/emploi-du-temps/mensuel?groupe=${idGroupe}&mois=${mois}`;

/** Séances du mois que suit une classe (les siennes, celles de ses groupes parents, les mutualisées), annulées comprises. */
export const lignesDuMois = async (groupe, mois, transaction) => {
    const famille = await Groupe.findAll({ where: { id_filiere: groupe.id_filiere }, attributes: ["id_groupe", "id_groupe_parent"], transaction });
    const ids = [groupe.id_groupe, ...ancetres(groupe, new Map(famille.map((g) => [g.id_groupe, g]))).map((g) => g.id_groupe)];
    const mutualises = (await EnseignementGroupe.findAll({ where: { id_groupe: ids }, attributes: ["id_enseignement"], transaction })).map((l) => l.id_enseignement);
    const [a, m] = mois.split("-").map(Number);
    const seances = await Affectation.findAll({
        where: {
            date_seance: { [Op.between]: [`${mois}-01`, new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10)] },
            statut: STATUTS_PUBLIES,
            [Op.or]: [{ id_groupe: ids }, ...(mutualises.length ? [{ id_enseignement: mutualises }] : [])],
        },
        include: INCLUDES_LIGNE,
        transaction,
    });
    await appliquerRamadan(seances, { transaction });
    return seances
        .filter((s) => s.creneau)
        .map(ligneDe)
        .sort((x, y) => `${x.date}${x.debut}`.localeCompare(`${y.date}${y.debut}`));
};

const nomSeance = (l) => `${l.cours}${l.type ? ` (${l.type})` : ""}`;
const quand = (l) => `${libelleJour(l.date)} ${l.debut}`;

/** Changements entre deux envois, en phrases courtes, dans l'ordre du calendrier. */
export const changementsEntre = (avant, apres) => changementsDetailles(avant, apres).map((c) => c.texte);

// Les anciens instantanés sans identifiant n'établissent pas un changement de personne ou de salle.
const changeId = (avant, apres, champ) => Object.hasOwn(avant, champ) && Object.hasOwn(apres, champ) && avant[champ] !== apres[champ];
const changement = (ligne, texte, ancienne = null) => ({ date: ligne.date, texte, ligne, ancienne });
const changementsDetailles = (avant, apres) => {
    const parId = new Map(avant.map((l) => [l.id, l]));
    const restants = new Set(apres.map((l) => l.id));
    const changements = [];
    for (const l of apres) {
        const ancien = parId.get(l.id);
        // Une annulation se dit une fois ; une séance annulée jamais publiée ne se dit pas
        if (annulee(l)) {
            if (ancien && !annulee(ancien)) changements.push(changement(l, `Annulé : ${quand(l)} · ${nomSeance(l)}`, ancien));
            continue;
        }
        // De même pour un report sans date : dit une fois, et pas s'il n'a jamais été publié
        if (aReprogrammer(l)) {
            if (ancien && !horsCours(ancien)) changements.push(changement(l, `Reporté, date à venir : ${quand(l)} · ${nomSeance(l)}`, ancien));
            continue;
        }
        if (!ancien || horsCours(ancien)) {
            changements.push(changement(l, `Ajout : ${quand(l)}–${l.fin} · ${nomSeance(l)}${l.salle ? ` · ${l.salle}` : ""}`, ancien));
            continue;
        }
        const details = [];
        if (ancien.date !== l.date || ancien.debut !== l.debut || ancien.fin !== l.fin) details.push(`${quand(ancien)} → ${quand(l)}`);
        if (changeId(ancien, l, "id_salle")) {
            details.push(ancien.salle === l.salle ? "changement de salle" : `salle ${ancien.salle ?? "non attribuée"} → ${l.salle ?? "non attribuée"}`);
        }
        if (changeId(ancien, l, "id_user_enseignant")) {
            details.push(ancien.enseignant === l.enseignant ? "changement d'enseignant" : `enseignant ${ancien.enseignant ?? "non attribué"} → ${l.enseignant ?? "non attribué"}`);
        }
        if (details.length) changements.push(changement(l, `Modifié : ${nomSeance(l)} (${details.join(" ; ")})`, ancien));
    }
    for (const l of avant.filter((x) => !restants.has(x.id) && !horsCours(x))) changements.push(changement(l, `Annulé ou retiré : ${quand(l)} · ${nomSeance(l)}`, l));
    return changements.sort((x, y) => x.date.localeCompare(y.date));
};

/** Comptes actifs inscrits directement dans ces classes. */
const etudiantsDe = async (idsGroupes, transaction) => {
    const ids = (await Appartenir.findAll({
        where: { id_groupe: idsGroupes }, attributes: ["id_user_etudiant"], transaction,
    })).map((a) => a.id_user_etudiant);
    return ids.length ? Users.findAll({
        where: { id_user: [...new Set(ids)], actif: true, role: "etudiant" }, attributes: ["id_user", "email"], transaction,
    }) : [];
};

/** Une création hors studio est publiée aussitôt si le mois a déjà une version. */
export const publierNouvelleSeance = async (seance) => {
    const groupes = await classesDeLaSeance(seance);
    const mois = String(seance.date_seance).slice(0, 7);
    const where = { id_groupe: groupes, mois };
    const envois = groupes.length ? await EnvoiEdt.findAll({ where, attributes: ["id_groupe"] }) : [];
    let classes = [];
    if (envois.length) {
        classes = await publierSeance(seance.id_affectation);
        if (!classes.length) throw new Error("La séance ne figure dans aucune des versions publiées du mois.");
    }
    await notifierNouvelleAffectation({ id_user_enseignant: seance.id_user_enseignant, affectation: seance });
    if (!classes.length) return;
    const etudiants = await etudiantsDe(classes);
    if (etudiants.length) await creerNotificationsMultiples({
        id_users: etudiants.map((e) => e.id_user), titre: "Nouvelle séance",
        message: `${seance.cours?.nom_cours ?? "Séance"} le ${libelleJour(seance.date_seance)}.`,
        type_notification: "info", lien: "/emploi-du-temps/etudiant",
    });
};

/** Notification (et push) à chaque étudiant, puis e-mails en arrière-plan. */
const prevenir = async (etudiants, { titre, message, texteEmail, lien }, transaction) => {
    if (!etudiants.length) return;
    await Notification.bulkCreate(
        etudiants.map((e) => ({ id_user: e.id_user, titre, message, type_notification: "info", lue: false, lien })),
        { transaction, individualHooks: true }
    );
    transaction.afterCommit(() => { void envoyerEmails(etudiants, titre, texteEmail); });
};

const envoyerEmails = async (etudiants, titre, texteEmail) => {
    for (const e of etudiants) {
        if (!e.email) continue;
        try {
            await sendEmail({ to: e.email, subject: `[{{ecole}}] ${titre}`, text: texteEmail });
        } catch (error) {
            console.error("E-mail d'emploi du temps impossible :", error.message);
        }
    }
};

/** Envoie les changements d'une classe aux étudiants inscrits. */
const prevenirLaClasse = async ({ groupe, mois, nombre, etat, changements, etudiants }, transaction) => {
    if (!etudiants.length || !["envoye", "modifie"].includes(etat)) return;
    const nomMois = libelleMois(mois);
    const lien = lienEdt(groupe.id_groupe, mois);
    const adresse = `${(process.env.FRONTEND_URL || "").replace(/\/$/, "")}${lien}`;

    if (etat === "envoye") {
        await prevenir(etudiants, {
            titre: `Emploi du temps de ${nomMois}`,
            message: `${groupe.nom_groupe} : ${accorder(nombre, "séance", "séances")}. Consultez-le ou imprimez-le en PDF depuis l'application.`,
            texteEmail: `Bonjour,\n\nL'emploi du temps de ${nomMois} (${groupe.nom_groupe}) est publié : ${accorder(nombre, "séance", "séances")}.\nIl se consulte et s'imprime en PDF ici : ${adresse}\n\nVous serez prévenu de chaque changement.\n\n{{produit}}`,
            lien,
        }, transaction);
        return;
    }

    const liste = changements.slice(0, CHANGEMENTS_MAX_MESSAGE);
    const suite = changements.length > liste.length ? `\n… et ${accorder(changements.length - liste.length, "autre", "autres")}.` : "";
    await prevenir(etudiants, {
        titre: `Emploi du temps de ${nomMois} modifié`,
        message: `${groupe.nom_groupe} : ${accorder(changements.length, "changement", "changements")}. ${liste[0]}${changements.length > 1 ? " …" : ""}`.slice(0, 480),
        texteEmail: `Bonjour,\n\nL'emploi du temps de ${nomMois} (${groupe.nom_groupe}) a changé :\n\n${liste.map((c) => `• ${c}`).join("\n")}${suite}\n\nEmploi du temps à jour (imprimable en PDF) : ${adresse}\n\n{{produit}}`,
        lien,
    }, transaction);
};

const publierClasse = async (groupe, mois, idUser, transaction) => {
    const [lignes, precedent, etudiants] = await Promise.all([
        lignesDuMois(groupe, mois, transaction),
        EnvoiEdt.findOne({ where: { id_groupe: groupe.id_groupe, mois }, transaction, lock: transaction.LOCK.UPDATE }),
        etudiantsDe([groupe.id_groupe], transaction),
    ]);
    const avant = precedent && { seances: precedent.seances, envoye_le: precedent.envoye_le };
    const changements = changementsEntre(avant?.seances ?? [], lignes);
    const nombre = lignes.filter((l) => !horsCours(l)).length;
    const dejaEnvoye = Boolean(precedent?.nb_destinataires);
    const nbDestinataires = nombre || dejaEnvoye ? etudiants.length : 0;
    const donnees = { seances: lignes, envoye_le: new Date(), nb_destinataires: nbDestinataires, id_user_publication: idUser };
    const apres = precedent
        ? await precedent.update(donnees, { transaction })
        : await EnvoiEdt.create({ id_groupe: groupe.id_groupe, mois, ...donnees }, { transaction });
    let etat = "vide";
    if (dejaEnvoye) etat = changements.length ? "modifie" : "inchange";
    else if (nbDestinataires) etat = "envoye";
    return { avant, apres, etat, groupe, mois, nombre, changements, etudiants };
};

const prevenirLesEnseignants = async (publications, mois, transaction) => {
    const avant = [...lignesPubliees(publications.map((p) => p.avant).filter(Boolean)).values()];
    const apres = [...lignesPubliees(publications.map((p) => p.apres)).values()];
    const parEnseignant = new Map();
    for (const { ligne, ancienne, texte } of changementsDetailles(avant, apres)) {
        for (const id of new Set([ligne.id_user_enseignant, ancienne?.id_user_enseignant].filter(Boolean))) {
            if (!parEnseignant.has(id)) parEnseignant.set(id, []);
            parEnseignant.get(id).push(texte);
        }
    }
    if (!parEnseignant.size) return;
    await Notification.bulkCreate([...parEnseignant].map(([id_user, changements]) => {
        const liste = changements.slice(0, CHANGEMENTS_MAX_MESSAGE);
        const autres = changements.length - liste.length;
        if (autres) liste.push(`Et ${accorder(autres, "autre changement", "autres changements")}.`);
        return {
            id_user, titre: `Emploi du temps de ${libelleMois(mois)}`, message: liste.join("\n"),
            type_notification: "info", lue: false, lien: "/mes-affectations",
        };
    }), { transaction, individualHooks: true });
};

/** Publier et envoyer le mois d'une filière (administration, ou responsable de cette filière). */
export const publierEdtDuMois = async (user, { mois, id_filiere: idFiliere } = {}) => {
    if (!MOIS.test(String(mois ?? ""))) throw new ErreurMetier("Mois attendu au format AAAA-MM", 400);
    const id = Number(idFiliere);
    const filiere = Number.isInteger(id) && id > 0 ? await Filiere.findByPk(id) : null;
    if (!filiere) throw new ErreurMetier("Filière introuvable", 404);
    if (user.role !== "admin" && !(user.role === "enseignant" && (await filieresDuResponsable(user.id_user)).includes(filiere.id_filiere))) {
        throw new ErreurMetier("Réservé à l'administration et au responsable de la filière", 403);
    }
    const publications = await enTransaction(async (transaction) => {
        await Filiere.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        const groupes = await Groupe.findAll({ where: { id_filiere: filiere.id_filiere }, transaction });
        const resultat = [];
        for (const groupe of groupes) resultat.push(await publierClasse(groupe, mois, user.id_user, transaction));
        await prevenirLesEnseignants(resultat, mois, transaction);
        for (const publication of resultat) await prevenirLaClasse(publication, transaction);
        return resultat;
    });
    const bilan = { classes: publications.length, envoye: 0, modifie: 0, inchange: 0, vide: 0 };
    for (const publication of publications) bilan[publication.etat] += 1;
    return { mois, filiere: { id: filiere.id_filiere, code: filiere.code_filiere }, ...bilan };
};

/** Changements d'une classe pour un mois depuis sa dernière publication (en phrases), ou null s'il n'est pas publié. */
const changementsNonPublies = async (groupe, envoi) => (envoi ? changementsEntre(envoi.seances ?? [], await lignesDuMois(groupe, envoi.mois)) : null);

export const etatEnvois = async (user, { mois, id_filiere: idFiliere } = {}) => {
    if (!MOIS.test(String(mois ?? ""))) throw new ErreurMetier("Mois attendu au format AAAA-MM", 400);
    if (user.role === "etudiant") throw new ErreurMetier("Accès interdit", 403);
    const groupes = await Groupe.findAll({ where: { id_filiere: Number(idFiliere) || 0 } });
    const envois = groupes.length ? await EnvoiEdt.findAll({ where: { mois, id_groupe: groupes.map((g) => g.id_groupe) } }) : [];
    const aRepublier = [];
    for (const envoi of envois) {
        const groupe = groupes.find((g) => g.id_groupe === envoi.id_groupe);
        const changements = await changementsNonPublies(groupe, envoi);
        if (changements?.length) aRepublier.push({ id_groupe: groupe.id_groupe, nom_groupe: groupe.nom_groupe, changements: changements.length });
    }
    return {
        publie: envois.length > 0,
        dernier_envoi: envois.reduce((d, e) => (!d || e.envoye_le > d ? e.envoye_le : d), null),
        destinataires: envois.reduce((t, e) => t + e.nb_destinataires, 0),
        classes_a_republier: aRepublier,
    };
};

export const rappelerChangementsNonPublies = async (maintenant = new Date()) => {
    const envois = await EnvoiEdt.findAll({ where: { mois: { [Op.gte]: moisCourant(maintenant) } }, include: [{ model: Groupe, as: "groupe" }] });
    const liste = [];
    for (const envoi of envois.filter((e) => e.groupe)) {
        const changements = await changementsNonPublies(envoi.groupe, envoi);
        if (changements?.length) liste.push({ groupe: envoi.groupe, mois: envoi.mois, nombre: changements.length });
    }
    if (liste.length) {
        const apercu = liste.slice(0, 5).map((c) => `${c.groupe.nom_groupe} (${libelleMois(c.mois)}, ${c.nombre})`).join(", ");
        await notifierAdministrateurs({
            titre: "Changements à publier",
            message: `${accorder(liste.length, "classe a des changements", "classes ont des changements")} que les étudiants ne voient pas encore : ${apercu}${liste.length > 5 ? "…" : ""}. Publiez le mois concerné depuis « EDT du mois ».`,
            type_notification: "warning",
            lien: lienEdt(liste[0].groupe.id_groupe, liste[0].mois),
        });
    }
    return { classes: envois.length, a_republier: liste.length };
};

/** Chaque jour à EDT_ENVOI_HEURE (18 h par défaut, heure de l'école) : rappel des changements non publiés. */
export const demarrerRenvoiQuotidien = () => {
    const heure = Number(process.env.EDT_ENVOI_HEURE ?? 18);
    if (!Number.isInteger(heure) || heure < 0 || heure > 23) return null;
    let dernierJour = null;
    const verifier = async () => {
        const maintenant = new Date();
        const local = new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(maintenant);
        const partie = (type) => local.find((p) => p.type === type)?.value;
        const jourLocal = `${partie("year")}-${partie("month")}-${partie("day")}`;
        if (Number(partie("hour")) !== heure || dernierJour === jourLocal) return;
        dernierJour = jourLocal;
        // Une seule instance à la fois (lot A-7)
        await passage("rappel-edt", () => rappelerChangementsNonPublies(maintenant), (bilan) => `${accorder(bilan.a_republier, "classe à republier", "classes à republier")} sur ${bilan.classes}`);
    };
    const minuterie = setInterval(verifier, 10 * 60 * 1000);
    minuterie.unref();
    return minuterie;
};
