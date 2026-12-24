// Rôle : test de régression (alerte CodeQL triée par la sécurité, nuit du 24 déc.) : le dépôt du CV de la
// fiche enseignant (PUT /moi/fiche-enseignant/cv) passe par le même limiteur que les autres dépôts du
// fichier de routes (30 par heure et par compte), avant la lecture du corps.
const { default: routes } = await import("../../routes/espaceCoursRoutes.js");
const { authenticateToken } = await import("../../middleware/authMiddleware.js");

const couche = (methode, chemin) => routes.stack.find(({ route }) => route?.path === chemin && route.methods[methode]);
const gestionnaires = (methode, chemin) => couche(methode, chemin).route.stack.map(({ handle }) => handle);

// Le limiteur des dépôts, tel que la route des fichiers d'une classe le reçoit (session, droit, limiteur)
const limiteDepots = gestionnaires("post", "/classes/:idCours/:idGroupe/fichiers")[2];

test("le dépôt d'un fichier de classe porte bien le limiteur des dépôts (repère du test)", () => {
    expect(gestionnaires("post", "/sections-cours/:id/fichiers")[2]).toBe(limiteDepots);
});

test("PUT /moi/fiche-enseignant/cv : session d'abord, puis le limiteur des dépôts avant la lecture du PDF", () => {
    const pile = gestionnaires("put", "/moi/fiche-enseignant/cv");
    expect(pile[0]).toBe(authenticateToken);
    const position = pile.indexOf(limiteDepots);
    expect(position).toBeGreaterThan(0);
    // Les deux derniers sont la lecture du PDF et le traitement : le limiteur passe avant eux
    expect(position).toBeLessThan(pile.length - 2);
});
