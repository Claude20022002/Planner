// Enlève la photo et le dossier créé pour ce lancement de Jest.
import { rmdir, rm } from "node:fs/promises";
import { join } from "node:path";

export async function supprimerDossierPhoto(dossier) {
    await rm(join(dossier, "base.v8"), { force: true });
    await rm(join(dossier, "base.en-cours"), { force: true });
    await rmdir(dossier);
}

export default async function nettoyerBaseTest() {
    await supprimerDossierPhoto(globalThis.dossierPhotoIntegration);
}
