/**
 * La semaine d'une entité en liste, sous 700 px (EDT-09 E2, plan de travail § 13, vision § 3.14) : une colonne, un
 * titre par jour, puis une ligne par créneau du jour, sans séance comprise. Mêmes rôles que la grille (`grid`, `row`,
 * `rowheader`, `gridcell`), même case (`CaseGrille`), même navigation : un seul arrêt, haut et bas dans l'ordre de la liste.
 * Chaque en-tête de ligne dit le jour (caché à l'œil) et les heures, pour qu'une case se lise seule.
 */
import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useTranslation } from 'react-i18next';
import CaseGrille from './CaseGrille.jsx';
import { joursDeLaListe } from './modeleGrille.js';
import { dateCourte, nomDuJour } from './formats.js';

const titreDuJour = { position: 'sticky', insetBlockStart: 0, zIndex: 1, backgroundColor: 'background.paper', paddingBlock: 1 };

export default function ListeSemaine({ modele, idTitre, idAide, nav, propsDeLaCase }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const jourDe = (c) => t('jour', { jour: nomDuJour(c.date, i18n.language), date: dateCourte(c.date, i18n.language) });
  return (
    <Box sx={{ overflow: 'auto', maxBlockSize: '70dvh', scrollPaddingBlockStart: '3rem', '& [data-seance]': { touchAction: 'pan-y' } }}>
      <Box role="grid" aria-labelledby={idTitre} aria-describedby={idAide} onKeyDown={nav.surTouche} sx={{ display: 'grid', gap: 0.5 }}>
        {joursDeLaListe(modele).map((jour) => (
          <Box key={jour.date} role="rowgroup" sx={{ display: 'grid', gap: 0.5 }}>
            <Box role="row" sx={{ ...titreDuJour, borderBlockEnd: 1, borderColor: 'divider' }}>
              <Box role="rowheader">
                <Typography variant="subtitle2" component="span">{jourDe(jour)}</Typography>
              </Box>
            </Box>
            {jour.cases.map((laCase) => (
              <Box key={laCase.ligne} role="row" sx={{ display: 'grid', borderBlockEnd: 1, borderColor: 'divider', paddingBlockEnd: 0.5 }}>
                <Box role="rowheader" sx={{ paddingInline: 0.5 }}>
                  <Box component="span" sx={visuallyHidden}>{`${jourDe(jour)}, `}</Box>
                  <Typography variant="body2" component="span" dir="ltr" sx={{ color: 'text.secondary', display: 'inline-block' }}>
                    {t('heures', { debut: laCase.heure_debut, fin: laCase.heure_fin })}
                  </Typography>
                </Box>
                <CaseGrille {...propsDeLaCase(`${laCase.date}|${laCase.ligne}`)} />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
