/**
 * Annuaire fictif pour les tests de l'assistant de planification (IAG-02, étape 1) : des noms
 * inventés, dont des homonymes et des accents, pour éprouver le détecteur et les repères.
 */
export const ANNUAIRE = {
    enseignants: [
        { id_user: 11, prenom: "Hélène", nom: "Valmont" },
        { id_user: 12, prenom: "Karim", nom: "Ouazzane" },
        { id_user: 13, prenom: "Sofia", nom: "Lambrecht" },
        { id_user: 14, prenom: "Paul", nom: "Lambrecht" },
        { id_user: 15, prenom: "Nadia", nom: "Ferrandi" },
    ],
    etudiants: [
        { prenom: "Yanis", nom: "Belkacemi", identifiant: "yanis.belkacemi", numero: "ETU-2034-1842" },
        { prenom: "Léa", nom: "Duchâtel", identifiant: "lduchatel", numero: "ETU-2034-0007" },
        { prenom: "Omar", nom: "Ferrandi", identifiant: "o.ferrandi", numero: "ETU-2034-0311" }, // même nom qu'une enseignante
        { prenom: "Inès", nom: "Ko", identifiant: "ines.ko", numero: "ETU-2034-0412" }, // nom très court
        { prenom: "Chloé", nom: "Dupont-Martin", identifiant: "c.dupontmartin", numero: "ETU-2034-0520" }, // nom composé
        { prenom: "Rayan", nom: "El Amrani", identifiant: "relamrani", numero: "ETU-2034-0633" }, // nom en deux mots
    ],
    groupes: [
        { id_groupe: 21, nom_groupe: "L2 Info TD1" },
        { id_groupe: 22, nom_groupe: "L2 Info TD2" },
        { id_groupe: 31, nom_groupe: "TP A" },
        { id_groupe: 32, nom_groupe: "TP A" }, // même nom dans deux filières
    ],
    filieres: [{ id_filiere: 1, code_filiere: "INFO", nom_filiere: "Informatique" }],
};

/** Tous les noms de personnes de l'annuaire : aucun ne doit apparaître dans un envoi. */
export const NOMS_DE_PERSONNES = [...ANNUAIRE.enseignants, ...ANNUAIRE.etudiants].flatMap((p) => [p.prenom, p.nom]);

export const CONTEXTE = { aujourdhui: "2035-01-08", annee: { debut: "2034-09-01", fin: "2035-07-31" } };
