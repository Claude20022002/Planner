/** Régression du poids des supports avec les services réels, sans base ni réseau. */
import { jest } from "@jest/globals";
import { dansEtablissement } from "../../contexte/etablissement.js";

const classeAutorisee = jest.fn();
jest.unstable_mockModule("../../services/cours/droits.js", () => ({
    classeAutorisee, chargerClasse: jest.fn(), groupesVisiblesPar: jest.fn(),
    peutVoirLecteurs: jest.fn(), etudiantsDuReleve: jest.fn(),
    // Enseignant et étudiant de ces cas : la modération PED ne s'applique pas
    modereClasse: jest.fn(() => false),
}));

const { lireEspace } = await import("../../services/cours/sections.js");
const { deposerFichier, epinglerDocument, ouvrirSupport } = await import("../../services/cours/supports.js");
const { definirClientStudyLib } = await import("../../services/cours/studylib.js");
const { definirClientStockageSupports, mesurerPoidsSupport, tailleValide } = await import("../../services/cours/poidsSupport.js");

const origine = "https://fichiers.test:9443";
const marque = "SIGNATURE_FACTICE_A_GARDER_EN_MEMOIRE";
const adresse = `${origine}/support?X-Amz-Signature=${marque}&chemin=%2F`;
const origineInitiale = process.env.S3_ADRESSE_PUBLIQUE;
const enseignant = { id_user: 7, role: "enseignant" };
const etudiant = { id_user: 8, role: "etudiant" };
const cible = { idSection: 10, jeton: "jeton-test" };
const requete = {
    user: enseignant, headers: {
        authorization: "Bearer jeton-test", "content-length": "10", "content-type": "multipart/form-data; boundary=fixture",
    },
};
const document = { id: "doc-1", title: "Document", module: { code: "C01" }, mime_type: "application/pdf" };
const cours = { id_cours: 1, code_cours: "C01", filiere: { code_filiere: "F01" } };
const groupe = { id_groupe: 2 };
const fiche = (doc) => new Response(JSON.stringify({ data: doc }), { status: 200 });
const lien = () => new Response(JSON.stringify({ url: adresse }), { status: 200 });
const reponse = (status, headers = {}) => ({
    status, headers: new Headers(headers),
    body: { cancel: jest.fn(async () => {}), getReader: jest.fn(() => { throw new Error("lecture du corps"); }) },
});
const tete = (taille) => reponse(200, { "Content-Length": String(taille) });
const plage = (total) => reponse(206, { "Content-Range": `bytes 0-0/${total}`, "Content-Length": "1" });

const studylib = jest.fn();
const stockage = jest.fn();
let section, supports, modeles, avertir;
const dansEcole = (fn) => dansEtablissement({ nom: "test", modeles }, fn);
const deposer = () => dansEcole(() => deposerFichier(requete, cible));
const epingler = () => dansEcole(() => epinglerDocument(enseignant, cible, { id_document: document.id }));
const ouvrir = (id = 11) => dansEcole(() => ouvrirSupport(etudiant, id));

beforeEach(() => {
    process.env.S3_ADRESSE_PUBLIQUE = `${origine}/stockage`;
    avertir = jest.spyOn(console, "warn").mockImplementation(() => {});
    section = { id_section: 10, id_cours: 1, id_groupe: 2, visible: 1 };
    supports = [11, 12].map((id_support) => ({
        id_support, type: "document", id_document: `doc-${id_support}`, taille: null, url: null,
        id_user_auteur: enseignant.id_user, visible: 1, dans_bibliotheque: 0, section,
    }));
    modeles = {
        SectionCours: { findByPk: jest.fn(async () => section), findAll: jest.fn(async () => [{ ...section, supports }]) },
        ConfigurationEtablissement: { findByPk: jest.fn(async () => ({ lectures_supports_actives: 0 })) },
        Users: {},
        SupportCours: {
            max: jest.fn(async () => 0), create: jest.fn(async (champs) => ({ url: null, ...champs })),
            findByPk: jest.fn(async (id) => supports.find((ligne) => ligne.id_support === id)),
            update: jest.fn(async (champs, { where }) => {
                const ligne = supports.find((s) => Object.entries(where).every(([cle, valeur]) => s[cle] === valeur));
                if (!ligne) return [0];
                Object.assign(ligne, champs);
                return [1];
            }),
        },
    };
    classeAutorisee.mockReset().mockImplementation(async (user) => ({ cours, groupe, gere: user.role === "enseignant" }));
    studylib.mockReset().mockImplementation(async () => lien());
    stockage.mockReset().mockImplementation(async () => tete(42));
    definirClientStudyLib(studylib);
    definirClientStockageSupports(stockage);
});

