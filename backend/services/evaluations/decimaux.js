// Arithmétique exacte pour agréger les notes et arrondir seulement à l'affichage.

function fraction(numerateur, denominateur) {
    let diviseur = denominateur;
    let reste = numerateur;
    while (reste !== 0n) {
        [diviseur, reste] = [reste, diviseur % reste];
    }
    return { numerateur: numerateur / diviseur, denominateur: denominateur / diviseur };
}

export const zero = Object.freeze({ numerateur: 0n, denominateur: 1n });

export function lireDecimal(valeur) {
    if (typeof valeur !== "string" && typeof valeur !== "number") return null;
    const parties = /^(\d+)(?:\.(\d+))?$/.exec(String(valeur));
    if (!parties) return null;
    const [, entiere, decimales = ""] = parties;
    return fraction(BigInt(entiere + decimales), 10n ** BigInt(decimales.length));
}

export function ajouter(a, b) {
    return fraction(a.numerateur * b.denominateur + b.numerateur * a.denominateur, a.denominateur * b.denominateur);
}

export function multiplier(a, b) {
    return fraction(a.numerateur * b.numerateur, a.denominateur * b.denominateur);
}

export function diviser(a, b) {
    return fraction(a.numerateur * b.denominateur, a.denominateur * b.numerateur);
}

export function comparer(a, b) {
    const ecart = a.numerateur * b.denominateur - b.numerateur * a.denominateur;
    return ecart < 0n ? -1 : Number(ecart > 0n);
}

export function moyennePonderee(lignes, champ) {
    let somme = zero;
    let poids = zero;
    for (const ligne of lignes) {
        somme = ajouter(somme, multiplier(ligne[champ], ligne.coefficient));
        poids = ajouter(poids, ligne.coefficient);
    }
    return comparer(poids, zero) > 0 ? diviser(somme, poids) : null;
}

export function afficherArrondi({ numerateur, denominateur }, decimales) {
    const facteur = 10n ** BigInt(decimales);
    const valeur = numerateur * facteur;
    const releve = 2n * (valeur % denominateur) >= denominateur;
    const arrondi = valeur / denominateur + BigInt(releve);
    return `${arrondi / facteur}.${String(arrondi % facteur).padStart(decimales, "0")}`;
}

export const afficherMoyenne = (valeur) => afficherArrondi(valeur, 2);

// Les crédits sont une somme de décimaux finis, sans division ni arrondi.
export function afficherCredits({ numerateur, denominateur }) {
    const entiere = String(numerateur / denominateur);
    let reste = numerateur % denominateur;
    let decimales = "";
    while (reste !== 0n) {
        reste *= 10n;
        decimales += String(reste / denominateur);
        reste %= denominateur;
    }
    return decimales ? `${entiere}.${decimales}` : entiere;
}
