/** Décale l’horloge JavaScript du test en conservant la progression du temps réel. */
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";

const jour = process.env.JOUR_TEST_INTEGRATION;

if (jour !== undefined) {
    const DateReelle = globalThis.Date;
    const date = new DateReelle(`${jour}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== jour) {
        throw new Error("JOUR_TEST_INTEGRATION doit être une date valide au format AAAA-MM-JJ");
    }
    const decalage = aLHeureDeLEcole(jour, "12:00").getTime() - DateReelle.now();
    const maintenant = () => DateReelle.now() + decalage;

    // Les commandes Node lancées par les tests doivent lire le même jour.
    const prechargement = `--import=${import.meta.url}`;
    const options = process.env.NODE_OPTIONS?.trim() ?? "";
    if (!options.split(/\s+/).includes(prechargement)) {
        process.env.NODE_OPTIONS = [options, prechargement].filter(Boolean).join(" ");
    }

    globalThis.Date = new Proxy(DateReelle, {
        apply: () => new DateReelle(maintenant()).toString(),
        construct: (cible, argumentsDate, constructeur) =>
            Reflect.construct(cible, argumentsDate.length ? argumentsDate : [maintenant()], constructeur),
        get: (cible, propriete, recepteur) =>
            propriete === "now" ? maintenant : Reflect.get(cible, propriete, recepteur),
    });
}
