/**
 * Une rangée du tableau du jour (EDT-09 P1, pas 2 et 3), mémorisée : l'en-tête de la ressource (collant au bord de
 * début, en retrait selon la profondeur du groupe), puis une case par créneau. Une rangée ne se rend à nouveau que
 * si ses cases, ses textes, ses marques ou ses verdicts changent : la table de verdicts d'une ligne ne change d'objet
 * que si une tranche du calcul la touche ; seule la rangée de la case active reçoit `caseActive`. `SectionTableau`
 * est la ligne de titre d'une section (campus, filière…).
 */
import { memo } from 'react';
import CaseTableau from './CaseTableau.jsx';

function RangeeTableau({ ligne, entete, cases, textes, marques, mots, verdicts, actif, caseActive }) {
  return (
    <div role="row" className="tdj-ligne" data-ligne={ligne.cle}>
      <div role="rowheader" className="tdj-entete-ligne" style={{ '--tdj-retrait': ligne.retrait }}>
        <span aria-hidden="true">{entete.visible}</span>
        <span className="tdj-cache">{entete.nom}</span>
      </div>
      {cases.map((c) => (
        <CaseTableau key={c.cle} laCase={c} textes={textes} marques={marques} mots={mots} verdict={verdicts?.get(c.cle)} actif={actif}
          focusable={c.cle === caseActive} />
      ))}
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
