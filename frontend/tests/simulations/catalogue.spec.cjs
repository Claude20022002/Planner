/**
 * Catalogue des jeux du prof (MOB-25 lot C), API simulée : ni base ni vrai serveur.
 * Les cas d'ordinateur passent dans le projet « desktop », le message du petit appareil tactile dans « phone ».
 * CATALOGUE_CAPTURES=<dossier> enregistre les écrans.
 */
const path = require('path');
const { test, expect } = require('@playwright/test');
let JEUX, compteFictif;
test.beforeAll(async () => {
    ({ JEUX } = await import('../../../shared/jeux/catalogue.js'));
    // Les droits de la page (ADM-01 lot d) viennent de la matrice du serveur, pas d'une copie
    ({ compteFictif } = await import('../parcours/comptesFictifs.mjs'));
});

const MODULES = [{ id_cours: 7, code: 'M-01', nom: 'Algorithmique', jeux: [], details: [] }];
const SESSION = { id_session_jeu: 4, code_jeu: 'robot-route', mode: 'collectif', code: 'ABC234', module: { code: 'M-01', nom: 'Algorithmique' } };

/** Page ouverte au 23 décembre 2026 ; `reussis` : défis réussis par jeu. */
async function preparer(page, { role = 'enseignant', langue = 'fr', mode = 'light', reussis = {}, panne = false } = {}) {
    await page.clock.setFixedTime(new Date(2026, 11, 23, 10, 0));
    await page.addInitScript(([lng, m]) => { localStorage.setItem('hp.lang', lng); localStorage.setItem('themeMode', m); }, [langue, mode]);
    const erreurs = []; const etat = { panne };
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.route('**/api/**', async (route) => {
        const chemin = new URL(route.request().url()).pathname.slice(4);
        const json = (body, status = 200) => route.fulfill({ status, json: body });
        if (chemin === '/auth/me') return json({ user: { ...compteFictif(role), id_user: 5, prenom: 'Test', nom: 'Fictif' } });
        if (chemin === '/auth/csrf-token') return json({ csrfToken: 'ui-test' });
        if (chemin === '/jeux' && etat.panne) return json({ message: 'panne' }, 500);
        // La forme du serveur : ni domaine, ni cycles, ni défis
        if (chemin === '/jeux') return json({ profil: {}, modules: MODULES, jeux: JEUX.map(({ code, type, modes, titre, resume, source, curriculum, defis }) => ({ code, type, modes: modes ?? ['individuel'], titre, resume, source, curriculum, progression: { total: defis.length, reussis: reussis[code] ?? 0, points: 0 } })) });
        if (/^\/(jeux\/sessions|sessions-jeu)/.test(chemin)) return json({ data: [SESSION] });
        return json({ data: [], notifications: [], count: 0 });
    });
    await page.goto('/jeux');
    return { erreurs, etat };
}