afterEach(() => {
    if (origineInitiale === undefined) delete process.env.S3_ADRESSE_PUBLIQUE;
    else process.env.S3_ADRESSE_PUBLIQUE = origineInitiale;
    definirClientStudyLib();
    definirClientStockageSupports();
    jest.useRealTimers();
    jest.restoreAllMocks();
});

test.each([0, -1, 1.5, 2_147_483_648, true, null, "", "1, 1", "-1", "1.5", "1e3", "1\n"])("poids invalide : %p", (poids) => {
    expect(tailleValide(poids)).toBeNull();
});

test("dépôt et épinglage : le poids valide de la réponse dispense de toute mesure", async () => {
    studylib.mockResolvedValueOnce(new Response(JSON.stringify({ data: { ...document, file_size: 2_147_483_647 } }), { status: 201 }));
    studylib.mockResolvedValueOnce(fiche({ ...document, visibility: "school", file_size: "27" }));
    await expect(deposer()).resolves.toMatchObject({ taille: 2_147_483_647, url: null });
    await expect(epingler()).resolves.toMatchObject({ taille: 27, url: null, dans_bibliotheque: true });
    expect(studylib).toHaveBeenCalledTimes(2);
    expect(stockage).not.toHaveBeenCalled();
});

test("dépôt : une seule relecture de la fiche avec le jeton de l'enseignant", async () => {
    studylib.mockResolvedValueOnce(new Response(JSON.stringify({ data: document }), { status: 201 }));
    studylib.mockResolvedValueOnce(fiche({ ...document, file_size: 25 }));
    await expect(deposer()).resolves.toMatchObject({ taille: 25, url: null });
    expect(studylib).toHaveBeenCalledTimes(2);
    expect(studylib).toHaveBeenLastCalledWith(expect.stringMatching(/\/classe\/documents\/doc-1$/), expect.objectContaining({
        method: "GET", headers: expect.objectContaining({ Authorization: "Bearer jeton-test" }), redirect: "error",
    }));
    expect(stockage).not.toHaveBeenCalled();
});

test("dépôt hors module et épinglage privé ne demandent aucun lien", async () => {
    studylib.mockResolvedValueOnce(new Response(JSON.stringify({ data: { ...document, module: { code: "Autre" } } }), { status: 201 }));
    studylib.mockResolvedValueOnce(new Response(null, { status: 204 }));
    studylib.mockResolvedValueOnce(fiche({ ...document, visibility: "class" }));
    await expect(deposer()).rejects.toMatchObject({ status: 400 });
    await expect(epingler()).rejects.toMatchObject({ status: 400 });
    expect(studylib.mock.calls.map(([, options]) => options.method)).toEqual(["POST", "DELETE", "GET"]);
    expect(stockage).not.toHaveBeenCalled();
});

test("épingle manquante : une demande de lien puis un HEAD avec l'adresse intacte et sans jeton", async () => {
    studylib.mockResolvedValueOnce(fiche({ ...document, visibility: "school" }));
    const rep = tete(256);
    stockage.mockResolvedValueOnce(rep);
    await expect(epingler()).resolves.toMatchObject({ taille: 256, id_document: document.id, url: null });
    expect(studylib).toHaveBeenCalledTimes(2);
    expect(stockage).toHaveBeenCalledTimes(1);
    expect(stockage).toHaveBeenCalledWith(adresse, {
        method: "HEAD", signal: expect.any(AbortSignal), redirect: "manual", credentials: "omit", headers: { "Accept-Encoding": "identity" },
    });
    expect(rep.body.cancel).toHaveBeenCalledTimes(1);
    expect(rep.body.getReader).not.toHaveBeenCalled();
});

