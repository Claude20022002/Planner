import crypto from "node:crypto";
import http from "node:http";
import { jest } from "@jest/globals";
import { CreateBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { anonymous, closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { reglerStockageCours } from "./helpers/modesCours.js";
import { creerPdf } from "../helpers/supports.js";
import { ConfigurationEtablissement, DocumentBibliotheque, SupportCours } from "../../models/index.js";
import { definirClientStudyLib } from "../../services/cours/studylib.js";

/**
 * Recette de l'étape 3 de BIB-07a (plan § 8 et § 7 ter) sur un MinIO réel : installation neuve sans
 * support, Bibliothèque de l'école fermée, chemin natif. L'enseignant dépose comme le site ;
 * l'étudiant lit comme l'application (Bearer, poids avant ouverture, lien, plages). Le stockage est
 * vu à travers un proxy de connexion lente (400 kbit/s, 400 ms), qui coupe le premier transfert.
 * StudyLib pointe vers un serveur qui note tout appel : il doit rester muet.
 *
 * Sautée sans RECETTE_MINIO_URL (la CI n'a pas de MinIO). Lancement :
 *   RECETTE_MINIO_URL=http://127.0.0.1:9397 RECETTE_MINIO_CLE=… RECETTE_MINIO_SECRET=… npm run test:integration -- espaceCoursRecetteMinio
 */

const MINIO = process.env.RECETTE_MINIO_URL;
const decrire = MINIO ? describe : describe.skip;
jest.setTimeout(300000);

const DEBIT_OCTETS_S = 50_000; // 400 kbit/s
const LATENCE_MS = 400;
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/** Proxy lent vers MinIO, qui garde l'en-tête Host (la signature l'inclut) et coupe sur demande. */
const proxyLent = (cible) => {
    const etat = { couperApres: null, requetes: 0 };
    const serveur = http.createServer((entree, sortie) => {
        etat.requetes += 1;
        const coupure = etat.couperApres;
        etat.couperApres = null;
        setTimeout(() => {
            const amont = http.request(new URL(entree.url, cible), { method: entree.method, headers: entree.headers }, async (reponse) => {
                sortie.writeHead(reponse.statusCode, reponse.headers);
                let envoyes = 0;
                for await (const morceau of reponse) {
                    for (let i = 0; i < morceau.length; i += 5000) {
                        const part = morceau.subarray(i, i + 5000);
                        if (coupure !== null && envoyes + part.length > coupure) {
                            sortie.write(part.subarray(0, coupure - envoyes));
                            sortie.destroy();
                            return;
                        }
                        sortie.write(part);
                        envoyes += part.length;
                        await attendre((part.length / DEBIT_OCTETS_S) * 1000);
                    }
                }
                sortie.end();
            });
            entree.pipe(amont);
        }, LATENCE_MS);
    });
    return { etat, serveur };
};

/** Lit l'adresse donnée, avec une plage éventuelle ; rend { statut, octets } même après une coupure. */
const lire = (url, debut = 0) => new Promise((resoudre) => {
    const morceaux = [];
    const requete = http.get(url, { headers: debut ? { Range: `bytes=${debut}-` } : {} }, (reponse) => {
        reponse.on("data", (m) => morceaux.push(m));
        const fin = () => resoudre({ statut: reponse.statusCode, plage: reponse.headers["content-range"], octets: Buffer.concat(morceaux) });
        reponse.on("end", fin);
        reponse.on("aborted", fin);
        reponse.on("error", fin);
    });
    requete.on("error", () => resoudre({ statut: 0, octets: Buffer.concat(morceaux) }));
});

decrire("Recette BIB-07a : installation neuve sans StudyLib, sur MinIO réel", () => {
    const appelsStudyLib = [];
    let classe, proxy, studylib, remettre, avant;
    const PDF = Buffer.concat([creerPdf([["Cours de reseaux, chapitre 1"]]), crypto.randomBytes(300 * 1024)]);

    beforeAll(async () => {
        avant = { ...process.env };
        studylib = http.createServer((req, res) => {
            appelsStudyLib.push(`${req.method} ${req.url}`);
            res.writeHead(500).end();
        }).listen(0);
        proxy = proxyLent(MINIO);
        proxy.serveur.listen(0);
        Object.assign(process.env, {
            S3_ENDPOINT: MINIO,
            S3_ADRESSE_PUBLIQUE: `http://127.0.0.1:${proxy.serveur.address().port}`,
            S3_REGION: "us-east-1",
            S3_SEAU: "planner-recette",
            S3_CLE_ACCES: process.env.RECETTE_MINIO_CLE,
            S3_CLE_SECRETE: process.env.RECETTE_MINIO_SECRET,
            STUDYLIB_API_URL: `http://127.0.0.1:${studylib.address().port}/api`,
        });
        remettre = reglerStockageCours("bibliotheque");
        definirClientStudyLib(null);
        const s3 = new S3Client({ endpoint: MINIO, region: "us-east-1", forcePathStyle: true, credentials: { accessKeyId: process.env.S3_CLE_ACCES, secretAccessKey: process.env.S3_CLE_SECRETE } });
        await s3.send(new CreateBucketCommand({ Bucket: "planner-recette" })).catch((e) => (["BucketAlreadyOwnedByYou", "BucketAlreadyExists"].includes(e.name) ? null : Promise.reject(e)));

        await resetDatabase();
        // Installation neuve : aucun support, Bibliothèque de l'école jamais ouverte
        await ConfigurationEtablissement.update({ bibliotheque_active: false }, { where: { id: 1 } });
        classe = await creerClasseCours();
    });
    afterAll(async () => {
        remettre();
        for (const cle of Object.keys(process.env)) if (!(cle in avant)) delete process.env[cle];
        Object.assign(process.env, avant);
        proxy.serveur.close();
        studylib.close();
        await closeDatabase();
    });

    test("parcours complet : dépôt du site, lecture de l'application, coupure et reprise en connexion lente", async () => {
        expect(await SupportCours.count()).toBe(0);
        const prof = await loginAs(classe.prof);
        const depot = await prof.agent.post(`${classe.base}/fichiers`).set("X-CSRF-Token", prof.csrf)
            .field("title", "Réseaux, chapitre 1").attach("file", PDF, { filename: "reseaux.pdf", contentType: "application/pdf" });
        expect(depot.status).toBe(201);
        const document = await DocumentBibliotheque.findOne({ where: { uid: depot.body.id_document } });
        expect(document.empreinte_sha256).toBe(sha256(PDF));

        // L'application : Bearer, liste des cours, écran de la classe avec le poids, puis le lien
        const jeton = (await loginAs(classe.etuTp1)).accessCookie.replace("access_token=", "");
        const bearer = (url) => anonymous().get(url).set("Authorization", `Bearer ${jeton}`);
        const cours = await bearer("/api/etudiant/cours");
        const ecran = await bearer(`${classe.base}/supports`);
        expect(ecran.body.sections[0].supports[0]).toMatchObject({ titre: "Réseaux, chapitre 1", taille: PDF.length });
        const octetsEcran = Buffer.byteLength(cours.text) + Buffer.byteLength(ecran.text);

        // Premier transfert coupé après 100 000 octets, puis lien neuf et plage
        proxy.etat.couperApres = 100_000;
        const t0 = Date.now();
        const lien1 = (await bearer(`/api/supports-cours/${depot.body.id_support}/ouvrir`)).body.url;
        const partie1 = await lire(lien1);
        const lien2 = (await bearer(`/api/supports-cours/${depot.body.id_support}/ouvrir`)).body.url;
        const partie2 = await lire(lien2, partie1.octets.length);
        const duree = Date.now() - t0;
        const fichier = Buffer.concat([partie1.octets, partie2.octets]);

        // La coupure tombe vers 100 000 octets (le dernier morceau écrit n'est pas toujours vidé) : la
        // reprise part de ce qui a été réellement reçu
        const recus = partie1.octets.length;
        expect(recus).toBeGreaterThan(50_000);
        expect(recus).toBeLessThanOrEqual(100_000);
        expect(partie2.statut).toBe(206);
        expect(partie2.plage).toBe(`bytes ${recus}-${PDF.length - 1}/${PDF.length}`);
        expect(sha256(fichier)).toBe(document.empreinte_sha256);
        expect(appelsStudyLib).toEqual([]);
        console.log(`Recette BIB-07a : écran hors fichier ${octetsEcran} octets ; fichier ${PDF.length} octets, coupé puis repris, en ${duree} ms sous ${DEBIT_OCTETS_S * 8 / 1000} kbit/s et ${LATENCE_MS} ms`);
    });

    test("cas A et C : l'enseignant télécharge le fichier complet pour l'imprimer ou le projeter", async () => {
        const prof = await loginAs(classe.prof);
        const support = await SupportCours.findOne({ where: { titre: "Réseaux, chapitre 1" } });
        const lien = (await prof.get(`/api/supports-cours/${support.id_support}/ouvrir`)).body.url;
        const { statut, octets } = await lire(lien);
        expect(statut).toBe(200);
        expect(octets.subarray(0, 5).toString()).toBe("%PDF-");
        expect(octets.length).toBe(PDF.length);
        expect(appelsStudyLib).toEqual([]);
    });
});
