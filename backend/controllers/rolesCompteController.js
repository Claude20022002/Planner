// ADM-01, lot b (plan, § 4.6) : lecture et remplacement des rôles d'un compte. Toute la logique
// d'écriture (transaction, dernier administrateur, compatibilité, journal) est dans
// services/habilitations/attribution.js ; ce contrôleur n'en donne que la forme publique, relue en
// base après écriture. Les routes sont réservées à l'administrateur système par les droits
// comptes.lire et comptes.roles ; un compte ne change jamais ses propres rôles (attribution.js).
import { Users } from "../models/index.js";
import { contexteDe } from "../services/journalSecurite.js";
import { remplacerRoles } from "../services/habilitations/attribution.js";
import { catalogueRoles, ROLE_A_DATE_FIN } from "../services/habilitations/codes.js";
import { avecRoles, codesRoles, codesRolesEchus, porteesToutes, valeurCompatibilite } from "../services/habilitations/roles.js";
import { ErreurMetier } from "../services/planning/enseignements.js";

/** Forme publique d'un compte pour l'écran « Rôles » : rôles en cours, échus, portées de chacun. */
const forme = (user) => ({
    roles: codesRoles(user),
    echus: codesRolesEchus(user),
    portees: porteesToutes(user),
    fin_le: user.rolesComptes.find((r) => r.role === ROLE_A_DATE_FIN)?.fin_le ?? null,
    compatibilite: valeurCompatibilite(codesRoles(user)),
    catalogue: catalogueRoles(),
});

const charger = async (id) => {
    const user = await Users.findByPk(Number(id) || 0);
    if (!user) throw new ErreurMetier("Utilisateur non trouvé", 404);
    return avecRoles(user);
};

/** GET /api/users/:id/roles — rôles, portées et règles de cumul (administrateur système). */
export const getRolesCompte = async (req, res) => res.json(forme(await charger(req.params.id)));

/** PUT /api/users/:id/roles — la liste complète est remplacée d'un bloc, en transaction. */
export const putRolesCompte = async (req, res) => {
    await remplacerRoles(req.user, req.params.id, req.body ?? {}, { contexte: contexteDe(req) });
    return res.json(forme(await charger(req.params.id)));
};
