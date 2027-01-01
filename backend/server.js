/** Démarrage de l'API, migrations et minuteries du serveur. */
import { createServer } from "node:http";
import dotenv from "dotenv";
// En premier : sans fuseau de l'école, le serveur de production refuse de démarrer (M-10)
import { FUSEAU_ECOLE } from "./config/fuseau.js";
import app from "./app.js";
import { testConnection } from "./config/db.js";
import { Users } from "./models/index.js";
import { runMigrations } from "./migrations/migrator.js";
import { marquerRealisees } from "./services/planning/suivi.js";
import { purgerJournal } from "./services/journalSecurite.js";
import { purgerCompteursDebit } from "./middleware/rateLimiterMiddleware.js";
import { purgerGenerations } from "./services/ia/quiz.js";
import { purgerStudio } from "./services/studio/iaGeneration.js";
import { demarrerRenvoiQuotidien } from "./services/calendrier/envoiEdt.js";
import { purgerAppelsHorsLigne } from "./services/presences/horsLigne.js";
import { purgerFichiersDevoirs } from "./services/devoirs/purgerFichiers.js";
import { demarrerRappelsAppel } from "./services/presences/rappelAppel.js";
import { passage, purgerJustificatifsDesEcoles, purgerOuverturesDesEcoles, purgerProjetsFiliereDesEcoles, purgerQuestionnairesDesEcoles, purgerQuestionsDesEcoles, purgerRaisonsDesEcoles, purgerRemisesStageDesEcoles, purgerSignauxDesEcoles } from "./services/taches/periodiques.js";
import { passerDesactivations } from "./services/desactivation/programmation.js";
import { resumerEnvois } from "./services/envois/resumeEnvois.js";
// En production, sans clé de sceau dédiée, aucun diplôme ne se signe : le serveur refuse de démarrer
import { verifierCleSceau } from "./services/documents/empreinte.js";
import { accorder } from "../shared/accords.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

/**
 * Seed automatique d'une base vide : uniquement en développement et sur demande explicite
 * (SEED_ON_EMPTY=true). En production, les comptes de démonstration ne doivent jamais exister.
 */
const seedIfRequested = async () => {
    if (isProduction || process.env.SEED_ON_EMPTY !== "true") return;

    const userCount = await Users.count();
    if (userCount > 0) {
        console.log(`✅ Données existantes (${userCount} utilisateurs), seed non nécessaire`);
        return;
    }

    console.log("🌱 Base vide et SEED_ON_EMPTY=true : exécution du seed de démonstration...");
    const seedModule = await import("./seed.js");
    await seedModule.default();
    console.log("✅ Seed exécuté avec succès !");
};

(async () => {
    try {
        verifierCleSceau();
        const connected = await testConnection();
        if (!connected) {
            throw new Error("Connexion à la base de données impossible");
        }

        // Le schéma ne change que par migrations versionnées (backend/migrations/) :
        // aucune table n'est créée, modifiée ou supprimée implicitement au démarrage.
        const applied = await runMigrations();
        console.log(applied.length ? `--> ${accorder(applied.length, "migration appliquée", "migrations appliquées")}` : "--> Schéma à jour");

        await seedIfRequested();
        // Ce qui part chez des tiers, et les réglages incomplets (QUA-10, EP-13)
        resumerEnvois();

        // BIB-07a : laisser au dépôt natif ses 600 s de lecture, avec une marge pour les en-têtes.
        createServer({ requestTimeout: 660_000 }, app).listen(PORT, () => {
            console.log(`--> Serveur lancé sur http://localhost:${PORT} (fuseau de l'école : ${FUSEAU_ECOLE})`);
        });

        // Chaque tâche périodique passe par un verrou MySQL : avec deux instances, une seule la fait (lot A-7)

        // Séances planifiées ou confirmées, une fois passées → réalisées (suivi du réalisé, phase P7) : au démarrage puis chaque heure
        const actualiserRealise = () => passage("suivi-realise", marquerRealisees, (n) => n && accorder(n, "séance marquée réalisée", "séances marquées réalisées"));
        actualiserRealise();
        setInterval(actualiserRealise, 60 * 60 * 1000).unref();

        // Désactivations programmées (lot ME-17) : préavis 5 jours avant, puis désactivation le jour venu ; chaque heure
        const desactivations = () =>
            passage("desactivations", passerDesactivations, ({ preavis, desactives }) => (preavis || desactives) && `${accorder(preavis, "préavis envoyé", "préavis envoyés")}, ${accorder(desactives, "compte désactivé", "comptes désactivés")}`);
        desactivations();
        setInterval(desactivations, 60 * 60 * 1000).unref();

        // Journal de sécurité (au-delà de la durée de conservation) et compteurs des limiteurs de
        // connexion (fenêtres terminées) : au démarrage puis chaque jour
        const purgerSecurite = () => {
            passage("purge-journal", purgerJournal, (n) => n && `${accorder(n, "événement ancien supprimé", "événements anciens supprimés")} du journal de sécurité`);
            passage("purge-limiteurs", purgerCompteursDebit);
            passage("purge-appels-hors-ligne", purgerAppelsHorsLigne);
            void purgerOuverturesDesEcoles();
            void purgerQuestionsDesEcoles();
            void purgerJustificatifsDesEcoles();
            void purgerRaisonsDesEcoles();
            void purgerProjetsFiliereDesEcoles();
            void purgerRemisesStageDesEcoles();
            void purgerQuestionnairesDesEcoles();
            // Quiz par IA : générations interrompues, brouillons et supports de plus de 30 jours
            passage("purge-quiz-ia", purgerGenerations);
            passage("purge-studio-quiz", purgerStudio);
            // Devoirs fichier : énoncé et copies, deux ans après la date limite (COU-02, Q18)
            passage("purge-devoirs-fichier", purgerFichiersDevoirs, (n) => n && `${accorder(n, "fichier de devoir ancien supprimé", "fichiers de devoir anciens supprimés")}`);
        };
        purgerSecurite();
        setInterval(purgerSecurite, 24 * 60 * 60 * 1000).unref();

        // « Je suis perdu » (COU-20) : les signaux éteints partent toutes les dix minutes
        void purgerSignauxDesEcoles();
        setInterval(() => void purgerSignauxDesEcoles(), 10 * 60 * 1000).unref();

        // Emploi du temps du mois (R4) : chaque soir, les mois publiés qui ont changé sont renvoyés aux classes
        demarrerRenvoiQuotidien();

        // Appel : rappel à l'enseignant quelques minutes avant la fin d'une séance sans appel terminé
        demarrerRappelsAppel();
    } catch (error) {
        console.error("--> Erreur serveur :", error);
        process.exit(1);
    }
})();
