import { ButtonBase, Chip, Stack, Typography } from '@mui/material';
import { AutoAwesomeOutlined } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

/**
 * Une carte d'idée de projet (STA-03) : un seul bouton, qui ouvre le détail. Le titre et le texte
 * sont affichés tels quels (`dir="auto"`), et l'origine — étudiante ou IA — reste écrite.
 */
export default function CarteIdee({ idee, index, actif, surFocus, surOuvrir, innerRef }) {
  const { t } = useTranslation();
  const duree = idee.estimated_weeks
    ? t('avisStage.idees.semaines', { count: idee.estimated_weeks })
    : t('avisStage.idees.dureeLibre');

  return (
    <ButtonBase
      ref={innerRef}
      onClick={() => surOuvrir(idee)}
      onFocus={() => surFocus(index)}
      tabIndex={actif === index ? 0 : -1}
      aria-label={t('avisStage.idees.lire', { titre: idee.title })}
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
      <Typography variant="h3" component="span" sx={{ display: 'block', fontSize: '1.05rem' }}>
        {idee.title}
      </Typography>

      <Typography
        variant="body2"
        dir="auto"
        sx={{ mt: 1, color: 'text.secondary', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
      >
        {idee.description}
      </Typography>

      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
        <Chip size="small" variant="outlined" label={duree} />
        <Chip size="small" variant="outlined" label={t(`avisStage.idees.difficulte.${idee.difficulty}`)} />
        {idee.level ? <Chip size="small" variant="outlined" label={t('avisStage.idees.niveau', { niveau: idee.level })} /> : null}
        {idee.filiere ? <Chip size="small" variant="outlined" label={idee.filiere} /> : null}
        {idee.origin === 'ia' ? (
          <Chip size="small" icon={<AutoAwesomeOutlined />} label={t('avisStage.idees.origine.ia')} sx={{ marginInlineStart: 'auto' }} />
        ) : (
          <Chip size="small" label={t('avisStage.idees.origine.etudiant')} sx={{ marginInlineStart: 'auto' }} />
        )}
      </Stack>
    </ButtonBase>
  );
}
