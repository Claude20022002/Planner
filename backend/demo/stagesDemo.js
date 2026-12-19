// Rôle : charge des offres de stage et des retours d'expérience de démonstration (démo mobile du 9 déc.) ; entreprises fictives dans le dépôt, fichier privé en option.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { accorder } from "../../shared/accords.js";
import { contexteCourant } from "../contexte/etablissement.js";
import { AvisStage, OffreStage, Users } from "../models/index.js";
import { EXEMPLE } from "./stagesExemple.js";

export { EXEMPLE };

/**
 * Lancement (par le chef, sur la base de démonstration seulement) :
 *   node demo/stagesDemo.js                     les exemples fictifs ci-dessous
 *   node demo/stagesDemo.js <fichier.json>      un fichier gardé HORS du dépôt : { offres: [...], avis: [...] }
 * Relancé, il ne double rien : une offre est reconnue à son titre et son entreprise, un avis à son
 * entreprise et son texte. Les retours d'expérience de démonstration ne portent que sur des
 * entreprises fictives : jamais un faux avis sur une entreprise réelle.
 */


const lire = (fichier) => (fichier ? JSON.parse(fs.readFileSync(fichier, "utf8")) : EXEMPLE);

/** Compte qui signe les offres (un administrateur) et compte des avis (un étudiant) : les premiers trouvés */
const comptes = async () => {
    const admin = await Users.findOne({ where: { role: "admin" }, order: [["id_user", "ASC"]] });
    const etudiant = await Users.findOne({ where: { role: "etudiant" }, order: [["id_user", "ASC"]] });
    if (!admin || !etudiant) throw new Error("Il faut un administrateur et un étudiant dans la base (lancer d'abord seed.js).");
    return { admin, etudiant };
};

export const chargerStagesDemo = async (donnees = EXEMPLE) => {
    const { admin, etudiant } = await comptes();
    const maintenant = new Date();
    let offres = 0;
    let avis = 0;
    for (const o of donnees.offres ?? []) {
        const [, cree] = await OffreStage.findOrCreate({
            where: { titre: o.titre, entreprise: o.entreprise },
            defaults: { ...o, statut: "publiee", publiee_le: maintenant, id_user_auteur: admin.id_user },
        });
        if (cree) offres += 1;
    }
    for (const a of donnees.avis ?? []) {
        const [, cree] = await AvisStage.findOrCreate({
            where: { entreprise: a.entreprise, description: a.description },
            defaults: { ...a, id_user_auteur: etudiant.id_user, consentement_le: maintenant, publie_le: maintenant, auteur_nomme: false },
        });
        if (cree) avis += 1;
    }
    return { offres, avis };
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    try {
        // Connexion de l’établissement par défaut (models/index.js), comme le serveur
        await contexteCourant().sequelize.authenticate();
        const resultat = await chargerStagesDemo(lire(process.argv[2]));
        console.log(`Démo des stages : ${accorder(resultat.offres, "offre", "offres")} et ${resultat.avis} avis ajoutés.`);
    } finally {
        await contexteCourant().sequelize.close();
    }
}
