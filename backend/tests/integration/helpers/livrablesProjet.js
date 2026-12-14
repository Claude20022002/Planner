// Dates, chemins et requêtes HTTP pour les tests MySQL de VSC-15b.
import { once } from "node:events";
import { request as requeteHttp } from "node:http";
import { jourEcole } from "../../../services/vieScolaire/conservationProjetsFiliere.js";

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
