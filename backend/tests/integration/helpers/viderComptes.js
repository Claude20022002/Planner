import { AuthSession, Enseignant, Etudiant, JournalSecurite, MfaCodeSecours, MfaDefi, PasswordResetToken, Users } from "../../../models/index.js";
import { enTransaction, requete } from "../../../models/acces.js";

/**
 * Remet une base neuve à zéro compte, sans rejouer les migrations (resetDatabase prend plusieurs
 * dizaines de secondes) : les tests du premier administrateur (EXP-06) repartent ainsi d'une base
 * sans aucun compte à chaque cas. Une seule connexion (la transaction) pour que la suspension des
 * clés étrangères vaille pour toutes les suppressions. Refuse hors d'une base *_test.
 */
export const viderComptes = () =>
    enTransaction(async (transaction) => {
        const [[{ base }]] = await requete("SELECT DATABASE() AS base", { transaction });
        if (!base?.endsWith("_test")) throw new Error(`Refus de vider les comptes de "${base}" : seule une base *_test est autorisée`);
        await requete("SET FOREIGN_KEY_CHECKS = 0", { transaction });
        for (const modele of [MfaDefi, MfaCodeSecours, AuthSession, PasswordResetToken, JournalSecurite, Enseignant, Etudiant, Users]) {
            await modele.destroy({ where: {}, transaction });
        }
        await requete("SET FOREIGN_KEY_CHECKS = 1", { transaction });
    });
