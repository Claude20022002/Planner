/**
 * Types d'un questionnaire non noté (QJE-14a). `validerQuestion` (types.js) reste le validateur
 * des quiz notés : ce fichier ne le modifie pas. Seule la politique « qje14 » est acceptée.
 */
import { LIMITES, texteBrut, validerQuestion } from "./types.js";

export const POLITIQUE_QJE14 = "qje14";
export const RAPPEL_SUJETS_INTERDITS = "Ni santé, ni religion, ni opinions politiques, ni origine, ni vie familiale.";

const TYPES_COMMUNS = ["choix_unique", "choix_multiple", "liste_deroulante", "echelle_lineaire", "grille_choix", "numerique"];
const TYPES_NOMINATIFS = ["reponse_courte", "reponse_libre"];

const echec = (raison, code) => ({ ok: false, raison, code });

const identifiant = (brut, prefixe, index) => (typeof brut?.id === "string" && /^[a-z0-9]{1,8}$/i.test(brut.id) ? brut.id : `${prefixe}${index + 1}`);

const elements = (brut, prefixe, min, max, libelle) => {
    if (!Array.isArray(brut) || brut.length < min || brut.length > max) throw new Error(`${min} à ${max} ${libelle} attendus`);
    const liste = brut.map((e, i) => {
        const texte = texteBrut(typeof e === "string" ? e : e?.texte, LIMITES.option);
        if (!texte) throw new Error(`${libelle} ${i + 1} vide ou trop long`);
        return { id: identifiant(typeof e === "string" ? null : e, prefixe, i), texte };
    });
    if (new Set(liste.map((e) => e.id)).size !== liste.length) throw new Error(`${libelle} : identifiants en double`);
    if (new Set(liste.map((e) => e.texte.toLowerCase())).size !== liste.length) throw new Error(`${libelle} : deux textes identiques`);
    return liste;
};

const options = (brut) => elements(brut, "o", LIMITES.options.min, LIMITES.options.max, "Option");

const entierEchelle = (valeur, nom) => {
    if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur < 0 || valeur > 10) throw new Error(`${nom} : un entier de 0 à 10`);
    return valeur;
};

const libelle = (valeur, nom) => {
    if (valeur === undefined || valeur === null || valeur === "") return null;
    const texte = texteBrut(String(valeur), 40);
    if (!texte) throw new Error(`${nom} : 40 caractères au plus`);
    return texte;
};

const longueurLibre = (valeur) => (Number.isInteger(valeur) && valeur >= 50 && valeur <= LIMITES.reponseLibre ? valeur : 1500);

const unite = (valeur) => {
    if (valeur === undefined || valeur === null || valeur === "") return null;
    const texte = texteBrut(String(valeur), 20);
    if (!texte) throw new Error("Unité : 20 caractères au plus");
    return texte;
};

const nombre = (v) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(",", ".")) : NaN);

/** Enveloppe commune, sans points : un questionnaire n'est pas noté. */
const enveloppe = (q) => {
    const enonce = texteBrut(q.enonce, LIMITES.enonce, { lignes: true });
    if (!enonce || enonce.length < 3) throw new Error("Énoncé manquant ou trop long");
    const explication = q.explication ? texteBrut(q.explication, LIMITES.explication, { lignes: true }) : null;
    if (q.explication && !explication) throw new Error("Explication trop longue");
    const idMedia = q.id_media === undefined || q.id_media === null || q.id_media === "" ? null : Number(q.id_media);
    if (idMedia !== null && !Number.isInteger(idMedia)) throw new Error("Média invalide");
    let extrait = null;
    if (q.extrait && (q.extrait.debut !== undefined || q.extrait.fin !== undefined)) {
        const debut = nombre(q.extrait.debut ?? 0);
        const fin = q.extrait.fin === null || q.extrait.fin === undefined || q.extrait.fin === "" ? null : nombre(q.extrait.fin);
        if (!Number.isFinite(debut) || debut < 0 || (fin !== null && (!Number.isFinite(fin) || fin <= debut))) throw new Error("Extrait : la fin doit suivre le début");
        extrait = { debut: Math.round(debut * 10) / 10, fin: fin === null ? null : Math.round(fin * 10) / 10 };
    }
    const dureeS = q.duree_s === undefined || q.duree_s === null || q.duree_s === "" ? null : Math.round(nombre(q.duree_s));
    if (dureeS !== null && (!Number.isFinite(dureeS) || dureeS < LIMITES.duree.min || dureeS > LIMITES.duree.max)) throw new Error(`Durée : de ${LIMITES.duree.min} à ${LIMITES.duree.max} secondes`);
    return { enonce, explication, id_media: idMedia, extrait, duree_s: dureeS };
};

