// Configure le quota de lecture par adresse au démarrage de l'application.
import { createRateLimiter } from "./rateLimiterMiddleware.js";

const LIMITE_PAR_DEFAUT = 10_000;

/** Crée le limiteur par adresse à partir du réglage de l'installation. */
export const creerQuotaLecture = () => {
    const limite = Number(process.env.RATE_LIMIT_LECTURE_MAX);
    return createRateLimiter({
        windowMs: 60_000,
        max: Number.isSafeInteger(limite) && limite > 0 ? limite : LIMITE_PAR_DEFAUT,
        message: "Patientez un instant avant de réessayer.",
    });
};
