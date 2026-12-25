// Retour clavier et lecteur d'écran lors des lectures du projet et du référentiel.
import { Alert, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { erreurDuProjet } from './modeleProjet';

export default function EtatLecture({ lecture, referentiel = false }) {
  const { t } = useTranslation();
  const { erreur, attente, interrompu, longue, relire, arreter } = lecture;
  if (erreur || interrompu) {
    const cle = interrompu ? 'lectureInterrompue' : referentiel ? 'referentielErreur' : erreurDuProjet(erreur);
    return <Alert severity="info" action={<Button onClick={relire} sx={{ minBlockSize: 44 }}>{t('projetsFiliere.reessayer')}</Button>}>
      {t(`projetsFiliere.${cle}`)}
    </Alert>;
  }
  if (!attente) return null;
  return <Stack spacing={1} alignItems="start">
    <Typography role="status">{t('projetsFiliere.chargement')}</Typography>
    {longue && <>
      <LinearProgress aria-label={t('projetsFiliere.chargement')} sx={{ alignSelf: 'stretch' }} />
      <Button onClick={arreter} sx={{ minBlockSize: 44 }}>{t('projetsFiliere.arreter')}</Button>
    </>}
  </Stack>;
}
