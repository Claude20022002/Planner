/**
 * Mesures du studio en lecture au profil lent (EDT-09 E2, pas 7 ; question 12 du plan de travail : Chrome, processeur
 * ralenti six fois, réseau « Slow 3G », par CDP). Lancées par studio-e2.spec.cjs avec STUDIO_MESURES=1 seulement, sans
 * seuil (décision du chef du 23 déc.) : les chiffres vont dans bench/studio/mesures.md et dans la PR.
 *
 * Toute la boucle tourne dans la page, pour ne pas compter les allers et retours de Playwright : Entrée sur la séance,
 * temps jusqu'au verdict de la case atteinte, puis jusqu'au verdict de toutes les cases ; Échap ; et ainsi de suite.
 * Puis, la grille calculée, le temps d'une flèche jusqu'à l'annonce dans la barre d'état. Les tâches longues sont
 * relevées par PerformanceObserver.
 */
const zlib = require("node:zlib");

const TOURS = 30;
// Ralentissement du processeur : 6 pour le profil lent ; STUDIO_CPU=1 donne la mesure de référence du poste
const RALENTI = Number(process.env.STUDIO_CPU || 6);
// Profil « Slow 3G » de Chrome : 400 ms × 5 de latence, 500 kbit/s × 0,8 dans chaque sens
const SLOW_3G = { offline: false, latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000 };

const centile = (valeurs, p) => {
  const tries = [...valeurs].sort((a, b) => a - b);
  return Number(tries[Math.min(tries.length - 1, Math.ceil((p / 100) * tries.length) - 1)].toFixed(1));
};
const resume = (valeurs) => ({ p50: centile(valeurs, 50), p95: centile(valeurs, 95), max: Number(Math.max(...valeurs).toFixed(1)), n: valeurs.length });

/** La boucle, exécutée dans la page. */
const boucle = async (tours) => {
  const attendre = (condition) => new Promise((fin) => {
    const essai = () => (condition() ? fin(performance.now()) : requestAnimationFrame(essai));
    essai();
  });
  const longues = [];
  new PerformanceObserver((liste) => longues.push(...liste.getEntries().map((e) => e.duration))).observe({ type: "longtask", buffered: false });
  const grille = document.querySelector('[role="grid"]');
  const touche = (cible, key) => cible.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  const cases = () => [...grille.querySelectorAll('[role="gridcell"][tabindex]')];
  const fini = (c) => c?.dataset.verdict && c.dataset.verdict !== "calcul";
  const atteinte = [];
  const complete = [];
  for (let i = 0; i < tours; i += 1) {
    const seance = grille.querySelector("[data-seance]");
    seance.focus();
    const depart = performance.now();
    touche(seance, "Enter");
    atteinte.push((await attendre(() => fini(document.activeElement))) - depart);
    complete.push((await attendre(() => cases().length > 0 && cases().every(fini))) - depart);
    touche(document.activeElement, "Escape");
    await attendre(() => !grille.querySelector("[data-verdict]"));
  }
  // Déplacements, la grille calculée : flèche, puis l'annonce de la case atteinte
  grille.querySelector("[data-seance]").focus();
  touche(document.activeElement, "Enter");
  await attendre(() => cases().length > 0 && cases().every(fini));
  const barre = document.querySelector('[role="status"]');
  const deplacement = [];
  const sens = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
  for (let i = 0; i < tours; i += 1) {
    const avant = barre.textContent;
    const depart = performance.now();
    // Une flèche qui déplace le focus appelle preventDefault() : dispatchEvent rend false. Sans voisin, rien ne bouge
    if (touche(document.activeElement, sens[i % sens.length])) continue;
    const arrivee = await Promise.race([attendre(() => barre.textContent !== avant), new Promise((f) => setTimeout(() => f(null), 2000))]);
    if (arrivee) deplacement.push(arrivee - depart);
  }
  return { atteinte, complete, deplacement, longues };
};

/**
 * Mesure au profil lent, la page déjà ouverte (le serveur de développement de Vite sert des centaines de modules :
 * son chargement en Slow 3G ne dit rien du site construit, dont le poids se lit dans le build). Réseau : la lecture
 * du jeu de la semaine en Slow 3G, par fetch depuis la page. Processeur : la boucle du verdict à ×6.
 */
const mesurerStudio = async (page, { api }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  try {
    await cdp.send("Network.emulateNetworkConditions", SLOW_3G);
    const lecture = await page.evaluate(async (url) => {
      const depart = performance.now();
      const reponse = await fetch(url, { credentials: "include", cache: "no-store" });
      const texte = await reponse.text();
      return { statut: reponse.status, duree: performance.now() - depart, texte };
    }, api);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const corps = Buffer.from(lecture.texte);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: RALENTI });
    const series = await page.evaluate(boucle, TOURS);
    return {
      profil: `Chrome, CPU ×${RALENTI} (verdict) ; Slow 3G (lecture du jeu)`,
      lectureDuJeuSlow3gMs: Math.round(lecture.duree),
      statut: lecture.statut,
      jeu: { brutKio: Number((corps.length / 1024).toFixed(1)), gzipKio: Number((zlib.gzipSync(corps).length / 1024).toFixed(1)) },
      verdictCaseAtteinteMs: resume(series.atteinte),
      grilleCompleteMs: resume(series.complete),
      deplacementMs: series.deplacement.length ? resume(series.deplacement) : null,
      tachesLongues: { nombre: series.longues.length, plusLongueMs: series.longues.length ? Math.round(Math.max(...series.longues)) : 0 },
    };
  } finally {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  }
};

module.exports = { mesurerStudio, centile };
