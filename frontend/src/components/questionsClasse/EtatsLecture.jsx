// États visibles et rendu en texte simple des questions de classe.
import { Alert, Button, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { hauteurAction, statutAcces, texteSaisi } from './lecture';

export function EtatLecture({ lecture }) {
  const { t } = useTranslation();
  if (lecture.attente) return (
    <Stack spacing={1} aria-live="polite">
      {!lecture.donnees && <Skeleton variant="rounded" height={64} />}
      <LinearProgress aria-label={t('questionsClasse.charger')} />
      <Button onClick={lecture.arreter} sx={{ ...hauteurAction, alignSelf: 'start' }}>
        {t('questionsClasse.arreter')}
      </Button>
    </Stack>
  );
  if (lecture.erreur) {
    return <AlerteQuestion cle={statutAcces(lecture.erreur) ? 'inaccessible' : 'erreur'} onReessayer={lecture.lire} />;
  }
  return null;
}

export function AlerteQuestion({ cle, onReessayer }) {
  const { t } = useTranslation();
  return (
    <Alert severity="warning" action={onReessayer && (
      <Button color="inherit" sx={hauteurAction} onClick={() => onReessayer()}>{t('questionsClasse.reessayer')}</Button>
    )}>
      {t(`questionsClasse.${cle}`)}
    </Alert>
  );
}

export function TexteSaisi({ children, ...props }) {
  return <Typography {...props} dir="auto" sx={{ ...texteSaisi, ...props.sx }}>{children}</Typography>;
}
