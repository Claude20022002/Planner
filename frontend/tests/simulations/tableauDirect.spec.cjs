/**
 * Tableau d'une partie de quiz (QJE-19, lot A), serveur simulé : chaque étape, au bouton et à la
 * télécommande, dans les deux thèmes, à 320 px, de droite à gauche, sans mouvement, et avec un média.
 * TABLEAU_CAPTURES=<dossier> enregistre les écrans.
 */
const path = require('path');
const { test, expect } = require('@playwright/test');

const QUESTION = {
    type: 'choix_unique', enonce: 'Quel stock couvre un retard du fournisseur ?',
    options: [{ id: 'a', texte: 'Le stock d’alerte' }, { id: 'b', texte: 'Le stock de sécurité' }, { id: 'c', texte: 'Le stock maximum' }, { id: 'd', texte: 'Le stock moyen' }],
};
const CORRECTION = { bonne_reponse: 'b', explication: 'Il absorbe les retards et les demandes imprévues.', repartition: [{ id: 'a', nombre: 6 }, { id: 'b', nombre: 17 }, { id: 'c', nombre: 4 }, { id: 'd', nombre: 3 }], nuage: null, justes: 17 };
const NOMS = ['Lina', 'Yanis', 'Salma', 'Omar', 'Inès', 'Karim', 'Nour', 'Adam', 'Hiba', 'Ilyas', 'Rim', 'Dernier'];
const CLASSEMENT = NOMS.map((prenom, i) => ({ id_user: i + 1, prenom, nom: 'Essai', points: 2540 - i * 170, justes: 3, rang: i + 1 }));
const EQUIPES = [{ id: 1, nom: 'TP 1', points: 1980, rang: 1 }, { id: 2, nom: 'TP 2', points: 1640, rang: 2 }];
const PIXEL = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#c9dbef"/><circle cx="400" cy="300" r="180" fill="#17395c"/></svg>');

const capturer = async (page, nom) => {
    if (process.env.TABLEAU_CAPTURES) await page.screenshot({ path: path.join(process.env.TABLEAU_CAPTURES, `${nom}.png`), animations: 'disabled' });
};

/** Un serveur qui tient l'étape de la partie ; `actions` garde ce que l'écran a demandé. */
async function preparer(page, { mode = 'light', debut = {}, langue = 'fr' } = {}) {
    await page.addInitScript(([m, l]) => {
        localStorage.setItem('hp.lang', l);
        localStorage.setItem('themeMode', m);
    }, [mode, langue]);
    await page.emulateMedia({ colorScheme: mode });
    const partie = { etape: 'attente', index: -1, ...debut };
    const actions = [];
    const erreurs = [];
    const options = { conflit: false, lent: false };
    page.on('pageerror', (e) => erreurs.push(e.message));
    const vue = () => {
        const enCours = ['question', 'correction'].includes(partie.etape);
        return {
            id_session: 7, code: 'K7M2QP', titre: 'Gestion des stocks', etape: partie.etape, index: partie.index, total: 8, duree_s: 20,
            debut_ms: partie.etape === 'question' ? partie.depuis ?? Date.now() - 6000 : null, maintenant_ms: Date.now(), joueurs: 32, reponses_recues: partie.etape === 'question' ? 21 : 30,
            arrivees: partie.etape === 'attente' ? NOMS.map((n) => `${n} E.`) : undefined, question: enCours ? partie.question ?? QUESTION : null, media: enCours ? partie.media ?? null : null,
            correction: partie.etape === 'correction' ? partie.correction ?? CORRECTION : null, classement: ['classement', 'termine'].includes(partie.etape) ? CLASSEMENT : null, equipes: ['classement', 'termine'].includes(partie.etape) ? EQUIPES : null,
        };
    };
    await page.route('**/api/**', async (route) => {
        const chemin = new URL(route.request().url()).pathname.slice(4);
        const json = (body, status = 200) => route.fulfill({ status, json: body });
        if (chemin === '/auth/me') return json({ user: { id_user: 5, role: 'enseignant', roles: ['enseignant'], prenom: 'Test', nom: 'Essai', droits: ['quiz.creer'] } });
        if (chemin === '/auth/csrf-token') return json({ csrfToken: 'essai' });
        if (chemin === '/quiz-direct/7') {
            const lue = vue();
            // Lue avant que l'action n'aboutisse, arrivée après elle ; les suivantes tardent aussi
            if (options.lent) await new Promise((r) => { setTimeout(r, 1800); });
            return route.fulfill({ status: 200, json: lue }).catch(() => {});
        }
        if (chemin.includes('/medias/')) return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: PIXEL });
        const action = chemin.match(/^\/quiz-direct\/7\/(\w+)$/)?.[1];
        if (action) {
            actions.push(action);
            if (options.lent) {
                await new Promise((r) => { setTimeout(r, 1600); });
            }
            if (options.conflit) {
                options.conflit = false;
                partie.etape = 'correction';
                return json({ error: 'La question est déjà fermée' }, 409);
            }
            if (action === 'fermer') partie.etape = 'correction';
            else if (action === 'classement') partie.etape = 'classement';
            else if (action === 'terminer' || partie.index + 1 >= 8) partie.etape = 'termine';
            else Object.assign(partie, { etape: 'question', index: partie.index + 1, depuis: Date.now() });
            return json(vue());
        }
        return json({ data: [], notifications: [], count: 0 });
    });
    await page.goto('/studio-quiz/direct/7');
    await expect(page.locator('.tableau-direct .volet').first()).toBeVisible({ timeout: 30000 });
    return { actions, erreurs, partie, options };
}

