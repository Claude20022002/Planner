import { Box, ButtonBase, Chip, Rating, Stack, Typography } from '@mui/material';
import { ImageOutlined } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

/**
 * Une carte d'avis de stage (STA-03) : un seul bouton, qui ouvre le détail. La note n'est jamais
 * portée par les étoiles seules — « 4 / 5 » est écrit, et le nom accessible dit « noté 4 sur 5 ».
 * Aucune donnée du texte n'est interprétée : il est affiché tel quel, isolé par `dir="auto"`.
 */
export default function CarteAvis({ avis, index, actif, surFocus, surOuvrir, innerRef }) {
  const { t } = useTranslation();
  const lieu = [avis.city, avis.position].filter(Boolean).join(' · ');

  return (
    <ButtonBase
      ref={innerRef}
      onClick={() => surOuvrir(avis)}
      onFocus={() => surFocus(index)}
      tabIndex={actif === index ? 0 : -1}
      aria-label={t('avisStage.avis.lire', { entreprise: avis.company, note: avis.rating })}
      sx={{
        display: 'block',
        width: '100%',
        textAlign: 'start',
        p: { xs: 2, sm: 2.5 },
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        '&:hover': { borderColor: 'text.disabled' },
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start" justifyContent="space-between">
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h3" component="span" sx={{ display: 'block', fontSize: '1.05rem' }}>
            {avis.company}
          </Typography>
          {lieu && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {lieu}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0, paddingInlineStart: 1 }}>
          <Rating value={avis.rating} readOnly size="small" aria-hidden="true" />
          <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {t('avisStage.avis.noteSur', { note: avis.rating })}
          </Typography>
        </Stack>
      </Stack>

      <Typography
        variant="body2"
        dir="auto"
        sx={{ mt: 1.25, color: 'text.secondary', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
      >
        {avis.description}
      </Typography>

      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
        <Chip size="small" variant="outlined" label={avis.is_paid ? t('avisStage.avis.remunere') : t('avisStage.avis.nonRemunere')} />
        {avis.year_done ? <Chip size="small" variant="outlined" label={t('avisStage.avis.annee', { annee: avis.year_done })} /> : null}
        {avis.filiere ? <Chip size="small" variant="outlined" label={avis.filiere} /> : null}
        {avis.has_photo ? (
          <Chip size="small" icon={<ImageOutlined />} label={t('avisStage.avis.voirPhoto')} aria-hidden="true" />
        ) : null}
        <Chip size="small" label={avis.author || t('avisStage.avis.anonymous')} sx={{ marginInlineStart: 'auto' }} />
      </Stack>
    </ButtonBase>
  );
}
