/**
 * Une case (ressource, créneau) du tableau du jour (EDT-09 P1, pas 2), mémorisée : deux cartes au plus, puis « +n »
 * (les autres séances restent nommées pour les lecteurs d'écran) ; une case sans séance mais prise par la séance
 * d'un groupe parent ou réuni porte une hachure et le mot (« pris par CM »). `data-case` sert au glisser (pas 4).
 */
import { memo } from 'react';
import CarteTableau from './CarteTableau.jsx';
import { marqueDe } from './phrasesTableau.js';

export const CARTES_PAR_CASE = 2;

function CaseTableau({ laCase, textes, marques, mots }) {
  const { seances, prisPar } = laCase;
  const visibles = seances.slice(0, CARTES_PAR_CASE);
  const reste = seances.slice(CARTES_PAR_CASE);
  const pris = seances.length === 0 && prisPar.length > 0 ? textes.pris.get(prisPar[0].id_affectation) : null;
  return (
    <div role="gridcell" className="tdj-case" data-case={laCase.cle} data-pris={pris ? '' : undefined}>
      {visibles.map((s) => (
        <CarteTableau key={s.id_affectation} seance={s} texte={textes.cartes.get(s.id_affectation)} marque={marqueDe(s, marques)} mots={mots} />
      ))}
      {reste.length > 0 && (
        <span className="tdj-plus">
          <span aria-hidden="true">{mots.plus(reste.length)}</span>
          <span className="tdj-cache">{mots.reste(reste.map((s) => textes.cartes.get(s.id_affectation).nom).join(' ; '))}</span>
        </span>
      )}
      {pris && (
        <span className="tdj-pris">
          <span aria-hidden="true">{pris.visible}</span>
          <span className="tdj-cache">{pris.nom}</span>
        </span>
      )}
    </div>
  );
}

export default memo(CaseTableau);
