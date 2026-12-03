/**
 * Rendu de la grille hebdomadaire et des pastilles de séance.
 */
import { JOURS, CRENEAUX, libelleCase } from './donnees.js';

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

      const seance = seances.find((s) => s.jour === j.id && s.creneau === c.id);
      if (seance) {
        td.appendChild(rendrePastille(seance, selectionId, cbs));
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
export function peindreCases(racine, seance, seances, evaluer) {
  racine.classList.add('grille-en-glisse');
  for (const td of racine.querySelectorAll('.case')) {
    const peinte = evaluer(seance, td.dataset.jour, td.dataset.creneau, seances);
    td.classList.remove('case-vert', 'case-orange', 'case-rouge', 'case-neutre', 'case-cible');
    td.classList.add(`case-${peinte.couleur}`);
    td.dataset.regle = peinte.regle;
    td.title = peinte.regle;
  }
  const pastille = racine.querySelector(`.seance[data-id="${seance.id}"]`);
  pastille?.classList.add('seance-glisse');
}

export function effacerPeinture(racine) {
  racine.classList.remove('grille-en-glisse');
  for (const td of racine.querySelectorAll('.case')) {
    td.classList.remove('case-vert', 'case-orange', 'case-rouge', 'case-neutre', 'case-cible');
    td.removeAttribute('title');
    delete td.dataset.regle;
  }
  racine.querySelectorAll('.seance-glisse').forEach((el) => el.classList.remove('seance-glisse'));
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
  }
}

function rendrePastille(seance, selectionId, cbs) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'seance';
  if (seance.epinglee) btn.classList.add('seance-epinglee');
  if (selectionId === seance.id) btn.classList.add('seance-selection');
  btn.dataset.id = seance.id;
  btn.setAttribute(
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
  btn.appendChild(titre);

  const meta = document.createElement('span');
  meta.className = 'seance-meta';
  meta.textContent = `${seance.ens} · ${seance.groupe}`;
  btn.appendChild(meta);

  if (seance.epinglee) {
    const pin = document.createElement('span');
    pin.className = 'seance-pin';
    pin.textContent = 'Épinglée';
    pin.title = 'Séance épinglée : non déplaçable';
    btn.appendChild(pin);
  }

  btn.addEventListener('click', () => cbs.onSelect?.(seance.id));

  if (!seance.epinglee) {
    btn.draggable = true;
    btn.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', seance.id);
      e.dataTransfer.effectAllowed = 'move';
      cbs.onDragStart?.(seance.id);
    });
    btn.addEventListener('dragend', () => cbs.onDragEnd?.());
  }

  return btn;
}

/** Liste clavier des cases pour « Déplacer vers… ». */
export function rendreListeCibles(conteneur, seance, seances, evaluer, onChoisir) {
  const ul = document.createElement('ul');
  ul.className = 'liste-cibles';
  ul.setAttribute('role', 'listbox');
  ul.setAttribute('aria-label', 'Choisir une case');

  for (const j of JOURS) {
    for (const c of CRENEAUX) {
      const ev = evaluer(seance, j.id, c.id, seances);
      if (ev.couleur === 'neutre') continue;
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cible cible-${ev.couleur}`;
      b.textContent = `${libelleCase(j.id, c.id)} — ${ev.couleur}`;
      b.title = ev.regle;
      b.addEventListener('click', () => onChoisir(j.id, c.id));
      li.appendChild(b);
      ul.appendChild(li);
    }
  }
  conteneur.replaceChildren(ul);
}
