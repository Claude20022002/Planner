// Contrat des valeurs d'un lien, sans dépendre d'une base.
import { validerLien } from "../../services/bibliotheque/liens.js";
import { normaliserAdresseLien } from "../../../shared/liensBibliotheque.js";

const base = { titre: "Sciences", adresse: "https://ressources.example.test", public_vise: "tous" };

test("normalise une adresse HTTPS et conserve la description en texte brut", () => {
    expect(validerLien({ ...base, titre: " Sciences ", adresse: " HTTPS://RESSOURCES.example.test:443/?a=1 ", description: " <b>Sciences</b> " })).toEqual({
        ...base, adresse: "https://ressources.example.test/?a=1", description: "<b>Sciences</b>",
    });
});

test.each([
    "http://ressources.example.test", "//ressources.example.test", "https:/ressources.example.test",
    "https://exemple@ressources.example.test", "https://@ressources.example.test",
    "https://ressources.example.test/une page", "https://ressources.example.test/\npage",
    "https://ressources.example.test/" + "a".repeat(2048), {},
])("refuse une adresse invalide (%s)", (adresse) => {
    expect(normaliserAdresseLien(adresse)).toBeNull();
    expect(() => validerLien({ ...base, adresse })).toThrow(/HTTPS/);
});

test.each([
    { titre: "" }, { titre: "a".repeat(201) }, { titre: 123 }, { public_vise: ["tous"] },
    { description: "a".repeat(2001) }, { description: {} }, { actif: false }, { id_ecole: 1 }, { uid: "choisi" },
])("refuse un corps de création invalide", (champ) => {
    expect(() => validerLien({ ...base, ...champ })).toThrow();
});

test("bornes inclusives et modifications partielles strictes", () => {
    expect(validerLien({ ...base, titre: "a".repeat(200), description: "b".repeat(2000) }).description).toHaveLength(2000);
    expect(validerLien({ actif: false, description: null }, true)).toEqual({ actif: false, description: null });
    expect(() => validerLien({}, true)).toThrow();
    expect(() => validerLien([])).toThrow();
    expect(() => validerLien({ actif: "false" }, true)).toThrow();
});
