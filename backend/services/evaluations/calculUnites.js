// Agrège les matières suivies par unité, puis les unités du semestre, sans arrondi intermédiaire.
import { alerteSeuil, margeSeuil } from "./alertesSeuil.js";
import { borne, calculerCompensation, calculerModule, lireRegles } from "./calcul.js";
import { afficherCredits, afficherMoyenne, ajouter, comparer, lireDecimal, moyennePonderee, zero } from "./decimaux.js";

function calculerUnite(unite, matieres, regles) {
    const moyenne = matieres.every((matiere) => matiere.moyenne) ? moyennePonderee(matieres, "moyenne") : null;
    const compensation = moyenne && regles.compensation ? calculerCompensation(matieres, regles.compensation) : null;
    const lignes = matieres.map((matiere) => {
        const { id_module, libelle, motif } = matiere;
        if (motif) return { id_module, libelle, etat: "incomplet", moyenne: null, credits_acquis: "0", motif };
        const directe = comparer(matiere.moyenne, regles.seuilModule) >= 0;
        const compensee = compensation?.modulesCompensables.has(matiere);
        return {
            id_module, libelle, etat: directe || compensee ? "valide" : "non_valide",
            moyenne: afficherMoyenne(matiere.moyenne), credits_acquis: "0",
            motif: directe ? "seuil" : compensee ? "compensation" : "sous_seuil",
        };
    });
    const validee = moyenne && comparer(moyenne, regles.seuilUnite) >= 0 && lignes.every(({ etat }) => etat === "valide");
    const creditsAcquis = validee ? lireDecimal(unite.credits) : zero;
    return {
        moyenne, compensation, creditsAcquis, coefficient: lireDecimal(unite.coefficient), lignes,
        vue: {
            id_unite: unite.id_unite, libelle: unite.libelle, credits: unite.credits,
            moyenne: moyenne ? afficherMoyenne(moyenne) : null, credits_acquis: afficherCredits(creditsAcquis),
            etat: moyenne ? (validee ? "valide" : "non_valide") : "incomplet",
            matieres: lignes.map(({ id_module }) => id_module),
        },
    };
}

function alertesUnite(matieres, unite, configuration, seuilModule) {
    const marge = margeSeuil(configuration.echelle);
    const { id_unite } = unite.vue;
    const alertes = matieres.flatMap(({ moyenne, id_module }) => moyenne
        ? alerteSeuil(moyenne, configuration.seuil_module, marge, "matiere", { id_unite, id_module }) : []);
    if (unite.moyenne) alertes.push(...alerteSeuil(unite.moyenne, configuration.seuil_unite, marge, "unite", { id_unite }));
    if (unite.compensation?.moyenne) {
        const { seuil, plancher } = configuration.compensation;
        alertes.push(...alerteSeuil(unite.compensation.moyenne, seuil, marge, "compensation", { id_unite }));
        for (const { moyenne, id_module } of unite.compensation.perimetre) {
            if (comparer(moyenne, seuilModule) < 0) {
                alertes.push(...alerteSeuil(moyenne, plancher, marge, "plancher", { id_unite, id_module }));
            }
        }
    }
    return alertes;
}

export function calculerSemestreUnites(modules, unites, configuration, { avecAlertes = false } = {}) {
    const regles = lireRegles(configuration);
    regles.seuilUnite = borne(configuration.seuil_unite, regles.echelle, "Seuil d'unité");
    const parUnite = new Map();
    for (const module of modules) {
        if (!parUnite.has(module.id_unite)) parUnite.set(module.id_unite, []);
        parUnite.get(module.id_unite).push({ ...calculerModule(module, regles.echelle), libelle: module.libelle });
    }
    const resultats = unites.filter(({ id_unite }) => parUnite.has(id_unite)).map((unite) => {
        const matieres = parUnite.get(unite.id_unite);
        const resultat = calculerUnite(unite, matieres, regles);
        return { ...resultat, ...(avecAlertes && { alertes: alertesUnite(matieres, resultat, configuration, regles.seuilModule) }) };
    });
    const moyenne = resultats.every((unite) => unite.moyenne) ? moyennePonderee(resultats, "moyenne") : null;
    const credits = resultats.reduce((total, unite) => ajouter(total, unite.creditsAcquis), zero);
    return {
        etat: moyenne ? "complet" : "incomplet",
        moyenne_semestre: moyenne ? afficherMoyenne(moyenne) : null,
        credits_acquis: afficherCredits(credits),
        lignes_modules: resultats.flatMap(({ lignes }) => lignes),
        lignes_unites: resultats.map(({ vue }) => vue),
        ...(avecAlertes && { alertes_seuil: resultats.flatMap(({ alertes }) => alertes) }),
    };
}