test.each([
    [403, {}], [405, {}], [501, {}], [200, {}],
    [200, { "Content-Length": "4, 4" }], [200, { "Content-Length": "0" }], [200, { "Content-Length": "2147483648" }],
    [200, { "Content-Length": "2", "Content-Encoding": "gzip" }], [200, { "Content-Length": "1", "Content-Range": "bytes 0-0/9" }],
])("HEAD %i %j : un seul GET partiel puis fermeture sans lecture", async (statut, headers) => {
    const rep = plage(150);
    stockage.mockResolvedValueOnce(reponse(statut, headers)).mockResolvedValueOnce(rep);
    await expect(mesurerPoidsSupport(adresse)).resolves.toBe(150);
    expect(stockage).toHaveBeenCalledTimes(2);
    expect(stockage.mock.calls[1][1]).toMatchObject({ method: "GET", headers: { Range: "bytes=0-0" } });
    expect(rep.body.cancel).toHaveBeenCalledTimes(1);
    expect(rep.body.getReader).not.toHaveBeenCalled();
});

test.each([
    [200, { "Content-Length": "100" }], [206, { "Content-Range": "bytes 0-0/0" }],
    [206, { "Content-Range": "bytes 0-0/10, bytes 0-0/100" }], [206, { "Content-Range": "bytes 1-1/10" }],
    [206, { "Content-Range": "bytes 0-0/10", "Content-Length": "2" }],
    [206, { "Content-Range": "bytes 0-0/10", "Content-Encoding": "br" }],
    [302, { Location: "https://autre.test/support" }],
])("plage %i %j : poids nul et corps fermé sans lecture", async (statut, headers) => {
    const rep = reponse(statut, headers);
    stockage.mockResolvedValueOnce(reponse(403)).mockResolvedValueOnce(rep);
    await expect(mesurerPoidsSupport(adresse)).resolves.toBeNull();
    expect(stockage).toHaveBeenCalledTimes(2);
    expect(rep.body.cancel).toHaveBeenCalledTimes(1);
    expect(rep.body.getReader).not.toHaveBeenCalled();
});

test.each(["http://fichiers.test:9443/support", "https://fichiers.test/support", "https://fichiers.test.autre.test:9443/support", "https://user@fichiers.test:9443/support"])("origine refusée : %s", async (url) => {
    await expect(mesurerPoidsSupport(url)).resolves.toBeNull();
    expect(stockage).not.toHaveBeenCalled();
});

test("origine absente : aucun appel au stockage", async () => {
    delete process.env.S3_ADRESSE_PUBLIQUE;
    await expect(mesurerPoidsSupport(adresse)).resolves.toBeNull();
    expect(stockage).not.toHaveBeenCalled();
});

test("HEAD redirigé ou refusé par un autre statut : aucun autre hôte ni repli", async () => {
    stockage.mockImplementationOnce(async (_url, { redirect }) => {
        if (redirect !== "manual") throw new Error("le faux stockage a suivi la redirection");
        return reponse(302, { Location: "https://autre.test/support" });
    }).mockResolvedValueOnce(reponse(404));
    await expect(mesurerPoidsSupport(adresse)).resolves.toBeNull();
    await expect(mesurerPoidsSupport(adresse)).resolves.toBeNull();
    expect(stockage.mock.calls.map(([url, { method, redirect }]) => [url, method, redirect])).toEqual([
        [adresse, "HEAD", "manual"], [adresse, "HEAD", "manual"],
    ]);
});

