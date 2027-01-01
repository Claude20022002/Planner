import gestionFr from './referentiel.fr.js';
import filieresFr from './referentiel/filieres.fr.js';
import groupesFr from './referentiel/groupes.fr.js';
import modulesFr from './referentiel/modules.fr.js';
import enseignementsFr from './referentiel/enseignements.fr.js';
import sallesFr from './ressources/salles.fr.js';
import campusFr from './ressources/campus.fr.js';
import creneauxFr from './ressources/creneaux.fr.js';
import calendrierFr from './ressources/calendrier.fr.js';
import { fr as fichiersEvenementFr, en as fichiersEvenementEn, ar as fichiersEvenementAr } from './ressources/fichiersEvenement.js';
import horairesFr from './ressources/horaires.fr.js';
import gestionEn from './referentiel.en.js';
import filieresEn from './referentiel/filieres.en.js';
import groupesEn from './referentiel/groupes.en.js';
import modulesEn from './referentiel/modules.en.js';
import enseignementsEn from './referentiel/enseignements.en.js';
import sallesEn from './ressources/salles.en.js';
import campusEn from './ressources/campus.en.js';
import creneauxEn from './ressources/creneaux.en.js';
import calendrierEn from './ressources/calendrier.en.js';
import horairesEn from './ressources/horaires.en.js';
import personnesFr from './personnes.fr.js';
import personnesEn from './personnes.en.js';
import questionsClasseFr from './questionsClasse.fr.js';
import questionsClasseEn from './questionsClasse.en.js';
import questionsClasseAr from './questionsClasse.ar.js';
import avisStageFr from './avisStage.fr.js';
import avisStageEn from './avisStage.en.js';
import avisStageAr from './avisStage.ar.js';
import convocationsFr from './convocations.fr.js';
import convocationsEn from './convocations.en.js';
import convocationsAr from './convocations.ar.js';
import studioPlanificationFr from './studioPlanification.fr.js';
import studioPlanificationEn from './studioPlanification.en.js';
import studioPlanificationAr from './studioPlanification.ar.js';
import explicationsFr from './planification/explications.fr.js';
import explicationsEn from './planification/explications.en.js';
import explicationsAr from './planification/explications.ar.js';
import annuaireFr from './annuaire.fr.js';
import annuaireEn from './annuaire.en.js';
import annuaireAr from './annuaire.ar.js';
import conventionsFr from './conventions.fr.js';
import conventionsEn from './conventions.en.js';
import conventionsAr from './conventions.ar.js';
import suiviStageFr from './suiviStage.fr.js';
import suiviStageEn from './suiviStage.en.js';
import suiviStageAr from './suiviStage.ar.js';
import monStageFr from './monStage.fr.js';
import monStageEn from './monStage.en.js';
import monStageAr from './monStage.ar.js';
import attenteGenerationFr from './attenteGeneration.fr.js';
import attenteGenerationEn from './attenteGeneration.en.js';
import attenteGenerationAr from './attenteGeneration.ar.js';
import { fr as liensFr, en as liensEn, ar as liensAr } from './liensEcole.js';
import { fr as signaturesFr, en as signaturesEn, ar as signaturesAr } from './signaturesAnnonce.js';
import { LANGUES_ECRITES, directionDe } from './langues.js';
/**
 * Internationalisation FR / EN.
 * Le français est la langue par défaut (langue d'enseignement des écoles visées) ;
 * le choix de l'utilisateur est mémorisé et appliqué à <html lang>.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './fr.js';
import applicationsFr from './applications.fr.js';
import applicationsEn from './applications.en.js';
import applicationsAr from './applications.ar.js';
import projetsFiliereFr from './projetsFiliere.fr.js';
import projetsFiliereEn from './projetsFiliere.en.js';
import projetsFiliereAr from './projetsFiliere.ar.js';
import evaluationsFr from './evaluations.fr.js';
import evaluationsEn from './evaluations.en.js';
import evaluationsAr from './evaluations.ar.js';
import en from './en.js';
import studioFr from './studio.fr.js';
import studioEn from './studio.en.js';
import studioAr from './studio.ar.js';
import questionnairesFr from './questionnaires.fr.js';
import questionnairesEn from './questionnaires.en.js';
import questionnairesAr from './questionnaires.ar.js';
import sessionsJeuFr from './sessionsJeu.fr.js';
import sessionsJeuEn from './sessionsJeu.en.js';
import directFr from './direct.fr.js';
import directEn from './direct.en.js';
import etablissementFr from './etablissement.fr.js';
import etablissementEn from './etablissement.en.js';
import tableauDeBordFr from './tableauDeBord.fr.js';
import tableauDeBordEn from './tableauDeBord.en.js';
import devoirsFichierFr from './devoirsFichier.fr.js';
import devoirsFichierEn from './devoirsFichier.en.js';
import depotSupportsFr from './depotSupports.fr.js';
import depotSupportsEn from './depotSupports.en.js';
import depotSupportsAr from './depotSupports.ar.js';
import coursEtudiantFr from './coursEtudiant.fr.js';
import coursEtudiantEn from './coursEtudiant.en.js';
import coursEtudiantAr from './coursEtudiant.ar.js';
import natureDevoirFr from './natureDevoir.fr.js';
import natureDevoirEn from './natureDevoir.en.js';
import natureDevoirAr from './natureDevoir.ar.js';
import pointsAVerifierFr from './pointsAVerifier.fr.js';
import pointsAVerifierEn from './pointsAVerifier.en.js';
import pointsAVerifierAr from './pointsAVerifier.ar.js';
import justificatifsFr from './justificatifs.fr.js';
import justificatifsEn from './justificatifs.en.js';
import ficheEnseignantFr from './ficheEnseignant.fr.js';
import ficheEnseignantEn from './ficheEnseignant.en.js';
import ficheEnseignantAr from './ficheEnseignant.ar.js';
import justificatifsAr from './justificatifs.ar.js';
import publicationSeanceFr from './publicationSeance.fr.js';
import publicationSeanceEn from './publicationSeance.en.js';
import publicationSeanceAr from './publicationSeance.ar.js';
import offresStageFr from './offresStage.fr.js';
import offresStageEn from './offresStage.en.js';
import documentsFr from './documents.fr.js';
import documentsEn from './documents.en.js';
import documentsAr from './documents.ar.js';
import notifsAr from './notifs.ar.js';
import rolesFr from './ressources/roles.fr.js';
import rolesEn from './ressources/roles.en.js';
import { fr as appelHorsLigneFr, en as appelHorsLigneEn } from './appelHorsLigne.js';
import { fr as simulationsFr, en as simulationsEn } from '../../../shared/simulations/i18n.js';

export const LANGUAGES = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
];

const STORAGE_KEY = 'hp.lang';

const readStoredLanguage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    // Une langue écrite peut être forcée (relecture RTL de l'arabe) sans figurer dans le sélecteur
    if (stored && LANGUES_ECRITES.includes(stored)) return stored;
  } catch {
    // Stockage indisponible (navigation privée) : on garde la langue par défaut
  }
  return 'fr';
};

i18n.use(initReactI18next).init({
  // Studio quiz, sessions de jeu, identité de l'école, simulations : textes dans leurs propres fichiers, sous leur clé
  resources: {
    fr: {
        translation: {
            ...fr,
            fichiersEvenement: fichiersEvenementFr,
            liensEcole: liensFr,
            signaturesAnnonce: signaturesFr,
            gestion: {
                ...gestionFr,
                filieres: filieresFr,
                groupes: groupesFr,
                modules: modulesFr,
                enseignements: enseignementsFr,
                salles: sallesFr,
                campus: campusFr,
                creneaux: creneauxFr,
                calendrier: calendrierFr,
                horaires: horairesFr,
            },
            personnes: personnesFr,
            applications: { ...applicationsFr, projets: projetsFiliereFr },
            projetsFiliere: projetsFiliereFr,
            evaluations: evaluationsFr,
            studio: studioFr,
            questionnaires: questionnairesFr,
            sessionsJeu: sessionsJeuFr,
            direct: directFr,
            etablissement: etablissementFr,
            tableauDeBord: tableauDeBordFr,
            devoirsFichier: devoirsFichierFr,
            depotSupports: depotSupportsFr,
            natureDevoir: natureDevoirFr,
            pointsAVerifier: pointsAVerifierFr,
            coursEtudiant: coursEtudiantFr,
            justificatifs: justificatifsFr,
            ficheEnseignant: ficheEnseignantFr,
            publicationSeance: publicationSeanceFr,
            appelHorsLigne: appelHorsLigneFr,
            offresStage: offresStageFr,
            simulations: simulationsFr,
            questionsClasse: questionsClasseFr,
            avisStage: avisStageFr,
            convocations: convocationsFr,
            studioPlanification: studioPlanificationFr,
            planification: { explications: explicationsFr },
            annuaire: annuaireFr,
            conventions: conventionsFr,
            documents: documentsFr,
            suiviStage: suiviStageFr,
            monStage: monStageFr,
            attenteGeneration: attenteGenerationFr,
            // Les treize rôles (ADM-01) complètent les trois valeurs de compatibilité de fr.js
            roles: { ...fr.roles, ...rolesFr },
        },
    },
    en: {
        translation: {
            ...en,
            fichiersEvenement: fichiersEvenementEn,
            liensEcole: liensEn,
            signaturesAnnonce: signaturesEn,
            gestion: {
                ...gestionEn,
                filieres: filieresEn,
                groupes: groupesEn,
                modules: modulesEn,
                enseignements: enseignementsEn,
                salles: sallesEn,
                campus: campusEn,
                creneaux: creneauxEn,
                calendrier: calendrierEn,
                horaires: horairesEn,
            },
            personnes: personnesEn,
            applications: { ...applicationsEn, projets: projetsFiliereEn },
            projetsFiliere: projetsFiliereEn,
            evaluations: evaluationsEn,
            studio: studioEn,
            questionnaires: questionnairesEn,
            sessionsJeu: sessionsJeuEn,
            direct: directEn,
            etablissement: etablissementEn,
            tableauDeBord: tableauDeBordEn,
            devoirsFichier: devoirsFichierEn,
            depotSupports: depotSupportsEn,
            natureDevoir: natureDevoirEn,
            pointsAVerifier: pointsAVerifierEn,
            coursEtudiant: coursEtudiantEn,
            justificatifs: justificatifsEn,
            ficheEnseignant: ficheEnseignantEn,
            publicationSeance: publicationSeanceEn,
            appelHorsLigne: appelHorsLigneEn,
            offresStage: offresStageEn,
            simulations: simulationsEn,
            questionsClasse: questionsClasseEn,
            avisStage: avisStageEn,
            convocations: convocationsEn,
            studioPlanification: studioPlanificationEn,
            planification: { explications: explicationsEn },
            annuaire: annuaireEn,
            conventions: conventionsEn,
            documents: documentsEn,
            suiviStage: suiviStageEn,
            monStage: monStageEn,
            attenteGeneration: attenteGenerationEn,
            roles: { ...en.roles, ...rolesEn },
        },
    },
    // L'arabe n'est pas encore proposé au choix (LANGUAGES) : les écrans de STA-03 et de STA-02 sont
    // écrits pour lui (propriétés logiques, dir="auto"), et les autres écrans restent en français par
    // le repli de i18next. Il se force par `hp.lang` pour la relecture RTL ; le jour où l'interface
    // entière est traduite, il suffit de l'ajouter à LANGUAGES.
    ar: {
        translation: {
            fichiersEvenement: fichiersEvenementAr,
            liensEcole: liensAr,
            signaturesAnnonce: signaturesAr,
            applications: { ...applicationsAr, projets: projetsFiliereAr },
            projetsFiliere: projetsFiliereAr,
            evaluations: evaluationsAr,
            questionsClasse: questionsClasseAr,
            coursEtudiant: coursEtudiantAr,
            natureDevoir: natureDevoirAr,
            pointsAVerifier: pointsAVerifierAr,
            justificatifs: justificatifsAr,
            ficheEnseignant: ficheEnseignantAr,
            publicationSeance: publicationSeanceAr,
            avisStage: avisStageAr,
            convocations: convocationsAr,
            studioPlanification: studioPlanificationAr,
            planification: { explications: explicationsAr },
            annuaire: annuaireAr,
            conventions: conventionsAr,
            suiviStage: suiviStageAr,
            monStage: monStageAr,
            attenteGeneration: attenteGenerationAr,
            documents: documentsAr,
            depotSupports: depotSupportsAr,
            studio: studioAr,
            questionnaires: questionnairesAr,
            notifs: notifsAr,
        },
    },
  },
  lng: readStoredLanguage(),
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

const applyHtmlLang = (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
    // L'arabe passe la page entière en droite à gauche : la mise en page suit `dir` (RI-42)
    document.documentElement.dir = directionDe(lng);
  }
};
applyHtmlLang(i18n.language);

i18n.on('languageChanged', (lng) => {
  applyHtmlLang(lng);
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Préférence non mémorisée : sans conséquence
  }
});

export default i18n;
