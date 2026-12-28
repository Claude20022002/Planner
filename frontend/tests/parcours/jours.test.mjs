/** Les jours des parcours, essayés pour chaque jour de passage sur un an, sans base ni navigateur. */
import test from "node:test";
import assert from "node:assert/strict";
import { debutIiia, joursDeLaClasse, joursDesParcours, plusTard, semainesDuStudio } from "./jours.mjs";

// Écrits ici aussi, et non lus dans jours.mjs : le test ne doit pas se vérifier lui-même
const FERIE = "2027-03-15";
const SAISONNIERS = ["2027-07-02", "2027-07-05", "2027-07-06", "2027-07-07", "2027-07-08", "2027-07-09", "2027-07-12"];

const passages = [];
for (let jour = "2026-12-28"; jour <= "2027-12-31"; jour = plusTard(jour, 1)) passages.push(jour);

const estLundi = (date) => new Date(`${date}T12:00:00Z`).getUTCDay() === 1;
const duLundiAuVendredi = (lundi) => [0, 1, 2, 3, 4].map((n) => plusTard(lundi, n));
const lundisDe = (j) => [j.seanceFixe, j.report, j.secondReport, j.publication, j.refus, j.dateUlterieure];

/** Les passages où `controle` rend une phrase : une liste vide veut dire que tous les jours vont. */
const defauts = (controle) => passages.map((jour) => [jour, controle(jour)]).filter(([, defaut]) => defaut);

test("l'essai couvre un an de passages", () => {
  assert.equal(passages.length, 369);
});

test("six lundis différents, dans l'ordre, tous à venir", () => {
  assert.deepEqual(defauts((jour) => {
    const lundis = lundisDe(joursDesParcours(jour));
    if (!lundis.every(estLundi)) return `pas un lundi : ${lundis}`;
    if (!lundis.every((lundi, i) => lundi > (lundis[i - 1] ?? jour))) return `pas dans l'ordre : ${lundis}`;
    return null;
  }), []);
});

test("ni les lundis ni le mardi de la réservation ne tombent sur un jour pris", () => {
  assert.deepEqual(defauts((jour) => {
    const jours = joursDesParcours(jour);
    if (jours.reservation !== plusTard(jours.seanceFixe, 1)) return `réservation le ${jours.reservation}`;
    const pris = [...Object.values(joursDeLaClasse(jour)), FERIE, ...SAISONNIERS];
    return [...lundisDe(jours), jours.reservation].filter((date) => pris.includes(date)).join(", ");
  }), []);
});

test("les deux semaines de recherche sont libres du lundi au vendredi, et ne se croisent pas", () => {
  assert.deepEqual(defauts((jour) => {
    const { refus, dateUlterieure, publication } = joursDesParcours(jour);
    const semaines = [...duLundiAuVendredi(refus), ...duLundiAuVendredi(dateUlterieure)];
    const pris = [...Object.values(joursDeLaClasse(jour)), FERIE, publication];
    if (new Set(semaines).size !== 10) return `semaines croisées : ${semaines}`;
    return semaines.filter((date) => pris.includes(date)).join(", ");
  }), []);
});

test("les semaines du studio et d'IIIA commencent un lundi à venir et évitent le férié", () => {
  assert.deepEqual(defauts((jour) => {
    const { lundi, vide } = semainesDuStudio(jour);
    const debut = debutIiia(jour);
    if (![lundi, vide, debut].every(estLundi)) return `pas un lundi : ${lundi}, ${vide}, ${debut}`;
    if (vide <= lundi || lundi <= jour || debut <= plusTard(jour, 1)) return `trop tôt : ${lundi}, ${vide}, ${debut}`;
    return [lundi, vide, debut].includes(FERIE) ? `férié : ${lundi}, ${vide}, ${debut}` : null;
  }), []);
});

test("les jours attendus pour les passages du 28 décembre et du 4 janvier, et autour du férié", () => {
  assert.deepEqual(lundisDe(joursDesParcours("2026-12-28")), ["2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08", "2027-02-15"]);
  assert.deepEqual(lundisDe(joursDesParcours("2027-01-04")), ["2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08", "2027-02-15", "2027-02-22"]);
  assert.deepEqual(lundisDe(joursDesParcours("2027-03-01")), ["2027-03-22", "2027-03-29", "2027-04-05", "2027-04-12", "2027-04-19", "2027-04-26"]);
  assert.deepEqual(semainesDuStudio("2027-01-25"), { lundi: "2027-02-22", vide: "2027-03-22" });
  assert.deepEqual(semainesDuStudio("2027-02-15"), { lundi: "2027-03-22", vide: "2027-04-12" });
  assert.equal(debutIiia("2027-03-07"), "2027-03-22");
});

test("sans six lundis libres en un an, la préparation s'arrête et dit quoi revoir", () => {
  const tousLesJours = Array.from({ length: 366 }, (_, n) => plusTard("2026-12-28", n));
  assert.throws(() => joursDesParcours("2026-12-28", tousLesJours), /0 lundis libres sur 6 .* Revoir les jours évités dans jours\.mjs/);
});
