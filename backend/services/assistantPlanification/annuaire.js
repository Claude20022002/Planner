/**
 * Annuaire de l'école pour la pseudonymisation (IAG-02, étape 1) : noms des enseignants (repères),
 * des étudiants avec leur identifiant de connexion et leur numéro (détecteur qui bloque l'envoi), des
 * groupes et des filières. Ni courriel ni téléphone. L'annuaire reste sur le serveur ; il ne part jamais
 * chez le fournisseur. Une base par école : la lecture ne voit que l'école de la requête.
 */
import { Etudiant, Filiere, Groupe, Users } from "../../models/index.js";

const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);

export const lireAnnuaire = async ({ transaction } = {}) => {
    const [enseignants, etudiants, numeros, groupes, filieres] = await Promise.all([
        Users.findAll({ where: { role: "enseignant" }, attributes: ["id_user", "nom", "prenom"], transaction }),
        Users.findAll({ where: { role: "etudiant" }, attributes: ["id_user", "nom", "prenom", "identifiant"], transaction }),
        Etudiant.findAll({ attributes: ["id_user", "numero_etudiant"], transaction }),
        Groupe.findAll({ attributes: ["id_groupe", "nom_groupe"], transaction }),
        Filiere.findAll({ attributes: ["id_filiere", "code_filiere", "nom_filiere"], transaction }),
    ]);
    const numeroDe = new Map(numeros.map(plat).map((n) => [n.id_user, n.numero_etudiant]));
    // L'identifiant interne ne sert qu'à joindre le numéro : il n'est pas gardé dans l'annuaire
    const fiches = etudiants.map(plat).map(({ id_user: id, nom, prenom, identifiant }) => ({ nom, prenom, identifiant, numero: numeroDe.get(id) ?? null }));
    return { enseignants: enseignants.map(plat), etudiants: fiches, groupes: groupes.map(plat), filieres: filieres.map(plat) };
};
