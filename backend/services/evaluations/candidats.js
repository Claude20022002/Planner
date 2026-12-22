// Recherche les personnes éligibles du contexte dans la base de l'école.
import { QueryTypes } from "sequelize";
import { requete } from "../../models/acces.js";
import { Filiere } from "../../models/index.js";
import { lireContexte } from "./contextes.js";
import { invalide, pagination, texte } from "./validation.js";

const ROLES_MANDAT = "r.role IN ('enseignant', 'intervenant')";
const ROLES_JURY = `
    (r.role = 'direction' OR (r.role = 'resp_pedagogique' AND EXISTS (
        SELECT 1 FROM PorteesRoles p
        WHERE p.id_user = u.id_user AND p.role = r.role AND (
            p.type = 'ecole'
            OR (p.type = 'filiere' AND p.id_filiere = $filiere)
            OR (p.type = 'filiere_niveau' AND p.id_filiere = $filiere AND BINARY p.niveau = BINARY $niveau)
            OR (p.type = 'cycle' AND p.cycle = $cycle)
        )
    )))`;

const ENSEIGNE_DANS_LE_SEMESTRE = `
    EXISTS (
        SELECT 1 FROM EnseignementEnseignants s
        JOIN Enseignements e ON e.id_enseignement = s.id_enseignement
        LEFT JOIN EnseignementGroupes eg ON eg.id_enseignement = e.id_enseignement
        JOIN CoursComposantes c ON c.id_composante IN (e.id_composante, eg.id_composante_origine)
        JOIN ModulesEvaluation m ON m.id_cours = c.id_cours
        WHERE s.id_user = u.id_user AND s.statut_service <> 'refuse' AND e.id_periode = $periode
          AND m.id_maquette = (
              SELECT id_maquette FROM MaquettesEvaluation
              WHERE id_contexte = $contexte ORDER BY version DESC LIMIT 1
          )
    ) AS enseigne_dans_le_semestre`;

export async function listerCandidats(user, id, query) {
    const { usage } = query;
    if (usage !== "mandat" && usage !== "jury") throw invalide("Choisissez un usage de recherche valide.");
    const mandat = usage === "mandat";
    const contexte = await lireContexte(user, mandat ? "notes.mandats.gerer" : "notes.jury.designer", id);
    const q = texte(query.q, 255);
    if ([...q].length < 2) throw invalide("Saisissez au moins deux caractères pour rechercher un nom.");

    const { page, limite, offset } = pagination(query);
    const bind = { q };
    if (!mandat) {
        const filiere = await Filiere.findByPk(contexte.id_filiere, { attributes: ["cycle"], logging: false });
        Object.assign(bind, { filiere: contexte.id_filiere, niveau: contexte.niveau, cycle: filiere?.cycle ?? null });
    }
    const filtre = `
        FROM Users u
        WHERE u.actif = 1
          AND (LOCATE($q, CONCAT_WS(' ', u.prenom, u.nom)) > 0 OR LOCATE($q, CONCAT_WS(' ', u.nom, u.prenom)) > 0)
          AND EXISTS (
              SELECT 1 FROM RolesComptes r
              WHERE r.id_user = u.id_user AND (r.fin_le IS NULL OR r.fin_le > CURRENT_TIMESTAMP)
                AND ${mandat ? ROLES_MANDAT : ROLES_JURY}
          )`;
    const selection = mandat ? ", " + ENSEIGNE_DANS_LE_SEMESTRE : "";
    const ordre = mandat ? "enseigne_dans_le_semestre DESC, " : "";
    const paginationBind = {
        ...bind, limite, offset, ...(mandat && { periode: contexte.id_periode, contexte: id }),
    };
    const [lignes, [compte]] = await Promise.all([
        requete(
            `SELECT u.id_user, u.prenom, u.nom${selection} ${filtre}
             ORDER BY ${ordre}u.nom, u.prenom, u.id_user LIMIT $limite OFFSET $offset`,
            { bind: paginationBind, type: QueryTypes.SELECT, logging: false },
        ),
        requete(`SELECT COUNT(*) AS total ${filtre}`, { bind, type: QueryTypes.SELECT, logging: false }),
    ]);
    const candidats = mandat ? lignes.map(({ enseigne_dans_le_semestre, ...personne }) =>
        ({ ...personne, enseigne_dans_le_semestre: Boolean(Number(enseigne_dans_le_semestre)) })) : lignes;
    return { candidats, total: Number(compte.total), page, limite };
}
