/** Le jour du parcours « publication », essayé pour chaque jour de passage, sans base ni navigateur. */
import test from "node:test";
import assert from "node:assert/strict";
import { jourDePublication, joursDeLaClasse, plusTard } from "./jours.mjs";

const passages = (du, au) => {
  const jours = [];
  for (let jour = du; jour <= au; jour = plusTard(jour, 1)) jours.push(jour);
  return jours;
};

test("chaque jour de passage a un lundi à venir où la classe est libre", () => {
  const defauts = passages("2026-12-28", "2027-06-13").filter((jour) => {
    const choisi = jourDePublication(jour);
    const lundi = new Date(`${choisi}T12:00:00Z`).getUTCDay() === 1;
    return !lundi || choisi <= jour || Object.values(joursDeLaClasse(jour)).includes(choisi);
  });
  assert.deepEqual(defauts, []);
});

test("le 25 janvier tant qu'il est libre, puis le lundi libre suivant", () => {
  const choix = Object.fromEntries(["2026-12-28", "2027-01-18", "2027-01-19", "2027-01-24", "2027-01-25", "2027-01-26"].map((jour) => [jour, jourDePublication(jour)]));
  assert.deepEqual(choix, {
    "2026-12-28": "2027-01-25",
    "2027-01-18": "2027-02-01",
    "2027-01-19": "2027-01-25",
    "2027-01-24": "2027-02-01",
    "2027-01-25": "2027-02-08",
    "2027-01-26": "2027-02-01",
  });
});

test("sans lundi libre, la préparation s'arrête et dit quoi changer", () => {
  assert.throws(() => jourDePublication("2027-06-28"), /aucun lundi libre .* Avancer ces deux dates dans jours\.mjs/);
});
