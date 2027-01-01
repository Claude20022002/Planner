// Rôle : verrou d'un compte pendant qu'on compte puis qu'on écrit, pour que ses quotas tiennent.
import { Users } from "../models/index.js";

/**
 * Premier ordre de la transaction : la lecture verrouillante passe avant tout décompte, qui voit donc
 * ce que la demande précédente vient d'écrire.
 */
export const verrouillerCompte = (user, transaction) =>
    Users.findByPk(user.id_user, { attributes: ["id_user"], transaction, lock: transaction.LOCK.UPDATE });
