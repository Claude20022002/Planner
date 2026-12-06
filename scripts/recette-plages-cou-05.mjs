/** Recette serveur des plages d'un octet, à lancer avec deux supports de test autorisés. */
import { once } from "node:events";
import { get } from "node:https";
import { setTimeout as attendre } from "node:timers/promises";
import { parseArgs } from "node:util";

const usage = "Usage : node scripts/recette-plages-cou-05.mjs --planner https://planner.example --depose 17 --epingle 23";
const identifiant = (valeur) => /^[1-9][0-9]*$/.test(valeur ?? "") && Number.isSafeInteger(Number(valeur));

const adresseHttps = (url) => {
    const adresse = new URL(url);
    if (adresse.protocol !== "https:" || adresse.username || adresse.password) throw new Error("adresse");
    return adresse;
};

const lireParametres = () => {
    const { values } = parseArgs({ options: { planner: { type: "string" }, depose: { type: "string" }, epingle: { type: "string" } } });
    const planner = adresseHttps(values.planner);
    if (planner.href !== `${planner.origin}/` || !identifiant(values.depose) || !identifiant(values.epingle)) throw new Error("paramètres");
    return { ...values, planner: planner.origin };
};

const demanderJeton = async () => {
    const entree = process.stdin;
    if (!entree.isTTY) throw new Error("terminal");
    const modeInitial = entree.isRaw;
    entree.setRawMode(true);
    entree.setEncoding("utf8");
    let jeton = "";
    try {
        process.stderr.write("Jeton Planner (saisie masquée) : ");
        for await (const morceau of entree.iterator({ destroyOnReturn: false })) {
            for (const caractere of morceau) {
                if (caractere === "\u0003" || caractere === "\u0004") throw new Error("saisie annulée");
                if (caractere === "\r" || caractere === "\n") {
                    if (!/^[A-Za-z0-9_.-]+$/.test(jeton)) throw new Error("jeton");
                    return jeton;
                }
                jeton = caractere === "\x7f" || caractere === "\b" ? jeton.slice(0, -1) : jeton + caractere;
            }
        }
        throw new Error("saisie interrompue");
    } finally {
        entree.setRawMode(modeInitial);
        entree.pause();
        process.stderr.write("\n");
    }
};

const lienNeuf = async (planner, id, jeton) => {
    const res = await fetch(`${planner}/api/supports-cours/${id}/ouvrir`, {
        redirect: "error", headers: { Authorization: `Bearer ${jeton}`, Accept: "application/json" },
    });
    if (res.status !== 200) {
        void res.body?.cancel().catch(() => {});
        throw new Error("ouverture");
    }
    const { url } = await res.json();
    adresseHttps(url);
    return url;
};

const echeanceDe = (url) => {
    const parametres = adresseHttps(url).searchParams;
    const dates = parametres.getAll("X-Amz-Date");
    const durees = parametres.getAll("X-Amz-Expires");
    if (dates.length !== 1 || durees.length !== 1 || !/^[1-9][0-9]*$/.test(durees[0])) return null;
    const date = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(dates[0]);
    if (!date) return null;
    const [, an, mois, jour, h, m, s] = date;
    const iso = `${an}-${mois}-${jour}T${h}:${m}:${s}.000Z`;
    const debut = Date.parse(iso);
    const echeance = debut + Number(durees[0]) * 1_000 + 5_000;
    return Number.isSafeInteger(echeance) && new Date(debut).toISOString() === iso ? echeance : null;
};

const stockage = (url, method, indice) => new Promise((resoudre, rejeter) => {
    // https ne suit pas les redirections. Seuls les en-têtes du test partent au stockage.
    const req = get(url, {
        method, headers: { "Accept-Encoding": "identity", ...(indice !== undefined && { Range: `bytes=${indice}-${indice}` }) },
    }, resoudre);
    req.on("error", rejeter);
});

const lireUnOctet = async (res) => {
    let octet = res.read(1);
    if (octet === null && !res.readableEnded && !res.destroyed) {
        await Promise.race([once(res, "readable"), once(res, "end"), once(res, "close")]);
        octet = res.read(1);
    }
    return octet?.length ?? 0;
};

