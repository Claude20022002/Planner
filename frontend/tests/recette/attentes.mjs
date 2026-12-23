/**
 * `expect` de Playwright pour la recette QUA-13, hors du lanceur de tests : même fonction, avec un
 * délai de 20 s par vérification (première compilation des pages par Vite, serveur de test).
 */
import { expect as expectDePlaywright } from "@playwright/test";

export const expect = expectDePlaywright.configure({ timeout: 20_000 });
