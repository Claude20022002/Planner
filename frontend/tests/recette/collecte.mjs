/**
 * Collecte des événements du navigateur pendant la recette QUA-13 (plan, § 4.4) : erreurs de la
 * console, exceptions de la page, requêtes avortées et réponses HTTP en erreur, avec méthode, route
 * nettoyée, code et durée. Les valeurs sont nettoyées au moment de la collecte : ni paramètre de
 * requête, ni jeton, ni corps, ni en-tête.
 *
 * Exporte aussi le nettoyage des textes (messages d'erreur) et les masques des captures.
 */

// Jetons et secrets possibles dans un texte : paramètres de lien, longues suites hexadécimales ou base32
const SECRETS = [
  [/([?&](token|id|code|cle|secret)=)[^&\s"']+/gi, "$1…"],
  [/\b[a-f0-9]{24,}\b/gi, "…"],
  [/\b[A-Z2-7]{16,}\b/g, "…"],
  [/(Bearer\s+)[\w.-]+/gi, "$1…"],
];

// Couleurs du terminal dans les messages de Playwright
const ANSI = new RegExp(String.fromCharCode(27) + "\\[[0-9;]*m", "g");

/** Texte débarrassé des couleurs et des secrets, borné en longueur. */
export const nettoyerTexte = (texte, max = 600) => {
  let propre = String(texte ?? "").replace(ANSI, "");
  for (const [motif, remplacement] of SECRETS) propre = propre.replace(motif, remplacement);
  return propre.length > max ? `${propre.slice(0, max)}…` : propre;
};

/** Route d'une adresse, sans origine ni paramètres ; les identifiants numériques deviennent « :id ». */
export const nettoyerRoute = (adresse) => {
  try {
    const { pathname } = new URL(adresse);
    return pathname.replace(/\/\d+(?=\/|$)/g, "/:id").replace(/\/[a-f0-9-]{20,}(?=\/|$)/gi, "/:jeton");
  } catch {
    return "(adresse illisible)";
  }
};

// Ressources du serveur de développement (Vite) : leur échec n'est pas une erreur de l'application
const estRessourceDuSite = (route) => route.startsWith("/@") || route.startsWith("/node_modules/") || route.startsWith("/src/");

/**
 * Branche la collecte sur une page. Rend { debut(id), fin() } : les événements survenus entre les
 * deux appels sont rendus par fin(), avec pour chacun { type, texte, methode, route, code, duree }.
 */
export const brancherCollecte = (page) => {
  let courants = [];
  const ajouter = (evenement) => courants.push(evenement);

  page.on("console", (message) => {
    if (message.type() === "error") ajouter({ type: "console", texte: nettoyerTexte(message.text(), 300) });
  });
  page.on("pageerror", (erreur) => ajouter({ type: "exception", texte: nettoyerTexte(erreur.message, 300) }));
  page.on("requestfailed", (requete) => {
    const route = nettoyerRoute(requete.url());
    const raison = requete.failure()?.errorText ?? "inconnue";
    // Une navigation qui interrompt une lecture en cours n'est pas une panne
    if (raison === "net::ERR_ABORTED" || estRessourceDuSite(route)) return;
    ajouter({ type: "avortee", methode: requete.method(), route, texte: raison });
  });
  page.on("response", (reponse) => {
    if (reponse.status() < 400) return;
    const requete = reponse.request();
    const route = nettoyerRoute(reponse.url());
    const timing = requete.timing();
    ajouter({ type: "http", methode: requete.method(), route, code: reponse.status(), duree: timing.responseEnd > 0 ? Math.round(timing.responseEnd) : null });
  });

  return {
    debut: () => {
      courants = [];
    },
    fin: () => {
      const rendus = courants;
      courants = [];
      return rendus;
    },
  };
};

/**
 * Vrai si l'événement est permis par l'étape : { methode, route, code } (route exacte, après
 * nettoyage). Les messages de la console qui accompagnent une réponse permise le sont aussi.
 */
export const estPermis = (evenement, permis = []) =>
  permis.some((p) => {
    if (evenement.type === "http") return p.methode === evenement.methode && p.route === evenement.route && p.code === evenement.code;
    if (evenement.type !== "console" || !p.code) return false;
    // « Failed to load resource… status of 401 », ou le journal du client d'API sur la même route
    const journalApi = evenement.texte.includes(`endpoint: ${p.route.replace(/^\/api/, "")},`) && evenement.texte.includes(`status: ${p.code}`);
    return evenement.texte.includes(`status of ${p.code}`) || journalApi;
  });

/**
 * Sondes de session d'un visiteur pas encore connecté (connexion, lien d'activation) : le site
 * demande le compte courant puis tente de renouveler la session ; les deux refus (401) sont attendus.
 */
export const SESSION_ABSENTE = [
  { methode: "GET", route: "/api/auth/me", code: 401 },
  { methode: "POST", route: "/api/auth/refresh", code: 401 },
];

/** Phrase lisible d'un événement, pour le rapport. */
export const decrireEvenement = (e) => {
  if (e.type === "http") return `HTTP ${e.code} · ${e.methode} ${e.route}${e.duree !== null ? ` · ${e.duree} ms` : ""}`;
  if (e.type === "avortee") return `Requête avortée · ${e.methode} ${e.route} · ${e.texte}`;
  if (e.type === "exception") return `Exception de la page · ${e.texte}`;
  return `Console · ${e.texte}`;
};

/**
 * Masques des captures (plan, § 4.4) : mots de passe, clés et codes affichés (`code`) partout ; sur
 * les écrans du premier compte, toutes les zones de saisie et la liste des codes de secours.
 */
export const masques = (page, { saisies = false } = {}) => {
  const liste = [page.locator('input[type="password"]'), page.locator("code")];
  if (saisies) liste.push(page.locator("input:not([type=checkbox]):not([type=radio]), textarea"), page.locator("ol li"));
  return liste;
};
