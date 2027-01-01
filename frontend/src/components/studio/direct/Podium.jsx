import { useTranslation } from 'react-i18next';
import { Paper, Stack, Typography } from '@mui/material';
import { EmojiEvents } from '@mui/icons-material';

/**
 * Podium du quiz en direct sur l'écran de l'étudiant : les trois premiers rangs, égalités comprises.
 * Le tableau de la classe a le sien (ClassementProjete.jsx).
 */

const rangDe = (t, rang) => (rang === 1 ? t('direct.rang_un') : t('direct.rang', { rang }));

export default function Podium({ joueurs }) {
  const { t } = useTranslation();
  const podium = joueurs.filter((j) => j.rang <= 3);
  if (!podium.length) return null;
  return (
    <Stack direction="row" spacing={2} justifyContent="center" alignItems="flex-end" component="ol" aria-label={t('direct.podium')} sx={{ listStyle: 'none', p: 0, m: 0, flexWrap: 'wrap' }}>
      {podium.map((j) => (
        <Paper component="li" key={`${j.prenom}-${j.nom}-${j.rang}`} variant="outlined" sx={{ p: 2, minWidth: 140, textAlign: 'center', borderRadius: 3, borderWidth: j.rang === 1 ? 2 : 1, borderColor: j.rang === 1 ? 'warning.main' : 'divider' }}>
          <EmojiEvents sx={{ fontSize: j.rang === 1 ? 48 : 36, color: j.rang === 1 ? 'warning.main' : 'text.secondary' }} aria-hidden />
          <Typography sx={{ fontWeight: 800 }}>{rangDe(t, j.rang)}</Typography>
          <Typography sx={{ fontWeight: 600 }}>
            {j.prenom} {j.nom}
          </Typography>
          <Typography color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {t('direct.points', { count: j.points })}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
}
