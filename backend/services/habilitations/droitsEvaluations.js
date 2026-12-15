// Droits des évaluations du supérieur, visés pour VSC-08.
const lire = (...roles) => ({ roles, ecriture: false });
const ecrire = (...roles) => ({ roles, ecriture: true });
const PED = "resp_pedagogique";
const SCO = "scolarite";
const DIR = "direction";
const CORRECTEURS = ["enseignant", "intervenant"];

export const DROITS_EVALUATIONS = {
    "notes.maquette.ecrire": ecrire(PED),
    "notes.effectif.ecrire": ecrire(SCO),
    "notes.mandats.gerer": ecrire(PED),
    "notes.saisie.ouvrir": ecrire(PED),
    "notes.saisie.verrouiller": ecrire(PED),
    "notes.saisir": ecrire(...CORRECTEURS),
    "notes.remettre": ecrire(...CORRECTEURS),
    "notes.lire.gestion": lire(SCO, DIR, PED),
    "notes.correction.ouvrir": ecrire(SCO),
    "notes.releve.delivrer": ecrire(SCO),
    "notes.jury.designer": ecrire(DIR),
    "notes.jury.deliberer": ecrire(DIR, PED),
    "notes.jury.publier": ecrire(DIR, PED),
    "notes.lire.siennes": lire("etudiant"),
};
