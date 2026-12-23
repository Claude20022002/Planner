/**
 * Grille de la semaine d'une entité (EDT-09 E2, pas 3 ; question 20 : grille propre en CSS, chef, 23 déc.). Jours
 * en colonnes, bandes horaires en lignes (RI-04) ; rôles `grid`, `row`, `columnheader`, `rowheader`, `gridcell`.
 * Un seul arrêt de tabulation : tabindex itinérant sur les séances, flèches de `navigationGrille.js` ; sans voisin,
 * aucun `preventDefault()` (défilement natif). En-têtes collants en propriétés logiques ; sens de lecture suivi.
 */
import { useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CarteSeance from './CarteSeance.jsx';
import { TOUCHES_DE_NAVIGATION, elementsDe, voisin } from './navigationGrille.js';
import { dateCourte, nomDuJour } from './formats.js';

const enTete = { position: 'sticky', backgroundColor: 'background.paper', zIndex: 1, padding: 1 };
const ligneDeGrille = { display: 'grid', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid' };

export default function GrilleSemaine({ modele, libelles, vue, idTitre }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const elements = elementsDe(modele);
  const [actif, setActif] = useState(null);
  const refs = useRef(new Map());
  const cleActive = elements.some((e) => e.cle === actif) ? actif : elements[0]?.cle;

  const surTouche = (e) => {
    if (!TOUCHES_DE_NAVIGATION.includes(e.key) || e.altKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (e.ctrlKey && !['Home', 'End'].includes(e.key)) return;
    const depuis = elements.find((x) => refs.current.get(x.cle) === e.target);
    if (!depuis) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const suivant = voisin(elements, depuis.cle, e.key, { rtl, ctrl: e.ctrlKey });
    if (!suivant) return;
    e.preventDefault();
    setActif(suivant);
    const cible = refs.current.get(suivant);
    cible?.focus();
    cible?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <Box sx={{ overflow: 'auto', maxBlockSize: '70vh', scrollPaddingBlockStart: '3.5rem', scrollPaddingInlineStart: '7rem' }}>
      <Box
        role="grid" aria-labelledby={idTitre} onKeyDown={surTouche}
        sx={{ display: 'grid', gridTemplateColumns: `minmax(6rem, max-content) repeat(${modele.colonnes.length}, minmax(10rem, 1fr))` }}
      >
        <Box role="row" sx={{ ...ligneDeGrille, ...enTete, insetBlockStart: 0, zIndex: 2, borderBlockEnd: 1, borderColor: 'divider' }}>
          <Box role="columnheader" sx={{ padding: 1 }} />
          {modele.colonnes.map((c) => (
            <Box key={c.date} role="columnheader" sx={{ padding: 1, textAlign: 'start' }}>
              <Typography variant="subtitle2" component="span">
                {t('jour', { jour: nomDuJour(c.date, i18n.language), date: dateCourte(c.date, i18n.language) })}
              </Typography>
            </Box>
          ))}
        </Box>
        {modele.lignes.map((l) => (
          <Box key={l.cle} role="row" sx={{ ...ligneDeGrille, borderBlockEnd: 1, borderColor: 'divider' }}>
            <Box role="rowheader" sx={{ ...enTete, insetInlineStart: 0 }}>
              <Typography variant="body2">{t('heures', { debut: l.heure_debut, fin: l.heure_fin })}</Typography>
            </Box>
            {modele.colonnes.map((c) => {
              const ici = modele.cases.get(`${c.date}|${l.cle}`);
              return (
                <Box key={c.date} role="gridcell" sx={{ padding: 0.5, display: 'grid', gap: 0.5, alignContent: 'start', minBlockSize: 56 }}>
                  {!ici && <Typography variant="caption" sx={{ color: 'text.disabled', padding: 0.5 }}>{t('pasDeCreneau')}</Typography>}
                  {ici && ici.seances.length === 0 && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', padding: 0.5 }}>{t('caseVide')}</Typography>
                  )}
                  {ici?.seances.map((s) => (
                    <CarteSeance
                      key={s.id_affectation} seance={s} libelles={libelles} vue={vue} actif={`s${s.id_affectation}` === cleActive}
                      onFocus={() => setActif(`s${s.id_affectation}`)}
                      ref={(n) => (n ? refs.current.set(`s${s.id_affectation}`, n) : refs.current.delete(`s${s.id_affectation}`))}
                    />
                  ))}
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
