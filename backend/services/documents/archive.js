// Rend et conserve l'archive privée d'un document scellé.
import { createHash } from "node:crypto";
import { htmlReleveAcademique } from "../../../shared/releveAcademique.js";
import { DocumentDelivre } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { identite } from "../etablissement/identite.js";
import { enDate, presenterDocument } from "./commun.js";
import { estDocumentEnseignant, verifierAccesRegistre } from "./porteeRegistre.js";
import { deposerArchive, lireArchive } from "./stockageArchive.js";

/**
 * Archive d'un document délivré (DOC-02, plan Q8) : un HTML autonome, rendu par le serveur depuis le
 * contenu figé, déposé dans MinIO sous le préfixe de l'école. L'archive ne dépend ni du compte
 * vivant, ni du modèle modifié depuis : elle lit le snapshot, comme la vérification publique.
 *
 * Aucun second moteur : le papier imprimé par le site est rendu par le navigateur (DOC-01,
 * frontend/src/pages/DocumentsPdf.jsx) ; ici, c'est la même donnée, mise en page une fois pour
 * l'archive. Pas de PDF serveur (plan, Q8 et Q14).
 */

const ECHAPPEMENTS = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Échappe tout ce qui vient d'un texte saisi : l'archive est relue dans un navigateur. */
const echapper = (valeur) => String(valeur ?? "").replace(/[&<>"']/g, (caractere) => ECHAPPEMENTS[caractere]);

const lignes = (valeur) => String(valeur ?? "").split(/\r?\n/).map((ligne) => ligne.trim()).filter(Boolean);

/** Le papier figé, en HTML autonome (styles en ligne, aucune ressource externe). */
export const htmlArchive = ({ document, ecole, archiveLe = new Date() }) => {
    const contenu = document.contenu_fige ?? {};
    const personne = contenu.personne ?? {};
    const nomEcole = estDocumentEnseignant(document) || contenu.releve_academique ? contenu.ecole?.nom : ecole?.nom;
    const couleur = /^#[0-9a-f]{3,8}$/i.test(String(ecole?.couleur_principale ?? "")) ? ecole.couleur_principale : "#001861";
    const identiteLignes = [
        ["Nom", [personne.prenom, personne.nom].filter(Boolean).join(" ")],
        ["Numéro d'étudiant", personne.numero_etudiant],
        ["Niveau", personne.niveau],
        ["Filière", contenu.filiere],
        ["Mention", contenu.mention],
        ["Année", contenu.annee],
        ["Délivré le", contenu.delivre_le],
        ["Code de vérification", contenu.code],
    ].filter(([, valeur]) => valeur);

    return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${echapper(contenu.titre ?? "Document")} — ${echapper(nomEcole ?? "")}</title>
</head>
<body style="margin:0;padding:32px;background:#f6f7fb;font-family:Georgia,'Times New Roman',serif;color:#1b1b1b;">
<article style="max-width:720px;margin:0 auto;background:#fff;padding:40px 44px;border-top:6px solid ${couleur};">
<p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${couleur};">${echapper(nomEcole ?? "")}</p>
<h1 style="margin:0 0 26px;font-size:26px;line-height:1.25;">${echapper(contenu.titre ?? "Document")}</h1>
${lignes(contenu.texte).map((ligne) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;">${echapper(ligne)}</p>`).join("\n")}
<table style="width:100%;margin:26px 0 0;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:13px;">
${identiteLignes.map(([libelle, valeur]) => `<tr><td style="padding:6px 10px 6px 0;color:#6b6b6b;white-space:nowrap;vertical-align:top;">${echapper(libelle)}</td><td style="padding:6px 0;font-weight:600;">${echapper(valeur)}</td></tr>`).join("\n")}
</table>${contenu.releve_academique ? "\n" + htmlReleveAcademique(contenu.releve_academique) : ""}
<p style="margin:30px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#6b6b6b;">
Ce document est archivé par ${echapper(nomEcole ?? "")} le ${echapper(enDate(archiveLe))}. Son authenticité se vérifie sur la page de vérification de l'école, avec le code imprimé ci-dessus.
</p>
</article>
</body>
</html>`;
};

/** Empreinte SHA-256 du HTML : le même contenu redéposé porte la même empreinte. */
export const empreinteHtml = (html) => createHash("sha256").update(html, "utf8").digest("hex");

/** Rend et dépose le papier ; rend { cle_archive, empreinte_archive }. */
const deposerPapier = async (document) => {
    const ecole = estDocumentEnseignant(document) ? document.contenu_fige.ecole : await identite();
    const html = htmlArchive({ document, ecole });
    const empreinte = empreinteHtml(html);
    const cle = await deposerArchive(document.id_document, { contenu: Buffer.from(html, "utf8"), empreinte });
    return { cle_archive: cle, empreinte_archive: empreinte };
};

/**
 * Dépôt à la délivrance : un stockage muet ne défait pas un document déjà scellé (plan, Q8). Le
 * document reste vérifiable ; l'administration le réarchive quand MinIO répond.
 */
export const archiverSansBloquer = async (document) => {
    try {
        await document.update(await deposerPapier(document));
    } catch (erreur) {
        console.error("Archive du document :", erreur.message);
    }
    return document;
};

/** « Archiver à nouveau » : même rendu, même clé, idempotent ; l'échec se voit ici (plan, Q8). */
export const archiverDocument = async (user, id) => {
    const document = await DocumentDelivre.findByPk(id);
    verifierAccesRegistre(user, document, "archiver");
    await document.update(await deposerPapier(document));
    return presenterDocument(document, { admin: true });
};

/** Relit l'archive d'un document (administration seule) ; 404 explicite si elle n'a jamais été déposée. */
export const lireArchiveDocument = async (user, id) => {
    const document = await DocumentDelivre.findByPk(id);
    verifierAccesRegistre(user, document, "archiver");
    if (!document.cle_archive) throw new ErreurMetier("Ce document n'a pas encore d'archive", 404, "ARCHIVE_ABSENTE");
    return lireArchive(document.cle_archive);
};
