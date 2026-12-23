// Initialise le schéma et la photo avant que Jest lance ses suites d’intégration.
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import "../setupEnv.js";
import "../setupHorloge.js";
import sequelize from "../../../config/db.js";
import { remettreBaseAZero } from "./remiseAZeroBase.js";
import { supprimerDossierPhoto } from "./nettoyerBaseTest.js";

export default async function preparerBaseTest() {
    const dossier = await mkdtemp(join(tmpdir(), "planner-qua20-"));
    globalThis.dossierPhotoIntegration = dossier;
    process.env.QUA20_DOSSIER_PHOTO = dossier;
    try {
        try {
            await remettreBaseAZero({ reconstruire: true });
        } finally {
            await sequelize.close();
        }
    } catch (erreur) {
        await supprimerDossierPhoto(dossier);
        throw erreur;
    }
}
