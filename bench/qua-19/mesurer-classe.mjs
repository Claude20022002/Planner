// Compte hors ligne les requêtes d'une classe fictive derrière une seule adresse.
import { RELECTURE_MS } from "../../mobile/src/quiz/direct.js";

const ELEVES = 40;
const MINUTE_MS = 60_000;
const quiz = [];
const cours = [];
const quizMinutes = 10;
const coursMinutes = 45;

const requete = (trace, ms, methode, route) => trace.push({ ms, methode, route });
for (let eleve = 0; eleve < ELEVES; eleve += 1) {
    requete(quiz, 0, "POST", "/api/passations/rejoindre");
    requete(quiz, 0, "POST", "/api/quiz-direct/1/rejoindre");
    for (let ms = RELECTURE_MS; ms < quizMinutes * MINUTE_MS; ms += RELECTURE_MS) {
        requete(quiz, ms, "GET", "/api/quiz-direct/1/joueur");
    }
    for (let minute = 0; minute < quizMinutes; minute += 1) {
        requete(quiz, minute * MINUTE_MS + 30_000, "POST", "/api/quiz-direct/1/reponses");
    }

    // Séance fictive avec supports et sondage, application déjà connectée.
    for (const [seconde, methode, route] of [
        [0, "GET", "/api/etudiant/cours"],
        [5, "GET", "/api/classes/1/1/supports"],
        [5, "GET", "/api/classes/1/1/sondages"],
        [20, "GET", "/api/supports-cours/1/ouvrir"],
        [20 * 60, "GET", "/api/classes/1/1/sondages"],
        [21 * 60, "POST", "/api/sondages/1/reponse"],
        [35 * 60, "GET", "/api/supports-cours/2/ouvrir"],
    ]) {
        requete(cours, seconde * 1000, methode, route);
    }
}

const picParMinute = (trace) => {
    const temps = trace.map(({ ms }) => ms).sort((a, b) => a - b);
    let debut = 0;
    let pic = 0;
    for (const [fin, ms] of temps.entries()) {
        while (ms - temps[debut] >= MINUTE_MS) debut += 1;
        pic = Math.max(pic, fin - debut + 1);
    }
    return pic;
};

const resumer = (trace, minutes) => {
    const receptions = trace.filter(({ methode }) => methode === "POST");
    const parRoute = {};
    for (const { methode, route } of trace) {
        const cle = `${methode} ${route}`;
        parRoute[cle] = (parRoute[cle] ?? 0) + 1;
    }
    return {
        minutes,
        requetes: trace.length,
        moyenneParMinute: trace.length / minutes,
        picSur60Secondes: picParMinute(trace),
        ecrituresParMinute: receptions.length / minutes,
        picEcrituresSur60Secondes: picParMinute(receptions),
        parRoute,
    };
};

console.log(JSON.stringify({
    eleves: ELEVES,
    adressesPartagees: 1,
    quiz: resumer(quiz, quizMinutes),
    seanceOrdinaire: resumer(cours, coursMinutes),
}, null, 2));
