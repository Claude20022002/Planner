// Vérifie le résultat, le journal et le compteur du transport de courriel avec des doubles.
import { jest } from "@jest/globals";

const noterEchecCourriel = jest.fn();
const envoyer = jest.fn();
const creerTransport = jest.fn();
jest.unstable_mockModule("../../services/supervision/compteurs.js", () => ({ noterEchecCourriel }));
jest.unstable_mockModule("../../services/etablissement/identite.js", () => ({
    identite: async () => ({ nom_court: "École fictive" }),
    nomProduit: async () => "Planner",
}));
jest.unstable_mockModule("nodemailer", () => ({ default: { createTransport: creerTransport } }));

const { sendEmail } = await import("../../utils/sendEmail.js");
const message = { to: "destinataire@exemple.test", subject: "Cours {{ecole}}", text: "Bonjour" };

beforeEach(() => {
    jest.replaceProperty(process, "env", { NODE_ENV: "production" });
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    noterEchecCourriel.mockReset();
    creerTransport.mockReset().mockReturnValue({ sendMail: envoyer });
    envoyer.mockReset().mockResolvedValue({ messageId: "id-fictif" });
});
afterEach(() => jest.restoreAllMocks());

const reglerSmtp = () => Object.assign(process.env, { SMTP_HOST: "smtp.exemple.test", SMTP_USER: "compte" });

test.each([
    ["absente", () => {}, "COURRIEL_CONFIGURATION"],
    ["incomplète", () => { process.env.SMTP_USER = "compte"; }, "COURRIEL_CONFIGURATION"],
    ["transport indisponible", () => {
        reglerSmtp();
        creerTransport.mockImplementation(() => { throw new Error("Initialisation de recette"); });
    }, "COURRIEL_TRANSPORT"],
    ["envoi refusé", () => {
        reglerSmtp();
        envoyer.mockRejectedValue(new Error("Réponse de recette"));
    }, "COURRIEL_ENVOI"],
])("la production compte un seul échec pour %s", async (_cas, regler, code) => {
    regler();
    await expect(sendEmail(message)).rejects.toMatchObject({ code });
    expect(noterEchecCourriel).toHaveBeenCalledTimes(1);
    expect(console.error.mock.calls).toEqual([["Échec du courriel", { code }]]);
    expect(console.log).not.toHaveBeenCalled();
});

test("le transport garde le résultat et le contenu personnalisé", async () => {
    reglerSmtp();
    await expect(sendEmail(message)).resolves.toEqual({ success: true, messageId: "id-fictif" });
    expect(envoyer).toHaveBeenCalledWith(expect.objectContaining({
        to: message.to, subject: "Cours École fictive", text: message.text,
    }));
    expect(console.log.mock.calls).toEqual([["Courriel envoyé"]]);
    expect(noterEchecCourriel).not.toHaveBeenCalled();
});

test.each(["development", "test"])("la simulation en %s garde le journal technique", async (environnement) => {
    process.env.NODE_ENV = environnement;
    await expect(sendEmail(message)).resolves.toMatchObject({ success: true });
    expect(creerTransport).not.toHaveBeenCalled();
    expect(noterEchecCourriel).not.toHaveBeenCalled();
    expect(console.log.mock.calls).toEqual(environnement === "test" ? [] : [["Courriel simulé", { code: "COURRIEL_CONFIGURATION" }]]);
});

test("un compte sans adresse ne déclenche pas un envoi", async () => {
    await expect(sendEmail({ ...message, to: null })).resolves.toMatchObject({ success: false });
    expect(creerTransport).not.toHaveBeenCalled();
    expect(noterEchecCourriel).not.toHaveBeenCalled();
});
