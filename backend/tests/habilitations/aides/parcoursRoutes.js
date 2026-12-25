/**
 * Aide du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.1) : parcourt la pile
 * d'une app Express 4 et rend chaque déclaration de route, avec son chemin complet et les gardes qui
 * la précèdent, plus les montages techniques (fonction montée sur un chemin, sans pile de routes).
 *
 * Une garde est reconnue à sa marque, posée par le test sur les fonctions de contrôle du serveur
 * (`marquer`) : aucun fichier du serveur n'est modifié. Lit les internes d'Express 4 (`_router`,
 * `regexp`, `keys`) : une montée vers Express 5 doit reprendre ce fichier.
 */

export const MARQUE = Symbol.for("planner.routesDeclarees.garde");

/** Marque une garde : nature (session, droit, soi, personnel, ancien) et droits nommés qu'elle exige. */
export const marquer = (fn, nature, droits = []) => {
    Object.defineProperty(fn, MARQUE, { value: { nature, droits }, configurable: true });
    return fn;
};

const marqueDe = (fn) => (typeof fn === "function" && fn[MARQUE]) || null;

const FIN_DE_MONTAGE = /\\\/\?\(\?=\\\/\|\$\)$/;
const PARAMETRE = /\(\?:\\\/\(\[\^\/\]\+\?\)\)(\?)?/g;
const RESTE_D_EXPRESSION = /[()[\]*+?|^$\\{}]/;

/**
 * Chemins d'un montage `use`, reconstruits depuis son expression (un par chemin s'il a été monté
 * sur une liste). Un chemin qu'on ne sait pas relire s'écrit avec la source de son expression.
 */
export const cheminsDuMontage = (couche) => {
    if (couche.regexp.fast_slash) return [""];
    const compteur = { i: 0 };
    return couche.regexp.source.split(/\|(?=\^)/).map((alternative) => {
        const chemin = alternative
            .replace(/^\^/, "")
            .replace(FIN_DE_MONTAGE, "")
            .replace(PARAMETRE, (_, optionnel) => `/:${couche.keys[compteur.i++]?.name ?? "?"}${optionnel ?? ""}`)
            .replace(/\\(.)/g, "$1");
        return RESTE_D_EXPRESSION.test(chemin.replace(/:\w+\??/g, "")) ? `«${alternative}»` : chemin;
    });
};

const cheminsDeLaRoute = (chemin) => {
    if (Array.isArray(chemin)) return chemin.flatMap(cheminsDeLaRoute);
    return [chemin instanceof RegExp ? `«${chemin.source}»` : String(chemin)];
};

const joindre = (prefixe, chemin) => prefixe + (chemin === "/" ? "" : chemin);
const propre = (chemin) => (chemin.length > 1 ? chemin.replace(/\/+$/, "") : chemin) || "/";

/** Une garde montée par `use` vaut pour la route si son expression couvre la partie du chemin sous son montage. */
const couvre = (garde, plein) => !garde.regexp || garde.regexp.test(plein.slice(garde.depuis.length) || "/");

const parcourirPile = (pile, prefixe, heritees, fichier, options, sortie) => {
    const locales = [];
    for (const couche of pile) {
        const vues = [...heritees, ...locales];
        if (couche.route) {
            const propres = couche.route.stack.map((c) => marqueDe(c.handle)).filter(Boolean);
            const finale = couche.route.stack.some((c) => !marqueDe(c.handle));
            for (const chemin of cheminsDeLaRoute(couche.route.path)) {
                const plein = joindre(prefixe, chemin);
                const gardes = [...vues.filter((g) => couvre(g, plein)).map((g) => g.marque), ...propres];
                for (const methode of Object.keys(couche.route.methods)) {
                    const m = methode === "_all" ? "ALL" : methode.toUpperCase();
                    const cle = `${m} ${propre(plein)}${finale ? "" : " (garde préalable)"}`;
                    sortie.declarations.push({ cle, methode: m, chemin: propre(plein), fichier, gardes, finale });
                }
            }
        } else if (Array.isArray(couche.handle?.stack)) {
            const sien = options.fichierDe(couche.handle) ?? fichier;
            for (const chemin of cheminsDuMontage(couche)) {
                parcourirPile(couche.handle.stack, joindre(prefixe, chemin), vues, sien, options, sortie);
            }
        } else {
            const marque = marqueDe(couche.handle);
            if (marque) {
                locales.push({ marque, regexp: couche.regexp.fast_slash ? null : couche.regexp, depuis: prefixe });
            } else if (!couche.regexp.fast_slash) {
                for (const chemin of cheminsDuMontage(couche)) {
                    const nom = couche.handle.name || "anonyme";
                    sortie.montages.push({ cle: `MONTAGE ${propre(joindre(prefixe, chemin))} ${nom}`, fichier });
                }
            }
        }
    }
};

/**
 * Inventaire d'une app : `declarations` (clé « MÉTHODE chemin », fichier, gardes, finale) et
 * `montages` (clé « MONTAGE chemin nom »). `fichierDe(routeur)` nomme le fichier d'un routeur.
 */
export const parcourirApp = (app, { fichierDe = () => null } = {}) => {
    const sortie = { declarations: [], montages: [] };
    parcourirPile(app._router?.stack ?? [], "", [], "app.js", { fichierDe }, sortie);
    return sortie;
};