const DONNEES = {
    choix_unique: (d) => ({ options: options(d.options) }),
    choix_multiple: (d) => ({ options: options(d.options) }),
    liste_deroulante: (d) => ({ options: options(d.options) }),
    echelle_lineaire: (d) => {
        const minimum = entierEchelle(d.minimum, "Minimum");
        const maximum = entierEchelle(d.maximum, "Maximum");
        if (minimum >= maximum) throw new Error("Le minimum doit être inférieur au maximum");
        return { minimum, maximum, libelle_min: libelle(d.libelle_min, "Libellé du minimum"), libelle_max: libelle(d.libelle_max, "Libellé du maximum") };
    },
    grille_choix: (d) => ({
        lignes: elements(d.lignes, "l", 2, 10, "Ligne"),
        colonnes: elements(d.colonnes, "c", 2, 8, "Colonne"),
    }),
    numerique: (d) => ({ unite: unite(d.unite) }),
    reponse_courte: () => ({}),
    reponse_libre: (d) => ({ longueur_max: longueurLibre(d.longueur_max) }),
};

/**
 * Valide une question selon la nature. Un quiz noté passe par `validerQuestion`, inchangé.
 * @returns {{ ok: true, question: object } | { ok: false, raison: string, code?: string }}
 */
export const validerSelonNature = (q, { nature = "quiz", anonyme = false, politique } = {}) => {
    if (politique !== POLITIQUE_QJE14) return echec("Politique de questions refusée", "TYPE_INTERDIT");
    if (nature !== "quiz" && nature !== "questionnaire") return echec("Nature : quiz ou questionnaire", "TYPE_INTERDIT");
    if (nature === "quiz") {
        if (q?.obligatoire === true) return echec("Une question de quiz noté n'est pas obligatoire : une absence vaut zéro", "OBLIGATOIRE_INTERDIT");
        return validerQuestion(q);
    }
    try {
        if (!q || typeof q !== "object") throw new Error("Question illisible");
        if (anonyme && TYPES_NOMINATIFS.includes(q.type)) return echec("Une réponse rédigée n'est pas anonyme", "TYPE_INTERDIT_EN_ANONYME");
        if (![...TYPES_COMMUNS, ...TYPES_NOMINATIFS].includes(q.type)) return echec("Ce type de question n'est pas accepté dans un questionnaire", "TYPE_INTERDIT");
        const base = enveloppe(q);
        return { ok: true, question: { type: q.type, ...base, points: 0, donnees: DONNEES[q.type](q.donnees ?? {}) } };
    } catch (erreur) {
        return { ok: false, raison: erreur.message, code: erreur.code };
    }
};

/** Version 1 tant que l'export est un quiz noté sans section ni saut ; version 2 dès qu'il emporte l'un des trois. */
export const versionDExport = ({ nature = "quiz", sections = [], questions = [] } = {}) => {
    const aSaut = questions.some((q) => q?.sauts && typeof q.sauts === "object" && Object.keys(q.sauts).length > 0);
    return nature === "questionnaire" || sections.length > 0 || aSaut ? 2 : 1;
};
