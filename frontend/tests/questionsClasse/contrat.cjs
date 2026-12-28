// Réponses fictives de la classe, avec une frontière entre TD A et TD B.
const espace = '/api/questions-classe/classes/12';
const groupeA = '34';
const groupeB = '35';
const classe = `${espace}/${groupeA}`;
const fils = `${classe}/fils`;
const fil = `${fils}/7`;
const moderation = '/api/questions-classe/moderation';
const signalement = `${fil}/signalements/9`;
const auteur = { role: 'etudiant', est_moi: true, nom: null };
const question = { id_question: 7, titre: 'Une question', texte: 'Le texte <script> reste en clair.', auteur, etat: 'sans_reponse', reponse: null };
const reponse = {
  id_reponse: 8, texte: 'Voici le résultat.', auteur: { role: 'enseignant', est_moi: false, nom: 'Professeure Test' },
};
const avecReponse = { ...question, etat: 'votre_question_a_recu_une_reponse', reponse };
const classeDe = (id) => ({
  id_cours: 12, id_groupe: Number(id), code_cours: 'COU', nom_cours: 'Cours de test',
  nom_groupe: id === groupeA ? 'TD A' : 'TD B', questions_actives: true,
});
const ok = async (route, json, status = 200) => {
  await route.fulfill({ status, json });
  return true;
};
const couper = async (route) => {
  await route.abort('connectionreset');
  return true;
};
const absent = (route) => ok(route, { message: 'Introuvable' }, 404);

async function ouvrir(page, {
  role = 'etudiant', langue = 'fr', idGroupe = groupeA, onRequete, depuisMesCours = false,
} = {}) {
  await page.addInitScript(({ langue }) => localStorage.setItem('hp.lang', langue), { langue });
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname;
    const methode = req.method();
    if (await onRequete?.({ route, req, url, p, methode })) return;
    if (p === '/api/auth/me') return ok(route, { user: { id_user: 11, role, prenom: 'Compte', nom: 'Test' } });
    if (p === '/api/auth/csrf-token') return ok(route, { csrfToken: 'jeton-de-test' });
    if (p === '/api/etudiant/cours') return ok(route, [classeDe(idGroupe)]);
    if (p === '/api/etudiant/cours/12/enseignants') return ok(route, []);
    if (p === `/api/classes/12/${idGroupe}/supports`) return ok(route, { classe: classeDe(idGroupe), gere: role === 'enseignant', sections: [] });
    if (p === `/api/classes/12/${idGroupe}/sondages`) return ok(route, { actif: false, sondages: [] });
    if (p === `${espace}/${idGroupe}`) return ok(route, { peut_publier: true, peut_repondre: role === 'enseignant' });
    if (p === `${espace}/${idGroupe}/fils` && methode === 'GET') return ok(route, { fils: [], curseur: null });
    if (p.startsWith('/api/questions-classe')) return absent(route);
    return ok(route, {});
  });
  const prefixe = role === 'enseignant' ? '/mes-classes' : '/mes-cours';
  await page.goto(depuisMesCours ? prefixe : `${prefixe}/12/${idGroupe}`);
}

async function violationsAxe(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  return page.locator('[lang][dir]').evaluate(async (element) => (await axe.run(element, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  })).violations.map(({ id, nodes }) => ({ id, elements: nodes.map((n) => n.target) })));
}

module.exports = { ouvrir, classe, groupeB, fils, fil, moderation, signalement, question, avecReponse, ok, absent, couper, violationsAxe };
