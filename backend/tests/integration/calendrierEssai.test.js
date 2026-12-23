/** Régressions des dates du jeu d’essai, indépendantes de MySQL. */
import { execFileSync } from "node:child_process";
import { anneeScolaire, DATE_SEANCE_ESSAI, dateSeanceDeLaFixture, jourDeLEcole, prochainLundi } from "./helpers/calendrierEssai.js";

test("un mardi 5 janvier donne le lundi 11 janvier", () => {
    expect(prochainLundi("2027-01-05")).toBe("2027-01-11");
    if (process.env.JOUR_TEST_INTEGRATION === "2027-01-05") {
        expect(jourDeLEcole()).toBe("2027-01-05");
        expect(DATE_SEANCE_ESSAI).toBe("2027-01-11");
    }
});

test("un lundi donne le lundi suivant", () => {
    expect(prochainLundi("2027-01-04")).toBe("2027-01-11");
});

test("le jour de l’école peut déjà être celui du lendemain en UTC", () => {
    const instant = new Date("2027-01-03T23:30:00Z");
    expect(prochainLundi(jourDeLEcole(instant, "UTC"))).toBe("2027-01-04");
    expect(prochainLundi(jourDeLEcole(instant, "Asia/Tokyo"))).toBe("2027-01-11");
});

test("l’année scolaire bascule en septembre", () => {
    expect(anneeScolaire("2027-08-30")).toBe("2026-2027");
    expect(anneeScolaire("2027-09-06")).toBe("2027-2028");
});

test("un sous-processus Node lit le jour simulé à son démarrage", () => {
    if (!process.env.JOUR_TEST_INTEGRATION) return;
    const iso = execFileSync(process.execPath, ["-p", "new Date().toISOString()"], {
        encoding: "utf8",
        env: process.env,
    });
    expect(jourDeLEcole(new Date(iso.trim()))).toBe(process.env.JOUR_TEST_INTEGRATION);
});

test("la fixture partagée garde le 4 janvier hors de Jest, avec le même jour d'essai", () => {
    expect(dateSeanceDeLaFixture()).toBe(DATE_SEANCE_ESSAI);
    const module = new URL("./helpers/calendrierEssai.js", import.meta.url).href;
    const env = { ...process.env };
    delete env.JEST_WORKER_ID;
    const code = `import { dateSeanceDeLaFixture } from ${JSON.stringify(module)}; console.log(dateSeanceDeLaFixture());`;
    const date = execFileSync(process.execPath, ["--input-type=module", "--eval", code], { encoding: "utf8", env });
    expect(date.trim()).toBe("2027-01-04");
});
