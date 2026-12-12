// Chemins de stockage des supports de cours pour les tests du contrat (BIB-07a) : chaque mode
// installe son faux service, compte ses appels et reconnaît l'adresse rendue à l'ouverture.
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { definirClientStudyLib } from "../../../services/cours/studylib.js";
import { configurerS3DeTest, installerFauxS3 } from "../../helpers/fauxS3.js";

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

/** Pose le réglage d'installation des supports et rend la fonction qui remet l'ancien. */
export const reglerStockageCours = (valeur) => {
    const avant = process.env.SUPPORTS_COURS_STOCKAGE;
    if (valeur === undefined) delete process.env.SUPPORTS_COURS_STOCKAGE;
    else process.env.SUPPORTS_COURS_STOCKAGE = valeur;
    return () => {
        if (avant === undefined) delete process.env.SUPPORTS_COURS_STOCKAGE;
        else process.env.SUPPORTS_COURS_STOCKAGE = avant;
    };
};

export const MODE_STUDYLIB = {
    nom: "studylib",
    installer() {
        this.etat = { appels: [], documents: new Map() };
        this.remettre = reglerStockageCours(undefined);
        definirClientStudyLib(fauxStudyLib(this.etat));
    },
    retirer() {
        definirClientStudyLib(null);
        this.remettre();
    },
    /** Nombre d'appels au stockage depuis le dernier relevé. */
    releverAppels() {
        return this.etat.appels.splice(0).length;
    },
    /** Vrai si l'adresse rendue à l'ouverture est celle du document du support. */
    adresseAttendue: (support, url) => url === `https://fichiers.studylib.test/${support.id_document}`,
};

/**
 * Chemin natif : faux S3 de la Bibliothèque et réglage « bibliotheque ». StudyLib est remplacé par
 * un piège qui note tout appel : en chemin natif, il ne doit jamais servir.
 */
export const MODE_NATIF = {
    nom: "bibliotheque",
    installer() {
        this.retirerConfiguration = configurerS3DeTest();
        this.s3 = installerFauxS3();
        this.studylib = [];
        this.remettre = reglerStockageCours("bibliotheque");
        this.pieger();
    },
    /** Pose le piège qui note tout appel à StudyLib (aussi après un passage par MODE_STUDYLIB). */
    pieger() {
        definirClientStudyLib(async (url) => {
            this.studylib.push(url);
            throw new Error("StudyLib appelé en chemin natif");
        });
    },
    retirer() {
        definirClientStudyLib(null);
        this.s3.retirer();
        this.retirerConfiguration();
        this.remettre();
    },
    releverAppels() {
        return this.s3.appels.splice(0).length + this.studylib.splice(0).length;
    },
    adresseAttendue: (support, url) => {
        const adresse = new URL(url);
        return adresse.origin === "https://fichiers.planner.test"
            && new RegExp(`^/planner/ecoles/[a-z0-9-]+/bibliotheque/${support.id_document}$`).test(adresse.pathname)
            && adresse.searchParams.get("X-Amz-Expires") === "300";
    },
};
