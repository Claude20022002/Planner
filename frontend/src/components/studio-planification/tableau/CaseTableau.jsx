/**
 * Une case (ressource, créneau) du tableau du jour (EDT-09 P1, pas 2 et 3), mémorisée : deux cartes au plus, puis
 * « +n » (les autres séances restent nommées pour les lecteurs d'écran) ; une case sans séance mais prise par la
 * séance d'un groupe parent ou réuni porte une hachure et le mot (« pris par CM »). Pendant un choix, la case porte
 * son verdict en `data-verdict` (teinte de la feuille de style) et le dit par une icône et un mot (RI-20) ; sans
 * verdict encore, « Vérification… ». `data-case` sert au glisser et au clavier (pas 4) : la case active est le seul
 * arrêt de Tab du tableau (focus itinérant), les autres sont à `tabIndex` -1.
 */
import { memo } from 'react';
import CarteTableau from './CarteTableau.jsx';
import { IconeAttention, IconeCoche, IconeCroix, IconePoint, IconeSablier, IconeTiret } from './iconesTableau.jsx';
import { marqueDe } from './phrasesTableau.js';

export const CARTES_PAR_CASE = 2;

const ICONES_VERDICT = {
  possible: IconeCoche, possible_mais: IconeAttention, impossible: IconeCroix, actuel: IconePoint, calcul: IconeSablier, horsLigne: IconeTiret,
};

function CaseTableau({ laCase, textes, marques, mots, verdict, actif, focusable }) {
  const { seances, prisPar } = laCase;
  const visibles = seances.slice(0, CARTES_PAR_CASE);
  const reste = seances.slice(CARTES_PAR_CASE);
  const pris = seances.length === 0 && prisPar.length > 0 ? textes.pris.get(prisPar[0].id_affectation) : null;
  const etat = verdict?.verdict ?? (actif ? 'calcul' : null);
  const Icone = etat ? ICONES_VERDICT[etat] : null;
  return (
    <div role="gridcell" className="tdj-case" tabIndex={focusable ? 0 : -1} data-case={laCase.cle} data-pris={pris ? '' : undefined}
      data-verdict={etat ?? undefined}>
      {Icone && <span className="tdj-verdict"><Icone /><span className="tdj-mot">{mots.verdict[etat]}</span></span>}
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
