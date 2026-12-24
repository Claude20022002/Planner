/**
 * Verdict d'une case de la grille (EDT-09 E2, pas 4) : icône et mot, jamais la couleur seule (RI-20, RI-51).
 * « Libre », « Possible, mais », « Impossible », la case actuelle de la séance, ou « Vérification… » quand le
 * calcul dépasse 400 ms. La raison (texte, ressource, solution) vient au pas 5.
 */
import { Box } from '@mui/material';
import { Block, CheckCircleOutline, HourglassEmpty, PlaceOutlined, WarningAmber } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const ASPECT = {
  // Teintes foncées : le mot garde un contraste AA sur son fond teinté (axe-core, pas 7)
  possible: { Icone: CheckCircleOutline, couleur: 'success.dark' },
  possible_mais: { Icone: WarningAmber, couleur: 'warning.dark' },
  impossible: { Icone: Block, couleur: 'error.main' },
  actuel: { Icone: PlaceOutlined, couleur: 'primary.main' },
  calcul: { Icone: HourglassEmpty, couleur: 'text.secondary' },
};

export default function CreneauVerdict({ etat }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.verdict' });
  const aspect = ASPECT[etat];
  if (!aspect) return null;
  const { Icone } = aspect;
  return (
    <Box
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: 0.5, paddingInline: 0.75, paddingBlock: 0.25, borderRadius: 1,
        typography: 'caption', fontWeight: 600, color: aspect.couleur,
        backgroundColor: 'color-mix(in srgb, currentColor 12%, transparent)',
      }}
    >
      <Icone fontSize="inherit" aria-hidden="true" />
      {t(etat)}
    </Box>
  );
}
