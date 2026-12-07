import { Campus, Salle } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { RESERVABLE_PAR, TYPES_SALLE, normaliserTypeSalle } from "../../config/referentiel.js";
import { lireParametre } from "./referentiel.js";
import { normaliserEquipements, problemesMarge } from "./controleChampsSalle.js";

/**
 * Règles métier des salles sorties de `controllers/salleController.js` (QUA-02) : l'import
 * d'inventaire, l'unicité du nom et le défaut d'examen. Le contrôleur ne garde que la lecture
 * de la requête et la réponse.
 */

/** Capacité d'examen par défaut : part réglable de la capacité. */
export const capaciteExamenParDefaut = async (capacite) =>
    Math.floor(Number(capacite) * (await lireParametre("ratio_capacite_examen")));

/** Nom déjà pris par une autre salle ; `unscoped` pour voir au-delà du filtre éventuel. */
export const nomDejaPris = async (nom, idSalleExclue = null) => {
    const existante = await Salle.unscoped().findOne({ where: { nom_salle: nom } });
    return existante && existante.id_salle !== idSalleExclue;
};

/**
 * Import de l'inventaire des salles (lignes déjà lues du CSV par le frontend).
 * Colonnes : nom_salle, type_salle, capacite, campus (code G/ST ou nom), etage,
 * equipements (« a, b »), capacite_examen, reservable_par.
 * Tout ou rien : la moindre ligne invalide annule l'import et toutes les erreurs sont listées.
 * Une salle déjà connue (même nom) est mise à jour, les autres sont créées.
 *
 * Rend `{ refus }` pour une demande hors bornes, `{ erreurs }` si des lignes sont invalides,
 * sinon `{ crees, misesAJour }`.
 */
export const importerSalles = async (lignes) => {
    if (!Array.isArray(lignes) || lignes.length === 0) {
        return { refus: "Aucune ligne à importer (champ salles)" };
    }
    if (lignes.length > 1000) {
        return { refus: "1000 salles au maximum par import" };
    }

    const campus = await Campus.findAll();
    const trouverCampus = (valeur) => {
        const cle = String(valeur ?? "").trim().toLowerCase();
        return campus.find((c) => c.code.toLowerCase() === cle || c.nom.toLowerCase() === cle);
    };
    const ratio = await lireParametre("ratio_capacite_examen");

    const erreurs = [];
    const nomsVus = new Set();
    const preparees = lignes.map((ligne, index) => {
        const numero = index + 2; // ligne 1 = en-têtes du CSV
        const problemes = [];
        const nom = String(ligne.nom_salle ?? "").trim();
        const type = normaliserTypeSalle(ligne.type_salle);
        const capacite = Number(ligne.capacite);
        const campusLigne = trouverCampus(ligne.campus ?? ligne.code_campus ?? ligne.batiment);
        const etage = ligne.etage === undefined || ligne.etage === "" ? null : Number(ligne.etage);
        const capaciteExamen =
            ligne.capacite_examen === undefined || ligne.capacite_examen === "" ? null : Number(ligne.capacite_examen);
        const reservablePar = ligne.reservable_par ? String(ligne.reservable_par).trim() : "admin";

        if (!nom) problemes.push("nom_salle manquant");
        else if (nomsVus.has(nom.toLowerCase())) problemes.push(`salle « ${nom} » en double dans le fichier`);
        nomsVus.add(nom.toLowerCase());
        if (!TYPES_SALLE.includes(type)) problemes.push(`type_salle « ${ligne.type_salle ?? ""} » inconnu`);
        if (!Number.isInteger(capacite) || capacite < 1) problemes.push("capacite doit être un entier positif");
        if (!campusLigne) problemes.push(`campus « ${ligne.campus ?? ligne.batiment ?? ""} » inconnu`);
        if (etage !== null && !Number.isInteger(etage)) problemes.push("etage doit être un entier");
        if (capaciteExamen !== null && (!Number.isInteger(capaciteExamen) || capaciteExamen < 0 || capaciteExamen > capacite)) {
            problemes.push("capacite_examen doit être un entier entre 0 et la capacité");
        }
        if (!RESERVABLE_PAR.includes(reservablePar)) problemes.push("reservable_par doit valoir admin ou enseignants");
        const marge = problemesMarge(ligne);
        problemes.push(...marge.problemes);

        if (problemes.length) erreurs.push({ ligne: numero, nom_salle: nom || null, erreurs: problemes });

        return {
            nom_salle: nom,
            type_salle: type,
            capacite,
            id_campus: campusLigne?.id_campus,
            etage,
            equipements: normaliserEquipements(ligne.equipements) ?? [],
            capacite_examen: capaciteExamen ?? Math.floor(capacite * ratio),
            reservable_par: reservablePar,
            disponible: ligne.disponible === undefined ? true : !["false", "0", "non", false, 0].includes(ligne.disponible),
            ...marge.data,
        };
    });

    if (erreurs.length) {
        return { erreurs };
    }

    let crees = 0;
    let misesAJour = 0;
    await enTransaction(async (transaction) => {
        for (const data of preparees) {
            const existante = await Salle.unscoped().findOne({ where: { nom_salle: data.nom_salle }, transaction });
            if (existante) {
                await existante.update(data, { transaction });
                misesAJour += 1;
            } else {
                await Salle.create(data, { transaction });
                crees += 1;
            }
        }
    });

    return { crees, misesAJour };
};
