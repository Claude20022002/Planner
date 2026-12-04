/**
 * Rendu de la grille hebdomadaire et des pastilles de séance.
 */
import { JOURS, CRENEAUX, libelleCase, LIBELLES_NIVEAU } from './donnees.js';
import { seanceDeplacable } from './geste.js';

/**
 * @param {HTMLElement} racine
 * @param {{ seances: object[], selectionId: string|null }} etat
 * @param {object} cbs
 */
export function rendreGrille(racine, etat, cbs) {
  const { seances, selectionId } = etat;
  const table = document.createElement('table');
  table.className = 'grille-semaine';
  table.setAttribute('role', 'grid');
  table.setAttribute('aria-label', 'Calendrier hebdomadaire fictif');

  const thead = document.createElement('thead');
  const trH = document.createElement('tr');
  const th0 = document.createElement('th');
  th0.scope = 'col';
  th0.textContent = 'Heure';
  trH.appendChild(th0);
  for (const j of JOURS) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = j.libelle;
    trH.appendChild(th);
  }
  thead.appendChild(trH);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  for (const c of CRENEAUX) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = c.debut;
    th.title = `${c.debut}–${c.fin} (horaire fictif)`;
    tr.appendChild(th);

    for (const j of JOURS) {
      const td = document.createElement('td');
      td.className = 'case';
      td.dataset.jour = j.id;
      td.dataset.creneau = c.id;
      td.setAttribute('role', 'gridcell');
      td.tabIndex = 0;

      const dansCase = seances.filter((s) => s.jour === j.id && s.creneau === c.id);
      if (dansCase.length) {
        const pile = document.createElement('div');
        pile.className = 'case-pile';
        for (const seance of dansCase) {
          pile.appendChild(rendrePastille(seance, selectionId, cbs));
        }
        td.appendChild(pile);
      } else {
        td.setAttribute('aria-label', `${libelleCase(j.id, c.id)} · vide`);
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  racine.replaceChildren(table);
  lierCasesDrop(racine, cbs);
}

/** Colore les cases sans reconstruire le DOM (conserve le glisser natif). */
export function peindreCases(racine, seance, seances, evaluer, mode = 'glisse') {
  racine.classList.add(mode === 'apercu' ? 'grille-en-apercu' : 'grille-en-glisse');
  for (const td of racine.querySelectorAll('.case')) {
    const peinte = evaluer(seance, td.dataset.jour, td.dataset.creneau, seances);
    td.classList.remove('case-bon', 'case-reserve', 'case-impossible', 'case-neutre', 'case-cible');
    td.classList.add(`case-${peinte.niveau}`);
    td.dataset.regle = peinte.regle;
    td.title = peinte.regle;
    let badge = td.querySelector('.case-etat');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'case-etat';
      badge.setAttribute('aria-hidden', 'true');
      td.prepend(badge);
    }
    badge.textContent = LIBELLES_NIVEAU[peinte.niveau] || peinte.niveau;
    badge.dataset.etat = peinte.niveau;
    poserIconeImpossible(td, peinte.niveau);
  }
  const pastille = racine.querySelector(`.seance[data-id="${seance.id}"]`);
  pastille?.classList.add('seance-glisse');
}

export function effacerPeinture(racine) {
  racine.classList.remove('grille-en-glisse', 'grille-en-apercu');
  for (const td of racine.querySelectorAll('.case')) {
    td.classList.remove('case-bon', 'case-reserve', 'case-impossible', 'case-neutre', 'case-cible');
    td.removeAttribute('title');
    delete td.dataset.regle;
    td.querySelector('.case-etat')?.remove();
    td.querySelector('.case-icone')?.remove();
  }
  racine.querySelectorAll('.seance-glisse').forEach((el) => el.classList.remove('seance-glisse'));
}

/** Trace de l’icône d’interdit. Chaîne vide si le niveau n’est pas impossible. */
export function traceIconeImpossible(niveau) {
  if (niveau !== 'impossible') return '';
  return 'M3 3 L9 9 M9 3 L3 9';
}

/** Icône d’interdit, en plus du mot et du hachurage (jamais la teinte seule). */
function poserIconeImpossible(td, niveau) {
  const trace = traceIconeImpossible(niveau);
  const deja = td.querySelector('.case-icone');
  if (!trace) {
    deja?.remove();
    return;
  }
  if (deja) return;
  const span = document.createElement('span');
  span.className = 'case-icone';
  span.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', trace);
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  svg.appendChild(path);
  span.appendChild(svg);
  td.appendChild(span);
}

