// Vérifie la forme des colonnes lues par les imports de personnes.
const CHAMPS_TEXTE = ["nom", "prenom", "email"];
const CHAMPS_COMMUNS = ["telephone", "password"];
const CHAMPS_PAR_FAMILLE = {
    enseignant: ["specialite", "departement", "grade", "bureau", "statut", "entreprise", "service_annuel_heures", "max_heures_semaine"],
    etudiant: ["identifiant", "numero_etudiant", "niveau", "id_groupe", "date_inscription"],
};

// L'import de comptes accepte les colonnes des deux familles, à plat ou dans « profil »
CHAMPS_PAR_FAMILLE.compte = [...new Set([...CHAMPS_PAR_FAMILLE.enseignant, ...CHAMPS_PAR_FAMILLE.etudiant, "role"])];

const texteOuVide = (valeur) => valeur == null || typeof valeur === "string";
const cellule = (valeur) => texteOuVide(valeur) || Number.isFinite(valeur);

const estObjet = (valeur) => valeur !== null && typeof valeur === "object" && !Array.isArray(valeur);
const profilLisible = (profil) => profil == null || (estObjet(profil) && Object.values(profil).every(cellule));

export const formeLigneImportPersonne = (ligne, famille) =>
    estObjet(ligne)
    && (famille !== "compte" || profilLisible(ligne.profil))
    && CHAMPS_TEXTE.every((champ) => texteOuVide(ligne[champ]))
    && [...CHAMPS_COMMUNS, ...CHAMPS_PAR_FAMILLE[famille]].every((champ) => cellule(ligne[champ]))
    && (cellule(ligne.actif) || typeof ligne.actif === "boolean");

export const libelleCelluleImport = (valeur) =>
    cellule(valeur) ? String(valeur ?? "").trim() || "N/A" : "N/A";
