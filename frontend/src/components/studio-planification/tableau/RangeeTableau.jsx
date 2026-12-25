/**
 * Une rangée du tableau du jour (EDT-09 P1, pas 2), mémorisée : l'en-tête de la ressource (collant au bord de début,
 * en retrait selon la profondeur du groupe), puis une case par créneau. Une rangée ne se rend à nouveau que si ses
 * cases, ses textes ou ses marques changent. `SectionTableau` est la ligne de titre d'une section (campus, filière…).
 */
import { memo } from 'react';
import CaseTableau from './CaseTableau.jsx';

function RangeeTableau({ ligne, entete, cases, textes, marques, mots }) {
  return (
    <div role="row" className="tdj-ligne" data-ligne={ligne.cle}>
      <div role="rowheader" className="tdj-entete-ligne" style={{ '--tdj-retrait': ligne.retrait }}>
        <span aria-hidden="true">{entete.visible}</span>
        <span className="tdj-cache">{entete.nom}</span>
      </div>
      {cases.map((c) => <CaseTableau key={c.cle} laCase={c} textes={textes} marques={marques} mots={mots} />)}
    </div>
  );
}

export default memo(RangeeTableau);

/** Ligne de titre d'une section, sur toute la largeur. */
export const SectionTableau = memo(function SectionTableau({ texte, colonnes }) {
  return (
    <div role="row" className="tdj-section">
      <div role="rowheader" aria-colspan={colonnes + 1}>{texte}</div>
    </div>
  );
});
