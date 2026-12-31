// Le résumé d'une erreur garde de quoi chercher la panne, jamais ce qu'une personne a saisi.
import { resumeErreur } from "../../utils/erreurJournal.js";

const SAISIE = "camille@exemple.test";

test("nom, code et lieux, sans message, requête ni paramètres", () => {
    const erreur = Object.assign(new Error(`Duplicate entry '${SAISIE}'`), { name: "SequelizeUniqueConstraintError", sql: SAISIE, parameters: [SAISIE], original: { code: "ER_DUP_ENTRY" } });
    const resume = resumeErreur(erreur);
    expect(resume).toMatch(/^SequelizeUniqueConstraintError \(ER_DUP_ENTRY\) at .*erreurJournal\.test\.js:\d+:\d+/);
    expect(resume).not.toContain(SAISIE);
});

test("une valeur ne fabrique ni ligne, ni faux lieu, ni marqueur de format", () => {
    const erreur = Object.assign(new Error("a\n    at faux (C:/faux.js:1:1)"), { name: "Err\n%s", code: "X\r\nY" });
    const resume = resumeErreur(erreur);
    expect(resume).not.toMatch(/[\r\n%]|faux/);
});

test.each([[undefined], [null], ["texte"], [{}], [{ name: 5, code: {}, stack: 3 }]])("%p : un résumé, sans lever", (valeur) => {
    expect(resumeErreur(valeur)).toBe("Erreur");
});
