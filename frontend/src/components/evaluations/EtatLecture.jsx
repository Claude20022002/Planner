// Signale une lecture lente, interrompue ou refusée et permet de la relancer.
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function EtatLecture({ lecture }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  if (lecture.erreur || lecture.interrompu) {
    const cle = lecture.interrompu ? 'lectureInterrompue' : {
      403: 'interdit', 404: 'introuvable', 409: 'indisponible',
    }[lecture.erreur?.status] ?? 'echecLecture';
    return <Alert severity="info" action={<Button onClick={lecture.relire}>{t('reessayer')}</Button>}>{t(cle)}</Alert>;
  }
  return <Stack spacing={1}>
    <Typography role="status">{t('chargement')}</Typography>
    {lecture.longue && <Button onClick={lecture.arreter}>{t('arreter')}</Button>}
  </Stack>;
}