const mesurer = async (url, method, indice, { lire = false, totalAttendu } = {}) => {
    const res = await stockage(url, method, indice);
    try {
        const { statusCode: statut, headers } = res;
        const resultat = { statut, octets: 0 };
        if (statut !== 206 || method !== "GET") return resultat;

        const [, debut, fin, totalBrut] = /^bytes ([0-9]+)-([0-9]+)\/([0-9]+)$/.exec(headers["content-range"] ?? "") ?? [];
        const total = Number(totalBrut);
        const bornesValides = debut === String(indice) && fin === debut && Number.isSafeInteger(total) && total >= 2;
        const longueur = headers["content-length"];
        const identite = [undefined, "identity"].includes(headers["content-encoding"]?.toLowerCase());
        const unOctet = longueur === undefined || (/^[0-9]+$/.test(longueur) && Number(longueur) === 1);
        resultat.plages = ["bytes", "none"].includes(headers["accept-ranges"]) ? headers["accept-ranges"] : (headers["accept-ranges"] === undefined ? "absentes" : "inattendues");
        resultat.etag = headers.etag;
        if (bornesValides) resultat.plage = { debut: indice, fin: indice, total };
        if (lire && bornesValides && identite && unOctet && (totalAttendu === undefined || totalAttendu === total)) {
            resultat.octets = await lireUnOctet(res);
        }
        return resultat;
    } finally {
        res.destroy();
    }
};

const afficher = (type, essai, resultat, etagIdentique) => {
    const { statut, octets, plages, etag, plage } = resultat;
    const entetes = statut !== 206 || !plages ? "" : ` | Accept-Ranges ${plages} | Content-Range ${plage ? `bytes ${plage.debut}-${plage.fin}/${plage.total}` : "inattendu"} | ETag ${etag === undefined ? "absent" : "présent"}`;
    const comparaison = etagIdentique === undefined ? "" : ` | ETag ${etagIdentique ? "identique" : "différent"}`;
    console.log(`${type} | ${essai} | statut ${statut} | ${octets} octet(s)${entetes}${comparaison}`);
};

const verifier = async (type, lien) => {
    const url = await lien();
    afficher(type, "HEAD neuf", await mesurer(url, "HEAD"));
    const premier = await mesurer(url, "GET", 0, { lire: true });
    afficher(type, "plage neuve", premier);

    const echeance = echeanceDe(url);
    let refuse = false;
    if (echeance === null) {
        afficher(type, "expiration indéterminée", { statut: "indéterminé", octets: 0 });
    } else {
        while (Date.now() < echeance) await attendre(Math.min(echeance - Date.now(), 2_147_483_647));
        const expire = await mesurer(url, "GET", 1);
        afficher(type, "plage expirée", expire);
        refuse = [401, 403].includes(expire.statut);
    }

    const renouvellement = await mesurer(await lien(), "GET", 1, { lire: true, totalAttendu: premier.plage?.total });
    const etagIdentique = premier.etag === undefined ? undefined : premier.etag === renouvellement.etag;
    afficher(type, "plage renouvelée", renouvellement, etagIdentique);
    return refuse && premier.octets === 1 && renouvellement.octets === 1 && etagIdentique !== false;
};

const recette = async () => {
    let parametres;
    try {
        parametres = lireParametres();
    } catch {
        console.error(usage);
        return 1;
    }
    let jeton;
    try {
        jeton = await demanderJeton();
    } catch {
        console.error("Jeton Planner requis dans un terminal interactif.");
        return 1;
    }
    const { planner, depose, epingle } = parametres;
    const executer = async (type, id) => {
        try {
            return await verifier(type, () => lienNeuf(planner, id, jeton));
        } catch {
            console.error(`${type} | recette interrompue | statut indisponible`);
            return false;
        }
    };
    const depotValide = await executer("déposé", depose);
    const epinglageValide = await executer("épinglé", epingle);
    return depotValide && epinglageValide ? 0 : 1;
};

process.exitCode = await recette();
