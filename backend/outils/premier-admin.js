/**
 * Commande d'exploitation : premier administrateur d'une base neuve (EXP-06 ; plan
 * docs/conception/plateforme/pla-premier-admin.md ; procédure dans DEPLOIEMENT.md).
 *
 *   npm run --silent premier-admin -- --email prenom.nom@exemple.org --prenom Prénom --nom Nom
 *        [--identifiant pnom] [--telephone …] [--envoyer] [--json]
 *   npm run --silent premier-admin -- --nouveau-lien <identifiant ou adresse> [--envoyer] [--json]
 *   npm run --silent premier-admin -- --reprendre <identifiant ou adresse> [--envoyer] [--json]
 *
 * Le lien ne sort que sur la sortie standard de ce processus (lancé par « exec », elle va au
 * terminal, pas au journal du conteneur) ; jamais sur la sortie d'erreur. Codes de sortie :
 * 0 fait, 1 refus, 2 un administrateur existe déjà.
 */
import { parseArgs } from "node:util";
import { FUSEAU_ECOLE } from "../config/fuseau.js";
import { etablissementParDefaut } from "../contexte/etablissement.js";
import { avertissements, creerPremierAdmin, RefusPremierAdmin, renouvelerLien, reprendre, SORTIE } from "../services/premierAdmin.js";

const AIDE = `Premier administrateur d'une base neuve :
  premier-admin --email <adresse> --prenom <prénom> --nom <nom> [--identifiant <id>] [--telephone <tél>] [--envoyer] [--json]
  premier-admin --nouveau-lien <identifiant ou adresse> [--envoyer] [--json]
  premier-admin --reprendre <identifiant ou adresse> [--envoyer] [--json]`;

const OPTIONS = {
    email: { type: "string" },
    prenom: { type: "string" },
    nom: { type: "string" },
    identifiant: { type: "string" },
    telephone: { type: "string" },
    "nouveau-lien": { type: "string" },
    reprendre: { type: "string" },
    envoyer: { type: "boolean", default: false },
    json: { type: "boolean", default: false },
    aide: { type: "boolean", default: false },
};

const date = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU_ECOLE, dateStyle: "short" }).format(d);
const heure = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU_ECOLE, timeStyle: "short" }).format(d);

const texte = (titre, { user, lien, expire_le, envoyee, smtp_pret }, envoyer) => {
    const lignes = [
        `${titre} : ${user.prenom} ${user.nom} (identifiant : ${user.identifiant})`,
        `Lien à usage unique, valable 24 heures (jusqu'au ${date(expire_le)} à ${heure(expire_le)}, heure de l'école) :`,
        lien,
        "Remettez-le à la personne seule, par un canal sûr. Ne le collez ni dans un ticket ni dans une discussion de groupe.",
        "À sa première connexion, elle configurera la double authentification (application d'authentification).",
    ];
    if (envoyer) {
        if (!smtp_pret) lignes.push("Courriel non envoyé : le SMTP de l'école n'est pas réglé.");
        else lignes.push(envoyee ? `Courriel envoyé à ${user.email}.` : `Courriel non envoyé à ${user.email} : remettez le lien vous-même.`);
    }
    return `${lignes.join("\n")}\n`;
};

const lancer = async (argv) => {
    const { values: o } = parseArgs({ args: argv, options: OPTIONS, strict: true });
    if (o.aide) {
        process.stdout.write(`${AIDE}\n`);
        return 0;
    }
    if (o["nouveau-lien"] !== undefined && o.reprendre !== undefined) throw new RefusPremierAdmin(`--nouveau-lien et --reprendre ne vont pas ensemble\n${AIDE}`);
    for (const message of avertissements()) process.stderr.write(`Attention : ${message}\n`);

    const reglages = { envoyer: o.envoyer };
    let titre;
    let resultat;
    if (o["nouveau-lien"] !== undefined) {
        titre = "Nouveau lien pour";
        resultat = await renouvelerLien(o["nouveau-lien"], reglages);
    } else if (o.reprendre !== undefined) {
        titre = "Compte repris, sessions fermées";
        resultat = await reprendre(o.reprendre, reglages);
    } else {
        if (!o.email || !o.prenom || !o.nom) throw new RefusPremierAdmin(`--email, --prenom et --nom sont requis\n${AIDE}`);
        titre = "Premier administrateur créé";
        resultat = await creerPremierAdmin({ email: o.email, prenom: o.prenom, nom: o.nom, identifiant: o.identifiant, telephone: o.telephone }, reglages);
    }

    if (o.json) {
        const { user, lien, expire_le, envoyee } = resultat;
        process.stdout.write(`${JSON.stringify({ id_user: user.id_user, identifiant: user.identifiant, lien, expire_le, envoyee })}\n`);
    } else {
        process.stdout.write(texte(titre, resultat, o.envoyer));
    }
    return 0;
};

let code;
try {
    code = await lancer(process.argv.slice(2));
} catch (erreur) {
    // Seul le message part sur la sortie d'erreur : jamais le lien, jamais la pile
    const refus = erreur instanceof RefusPremierAdmin;
    const option = erreur?.code?.startsWith?.("ERR_PARSE_ARGS");
    process.stderr.write(`Refus : ${option ? `${erreur.message}\n${AIDE}` : refus ? erreur.message : `erreur inattendue (${erreur?.message ?? erreur})`}\n`);
    code = refus ? erreur.code : SORTIE.REFUS;
} finally {
    await etablissementParDefaut()?.sequelize.close();
}
process.exitCode = code;
