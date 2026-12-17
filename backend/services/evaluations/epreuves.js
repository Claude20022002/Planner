// Résout les tentatives d'une épreuve sur l'échelle commune du semestre.
import { comparer, diviser, lireDecimal, multiplier, zero } from "./decimaux.js";

function lireTentative(tentative, bareme, echelle) {
    if (tentative == null) return { motif: "a_saisir" };
    const { etat, valeur } = tentative;
    if ((etat === "a_saisir" || etat === "absent") && valeur == null) return { motif: etat };
    const note = lireDecimal(valeur);
    if (etat !== "note" || !note || comparer(note, bareme) > 0) return { motif: "note_invalide" };
    return { note: diviser(multiplier(note, echelle), bareme) };
}

function retenirRattrapage(premiere, seconde, regle, echelle) {
    const type = regle?.type;
    if (type === "remplacement") return seconde;
    if (type === "meilleure_note") {
        return !premiere.note || comparer(seconde.note, premiere.note) >= 0 ? seconde : premiere;
    }
    if (type === "plafond") {
        const plafond = lireDecimal(regle.plafond);
        if (!plafond || comparer(plafond, echelle) > 0) return { motif: "rattrapage_invalide" };
        return { note: comparer(seconde.note, plafond) > 0 ? plafond : seconde.note };
    }
    return { motif: "rattrapage_invalide" };
}

export function calculerEpreuve(epreuve, echelle) {
    const coefficient = lireDecimal(epreuve.coefficient);
    if (!coefficient || comparer(coefficient, zero) <= 0) return { motif: "poids_invalide" };
    const bareme = lireDecimal(epreuve.bareme);
    if (!bareme || comparer(bareme, zero) <= 0) return { motif: "bareme_invalide" };

    const premiere = lireTentative(epreuve.premiere, bareme, echelle);
    let resultat = premiere;
    if (epreuve.rattrapage != null && (premiere.note || premiere.motif === "absent")) {
        const seconde = lireTentative(epreuve.rattrapage, bareme, echelle);
        resultat = seconde.note ? retenirRattrapage(premiere, seconde, epreuve.regle_rattrapage, echelle) : seconde;
    }
    if (epreuve.obligatoire === false && epreuve.rattrapage == null && ["a_saisir", "absent"].includes(resultat.motif)) {
        return null;
    }
    return { ...resultat, coefficient };
}
