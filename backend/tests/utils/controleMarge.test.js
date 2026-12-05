/** Bornes des barèmes de marge et case d'activation (MOT-14). */
import { CLE_ACTIVE, CLE_PCT, CLE_PLACES, controlerCartesMarge } from "../../services/moteur/valeurs/controleMarge.js";

const pct = (valeur) => ({ cle: CLE_PCT, valeur });
const places = (valeur) => ({ cle: CLE_PLACES, valeur });
const actif = (valeur) => ({ cle: CLE_ACTIVE, valeur });

test("une carte est refusée : type inconnu, pourcentage hors bornes, place négative, vide interdit dans le pourcentage", () => {
    const refus = controlerCartesMarge([
        pct({ Atelier: 10, "Salle de cours": 101, "Salle TD": null }),
        places({ "Salle de cours": -1, Amphithéâtre: null }),
    ]);
    expect(refus.map((v) => v.code)).toEqual(["type_inconnu", "hors_bornes", "null_interdit", "hors_bornes"]);
});

test("les bornes justes passent, y compris des places vides", () => {
    expect(controlerCartesMarge([pct({ "Salle de cours": 0, "Salle TD": 100 }), places({ Amphithéâtre: null, "Salle de réunion": 0 })])).toEqual([]);
});

test("activer sans la case est refusé ; la case, ou une marge déjà active, passe", () => {
    expect(controlerCartesMarge([actif(true)]).map((v) => v.code)).toEqual(["confirmation_requise"]);
    expect(controlerCartesMarge([actif(true)], { confirmation: true })).toEqual([]);
    expect(controlerCartesMarge([actif(true), pct({ "Salle de cours": 10 })], { actifAvant: true })).toEqual([]);
});

test("désactiver ne redemande pas la case", () => {
    expect(controlerCartesMarge([actif(false)])).toEqual([]);
});
