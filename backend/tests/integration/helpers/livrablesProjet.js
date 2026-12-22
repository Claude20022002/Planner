// Données fictives, dates, chemins et requêtes HTTP pour les suites MySQL de VSC-15b.
import { once } from "node:events";
import { request as requeteHttp } from "node:http";
import { AnneeUniversitaire, Groupe, PorteeRole, ResponsableFiliere } from "../../../models/index.js";
import { jourEcole } from "../../../services/vieScolaire/conservationProjetsFiliere.js";
import { creerClasseCours } from "./classeCours.js";
import { createUser, loginAs, resetDatabase } from "./testApp.js";

export const BASE_PROJETS = "/api/projets-filiere";
export const jourRelatif = (decalage, jour = jourEcole()) => {
    const date = new Date(`${jour}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + decalage);
    return date.toISOString().slice(0, 10);
};
export const PDF = Buffer.from("%PDF-1.4\nLivrable fictif\n");
export const projetUrl = (p) => `${BASE_PROJETS}/${p.id_projet}`;
export const jalonUrl = (p, rang = 0) => `${projetUrl(p)}/jalons/${p.jalons[rang].id_jalon}`;
export const fichierUrl = (p, rendu, rang) => `${jalonUrl(p, rang)}/rendus/${rendu.id_rendu}/fichier`;

export const preparerLivrablesProjet = async () => {
    await resetDatabase();
    const classe = await creerClasseCours();
    const id_filiere = classe.fixture.filiere.id_filiere;
    const annee = await AnneeUniversitaire.create({ libelle: "Année fictive", date_debut: jourRelatif(-180), date_fin: jourRelatif(180) });
    const ancienne = await AnneeUniversitaire.create({ libelle: "Année passée fictive", date_debut: jourRelatif(-546), date_fin: jourRelatif(-181) });
    for (const groupe of [classe.fixture.groupe, classe.td1, classe.td2, classe.tp1]) await groupe.update({ id_annee: annee.id_annee });
    const ancienGroupe = await Groupe.create({
        nom_groupe: "TP année précédente", type_groupe: "tp", niveau: "3A", id_filiere, id_annee: ancienne.id_annee,
        id_groupe_parent: classe.td1.id_groupe, annee_scolaire: ancienne.libelle,
    });
    const resp = await createUser("enseignant");
    await ResponsableFiliere.create({ id_user: resp.id_user, id_filiere });
    const gestion = await createUser("admin");
    await PorteeRole.update({ type: "filiere", id_filiere }, { where: { id_user: gestion.id_user, role: "resp_planification" } });
    const comptes = {
        admin: classe.admin, encadrant: classe.prof, enseignant: classe.profTd2,
        a: classe.etuTd1, b: classe.etuTp1, c: classe.etuTd2, resp, gestion,
    };
    const sessions = Object.fromEntries(await Promise.all(Object.entries(comptes).map(async ([nom, compte]) => [nom, await loginAs(compte)])));

    const creer = async ({ groupe = false, type = "lien", dates = [jourRelatif(4)], garder = false, publier = true } = {}) => {
        const { body: p } = await sessions.admin.send("post", BASE_PROJETS, {
            id_filiere: classe.fixture.filiere.id_filiere, id_annee: annee.id_annee, id_cours: classe.fixture.cours.id_cours,
            id_encadrant_principal: classe.prof.id_user, titre: "Projet fictif", garder, groupes: [classe.fixture.groupe.id_groupe],
            jalons: dates.map((date_jalon) => ({ titre: "Livrable", date_jalon })),
        }).expect(201);
        await sessions.admin.send("patch", `${projetUrl(p)}/configuration-livrables`, {
            mode_livrable: groupe ? "groupe" : "individuel",
            jalons: p.jalons.map(({ id_jalon }) => ({ id_jalon, type_livrable: type })),
        }).expect(200);
        return publier ? (await sessions.admin.send("patch", projetUrl(p), { etat: "publie" }).expect(200)).body : p;
    };
    return { classe, sessions, ancienGroupe, creer };
};

// Attend le refus HTTP sur les seuls en-têtes, sans écrire sur une connexion déjà fermée.
export const statutDepotSansCorps = async (app, session, projet, taille) => {
    const serveur = app.listen(0, "127.0.0.1");
    await once(serveur, "listening");
    try {
        return await new Promise((resolve, reject) => {
            const requete = requeteHttp({
                host: "127.0.0.1", port: serveur.address().port, path: `${jalonUrl(projet)}/mon-rendu`, method: "PUT",
                agent: false,
                headers: {
                    Cookie: `csrf_token=${encodeURIComponent(session.csrf)}; ${session.accessCookie}`,
                    "X-CSRF-Token": session.csrf, "Content-Type": "application/pdf", "Content-Length": taille,
                    "X-Nom-Fichier": "Rendu.pdf", "If-None-Match": "*",
                },
            }, (reponse) => {
                reponse.resume();
                resolve(reponse.statusCode);
            });
            requete.once("error", reject);
            requete.setTimeout(30_000, () => requete.destroy(new Error("Aucune réponse HTTP après l’envoi des en-têtes")));
            requete.flushHeaders();
        });
    } finally {
        await new Promise((resolve) => serveur.close(resolve));
    }
};
