// Envoie ou simule un courriel et consigne un résultat technique pour la supervision.
import { noterEchecCourriel } from "../services/supervision/compteurs.js";
import { configurationCourriel } from "./configurationCourriel.js";

const simuler = (code, message) => {
    console.log("Courriel simulé", { code });
    return { success: true, message };
};

const echec = (code, message) => {
    console.error("Échec du courriel", { code });
    noterEchecCourriel();
    throw Object.assign(new Error(message), { code });
};

export const transmettreCourriel = async (options) => {
    const production = process.env.NODE_ENV === "production";
    const configuration = configurationCourriel(process.env);
    if (configuration.etat === "absent" && !production) {
        return simuler("COURRIEL_CONFIGURATION", "Email logué (mode développement)");
    }
    if (configuration.etat !== "pret") {
        return echec("COURRIEL_CONFIGURATION", "Le serveur de courriel n'est pas configuré.");
    }

    let transport;
    try {
        const { default: nodemailer } = await import("nodemailer");
        transport = nodemailer.createTransport(configuration.options);
    } catch {
        if (!production) return simuler("COURRIEL_TRANSPORT", "Email logué (nodemailer non installé)");
        return echec("COURRIEL_TRANSPORT", "Le transport de courriel est indisponible.");
    }

    let info;
    try {
        info = await transport.sendMail(options);
    } catch {
        return echec("COURRIEL_ENVOI", "Le courriel n'a pas pu être envoyé.");
    }
    console.log("Courriel envoyé");
    return { success: true, messageId: info.messageId };
};
