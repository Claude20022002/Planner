// Rôle : vérifier la règle « à créer, déjà déclaré, contraire », une ligne par ligne du tableau du plan (MOB-23, § 4.3).
import { A_CREER, comparerDeclaration, CONTRAIRE, DEJA } from "../../../shared/disponibilites.js";

const dispo = (date_debut, date_fin, preference = "neutre") => ({ disponible: true, preference, date_debut, date_fin });
const absent = (date_debut, date_fin, raison_indisponibilite = null) => ({ disponible: false, preference: "neutre", raison_indisponibilite, date_debut, date_fin });
const SEMESTRE = ["2027-01-04", "2027-06-30"];
const SEMAINE = ["2027-02-01", "2027-02-05"];

test.each([
    ["même état, même vœu, toute la période", dispo(...SEMESTRE), dispo(...SEMESTRE), DEJA],
    ["même état, même vœu, période plus large", dispo(...SEMAINE), dispo(...SEMESTRE), DEJA],
    ["même état, une partie seulement", dispo(...SEMESTRE), dispo(...SEMAINE), A_CREER],
    ["même état, un jour manque au bord", dispo(...SEMESTRE), dispo("2027-01-05", "2027-06-30"), A_CREER],
    ["même indisponibilité, autre raison", absent(...SEMAINE, "jury"), absent(...SEMESTRE, "voyage"), DEJA],
    ["autre vœu, dates qui se croisent d'un jour", dispo("2027-01-04", "2027-02-01", "prefere"), dispo(...SEMAINE), CONTRAIRE],
    ["autre vœu, dates qui se suivent", dispo("2027-01-04", "2027-01-31", "prefere"), dispo(...SEMAINE), A_CREER],
    ["disponible, mais absent toute la période", dispo(...SEMAINE), absent(...SEMESTRE), CONTRAIRE],
    ["disponible, mêmes dates que l'absence", dispo(...SEMAINE), absent(...SEMAINE), CONTRAIRE],
    ["disponible, absent quelques jours", dispo(...SEMESTRE), absent(...SEMAINE), A_CREER],
    ["absent une semaine d'un semestre disponible", absent(...SEMAINE), dispo(...SEMESTRE), A_CREER],
    ["absent sur toute une disponibilité", absent(...SEMESTRE), dispo(...SEMAINE), CONTRAIRE],
    ["absent aux mêmes dates qu'une disponibilité", absent(...SEMAINE), dispo(...SEMAINE), CONTRAIRE],
    ["absent à cheval sur le début", absent("2027-01-01", "2027-02-01"), dispo(...SEMAINE), A_CREER],
    ["absent à cheval sur la fin", absent("2027-02-05", "2027-02-12"), dispo(...SEMAINE), A_CREER],
    ["dates sans rapport", absent("2027-05-01", "2027-05-02"), dispo(...SEMAINE), A_CREER],
])("%s", (_nom, nouvelle, existante, attendu) => {
    const { resultat, existante: montree } = comparerDeclaration(nouvelle, [existante]);
    expect(resultat).toBe(attendu);
    expect(montree).toBe(attendu === A_CREER ? null : existante);
});

test("plusieurs déclarations : le contraire l'emporte, puis le déjà déclaré", () => {
    const meme = dispo(...SEMESTRE);
    const autreVoeu = dispo(...SEMAINE, "eviter");
    expect(comparerDeclaration(dispo(...SEMESTRE), [meme, autreVoeu])).toEqual({ resultat: CONTRAIRE, existante: autreVoeu });
    expect(comparerDeclaration(dispo(...SEMESTRE), [absent(...SEMAINE), meme])).toEqual({ resultat: DEJA, existante: meme });
    expect(comparerDeclaration(meme, [])).toEqual({ resultat: A_CREER, existante: null });
    expect(comparerDeclaration(meme, undefined).resultat).toBe(A_CREER);
});
