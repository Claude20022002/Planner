// Rôle : le contrôle des skills (scripts/verifier-skills.mjs) attend les bons skills et lit bien la fiche de session.
import test from 'node:test';
import assert from 'node:assert/strict';
import { controler, lireSection, skillsAttendus } from '../verifier-skills.mjs';

const FICHE = 'docs/sessions/2026-12-30-feat-essai.md';
const fiche = (section) => `# Session\n\n## Fait\n\n- impeccable\n\n${section}\n## Vérifié\n\n- conception-mobile\n`;
const avec = (fichiers, section) => controler([...fichiers, FICHE], () => fiche(section));

for (const [fichier, attendus] of [
    ['mobile/src/app/semaine.jsx', ['unslop', 'conception-mobile', 'impeccable']],
    ['frontend/src/pages/Cours.jsx', ['unslop', 'modern-web-guidance', 'impeccable']],
    ['vitrine/src/pages/index.astro', ['unslop', 'audit-vitrine', 'modern-web-guidance']],
    ['backend/routes/coursRoutes.js', ['unslop', 'securite-droits']],
    ['backend/migrations/0200-essai.js', ['unslop', 'protection-donnees']],
    ['vitrine/public/logo.png', ['unslop', 'juridique']],
    ['shared/accords.js', ['unslop']],
    ['frontend/src/pages/Cours.test.jsx', ['unslop']],
    ['mobile/__tests__/semaine.test.js', ['unslop']],
    ['backend/routes/tests/aide.js', ['unslop']],
    ['backend/routes/contestsRoutes.js', ['unslop', 'securite-droits']],
]) test(`${fichier} : ${attendus.join(', ')}`, () => assert.deepEqual(skillsAttendus([fichier]), attendus));

test('rien de touché : rien d’attendu', () => assert.deepEqual(skillsAttendus([]), []));

test('la section est lue seule, sans le commentaire du modèle', () => {
    assert.equal(lireSection(fiche('## Skills appliqués\n\n<!-- `unslop` -->\n')), '');
    assert.equal(lireSection(fiche('## Skills appliqués\r\n\r\n- `unslop` : noms\r\n')), '- `unslop` : noms');
    assert.equal(lireSection(fiche('## Skills appliqués\n\n- `unslop`\n<!-- jamais refermé\n')), '- `unslop`');
    assert.equal(lireSection(fiche('')), null);
});

test('fiche complète : accepté', () => {
    assert.deepEqual(avec(['mobile/src/a.jsx'], '## Skills appliqués\n\n- `unslop`, `conception-mobile`, `impeccable` : espacements\n').erreurs, []);
});

test('section absente, vide, ou skill cité ailleurs dans la fiche : refusé', () => {
    assert.equal(avec(['shared/a.js'], '').erreurs.length, 2);
    assert.equal(avec(['shared/a.js'], '## Skills appliqués\n\n<!-- à remplir -->\n').erreurs.length, 2);
    assert.match(avec(['mobile/src/a.jsx'], '## Skills appliqués\n\n- `unslop` : textes\n').erreurs[0], /conception-mobile, impeccable$/);
});

test('fiche d’avant la règle : pas contrôlée ; PR sans fiche : avertissement', () => {
    const refus = () => assert.fail('fiche lue');
    assert.deepEqual(controler(['mobile/src/a.jsx', 'docs/sessions/2026-12-29-feat-a.md'], refus).erreurs, []);
    assert.match(controler(['mobile/src/a.jsx'], refus).avertissement, /aucune fiche/);
});
