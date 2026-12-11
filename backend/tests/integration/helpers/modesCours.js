// Chemins de stockage des supports de cours pour les tests du contrat (BIB-07a) : chaque mode
// installe son faux service, compte ses appels et reconnaît l'adresse rendue à l'ouverture.
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { definirClientStudyLib } from "../../../services/cours/studylib.js";

const TYPES_STUDYLIB = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"];

const reponse = (status, corps) => new Response(corps === undefined ? null : JSON.stringify(corps), { status, headers: { "Content-Type": "application/json" } });

/**
 * Faux StudyLib : il lit le formulaire transmis (titre, fichier, module) et garde ses documents.
 * Comme StudyLib, il refuse un type hors liste par une 422 et rend le poids exact du fichier.
 */
const fauxStudyLib = (etat) => async (url, options) => {
    const adresse = new URL(url);
    const chemin = adresse.pathname.replace(/^\/api/, "");
    const jeton = jwt.decode(String(options.headers?.Authorization ?? "").replace("Bearer ", "")) ?? {};
    etat.appels.push({ methode: options.method, chemin });
    if (options.method === "POST" && chemin === "/classe/documents") {
        const morceaux = [];
        for await (const morceau of options.body) morceaux.push(Buffer.from(morceau));
        const formulaire = await new Response(Buffer.concat(morceaux), { headers: { "content-type": options.headers["Content-Type"] } }).formData();
        const fichier = formulaire.get("file");
        if (!fichier || !TYPES_STUDYLIB.includes(fichier.type)) return reponse(422, { errors: { file: ["Format refusé par StudyLib"] } });
        const id = crypto.randomUUID();
        etat.documents.set(id, { id, title: formulaire.get("title") || "Document", owner: jeton.sub, mime_type: fichier.type, file_size: fichier.size, module: { code: adresse.searchParams.get("module") } });
        return reponse(201, { data: etat.documents.get(id) });
    }
    const lien = /^\/interne\/documents\/([^/]+)\/lien$/.exec(chemin);
    if (lien && etat.documents.has(lien[1])) return reponse(200, { url: `https://fichiers.studylib.test/${lien[1]}`, expires_in: 300 });
    return reponse(404, { message: "Not Found" });
};

export const MODE_STUDYLIB = {
    nom: "studylib",
    installer() {
        this.etat = { appels: [], documents: new Map() };
        definirClientStudyLib(fauxStudyLib(this.etat));
    },
    retirer() {
        definirClientStudyLib(null);
    },
    /** Nombre d'appels au stockage depuis le dernier relevé. */
    releverAppels() {
        return this.etat.appels.splice(0).length;
    },
    /** Vrai si l'adresse rendue à l'ouverture est celle du document du support. */
    adresseAttendue: (support, url) => url === `https://fichiers.studylib.test/${support.id_document}`,
};
