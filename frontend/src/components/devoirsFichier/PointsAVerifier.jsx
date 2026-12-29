/**
 * Points à vérifier par l'étudiant avant d'envoyer sa copie (COU-17) : une case par point.
 * Un rappel : rien n'est enregistré ni vérifié par Planner, et l'écran le dit.
 * `fige` : la copie est en route.
 */
import { useTranslation } from 'react-i18next';
import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';

export default function PointsAVerifier({ points, coches, fige = false, changer }) {
  const { t } = useTranslation();
  if (!points.length) return null;
  return (
    <Box component="fieldset" disabled={fige} sx={{ display: 'grid', border: 0, p: 0, m: 0, minWidth: 0 }}>
      <Typography component="legend" variant="subtitle1" sx={{ p: 0 }}>{t('pointsAVerifier.avantEnvoi')}</Typography>
      <Typography variant="body2" color="text.secondary">{t('pointsAVerifier.avantEnvoiAide')}</Typography>
      {points.map((point, i) => (
        <FormControlLabel
          key={i}
          sx={{ minHeight: 44, marginInlineEnd: 0 }}
          control={(
            <Checkbox
              checked={coches.includes(point)}
              disabled={fige}
              onChange={(e) => changer(e.target.checked ? [...coches, point] : coches.filter((c) => c !== point))}
            />
          )}
          label={<Box component="span" dir="auto" sx={{ overflowWrap: 'anywhere' }}>{point}</Box>}
        />
      ))}
    </Box>
  );
}