function lierCasesDrop(racine, cbs) {
  for (const td of racine.querySelectorAll('.case')) {
    td.addEventListener('dragover', (e) => {
      if (!racine.classList.contains('grille-en-glisse')) return;
      e.preventDefault();
      racine.querySelectorAll('.case-cible').forEach((el) => el.classList.remove('case-cible'));
      td.classList.add('case-cible');
      cbs.onSurvol?.(td.dataset.jour, td.dataset.creneau, td.dataset.regle || '');
    });
    td.addEventListener('drop', (e) => {
      if (!racine.classList.contains('grille-en-glisse')) return;
      e.preventDefault();
      cbs.onDrop?.(td.dataset.jour, td.dataset.creneau);
    });
    td.addEventListener('mouseenter', () => {
      if (!racine.classList.contains('grille-en-glisse') && !racine.classList.contains('grille-en-apercu')) return;
      cbs.onSurvol?.(td.dataset.jour, td.dataset.creneau, td.dataset.regle || '');
    });
    const choisir = () => {
      if (racine.classList.contains('grille-en-glisse')) return;
      cbs.onCase?.(td.dataset.jour, td.dataset.creneau);
    };
    td.addEventListener('click', (e) => {
      if (e.target.closest('.seance-choix, .seance-pin-btn')) return;
      choisir();
    });
    td.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('.seance-choix, .seance-pin-btn')) return;
      e.preventDefault();
      choisir();
    });
  }
}

function rendrePastille(seance, selectionId, cbs) {
  const article = document.createElement('article');
  article.className = 'seance';
  article.dataset.id = seance.id;
  if (seance.epinglee) article.classList.add('seance-epinglee');
  if (selectionId === seance.id) article.classList.add('seance-selection');

  const choix = document.createElement('button');
  choix.type = 'button';
  choix.className = 'seance-choix';
  choix.setAttribute(
    'aria-label',
    [
      seance.titre,
      seance.ens,
      seance.groupe,
      seance.salle,
      seance.epinglee ? 'épinglée' : 'déplaçable',
    ].join(' · '),
  );
  const titre = document.createElement('span');
  titre.className = 'seance-titre';
  titre.textContent = seance.titre;
  const meta = document.createElement('span');
  meta.className = 'seance-meta';
  meta.textContent = `${seance.ens} · ${seance.groupe}`;
  choix.append(titre, meta);
  choix.addEventListener('click', () => cbs.onSelect?.(seance.id));

  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = 'seance-pin-btn';
  pin.textContent = seance.epinglee ? 'Désépingler' : 'Épingler';
  pin.setAttribute('aria-pressed', seance.epinglee ? 'true' : 'false');
  pin.addEventListener('click', (e) => {
    e.stopPropagation();
    cbs.onEpingler?.(seance.id);
  });

  if (seanceDeplacable(seance)) {
    article.draggable = true;
    article.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', seance.id);
      e.dataTransfer.effectAllowed = 'move';
      cbs.onDragStart?.(seance.id);
    });
    article.addEventListener('dragend', () => cbs.onDragEnd?.());
  }

  article.append(choix, pin);
  return article;
}

/** Liste clavier des cases pour « Déplacer vers… » (boutons, sans listbox/option). */
export function rendreListeCibles(conteneur, seance, seances, evaluer, onChoisir) {
  const groupe = document.createElement('div');
  groupe.className = 'liste-cibles';
  groupe.setAttribute('role', 'group');
  groupe.setAttribute('aria-label', 'Choisir une case');

  for (const j of JOURS) {
    for (const c of CRENEAUX) {
      const ev = evaluer(seance, j.id, c.id, seances);
      if (ev.niveau === 'neutre') continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cible cible-${ev.niveau}`;
      const mot = LIBELLES_NIVEAU[ev.niveau] || ev.niveau;
      b.textContent = `${libelleCase(j.id, c.id)} — ${mot}`;
      b.title = ev.regle;
      b.addEventListener('click', () => onChoisir(j.id, c.id));
      groupe.appendChild(b);
    }
  }
  conteneur.replaceChildren(groupe);
}
