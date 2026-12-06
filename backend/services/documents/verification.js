import { DocumentDelivre } from "../../models/index.js";
import { champsPublies, normaliserCode, statutDeVerification } from "../../../shared/documents.js";
import { sceauValide } from "./empreinte.js";

/**
 * Vérification publique d'un document par son code (DOC-01, plan § 4.4 ; DOC-02, Q7).
 * Sans compte, sans jeton : un tiers lit le code imprimé, Planner répond ce que le registre dit.
 *
 * L'ordre d'évaluation ne se discute pas — il est celui du plan :
 *  1. code illisible ou inconnu      → `invalide` (rien d'autre) ;
 *  2. sceau HMAC faux                → `altéré`, sans aucun champ : le contenu en base ne vaut plus ;
 *  3. statut révoqué, remplacé, date dépassée, sinon valide → l'état, plus les champs autorisés.
 *
 * Les champs publiés sont l'intersection de ce que la liste du modèle autorise et de ce que le
 * papier montre (shared/documents.js, champsPublies) : jamais plus que le document lui-même.
 */

/** Réponse d'une vérification ; une seule requête, aucun effet de bord. */
export const verifierParCode = async (codeSaisi) => {
    const code = normaliserCode(codeSaisi);
    if (!code) return { statut: "invalide" };

    const document = await DocumentDelivre.findOne({ where: { code_verification: code } });
    if (!document) return { statut: "invalide" };
    if (!sceauValide(document.contenu_fige, document.empreinte)) return { statut: "altéré" };

    return {
        statut: statutDeVerification(document),
        champs: champsPublies(document.contenu_fige),
    };
};
