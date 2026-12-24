/**
 * Grille de la semaine d'une entité, zone de 700 px ou plus (EDT-09 E2 ; question 20 : grille propre en CSS, chef,
 * 23 déc.). Jours en colonnes, bandes horaires en lignes (RI-04) ; rôles `grid`, `row`, `columnheader`, `rowheader`,
 * `gridcell`. La navigation, l'aide et le détail viennent de `VueSemaine`. En-têtes collants en propriétés logiques :
 * en arabe, les jours se lisent de droite à gauche sans autre réglage.
 */
import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useTranslation } from 'react-i18next';
import CaseGrille from './CaseGrille.jsx';
import { dateCourte, nomDuJour } from './formats.js';

const enTete = { position: 'sticky', backgroundColor: 'background.paper', zIndex: 1, padding: 1 };
const ligneDeGrille = { display: 'grid', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid' };

export default function GrilleSemaine({ modele, idTitre, idAide, nav, propsDeLaCase }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  return (
    <Box sx={{ overflow: 'auto', maxBlockSize: '70vh', scrollPaddingBlockStart: '3.5rem', scrollPaddingInlineStart: '7rem' }}>
      <Box
        role="grid" aria-labelledby={idTitre} aria-describedby={idAide} onKeyDown={nav.surTouche}
        sx={{ display: 'grid', gridTemplateColumns: `minmax(6rem, max-content) repeat(${modele.colonnes.length}, minmax(10rem, 1fr))` }}
      >
        <Box role="row" sx={{ ...ligneDeGrille, ...enTete, insetBlockStart: 0, zIndex: 2, borderBlockEnd: 1, borderColor: 'divider' }}>
          {/* Coin de la grille : nommé pour les lecteurs d'écran, la colonne est celle des heures (A4) */}
          <Box role="columnheader" sx={{ padding: 1 }}>
            <Box component="span" sx={visuallyHidden}>{t('coin')}</Box>
          </Box>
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
              {/* Les heures ne s'inversent pas en arabe (RI-59) : seules, elles se liraient « 10:30 – 09:00 » */}
              <Typography variant="body2" component="span" dir="ltr" sx={{ display: 'inline-block' }}>
                {t('heures', { debut: l.heure_debut, fin: l.heure_fin })}
              </Typography>
            </Box>
            {modele.colonnes.map((c) => (
              <CaseGrille key={c.date} {...propsDeLaCase(`${c.date}|${l.cle}`)} />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
