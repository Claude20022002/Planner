// Formulaire du prototype (étude 19) : une question par écran, une bulle, et un guide branché par un adaptateur.
// Contrat de l'adaptateur (window.guide) :
//   titre, mention                      bandeau de la démo
//   variantes?: [{ cle, role, vignette }], choisir?(cle)   choix du guide à l'accueil (nommé par son rôle)
//   preparer(conteneur): Promise        construit le guide dans le conteneur
//   jouer(etat, { agiter }): Promise    etats : salut, montrer, reflechir, discret, oups, bravo
//   saisie?(champ, valeur)              à chaque frappe
//   parler?(texte)                      voix, si la technologie en a une
(function () {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const guide = window.guide;

  document.body.insertAdjacentHTML("afterbegin", `
    <nav class="bandeau"><a href="../../etude-marche/19-guide-anime-formulaires.md">← L'étude</a><b>${guide.titre}</b><span>${guide.mention}</span></nav>
    <main class="scene">
      <section class="carte" aria-labelledby="titre-question">
        <div class="progression" aria-hidden="true"><span id="barre"></span></div>
        <p class="etape" id="etape"></p>
        <form class="question" id="question" novalidate></form>
        <div class="confettis" id="confettis" aria-hidden="true"></div>
      </section>
      <aside class="coin-guide" aria-label="Guide">
        <div class="bulle" id="bulle" aria-hidden="true"></div>
        <p class="lecteur" id="annonce" aria-live="polite"></p>
        <div class="figurine-pied"><div class="guide-scene" id="guide-scene"><p class="chargement">Chargement du guide…</p></div>
          <div class="ombre-sol"></div></div>
      </aside>
    </main>`);

  // ---------- Gestes, avec retour automatique ----------
  let jeton = 0;
  async function jouer(etat, { agiter = 0, puis = null, apres = 900 } = {}) {
    const n = ++jeton;
    await guide.jouer(etat, { agiter });
    if (etat === "bravo" && !calme) {
      const pied = document.getElementById("guide-scene");
      pied.classList.remove("saut"); void pied.offsetWidth; pied.classList.add("saut");
    }
    if (puis) { await attendre(apres); if (n === jeton) jouer(puis); }
  }

  // ---------- La bulle ----------
  const bulle = document.getElementById("bulle"), annonce = document.getElementById("annonce");
  let jetonBulle = 0;
  async function dire(texte) {
    const n = ++jetonBulle;
    annonce.textContent = texte;
    guide.parler?.(texte);
    bulle.classList.remove("pop"); void bulle.offsetWidth; bulle.classList.add("pop");
    if (calme) { bulle.textContent = texte; return; }
    bulle.innerHTML = '<span></span><i class="curseur"></i>';
    const zoneTexte = bulle.firstChild;
    for (let k = 1; k <= texte.length; k++) {
      if (n !== jetonBulle) return;
      zoneTexte.textContent = texte.slice(0, k);
      await attendre(texte[k - 1] === " " ? 12 : 22);
    }
    if (n === jetonBulle) bulle.lastChild.remove();
  }

  // ---------- Les questions ----------
  const reponses = {};
  const prenom = () => reponses.prenom ? ` ${reponses.prenom}` : "";
  const QUESTIONS = [
    { cle: "prenom", type: "texte", titre: "Comment vous appelez-vous ?", aide: "Votre prénom suffit.",
      guide: () => "Commençons simplement : votre prénom, dans le champ ici.",
      valider: v => v.trim().length >= 2 || "Il me faut au moins deux lettres 🙂",
      reaction: v => `Enchanté, ${v.trim()} ! Ravi de faire votre connaissance.` },
    { cle: "profil", type: "choix", titre: "Vous êtes…", aide: "Choisissez une réponse.",
      options: ["Élève", "Parent", "Enseignant", "Autre"],
      guide: () => `Dites-moi qui vous êtes${prenom()}, je m'adapte !`,
      reaction: v => ({ "Élève": "Super, bienvenue parmi nous !", "Parent": "Merci de prendre ce temps pour l'école.",
        "Enseignant": "Ah, un collègue ! 👋", "Autre": "Très bien, noté." })[v] },
    { cle: "email", type: "email", titre: "Votre adresse e-mail ?", aide: "Pour vous envoyer une copie de vos réponses.",
      discret: true, guide: () => "Votre adresse e-mail. Promis, je ne regarde pas !",
      valider: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Oups, cette adresse semble incomplète. Vous avez bien mis un @ ?",
      reaction: () => "Parfait, c'est noté." },
    { cle: "note", type: "note", titre: "Comment s'est passée la rentrée ?", aide: "De 1 (pas bien) à 5 (très bien).",
      guide: () => "Soyez honnête, ça nous aide vraiment !",
      reaction: v => v >= 4 ? "Génial, ça fait plaisir à entendre !" : v === 3 ? "D'accord, on peut faire mieux." : "Désolé… dites-nous ce qui n'a pas marché." },
    { cle: "commentaire", type: "long", titre: "Un mot à ajouter ?", aide: "Facultatif. Entrée + Maj pour aller à la ligne.",
      facultatif: true, guide: () => reponses.note <= 2 ? "Je vous écoute, qu'est-ce qui n'a pas marché ?" : "Une idée, une remarque ? C'est le moment.",
      reaction: () => "Merci pour ce retour !" },
  ];
  const EMOJIS = ["😞", "🙁", "😐", "🙂", "🤩"];
  const NOTES = ["Pas bien", "Bof", "Moyen", "Bien", "Très bien"];

  const zone = document.getElementById("question"), barre = document.getElementById("barre"),
    etape = document.getElementById("etape");
  let index = -1, minuterie = null, enPause = null;

  function surveiller() {
    clearTimeout(minuterie);
    if (index < 0 || index >= QUESTIONS.length) return;
    minuterie = setTimeout(() => {
      jouer("salut", { agiter: 2, puis: "montrer", apres: 400 });
      dire("Besoin d'un coup de main ? Répondez ici, puis appuyez sur Entrée.");
    }, 12000);
  }

  function afficher(html) {
    zone.innerHTML = html;
    zone.classList.remove("entre"); void zone.offsetWidth; zone.classList.add("entre");
  }

  function choixGuide() {
    if (!guide.variantes) return "";
    return `<p class="aide">Choisissez votre guide :</p><div class="guides">${guide.variantes.map(v => `
      <button type="button" data-guide="${v.cle}" aria-pressed="${v.cle === guide.actuel}">
        <span class="vignette" style="${v.vignette}"></span><b>${v.role}</b></button>`).join("")}</div>`;
  }

  function accueil() {
    index = -1; etape.textContent = ""; barre.style.width = "0";
    afficher(`
      <h1 id="titre-question">Questionnaire de rentrée</h1>
      <p class="aide">5 questions, environ 2 minutes.</p>${choixGuide()}
      <div class="actions"><button class="bouton">Commencer</button><span class="astuce">ou appuyez sur Entrée ↵</span></div>`);
    zone.querySelectorAll("[data-guide]").forEach(b => b.onclick = async () => {
      zone.querySelectorAll("[data-guide]").forEach(x => x.setAttribute("aria-pressed", x === b));
      zone.querySelector(".bouton").focus();
      await guide.choisir(b.dataset.guide);
      jouer("salut", { agiter: 1 });
      dire("Bonjour ! Je vous accompagne jusqu'au bout.");
    });
    zone.onsubmit = e => { e.preventDefault(); poser(0); };
    zone.querySelector(".bouton").focus({ preventScroll: true });
    jouer("salut", { agiter: 2 });
    dire("Bonjour ! Je vais vous guider, c'est rapide promis.");
  }

  function champ(q) {
    const v = reponses[q.cle] ?? "";
    if (q.type === "texte") return `<input type="text" id="champ" autocomplete="given-name" value="${v}" aria-labelledby="titre-question">`;
    if (q.type === "email") return `<input type="email" id="champ" autocomplete="email" value="${v}" aria-labelledby="titre-question">`;
    if (q.type === "long") return `<textarea id="champ" aria-labelledby="titre-question">${v}</textarea>`;
    if (q.type === "choix") return `<div class="choix" role="group" aria-labelledby="titre-question">${q.options.map((o, k) =>
      `<button type="button" data-valeur="${o}" aria-pressed="${v === o}"><span class="touche">${"ABCD"[k]}</span>${o}</button>`).join("")}</div>`;
    return `<div class="notes" role="group" aria-labelledby="titre-question">${EMOJIS.map((e, k) =>
      `<button type="button" data-valeur="${k + 1}" aria-pressed="${v === k + 1}" aria-label="${k + 1} : ${NOTES[k]}">${e}<small>${NOTES[k]}</small></button>`).join("")}</div>`;
  }

  function poser(n) {
    index = n;
    clearTimeout(enPause);
    const q = QUESTIONS[n];
    etape.textContent = `Question ${n + 1} sur ${QUESTIONS.length}`;
    barre.style.width = `${n / QUESTIONS.length * 100}%`;
    const boutons = q.type === "choix" || q.type === "note";
    afficher(`
      <h1 id="titre-question">${q.titre}</h1><p class="aide">${q.aide}</p>${champ(q)}
      <div class="actions">
        ${boutons ? "" : `<button class="bouton">${n === QUESTIONS.length - 1 ? "Envoyer" : "Continuer"}</button>
          <span class="astuce">Entrée ↵</span>`}
        ${n > 0 ? '<button type="button" class="bouton discret" id="retour">← Retour</button>' : ""}
      </div>`);
    jouer("montrer");
    dire(q.guide());
    surveiller();
    const entree = document.getElementById("champ");
    if (entree) {
      entree.focus();
      entree.addEventListener("input", () => {
        zone.classList.remove("invalide");
        surveiller();
        guide.saisie?.(entree, entree.value);
        const etat = q.discret ? "discret" : "reflechir";
        if (q.type === "long" || q.discret || entree.value.length > 2) {
          if (guide.etat !== etat) { jouer(etat); if (q.type === "long") dire("Je vous écoute… ✍️"); }
          clearTimeout(enPause);
          enPause = setTimeout(() => jouer("montrer"), 1600);
        }
      });
      if (q.type === "long") entree.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); zone.requestSubmit(); } });
    }
    zone.querySelectorAll("[data-valeur]").forEach(b => b.onclick = () => {
      zone.querySelectorAll("[data-valeur]").forEach(x => x.setAttribute("aria-pressed", x === b));
      valider(q, q.type === "note" ? Number(b.dataset.valeur) : b.dataset.valeur);
    });
    const retour = document.getElementById("retour");
    if (retour) retour.onclick = () => poser(n - 1);
    zone.onsubmit = e => { e.preventDefault(); valider(q, entree ? entree.value : reponses[q.cle]); };
  }

  async function valider(q, valeur) {
    clearTimeout(minuterie);
    clearTimeout(enPause);
    const vide = valeur === undefined || String(valeur).trim() === "";
    const verdict = vide ? (q.facultatif || "Il me manque juste cette réponse 🙂") : (q.valider ? q.valider(valeur) : true);
    if (verdict !== true) {
      zone.classList.remove("invalide"); void zone.offsetWidth; zone.classList.add("invalide");
      jouer("oups", { puis: "montrer", apres: 1800 });
      dire(verdict);
      document.getElementById("champ")?.focus();
      surveiller();
      return;
    }
    reponses[q.cle] = typeof valeur === "string" ? valeur.trim() : valeur;
    const triste = q.cle === "note" && valeur <= 2;
    jouer(triste ? "reflechir" : "bravo");
    if (!vide) dire(q.reaction(valeur));
    await attendre(calme ? 600 : 1500);
    index + 1 < QUESTIONS.length ? poser(index + 1) : fin();
  }

  function confettis() {
    if (calme) return;
    const boite = document.getElementById("confettis");
    const teintes = ["#2A679F", "#A6CAEE", "#DEB565", "#D9765F", "#7FA36B", "#836CB0"];
    for (let k = 0; k < 60; k++) {
      const c = document.createElement("i");
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = teintes[k % teintes.length];
      c.style.animationDelay = `${Math.random() * .5}s`;
      c.style.animationDuration = `${1.2 + Math.random()}s`;
      boite.append(c);
      setTimeout(() => c.remove(), 2800);
    }
  }

  function fin() {
    index = QUESTIONS.length;
    etape.textContent = "Terminé";
    barre.style.width = "100%";
    const lignes = { prenom: "Prénom", profil: "Profil", email: "E-mail", note: "Rentrée", commentaire: "Commentaire" };
    afficher(`
      <h1 id="titre-question">Merci${prenom()} ! 🎉</h1>
      <p class="aide">Vos réponses sont envoyées (dans ce prototype, elles restent sur votre écran).</p>
      <ul class="recap">${Object.entries(lignes).filter(([c]) => reponses[c]).map(([c, l]) =>
        `<li><b>${l} :</b> ${c === "note" ? `${EMOJIS[reponses.note - 1]} ${NOTES[reponses.note - 1]}` : reponses[c]}</li>`).join("")}</ul>
      <div class="actions"><button class="bouton">Recommencer</button></div>`);
    zone.onsubmit = e => { e.preventDefault(); for (const c in reponses) delete reponses[c]; accueil(); };
    confettis();
    jouer("bravo", { puis: "salut", apres: 1400 });
    dire(`C'est fini ! Merci${prenom()}, à très vite.`);
  }

  // Raccourcis clavier des choix : A, B, C, D ou 1 à 5.
  document.addEventListener("keydown", e => {
    if (index < 0 || index >= QUESTIONS.length || e.target.matches("input, textarea")) return;
    const k = "abcd".indexOf(e.key.toLowerCase()) + 1 || Number(e.key);
    zone.querySelectorAll("[data-valeur]")[k - 1]?.click();
  });

  const scene = document.getElementById("guide-scene");
  guide.preparer(scene).then(() => { scene.querySelector(".chargement")?.remove(); accueil(); })
    .catch(e => { scene.innerHTML = `<p class="chargement">Le guide n'a pas pu se charger : ${e.message || e}</p>`; accueil(); });
})();
