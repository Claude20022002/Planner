// Le journal des dépôts masque le nom du fichier sur les seules routes concernées.
import { urlMasquee } from "../../middleware/loggerMiddleware.js";

test("le nom en query est masqué sur une route de dépôt", () => {
    expect(urlMasquee("/api/devoirs/12/copie?nom=fiche%20de%20cours.pdf&mode=direct"))
        .toBe("/api/devoirs/12/copie?nom=***&mode=direct");
});

test("hors dépôt, le paramètre nom garde sa valeur", () => {
    expect(urlMasquee("/api/cours?nom=Botanique")).toBe("/api/cours?nom=Botanique");
});

test("un nom de fichier d'événement n'apparaît pas dans le journal HTTP", () => {
    expect(urlMasquee("/api/evenements/12/fichiers/1/?n%6fm=fiche.pdf")).toBe("/api/evenements/12/fichiers/1/");
});
