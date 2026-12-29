// Rôle : ne laisser ouverts que les deux comptes de test de la démonstration (MOB-14).
//
// Le jeu fictif donne le même mot de passe, public, à tous ses comptes. Ce script tourne sur le PC,
// avant l'envoi de la base. Les comptes d'administration sont désactivés. Les autres restent actifs,
// pour que les listes de classe soient complètes, avec un mot de passe que personne ne connaît.
//
// La base porte un nom en planner_mob : c'est le seul que backend/demo/demoComplete.js accepte de remplir.
// Usage, depuis backend/ : node ../deploy/demo-mobile/fermer-comptes.mjs <adresse étudiant> <adresse enseignant>
// Les deux mots de passe neufs s'affichent une seule fois. Pour les choisir : MDP_ETUDIANT et MDP_ENSEIGNANT
// (huit caractères au moins, jamais celui du jeu fictif).
import crypto from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BASE_DEMO = "planner_mob_demo";

const MOT_DE_PASSE_PUBLIC = "password123";

/** La raison du refus, ou null */
export const refusDeFermer = (env, adresses) => {
    if (env.DB_NAME !== BASE_DEMO) return `La base « ${env.DB_NAME ?? ""} » n'est pas ${BASE_DEMO} : rien n'est modifié.`;
    if (adresses.length !== 2 || adresses.some((a) => !a) || adresses[0] === adresses[1]) return "Deux adresses différentes attendues : l'étudiant, puis l'enseignant.";
    const choisis = [env.MDP_ETUDIANT, env.MDP_ENSEIGNANT].filter((m) => m !== undefined);
    if (choisis.some((m) => m.length < 8 || /\s/.test(m) || m === MOT_DE_PASSE_PUBLIC)) return "Mot de passe choisi : huit caractères au moins, sans espace, et pas celui du jeu fictif.";
    return null;
};

const principal = async () => {
    const adresses = process.argv.slice(2);
    const refus = refusDeFermer(process.env, adresses);
    if (refus) throw new Error(refus);
    const charger = (fichier) => import(pathToFileURL(path.resolve(fichier)).href);
    const { AuthSession, Users } = await charger("models/index.js");
    const { enTransaction } = await charger("models/acces.js");
    const { hashPassword } = await charger("utils/passwordHelper.js");

    const comptes = [];
    for (const [i, role] of ["etudiant", "enseignant"].entries()) {
        const compte = await Users.findOne({ where: { email: adresses[i], role } });
        if (!compte) throw new Error(`Aucun compte ${role} à l'adresse « ${adresses[i]} » : rien n'est modifié.`);
        comptes.push(compte);
    }
    const aleatoire = () => crypto.randomBytes(24).toString("base64url");
    const empreinteFermee = await hashPassword(aleatoire());
    const ouverts = [];
    const choisis = [process.env.MDP_ETUDIANT, process.env.MDP_ENSEIGNANT];
    for (const [i, compte] of comptes.entries()) {
        const motDePasse = choisis[i] ?? `${crypto.randomBytes(6).toString("base64url")}-A9`;
        ouverts.push({ compte, motDePasse, empreinte: await hashPassword(motDePasse) });
    }
    await enTransaction(async (transaction) => {
        await Users.update({ password_hash: empreinteFermee }, { where: {}, transaction });
        await Users.update({ actif: false }, { where: { role: "admin" }, transaction });
        for (const { compte, empreinte } of ouverts) {
            await compte.update({ password_hash: empreinte, must_change_password: false, actif: true }, { transaction });
        }
        await AuthSession.destroy({ where: {}, transaction });
    });
    for (const { compte, motDePasse } of ouverts) console.log(`${compte.role} : ${compte.email} ${motDePasse}`);
    console.log(`Autres comptes fermés : ${(await Users.count()) - 2}`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    principal()
        .then(() => process.exit(0))
        .catch((erreur) => {
            console.error(erreur.message);
            process.exit(1);
        });
}
