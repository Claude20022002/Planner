/**
 * Panneau des propositions, puis « chercher plus loin » (Q18).
 */
export function rendrePropositions(racine, {
  visible, regle, propositions, peutForcer, onForcer, onChercher, onAppliquer, onFermer,
}) {
  if (!visible) {
    racine.hidden = true;
    racine.replaceChildren();
    return;
  }
  racine.hidden = false;

  const titre = document.createElement('h2');
  titre.id = 'titre-propositions';
  titre.textContent = 'Propositions';

  const phrase = document.createElement('p');
  phrase.className = 'regle-en-cause';
  phrase.setAttribute('role', 'status');
  phrase.textContent = regle || '';

  const liste = document.createElement('ul');
  liste.className = 'liste-propositions';
  liste.setAttribute('aria-labelledby', 'titre-propositions');

  for (const p of propositions) {
    const li = document.createElement('li');
    const carte = document.createElement('article');
    carte.className = 'proposition';
    if (!p.applicable) carte.classList.add('proposition-inactive');

    const h = document.createElement('h3');
    h.textContent = p.titre;
    carte.appendChild(h);

    const d = document.createElement('p');
    d.textContent = p.detail;
    carte.appendChild(d);

    const meta = document.createElement('p');
    meta.className = 'proposition-meta';
    meta.textContent = `${p.gain} · ${p.cout}`;
    carte.appendChild(meta);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-prim';
    btn.textContent = p.applicable ? 'Appliquer' : 'Non applicable';
    btn.disabled = !p.applicable;
    btn.addEventListener('click', () => onAppliquer?.(p));
    carte.appendChild(btn);

    li.appendChild(carte);
    liste.appendChild(li);
  }

  const actions = document.createElement('div');
  actions.className = 'propositions-actions';
  const fermer = document.createElement('button');
  fermer.type = 'button';
  fermer.className = 'btn-sec';
  fermer.textContent = 'Fermer';
  fermer.addEventListener('click', () => onFermer?.());
  actions.appendChild(fermer);
  const plus = document.createElement('button');
  plus.type = 'button';
  plus.className = 'btn-sec';
  plus.textContent = 'Chercher plus loin';
  plus.addEventListener('click', () => onChercher?.());
  actions.appendChild(plus);
  if (peutForcer) {
    const forcer = document.createElement('button');
    forcer.type = 'button';
    forcer.className = 'btn-prim';
    forcer.textContent = 'Forcer avec un motif';
    forcer.addEventListener('click', () => onForcer?.());
    actions.appendChild(forcer);
  }

  racine.replaceChildren(titre, phrase, liste, actions);
}
