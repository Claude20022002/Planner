// Parcourt le prototype dans Chrome, sur ordinateur et sur mobile : erreurs de console et toute requête hors du serveur local.
// Lancement, depuis docs/maquettes/guide-formulaire : python -m http.server 8765 --bind 127.0.0.1
// puis, dans un autre terminal : node outils/parcours.cjs. Variables facultatives : PORT (8765 par défaut)
// et PLAYWRIGHT (dossier du paquet ; par défaut celui de frontend/node_modules).
const os = require("os");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || path.join(__dirname, "../../../../frontend/node_modules/playwright"));
const PORT = process.env.PORT || 8765;
const BASE = `http://127.0.0.1:${PORT}/`;
const SORTIE = path.join(os.tmpdir(), "guide-formulaire-captures");
const ECRANS = { ordinateur: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };

(async () => {
  require("fs").mkdirSync(SORTIE, { recursive: true });
  const navigateur = await chromium.launch({ channel: "chrome" });
  let echec = false;
  for (const [nom, viewport] of Object.entries(ECRANS)) {
    const erreurs = [], sorties = [];
    const page = await navigateur.newPage({ viewport });
    page.on("pageerror", e => erreurs.push(e.message));
    page.on("console", m => m.type() === "error" && erreurs.push(m.text()));
    page.on("request", r => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) sorties.push(r.url()); });
    const capture = async (etape, ms) => { await page.waitForTimeout(ms); await page.screenshot({ path: `${SORTIE}/${nom}-${etape}.png` }); };
    await page.goto(BASE + "index.html");
    await page.waitForSelector("#titre-question", { timeout: 30000 });
    await capture("1-accueil", 2500);
    await page.keyboard.press("Enter");
    await capture("2-montrer", 2200);
    await page.keyboard.type("Amina", { delay: 80 });
    await capture("3-saisie", 300);
    await page.keyboard.press("Enter");
    await capture("4-bravo", 900);
    await page.waitForTimeout(1500);
    await page.keyboard.press("b");
    await page.waitForTimeout(2300);
    await page.keyboard.type("amina.exemple", { delay: 40 });
    await capture("5-discret", 200);
    await page.keyboard.press("Enter");
    await capture("6-oups", 900);
    if (erreurs.length || sorties.length) echec = true;
    console.log(`${nom} : erreurs : ${erreurs.length ? erreurs.join(" | ") : "aucune"} ; requêtes sortantes : ${sorties.length ? sorties.join(", ") : "aucune"}`);
    await page.close();
  }
  await navigateur.close();
  console.log(`Captures : ${SORTIE}`);
  process.exit(echec ? 1 : 0);
})();