test("budget cumulé : le dernier appel est interrompu à 1 000 ms, dépôt conservé", async () => {
    jest.useFakeTimers();
    const apres = (ms, fabriquer) => () => new Promise((fin) => setTimeout(() => fin(fabriquer()), ms));
    studylib.mockResolvedValueOnce(new Response(JSON.stringify({ data: document }), { status: 201 }));
    studylib.mockImplementationOnce(async () => ({ status: 200, json: apres(400, () => ({ data: document })) }));
    studylib.mockImplementationOnce(apres(350, lien));
    stockage.mockImplementationOnce(apres(200, () => reponse(403)));
    stockage.mockImplementationOnce((_url, { signal }) => new Promise((_fin, rejeter) => {
        signal.addEventListener("abort", () => rejeter(signal.reason), { once: true });
    }));
    const resultat = deposer();
    await jest.advanceTimersByTimeAsync(999);
    expect(stockage).toHaveBeenCalledTimes(2);
    expect(stockage.mock.calls[1][1].signal.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    expect(stockage.mock.calls[1][1].signal.aborted).toBe(true);
    expect([studylib.mock.calls[1][1].signal, studylib.mock.calls[2][1].signal, ...stockage.mock.calls.map(([, options]) => options.signal)])
        .toEqual(Array(4).fill(stockage.mock.calls[1][1].signal));
    await expect(resultat).resolves.toMatchObject({ taille: null, url: null });
    expect(avertir).toHaveBeenCalledWith("COU-05 : poids du support", "mesure", "delai");
});

test("l'espace de deux supports sans taille ne touche ni StudyLib ni le stockage", async () => {
    const espace = await dansEcole(() => lireEspace(enseignant, 1, 2));
    expect(espace.sections[0].supports.map((s) => s.taille)).toEqual([null, null]);
    expect(studylib).not.toHaveBeenCalled();
    expect(stockage).not.toHaveBeenCalled();
});

test("l'ouverture interdite ne touche ni StudyLib ni le stockage", async () => {
    classeAutorisee.mockRejectedValueOnce(Object.assign(new Error("hors classe"), { status: 404 }));
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    section.visible = 0;
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    expect(studylib).not.toHaveBeenCalled();
    expect(stockage).not.toHaveBeenCalled();
});

test("la mesure tardive ne remplace pas la première écriture et le poids connu évite le stockage", async () => {
    let liberer, signalerDepart;
    const depart = new Promise((fin) => { signalerDepart = fin; });
    stockage.mockImplementationOnce(() => new Promise((fin) => { liberer = fin; signalerDepart(); }));
    const lente = ouvrir();
    await depart;
    await ouvrir();
    liberer(tete(99));
    await lente;
    expect(supports[0].taille).toBe(42);
    expect(modeles.SupportCours.update).toHaveBeenLastCalledWith({ taille: 99 }, {
        where: { id_support: 11, id_document: "doc-11", type: "document", taille: null },
    });
    await ouvrir();
    expect(stockage).toHaveBeenCalledTimes(2);
    expect(studylib).toHaveBeenCalledTimes(3);
});

test("l'adresse marquée reste hors diagnostics et champs persistés, même sur exception", async () => {
    const erreur = jest.spyOn(console, "error").mockImplementation(() => {});
    const info = jest.spyOn(console, "log").mockImplementation(() => {});
    studylib.mockResolvedValueOnce(fiche({ ...document, visibility: "school" }));
    stockage.mockRejectedValueOnce(new Error(adresse));
    await expect(epingler()).resolves.toMatchObject({ taille: null, url: null });
    modeles.SupportCours.update.mockRejectedValueOnce(new Error(adresse));
    await expect(ouvrir()).resolves.toBe(adresse);
    expect(avertir.mock.calls).toEqual([["COU-05 : poids du support", "mesure", "reseau"], ["COU-05 : poids du support", "base", "ecriture"]]);
    expect(JSON.stringify([
        avertir.mock.calls, erreur.mock.calls, info.mock.calls, modeles.SupportCours.create.mock.calls, modeles.SupportCours.update.mock.calls,
    ])).not.toContain(marque);
});
