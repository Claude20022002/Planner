/**
 * Quatre états d'un écran de devoir fichier (RI-27) : chargement, échec avec nouvelle tentative,
 * liste vide, filtre sans résultat. Le rendu est volontairement sans MUI pour être testé
 * par le lanceur de tests du site, qui n'a pas de navigateur.
 */
import { createElement } from 'react';

const bouton = { minHeight: 44, minWidth: 44 };

export function EtatsDevoir({ etat, textes, onReessayer, onAction }) {
  if (etat === 'chargement') return createElement('div', { role: 'status' }, textes.chargement);
  if (etat === 'echec') {
    return createElement(
      'div',
      { role: 'alert' },
      createElement('p', null, textes.echec),
      createElement('button', { type: 'button', onClick: onReessayer, style: bouton }, textes.reessayer),
    );
  }
  const action = etat === 'vide' ? textes.actionVide : textes.actionAucun;
  return createElement(
    'div',
    null,
    createElement('p', null, textes[etat]),
    action ? createElement('button', { type: 'button', onClick: onAction, style: bouton }, action) : null,
  );
}