const sansDefaut = async (page) => {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const defauts = await page.evaluate(async () => {
        const { violations } = await window.axe.run('.cadre-direct', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] });
        return violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(', ')}`);
    });
    expect(defauts).toEqual([]);
};
const sansDebordement = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
// Les entrées animées fausseraient la mesure du contraste
const pose = (page) => page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));

const ETAPES = [
    ['attente', {}],
    ['question', { etape: 'question', index: 2 }],
    ['correction', { etape: 'correction', index: 2 }],
    ['classement', { etape: 'classement', index: 2 }],
    ['fin', { etape: 'termine', index: 7 }],
];

for (const mode of ['light', 'dark']) {
    for (const [nom, debut] of ETAPES) {
        test(`${nom}, thème ${mode} : lisible, sans débordement`, async ({ page }) => {
            const { erreurs } = await preparer(page, { mode, debut });
            await page.evaluate(() => document.fonts.ready);
            await pose(page);
            expect(await page.locator('.cadre-direct').evaluate((e) => getComputedStyle(e).getPropertyValue('--fond').trim())).toBe(mode === 'dark' ? '#0F1A2B' : '#F2F5F9');
            await capturer(page, `${nom}-${mode}-${test.info().project.name}`);
            await sansDebordement(page);
            await sansDefaut(page);
            expect(erreurs).toEqual([]);
        });
    }
}

test('la télécommande mène la partie, sans sauter d’étape', async ({ page }) => {
    const { actions } = await preparer(page);
    await expect(page.getByText('12 étudiants', { exact: false })).toHaveCount(0);
    await expect(page.getByText('32 étudiants sont là')).toBeVisible();
    await page.waitForTimeout(600);
    await page.keyboard.press('PageDown');
    await expect(page.getByRole('heading', { name: QUESTION.enonce })).toBeVisible();
    await expect(page.getByRole('timer')).toBeVisible();
    await expect(page.getByText('Bonne réponse', { exact: true })).toHaveCount(0);
    // Un second appui tout de suite après est un double clic : il ne ferme pas le vote
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(600);
    expect(actions).toEqual(['suivante']);
    await page.keyboard.press('Space');
    await expect(page.getByText('Bonne réponse', { exact: true })).toBeVisible();
    await expect(page.getByText('Bonnes réponses : 17 sur 30.')).toBeVisible();
    await page.waitForTimeout(600);
    await page.keyboard.press('?');
    const aide = page.getByRole('dialog', { name: 'Raccourcis du clavier' });
    await expect(aide).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(aide).toBeHidden();
    expect(actions).toEqual(['suivante', 'fermer']);
    await page.getByRole('button', { name: 'Montrer le classement' }).click();
    await expect(page.getByRole('list', { name: 'Classement' })).toContainText('Lina Essai');
    await expect(page.getByRole('list', { name: 'Classement' }).getByRole('listitem')).toHaveCount(10);
    await expect(page.getByText('Dernier Essai')).toHaveCount(0);
});

test('« Terminer » se confirme ; la fin ne montre pas le dernier et mène aux résultats', async ({ page }) => {
    const { actions } = await preparer(page, { debut: { etape: 'question', index: 2 } });
    await page.getByRole('button', { name: 'Terminer' }).click();
    const fenetre = page.getByRole('dialog', { name: 'Terminer le quiz ?' });
    await fenetre.getByRole('button', { name: 'Annuler' }).click();
    await expect(fenetre).toBeHidden();
    expect(actions).toEqual([]);
    await page.getByRole('button', { name: 'Terminer' }).click();
    await fenetre.getByRole('button', { name: 'Terminer' }).click();
    await expect(page.getByRole('heading', { name: 'Bravo à toute la classe !' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Podium' }).getByRole('listitem')).toHaveCount(3);
    await expect(page.getByText('Dernier Essai')).toHaveCount(0);
    await expect(page.getByRole('img', { name: /QR code/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voir les résultats' }).click();
    await expect(page).toHaveURL(/\/studio-quiz\/passations\/7$/);
});

test('le temps s’écoule juste avant l’appui : l’écran suit le serveur, sans message d’erreur', async ({ page }) => {
    const { options } = await preparer(page, { debut: { etape: 'question', index: 2 } });
    await page.waitForTimeout(600);
    options.conflit = true;
    await page.getByRole('button', { name: 'Fermer le vote' }).click();
    await expect(page.getByText('Bonnes réponses : 17 sur 30.')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
});

test('une lecture partie pendant l’appui ne ramène pas l’étape d’avant', async ({ page }) => {
    const { options } = await preparer(page, { debut: { etape: 'question', index: 2 } });
    await page.waitForTimeout(600);
    options.lent = true;
    await page.getByRole('button', { name: 'Fermer le vote' }).click();
    await expect(page.getByText('Bonnes réponses : 17 sur 30.')).toBeVisible();
    // Le bouton de l'étape d'avant ne revient à aucun moment
    const revenu = await page.getByRole('button', { name: 'Fermer le vote' }).waitFor({ timeout: 2500 }).then(() => true, () => false);
    expect(revenu).toBe(false);
});

test('Nunito pendant la partie seulement', async ({ page }) => {
    await preparer(page, { debut: { etape: 'question', index: 2 } });
    const police = (selecteur) => page.locator(selecteur).first().evaluate((e) => getComputedStyle(e).fontFamily);
    expect(await police('.tableau-direct h2')).toMatch(/^"?Nunito/);
    await page.waitForFunction(() => document.fonts.check('800 40px Nunito'));
    await page.getByRole('button', { name: 'Terminer' }).click();
    expect(await police('[role="dialog"] h2')).not.toMatch(/Nunito/);
});

for (const type of ['image', 'audio', 'video']) {
    test(`une question avec ${type} garde ses réponses à l’écran`, async ({ page }) => {
        await preparer(page, { debut: { etape: 'question', index: 2, media: { id_media: 3, type, type_mime: 'x', description: 'Schéma du dépôt', duree: 12 } } });
        const media = type === 'image' ? page.getByRole('img', { name: 'Schéma du dépôt' }) : page.locator(type);
        await expect(media).toBeVisible();
        await expect(page.getByText('Le stock moyen')).toBeVisible();
        await pose(page);
        await sansDebordement(page);
        await capturer(page, `media-${type}-${test.info().project.name}`);
        await sansDefaut(page);
    });
}

test('réponse courte : la bonne réponse, puis les mots de la classe', async ({ page }) => {
    await preparer(page, { debut: {
        etape: 'correction', index: 2, question: { type: 'reponse_courte', enonce: 'Un mot pour décrire un bon stock' },
        correction: { bonne_reponse: ['juste'], explication: null, repartition: null, nuage: [{ texte: 'juste', nombre: 9 }, { texte: 'fluide', nombre: 5 }, { texte: 'visible', nombre: 2 }], justes: 9 },
    } });
    await expect(page.getByRole('list', { name: 'Ce que la classe a répondu' })).toContainText('fluide');
    await expect(page.getByText('Bonne réponse : juste')).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await pose(page);
    await capturer(page, `mots-${test.info().project.name}`);
    await sansDefaut(page);
});

test('320 px, droite à gauche et sans mouvement', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await preparer(page, { debut: { etape: 'correction', index: 2 } });
    await sansDebordement(page);
    await capturer(page, `etroit-${test.info().project.name}`);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await expect.poll(() => page.evaluate(() => document.querySelector('.tableau-direct').getAnimations({ subtree: true }).map((a) => a.animationName ?? a.transitionProperty))).toEqual([]);
    await sansDebordement(page);
    const lettres = page.locator('.code .volet');
    expect((await lettres.first().boundingBox()).x, 'le code se lit de gauche à droite').toBeLessThan((await lettres.last().boundingBox()).x);
    const acces = await page.locator('.acces').boundingBox();
    expect(acces.x).toBeGreaterThan(900);
    await capturer(page, `rtl-${test.info().project.name}`);
});
