/**
 * Rôle : part du temps CPU dans le profil --cpu-prof le plus récent de la mesure.
 * Le temps d'attente (idle, programme, ramasse-miettes) n'est pas du calcul.
 *
 * Lancement : node scripts/perf/profil.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOSSIER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "sorties");
const fichiers = fs.readdirSync(DOSSIER).filter((nom) => nom.endsWith(".cpuprofile"));
if (!fichiers.length) throw new Error("Aucun profil CPU dans scripts/perf/sorties.");
const choisi = fichiers
    .map((nom) => ({ nom, temps: fs.statSync(path.join(DOSSIER, nom)).mtimeMs }))
    .sort((a, b) => b.temps - a.temps)[0].nom;
const profil = JSON.parse(fs.readFileSync(path.join(DOSSIER, choisi), "utf8"));
const noeuds = new Map(profil.nodes.map((noeud) => [noeud.id, noeud]));
const temps = new Map();
let total = 0;
for (let i = 0; i < profil.samples.length; i += 1) {
    const delta = profil.timeDeltas[i] || 0;
    total += delta;
    const id = profil.samples[i];
    temps.set(id, (temps.get(id) || 0) + delta);
}

const attente = new Set(["(idle)", "(program)", "(garbage collector)", "(root)"]);
const lignes = [...temps.entries()].map(([id, us]) => {
    const cadre = noeuds.get(id)?.callFrame ?? {};
    return { us, fn: cadre.functionName || "(anonyme)", url: cadre.url || "" };
});
const somme = (filtre) => lignes.filter(filtre).reduce((s, ligne) => s + ligne.us, 0);
const estAttente = (ligne) => attente.has(ligne.fn);
const usAttente = somme(estAttente);
const usBcrypt = somme((ligne) => /bcrypt/i.test(`${ligne.fn} ${ligne.url}`));
const usChargement = somme((ligne) => /^(open|internalModuleStat|readFileUtf8|stat|uv_fs_.*)$/.test(ligne.fn) && !ligne.url);
const usActif = total - usAttente;
const pct = (us, base) => (base ? Math.round((1000 * us) / base) / 10 : 0);
const top = lignes
    .filter((ligne) => !estAttente(ligne))
    .sort((a, b) => b.us - a.us)
    .slice(0, 20)
    .map((ligne) => ({
        ms: Math.round(ligne.us / 1000),
        pct_total: pct(ligne.us, total),
        pct_actif: pct(ligne.us, usActif),
        fn: ligne.fn,
        url: ligne.url.replace(/^file:\/\/\//, "").slice(-90),
    }));

const resume = {
    fichier: choisi,
    echantillons: profil.samples.length,
    duree_ms: Math.round(total / 1000),
    attente_ms: Math.round(usAttente / 1000),
    actif_ms: Math.round(usActif / 1000),
    calcul_pct: pct(usActif, total),
    bcrypt_ms: Math.round(usBcrypt / 1000),
    bcrypt_pct: pct(usBcrypt, total),
    chargement_modules_ms: Math.round(usChargement / 1000),
    chargement_modules_pct: pct(usChargement, total),
    top,
};
fs.writeFileSync(path.join(DOSSIER, "profil.json"), JSON.stringify(resume, null, 2));
console.log(JSON.stringify({ ...resume, top: top.slice(0, 12) }, null, 2));