const catalogue = (page) => page.getByRole('region', { name: 'Jeux', exact: true });
const rayon = (page, nom) => page.getByRole('region', { name: nom, exact: true });
const capturer = (page, nom) => process.env.CATALOGUE_CAPTURES && page.screenshot({ path: path.join(process.env.CATALOGUE_CAPTURES, `${nom}.png`), fullPage: true });
const sansDebordement = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const violations = async (page, cible) => {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    return page.evaluate(async (c) => (await window.axe.run(c, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations
        .map(({ id, nodes }) => `${id} : ${nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`), cible);
};

test.describe('sur ordinateur', () => {
    test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'écran d\'ordinateur'));

    test('la une, « Reprendre », un rayon par domaine, et une image chargée pour chaque jeu', async ({ page }) => {
        const { erreurs } = await preparer(page, { reussis: { 'terminal-linux': 12, 'quete-sql': 1, 'robot-route': 3 } });
        await expect(catalogue(page).getByRole('button', { name: 'Jouer', exact: true })).toHaveCount(1);
        const reprendre = rayon(page, 'Reprendre');
        await expect(reprendre.getByRole('button')).toHaveCount(2);
        await expect(reprendre.getByText('12 défis réussis sur 66')).toBeVisible();
        await expect(reprendre.getByText('1 défi réussi sur 3')).toBeVisible();
        for (const [nom, nombre] of [['Informatique', 5], ['Réseaux et cybersécurité', 2], ['Intelligence artificielle', 1], ['Gestion et logistique', 3]]) {
            await expect(rayon(page, nom).getByRole('button')).toHaveCount(nombre);
        }
        const images = catalogue(page).locator('img');
        await expect(images).toHaveCount(1 + 2 + JEUX.length);
        for (const image of await images.all()) {
            await image.scrollIntoViewIfNeeded();
            await expect.poll(() => image.evaluate((i) => i.naturalWidth)).toBe(512);
        }
        expect(await sansDebordement(page)).toBe(true);
        await page.evaluate(() => window.scrollTo(0, 0));
        await capturer(page, 'catalogue');
        await reprendre.getByRole('button', { name: /^Terminal Linux/ }).click();
        await expect(page).toHaveURL(/\/jeux\/terminal-linux$/);
        expect(erreurs).toEqual([]);
    });

    test('rien n\'a quitté la page : la partie en cours d\'abord, puis les modules et l\'historique', async ({ page }) => {
        await preparer(page);
        await expect(rayon(page, 'Informatique')).toBeVisible();
        const titres = await page.locator('main h2').allTextContents();
        const rang = (texte) => titres.findIndex((titre) => titre.includes(texte));
        expect(rang('Jeux en cours')).toBeGreaterThan(-1);
        expect(rang('Jeux en cours')).toBeLessThan(titres.indexOf('Jeux'));
        expect(titres.indexOf('Jeux')).toBeLessThan(rang('Historique'));
        await expect(page.getByRole('button', { name: 'Proposer' }).first()).toBeVisible();
    });

    test('recherche et domaine : les rayons se réduisent, sans résultat on revient à tout', async ({ page }) => {
        await preparer(page);
        const champ = page.getByRole('searchbox', { name: 'Chercher un jeu' });
        await champ.fill('requete');
        await expect(catalogue(page).getByRole('status')).toHaveText('1 jeu');
        await expect(rayon(page, 'Informatique').getByRole('button')).toHaveCount(1);
        await expect(catalogue(page).getByRole('button', { name: 'Jouer', exact: true })).toHaveCount(0);
        await champ.fill('zzz');
        await expect(catalogue(page).getByRole('status')).toHaveText('Aucun jeu ne correspond à votre recherche.');
        await capturer(page, 'sans-resultat');
        await page.getByRole('button', { name: 'Voir tous les jeux' }).click();
        await expect(champ).toHaveValue('');
        const domaine = page.getByRole('group', { name: 'Domaine' }).getByRole('button', { name: 'Gestion et logistique' });
        await domaine.click();
        await expect(domaine).toHaveAttribute('aria-pressed', 'true');
        await expect(rayon(page, 'Informatique')).toHaveCount(0);
        await expect(rayon(page, 'Gestion et logistique').getByRole('button')).toHaveCount(3);
    });

    test('au clavier : la carte ouvre la fiche, Échap rend le focus à la carte', async ({ page }) => {
        await preparer(page);
        const carte = rayon(page, 'Informatique').getByRole('button', { name: /^Robot Route/ });
        await carte.focus();
        await page.keyboard.press('Enter');
        const fiche = page.getByRole('dialog', { name: 'Robot Route', exact: true });
        await expect(fiche.getByText('Première livraison')).toBeVisible();
        await expect(fiche.getByRole('heading', { name: 'Source' })).toBeVisible();
        await expect(fiche.getByRole('button', { name: 'Jouer', exact: true })).toBeVisible();
        await capturer(page, 'fiche');
        await page.keyboard.press('Escape');
        await expect(fiche).toHaveCount(0);
        await expect(carte).toBeFocused();
    });

    test('la fiche du terminal dit ses niveaux et sa source ; « Lancer avec une classe » ouvre le choix du module', async ({ page }) => {
        await preparer(page);
        await rayon(page, 'Informatique').getByRole('button', { name: /^Terminal Linux/ }).click();
        const fiche = page.getByRole('dialog', { name: 'Terminal Linux', exact: true });
        await expect(fiche.getByText('66 défis, répartis sur 18 niveaux.')).toBeVisible();
        await expect(fiche.getByText(/Bruno Zapico/)).toBeVisible();
        await fiche.getByRole('button', { name: 'Lancer avec une classe' }).click();
        await expect(page.getByRole('dialog', { name: 'Lancer « Terminal Linux » en classe' })).toBeVisible();
        await expect(page.getByRole('dialog')).toHaveCount(1);
    });

    test('mouvement réduit : l\'image ne grandit pas ; sinon elle grandit au survol', async ({ page }) => {
        await preparer(page);
        const carte = rayon(page, 'Informatique').getByRole('button').first();
        const agrandie = () => carte.locator('img').evaluate((i) => getComputedStyle(i).transform);
        await carte.hover();
        await expect.poll(agrandie).toBe('matrix(1.04, 0, 0, 1.04, 0, 0)');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect.poll(agrandie).toBe('none');
    });

    for (const [mode, langue] of [['light', 'fr'], ['dark', 'fr'], ['light', 'en'], ['light', 'ar']]) {
        test(`accessibilité : ${mode}, ${langue}, page et fiche`, async ({ page }) => {
            await preparer(page, { mode, langue, reussis: { 'quete-sql': 1 } });
            const cartes = page.locator('section[aria-labelledby="rayon-informatique"] button');
            await expect(cartes).toHaveCount(5);
            await expect.poll(() => violations(page, 'section[aria-labelledby="catalogue-titre"]')).toEqual([]);
            expect(await sansDebordement(page)).toBe(true);
            await capturer(page, `acces-${mode}-${langue}`);
            await cartes.first().click();
            await expect(page.getByRole('dialog')).toBeVisible();
            await expect.poll(() => violations(page, '[role="dialog"]')).toEqual([]);
            await capturer(page, `acces-fiche-${mode}-${langue}`);
        });
    }

    // 683 px : un écran de 1 366 px zoomé à 200 % ; 320 px : un écran de 1 280 px zoomé à 400 % (WCAG 1.4.10)
    for (const largeur of [899, 683, 320]) {
        test(`ordinateur zoomé, ${largeur} px : le catalogue reste, sur moins de colonnes, sans déborder`, async ({ page }) => {
            await page.setViewportSize({ width: largeur, height: 700 });
            await preparer(page, { reussis: { 'quete-sql': 1 } });
            await expect(page.getByText('Les jeux s’ouvrent sur un ordinateur.')).toHaveCount(0);
            await expect(page.getByRole('searchbox', { name: 'Chercher un jeu' })).toBeVisible();
            await expect(rayon(page, 'Informatique').getByRole('button')).toHaveCount(5);
            await expect(catalogue(page).getByRole('button', { name: 'Lancer avec une classe' })).toBeVisible();
            expect(await sansDebordement(page)).toBe(true);
            await capturer(page, `zoom-${largeur}`);
            await rayon(page, 'Informatique').getByRole('button').first().click();
            const fiche = page.getByRole('dialog');
            await fiche.getByRole('button', { name: 'Jouer', exact: true }).scrollIntoViewIfNeeded();
            await expect(fiche.getByRole('button', { name: 'Jouer', exact: true })).toBeInViewport();
            expect(await fiche.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
            await capturer(page, `zoom-fiche-${largeur}`);
        });
    }

    test('lecture manquée : l\'erreur, puis le catalogue après « Réessayer »', async ({ page }) => {
        const { etat } = await preparer(page, { panne: true });
        await expect(page.getByText(/Les activités n’ont pas pu s’afficher/)).toBeVisible();
        etat.panne = false;
        await page.getByRole('button', { name: 'Réessayer' }).click();
        await expect(rayon(page, 'Informatique')).toBeVisible();
    });
});

test('sur petit écran : le message, sans liste de jeux ; la partie en cours et les modules restent', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'petit écran');
    await preparer(page);
    await expect(page.getByText('Les jeux s’ouvrent sur un ordinateur.')).toBeVisible();
    await expect(catalogue(page).getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Reprendre' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Proposer' }).first()).toBeVisible();
    await capturer(page, 'petit-ecran');
    // Une grande tablette tactile a la place du catalogue
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(rayon(page, 'Informatique').getByRole('button')).toHaveCount(5);
});

test('l\'étudiant qui ouvre /jeux va toujours vers « Quiz »', async ({ page }) => {
    await preparer(page, { role: 'etudiant' });
    await expect(page).toHaveURL(/\/quiz$/);
    await expect(catalogue(page)).toHaveCount(0);
});
