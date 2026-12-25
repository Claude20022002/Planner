/**
 * Grille du tableau du jour (EDT-09 P1, pas 2 et 3) : rôle `grid`, une rangée d'en-têtes collante (les créneaux du
 * jour et leur compte), puis les rangées des ressources, avec les lignes de titre des sections. Tous les textes sont
 * calculés une fois par modèle et par langue ; chaque rangée reçoit la table de verdicts de sa ligne, qui ne change
 * d'objet que si une tranche la touche. Pendant un choix, la seule bulle du tableau suit la case survolée ou
 * atteinte (écoute déléguée sur l'enveloppe, aucune par case). Le zoom passe par `--tdj-zoom` sur la racine.
 */
import { useId, useMemo, useRef, useState } from 'react';
import BulleTableau from './BulleTableau.jsx';
import RangeeTableau, { SectionTableau } from './RangeeTableau.jsx';
import { enteteDeColonne, motsDuTableau, rangeesDe, textesDuJour } from './phrasesTableau.js';
import { gabaritColonnes } from './styleTableau.js';
import { AVEC_BULLE, texteDuVerdict } from './verdictsTableau.js';

const SANS_VERDICT = { parLigne: new Map(), actif: false, verdictDe: () => null };

const SANS_GESTE = { cleActive: null };

export default function GrilleTableau({
  modele, marques, t, langue, idTitre, verdicts = SANS_VERDICT, raisonCourte, gestes = SANS_GESTE, enveloppe: refEnveloppe,
  peutEcrire = false, raccourcis,
}) {
  const textes = useMemo(() => textesDuJour(modele, { t }), [modele, t]);
  const rangees = useMemo(() => rangeesDe(modele, t), [modele, t]);
  const mots = useMemo(() => motsDuTableau(t), [t]);
  const refInterne = useRef(null);
  const enveloppe = refEnveloppe ?? refInterne;
  const idBulle = useId();
  const [visee, setVisee] = useState(null);
  const colonnes = modele.colonnes;

  // La case sous le pointeur ou au focus, mesurée par rapport à l'enveloppe ; rien hors d'un choix
  const viser = (evenement) => {
    const element = verdicts.actif ? evenement.target.closest?.('[data-case]') : null;
    if (!element || !enveloppe.current) {
      setVisee(null);
      return;
    }
    if (visee?.cle === element.dataset.case) return;
    const a = enveloppe.current.getBoundingClientRect();
    const r = element.getBoundingClientRect();
    setVisee({ cle: element.dataset.case, x: r.left - a.left, y: r.bottom - a.top + 4 });
  };
  const verdictVise = visee ? verdicts.verdictDe(visee.cle) : null;
  const ligneActive = modele.cases.get(gestes.cleActive)?.cleLigne ?? null;
  const texteBulle = verdictVise && AVEC_BULLE.includes(verdictVise.verdict) ? texteDuVerdict(verdictVise, mots, raisonCourte) : null;

  return (
    <div ref={enveloppe} className="tdj-enveloppe" onPointerOver={viser} onPointerLeave={() => setVisee(null)} onBlur={() => setVisee(null)}
      onFocus={(e) => { viser(e); gestes.surFocus?.(e); }} onKeyDown={gestes.surTouche} onPointerDown={gestes.surPointeurBas}
      onClick={gestes.surClic}>
      <div className="tdj-defile" tabIndex={-1} onScroll={visee ? () => setVisee(null) : undefined}>
        <div
          role="grid"
          aria-labelledby={idTitre}
          aria-readonly={peutEcrire ? undefined : 'true'}
          aria-keyshortcuts={raccourcis || undefined}
          aria-rowcount={rangees.length + 1}
          aria-colcount={colonnes.length + 1}
          style={{ '--tdj-colonnes': gabaritColonnes(colonnes.length) }}
        >
          <div role="row" className="tdj-entetes">
            <div role="columnheader" className="tdj-coin">{t('entetes.ressource')}</div>
            {colonnes.map((col) => {
              const entete = enteteDeColonne(col, t, langue);
              return (
                <div key={col.cle} role="columnheader" className="tdj-entete-colonne" data-bande={col.cle}>
                  <span aria-hidden="true">{entete.visible}</span>
                  <span className="tdj-cache">{entete.nom}</span>
                </div>
              );
            })}
          </div>
          {rangees.map((r) => (r.type === 'section'
            ? <SectionTableau key={r.cle} texte={r.texte} colonnes={colonnes.length} />
            : (
              <RangeeTableau key={r.cle} ligne={r.ligne} entete={r.entete} cases={r.cases} textes={textes} marques={marques} mots={mots}
                verdicts={verdicts.parLigne.get(r.cle)} actif={verdicts.actif} caseActive={r.cle === ligneActive ? gestes.cleActive : null} />
            )))}
        </div>
      </div>
      <BulleTableau id={idBulle} position={texteBulle ? visee : null} texte={texteBulle} />
    </div>
  );
}
