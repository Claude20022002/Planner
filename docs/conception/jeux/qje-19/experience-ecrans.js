// Rôle : écrans des maquettes de l'expérience des quiz (QJE-19). Chaque fonction rend le HTML d'un écran ; `e` porte l'étape et les compteurs.
/* global ICONES, QR, QUIZ, ACTIVITES */
/* exported tableau, etudiant, prof, activitesSite, activitesTelephone */
const ic = (nom) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nom]}</svg>`;
const lettre = (i) => 'ABCDEFGH'[i];
const volet = (texte, classe = '', n = 0) => `<span class="volet ${classe}" style="--n:${n}">${texte}</span>`;
const points = (n) => `${n.toLocaleString('fr-FR')} points`;
// Sondage en direct : les barres se montrent à partir de cinq réponses, puis avancent par petits groupes
const SEUIL = 5;
const votesPar = (combien) => QUIZ.sondage.choix.map((_, i) => QUIZ.sondage.votes.slice(0, combien).filter((v) => v === i).length);
const partSondage = (n, combien) => (combien ? n / combien : 0);
const phraseSeuil = (e) => (e.montrees >= SEUIL ? 'Les barres avancent toutes les trois secondes. Personne ne voit qui a répondu quoi.' : `Les barres se montrent à la ${SEUIL}e réponse.`);
const recuesTotal = QUIZ.choix.reduce((s, c) => s + c.nombre, 0);
const part = (nombre) => nombre / recuesTotal;
const pourCent = (nombre) => `${Math.round(part(nombre) * 100)} %`;
const qr = () => `<div class="qr"><svg viewBox="0 0 ${QR.cote} ${QR.cote}" role="img" aria-label="QR code pour rejoindre le quiz"><path d="${QR.trace}"/></svg></div>`;
const code = (bascule) => `<div class="code ${bascule ? 'bascule' : ''}" role="img" aria-label="Code ${[...QUIZ.code].join(' ')}">${[...QUIZ.code].map((c, i) => volet(c, '', i)).join('')}</div>`;
const bouton = (texte, genre, action) => `<button type="button" class="bouton ${genre}" data-action="${action}">${texte}</button>`;
const fil = () => `Question ${QUIZ.numero} sur ${QUIZ.total}`;
const bonneMarque = () => `<em class="marque">${ic('check')} Bonne réponse</em>`;
const jauge = (p) => `<div class="jauge"><i data-jauge style="--p:${p}"></i></div>`;

/* ---------- Tableau ---------- */

const acces = (e) => {
  if (e.etape === 'attente') return `<div role="group" class="acces" aria-label="Rejoindre le quiz">${qr()}${code(true)}<small class="adresse">Scannez, ou écrivez ce code sur<br><b>${QUIZ.adresse}</b></small></div>`;
  if (e.etape.startsWith('fin')) return `<div role="group" class="acces" aria-label="Le quiz est terminé"><div class="temps"><b class="clos">Quiz terminé</b><small>${QUIZ.joueurs} étudiants</small></div></div>`;
  const ouvert = e.etape === 'question' || e.etape === 'sondage';
  const cases = Array.from({ length: QUIZ.joueurs }, (_, i) => `<i class="${i < e.recues ? 'la' : ''}"></i>`).join('');
  const suivi = ouvert
    ? `<div class="temps"><b data-temps role="timer">${e.restant}</b><small>secondes</small>${jauge(e.restant / QUIZ.duree)}</div>
       <div><span class="recues"><b data-recues>${e.recues}</b> réponses sur ${QUIZ.joueurs}</span><div class="arrivages" data-cases aria-hidden="true">${cases}</div></div>`
    : `<div class="temps"><b class="clos">Vote fermé</b><small>${e.recues} réponses sur ${QUIZ.joueurs}</small></div>`;
  return `<div role="group" class="acces" aria-label="Rejoindre et suivre le quiz">${qr()}<div>${code()}<small class="adresse">${QUIZ.adresse}</small></div>${suivi}</div>`;
};

const reponses = (e) => {
  const montre = e.etape !== 'question';
  const corrige = e.etape === 'correction';
  const lignes = QUIZ.choix.map((c, i) => {
    const bonne = corrige && c.bon;
    return `<li class="rep ${bonne ? 'bonne' : ''}">${volet(lettre(i), bonne ? 'bon' : '')}
      <div><p>${c.texte}${bonne ? bonneMarque() : ''}</p><div class="piste">${montre ? `<i style="--p:${part(c.nombre)}"></i>` : ''}</div></div>
      <div class="nb">${montre ? `<b>${c.nombre}</b> <span>${pourCent(c.nombre)}</span>` : ''}</div></li>`;
  }).join('');
  return `<ol class="reps ${montre ? 'montre' : ''} ${corrige ? 'corrige fige' : ''}">${lignes}</ol>`;
};

const reponsesSondage = (e) => {
  const visibles = e.montrees >= SEUIL ? votesPar(e.montrees) : null;
  return `<ol class="reps direct" data-sondage>${QUIZ.sondage.choix.map((texte, i) => `<li class="rep">${volet(lettre(i))}
    <div><p>${texte}</p><div class="piste"><i style="--p:${visibles ? partSondage(visibles[i], e.montrees) : 0}"></i></div></div>
    <div class="nb"><b data-voix>${visibles ? visibles[i] : ''}</b> <span data-part>${visibles ? `${Math.round(partSondage(visibles[i], e.montrees) * 100)} %` : ''}</span></div></li>`).join('')}</ol>`;
};

const rangs = (liste, premier = false) => liste.map(([nom, n], i) => `<li class="rang">${volet(i + 1, premier && i === 0 ? 'premier' : '')}<span>${nom}</span><b>${points(n)}</b></li>`).join('');

const SCENES = {
  attente: () => `<h2>${QUIZ.titre}</h2><p class="fil">${QUIZ.total} questions, 20 secondes chacune</p>
    <p class="compte" role="status">24 étudiants sont là</p><p class="noms">${QUIZ.arrivees.map((n) => `<span>${n}</span>`).join('')}</p>`,
  question: (e) => `<p class="fil">${fil()}</p><h2>${QUIZ.enonce}</h2>${reponses(e)}`,
  resultats: (e) => `<p class="fil">${fil()}</p><h2>${QUIZ.enonce}</h2>${reponses(e)}`,
  sondage: (e) => `<p class="fil">Sondage, sans nom <span class="enDirect">En direct</span></p><h2>${QUIZ.sondage.enonce}</h2>${reponsesSondage(e)}<p class="seuil" data-seuil>${phraseSeuil(e)}</p>`,
  sondageFerme: (e) => `<p class="fil">Sondage, sans nom</p><h2>${QUIZ.sondage.enonce}</h2>${reponsesSondage(e)}`,
  correction: (e) => `<p class="fil">${fil()}</p><h2>${QUIZ.enonce}</h2>${reponses(e)}
    <p class="bilan"><b>17 bonnes réponses sur ${recuesTotal}.</b> ${QUIZ.pourquoi}</p>`,
  classement: () => `<p class="fil">Après la question ${QUIZ.numero} sur ${QUIZ.total}</p><h2>Classement</h2>
    <div class="depart"><div><h3>Étudiants</h3><ol>${rangs(QUIZ.classement)}</ol></div><div><h3>Groupes de TP, en moyenne</h3><ol>${rangs(QUIZ.equipes)}</ol></div></div>`,
  finSansClassement: () => `<p class="fil">${QUIZ.titre}</p><h2>Bravo à toute la classe</h2><p class="reussite"><b>71 %</b> de bonnes réponses</p>`,
  finAvis: () => '<p class="fil">Votre avis sur le cours</p><h2>Merci à toute la classe</h2><p class="reussite">4 questions, sans nom</p>',
  fin: () => `<p class="fil">${QUIZ.titre}</p><h2>Bravo à toute la classe</h2>
    <ol class="podium">${rangs(QUIZ.classement.slice(0, 3), true)}</ol>
    <ol class="suite">${QUIZ.classement.slice(3).map(([nom, n], i) => `<li class="rang">${volet(i + 4)}<span>${nom}</span><b>${points(n)}</b></li>`).join('')}</ol>`,
  nuage: () => `<p class="fil">Question 4 sur ${QUIZ.total}, sans nom</p><h2>Un mot pour décrire un bon stock</h2>
    <div class="mots">${QUIZ.nuage.map(([m, n]) => `<span class="${n === 9 ? 'fort' : ''}" style="font-size:${1.5 + n * 0.42}em">${m}</span>`).join('')}</div>`,
  association: () => `<p class="fil">Question 5 sur ${QUIZ.total}</p><h2>Reliez chaque stock à son rôle</h2>
    <ol class="reps montre corrige">${QUIZ.association.map(([a, l, b, n], i) => `<li class="rep bonne">${volet(i + 1)}<div><p>${a}${volet(l, 'bon')}${b}</p><div class="piste"><i style="--p:${n / 30}"></i></div></div><div class="nb"><b>${n}</b> <span>sur 30</span></div></li>`).join('')}</ol>`,
};

const COMMANDES = {
  attente: [['Commencer', 'plein', 'question']],
  question: [['Fermer le vote', 'plein', 'resultats']],
  resultats: [['Montrer la bonne réponse', 'plein', 'correction']],
  sondage: [['Fermer le vote', 'plein', 'sondageFerme']],
  sondageFerme: [['Question suivante', 'plein', 'question']],
  correction: [['Montrer le classement', 'trait', 'classement'], ['Question suivante', 'plein', 'question']],
  classement: [['Question suivante', 'plein', 'question']],
  fin: [['Voir les résultats', 'plein', 'attente']],
  finSansClassement: [['Voir les résultats', 'plein', 'attente']],
  finAvis: [['Voir les résultats', 'plein', 'attente']],
  nuage: [['Question suivante', 'plein', 'question']],
  association: [['Question suivante', 'plein', 'question']],
};

const tableau = (e, theme = 'clair') => `<div class="cadre"><section class="tableau partie ${theme} ${e.etape === 'attente' ? 'attente' : ''}" aria-label="Tableau">${acces(e)}
  <div class="scene entre">${SCENES[e.etape](e)}<div class="commandes">${e.etape.startsWith('fin') ? '' : bouton('Terminer', 'fin discret', 'fin')}${bouton(`${ic('plein')} Plein écran`, 'discret', 'plein')}${COMMANDES[e.etape].map((c) => bouton(...c)).join('')}</div></div></section></div>`;

/* ---------- Téléphone de l'étudiant ---------- */

const enteteTel = (e, ouvert, titre = fil()) => `<header><div class="ligne"><span>${titre}</span>${ouvert ? `<b data-temps role="timer">${e.restant} s</b>` : '<span>Vote fermé</span>'}</div>${jauge(ouvert ? e.restant / QUIZ.duree : 0)}</header>`;

const choixTel = (e, monChoix) => {
  const corrige = e.etape === 'correction';
  return `<div role="radiogroup" aria-label="Réponses" style="display:grid;gap:10px">${QUIZ.choix.map((c, i) => {
    const mien = i === monChoix;
    const classe = corrige && c.bon ? 'bonne' : corrige && mien ? 'ratee' : '';
    return `<button type="button" role="radio" aria-checked="${mien}" class="choix ${classe}" ${e.etape === 'question' && !e.envoyee ? `data-choix="${i}"` : 'disabled'}>${volet(lettre(i))}<span>${c.texte}</span>${corrige && c.bon ? ic('check') : corrige && mien ? ic('croix') : ''}</button>`;
  }).join('')}</div>`;
};

const barresSondage = (e) => {
  const visibles = e.montrees >= SEUIL ? votesPar(e.montrees) : null;
  return `<ol class="direct" data-sondage>${QUIZ.sondage.choix.map((texte, i) => `<li class="barre">${volet(lettre(i))}<span>${texte}</span><b data-voix>${visibles ? visibles[i] : ''}</b><div class="piste"><i style="--p:${visibles ? partSondage(visibles[i], e.montrees) : 0}"></i></div></li>`).join('')}</ol><p class="seuil" data-seuil>${phraseSeuil(e)}</p>`;
};

const ECRANS_ETUDIANT = {
  attente: () => `<div class="corps centre">${code(true)}<h2>Vous y êtes, Lina.</h2><p>${QUIZ.titre}, ${QUIZ.total} questions</p><p class="doux">Gardez cet écran ouvert. La première question s’affichera ici.</p></div>`,
  question: (e) => `${enteteTel(e, true)}<div class="corps"><h2>${QUIZ.enonce}</h2>${choixTel(e, e.choix)}</div>
    <footer>${e.envoyee ? `<p class="etat" role="status">${ic('check')} Réponse envoyée</p>` : e.choix === null ? '<p class="etat doux">Choisissez une réponse.</p>' : bouton('Envoyer', 'plein', 'envoyer')}</footer>`,
  sondage: (e) => `${enteteTel(e, true, 'Sondage, sans nom')}<div class="corps"><h2>${QUIZ.sondage.enonce}</h2>${e.envoyee ? barresSondage(e)
    : `<div role="radiogroup" aria-label="Réponses" style="display:grid;gap:10px">${QUIZ.sondage.choix.map((texte, i) => `<button type="button" role="radio" aria-checked="${i === e.choix}" class="choix" data-choix="${i}">${volet(lettre(i))}<span>${texte}</span></button>`).join('')}</div>`}</div>
    <footer>${e.envoyee ? `<p class="etat" role="status">${ic('check')} Réponse envoyée</p>` : e.choix === null ? '<p class="etat doux">Choisissez une réponse.</p>' : bouton('Envoyer', 'plein', 'envoyer')}</footer>`,
  sondageFerme: (e) => `${enteteTel(e, false, 'Sondage, sans nom')}<div class="corps"><h2>${QUIZ.sondage.enonce}</h2>${barresSondage(e)}</div><footer><p class="etat">La prochaine question arrive.</p></footer>`,
  resultats: (e) => `${enteteTel(e, false)}<div class="corps"><h2>${QUIZ.enonce}</h2>${choixTel(e, e.choix)}</div><footer><p class="etat" role="status">La bonne réponse arrive.</p></footer>`,
  correction: (e) => {
    const juste = QUIZ.choix[e.choix]?.bon;
    return `${enteteTel(e, false)}<div class="corps"><div class="verdict ${juste ? '' : 'non'}" role="status">${ic(juste ? 'check' : 'croix')}<b>${juste ? 'Bonne réponse' : 'Ce n’est pas la bonne réponse'}</b>${e.sansClassement ? '' : `<span>${juste ? '870 points gagnés' : 'Aucun point cette fois'}</span>`}</div>
      <h2 style="margin-top:8px">${QUIZ.enonce}</h2>${choixTel(e, e.choix)}<p>${QUIZ.pourquoi}</p></div>
      <footer><p class="etat">${e.sansClassement ? 'La prochaine question arrive.' : juste ? 'Vous êtes 3e sur 32, avec 2 540 points.' : 'Vous êtes 9e sur 32, avec 1 670 points.'}</p></footer>`;
  },
  classement: () => '<div class="corps centre"><p class="doux">Votre rang</p><p style="font-size:4em">' + volet('3e') + '</p><h2>2 540 points</h2><p>La prochaine question arrive.</p></div>',
  fin: () => `<div class="corps centre"><h2>C’est fini, Lina.</h2><p style="font-size:4em">${volet('3e', 'premier')}</p><p>sur 32, avec 2 540 points</p><p class="doux">6 bonnes réponses sur 8</p></div><footer>${bouton('Fermer', 'plein', 'revoir')}</footer>`,
  finSansClassement: () => `<div class="corps centre"><h2>C’est fini, Lina.</h2><p>6 bonnes réponses sur 8</p></div><footer>${bouton('Fermer', 'plein', 'revoir')}</footer>`,
  finAvis: () => `<div class="corps centre"><h2>C’est fini, Lina.</h2><p>Merci pour vos réponses. Elles sont sans nom.</p></div><footer>${bouton('Fermer', 'plein', 'revoir')}</footer>`,
};

const etudiant = (e, classes = 'clair') => `<section class="tel partie ${classes}" aria-label="Téléphone de l’étudiant">${ECRANS_ETUDIANT[e.etape](e)}</section>`;

/* ---------- Téléphone du prof ---------- */

const barresTel = (corrige) => `<ol>${QUIZ.choix.map((c, i) => `<li class="barre">${volet(lettre(i), corrige && c.bon ? 'bon' : '')}<span>${c.texte} ${corrige && c.bon ? bonneMarque() : ''}</span><b>${c.nombre}</b><div class="piste montre"><i style="--p:${part(c.nombre)};${corrige && c.bon ? 'background:var(--juste)' : ''}"></i></div></li>`).join('')}</ol>`;

const ECRANS_PROF = {
  attente: () => `<div class="corps centre">${qr()}<div style="font-size:1.7em">${code(true)}</div><h2>24 étudiants sont là</h2><p class="doux">Les étudiants scannent le QR ou saisissent le code.</p></div><footer>${bouton('Commencer', 'plein', 'question')}</footer>`,
  question: (e) => `${enteteTel(e, true)}<div class="corps"><h2>${QUIZ.enonce}</h2><p><b data-recues>${e.recues}</b> réponses sur ${QUIZ.joueurs}</p>
    <p class="interrupteur" role="switch" aria-checked="true" tabindex="0"><span>Voir les réponses arriver</span><i></i></p><p class="doux">Sur votre téléphone seulement. Le tableau ne change pas.</p>${barresTel(false)}</div><footer>${bouton('Fermer le vote', 'plein', 'resultats')}</footer>`,
  sondage: (e) => `${enteteTel(e, true, 'Sondage, sans nom')}<div class="corps"><h2>${QUIZ.sondage.enonce}</h2><p><b data-recues>${e.recues}</b> réponses sur ${QUIZ.joueurs}</p>${barresSondage(e)}</div><footer>${bouton('Fermer le vote', 'plein', 'sondageFerme')}</footer>`,
  sondageFerme: (e) => `${enteteTel(e, false, 'Sondage, sans nom')}<div class="corps"><h2>${QUIZ.sondage.enonce}</h2><p><b>${e.recues}</b> réponses sur ${QUIZ.joueurs}</p>${barresSondage(e)}</div><footer>${bouton('Question suivante', 'plein', 'question')}</footer>`,
  resultats: (e) => `${enteteTel(e, false)}<div class="corps"><h2>${QUIZ.enonce}</h2>${barresTel(false)}<p class="doux">La classe voit ces réponses. Elle ne voit pas encore la bonne.</p></div><footer>${bouton('Montrer la bonne réponse', 'plein', 'correction')}</footer>`,
  correction: (e) => `${enteteTel(e, false)}<div class="corps"><h2>${QUIZ.enonce}</h2><p><b>17 bonnes réponses sur ${recuesTotal}</b></p>${barresTel(true)}${bouton('Montrer le classement', 'trait', 'classement')}</div><footer>${bouton('Question suivante', 'plein', 'question')}</footer>`,
  classement: () => `<header><div class="ligne"><span>Après la question ${QUIZ.numero} sur ${QUIZ.total}</span></div></header><div class="corps"><h2>Classement</h2><ol>${rangs(QUIZ.classement.slice(0, 5)).replaceAll('class="rang"', 'class="rang" style="font-size:1em"')}</ol></div><footer>${bouton('Question suivante', 'plein', 'question')}</footer>`,
  fin: () => `<div class="corps centre"><h2>Quiz terminé</h2><p>32 étudiants, 71 % de bonnes réponses</p></div><footer>${bouton('Voir les résultats', 'plein', 'attente')}</footer>`,
  relire: () => `<header><div class="ligne"><span>Question 4 sur ${QUIZ.total}, sans nom</span><span>Vote fermé</span></div></header><div class="corps"><h2>Un mot pour décrire un bon stock</h2><p class="doux">La classe ne voit rien tant que vous n’avez pas montré les mots.</p>
    <ul>${QUIZ.nuage.slice(0, 6).map(([m, n]) => `<li class="mot-relu"><span>${m}</span><b>${n}</b><button type="button" aria-label="Retirer ${m}">Retirer</button></li>`).join('')}</ul></div><footer>${bouton('Montrer à la classe', 'plein', 'nuage')}</footer>`,
};

const prof = (e, classes = 'clair') => `<section class="tel partie ${classes}" aria-label="Téléphone du prof">${ECRANS_PROF[e.etape](e)}</section>`;

/* ---------- Choix d'une activité ---------- */

const ligneActivite = ([icone, nom, phrase]) => `<li><button type="button" class="ligne-act">${ic(icone)}<span><b>${nom}</b><span>${phrase}</span></span></button></li>`;
const groupe = ([nom, phrase, lignes], classe = '') => `<section class="groupe"><h3>${nom}</h3><p>${phrase}</p><ul class="${classe}">${lignes.map(ligneActivite).join('')}</ul></section>`;
const activitesSite = (theme) => `<section class="activites ${theme}" aria-label="Ajouter une activité"><h2>Ajouter une activité</h2><div class="groupes">${groupe(ACTIVITES[0], 'deux')}${groupe(ACTIVITES[1])}</div></section>`;
const activitesTelephone = (classes) => `<section class="tel ${classes}" aria-label="Ajouter une activité"><header><h2>Ajouter une activité</h2></header><div class="corps">${groupe(ACTIVITES[0])}<div style="height:8px"></div>${groupe(ACTIVITES[1])}</div></section>`;
