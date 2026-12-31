// Résume une erreur pour le journal du serveur sans recopier ce qu'une personne a saisi.
const LIEU = /^\s+at .+:\d+:\d+\)?$/;
const mot = (valeur) => (typeof valeur === "string" ? valeur.replace(/[^\w.-]/g, "").slice(0, 60) : "");

/**
 * Nom, code et trois premiers appels de la pile. Le message, la requête SQL et ses paramètres sont
 * laissés de côté : une erreur de la base y répète le nom, l'adresse et l'empreinte du mot de passe.
 */
export const resumeErreur = (erreur) => {
    const nom = mot(erreur?.name) || "Erreur";
    const code = mot(erreur?.original?.code ?? erreur?.code);
    const message = String(erreur?.message ?? "");
    const pile = typeof erreur?.stack === "string" ? erreur.stack.replace(message, () => "") : "";
    const lieux = pile.split(/\r?\n/).filter((ligne) => LIEU.test(ligne)).slice(0, 3).map((ligne) => ligne.trim());
    // Le résumé tient sur une ligne : une erreur ne peut pas en ajouter une au journal
    return [nom, code && `(${code})`, ...lieux].filter(Boolean).join(" ").replace(/\n|\r/g, "");
};
