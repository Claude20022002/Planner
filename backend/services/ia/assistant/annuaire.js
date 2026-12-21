/**
 * Annuaire de l'école pour la pseudonymisation (IAG-02, étape 1) : noms des enseignants (repères),
 * des étudiants (détecteur qui bloque l'envoi), des groupes et des filières. Rien d'autre n'est lu :
 * ni courriel, ni téléphone, ni identifiant d'étudiant. L'annuaire reste sur le serveur ; il ne part
 * jamais chez le fournisseur. Une base par école : la lecture ne voit que l'école de la requête.
 */
import { Filiere, Groupe, Users } from "../../../models/index.js";

const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);

export const lireAnnuaire = async ({ transaction } = {}) => {
    const [enseignants, etudiants, groupes, filieres] = await Promise.all([
        Users.findAll({ where: { role: "enseignant" }, attributes: ["id_user", "nom", "prenom"], transaction }),
        Users.findAll({ where: { role: "etudiant" }, attributes: ["nom", "prenom"], transaction }),
        Groupe.findAll({ attributes: ["id_groupe", "nom_groupe"], transaction }),
        Filiere.findAll({ attributes: ["id_filiere", "code_filiere", "nom_filiere"], transaction }),
    ]);
    return { enseignants: enseignants.map(plat), etudiants: etudiants.map(plat), groupes: groupes.map(plat), filieres: filieres.map(plat) };
};
