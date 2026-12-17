// Affiche l'état d'une écriture et donne accès à une relecture avant une nouvelle tentative.
import { Alert, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function RetourAction({ action, relire, confirmation = 'enregistre', afficherErreur = true }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  if (action.reprise) return <Alert severity="warning">
    {t('ecritureInterrompue')}
    <Button onClick={relire} sx={{ minBlockSize: 44 }}>{t('relire')}</Button>
  </Alert>;
  if (action.erreur && afficherErreur) return <Alert severity="error">
    {action.erreur.status < 500 && i18n.resolvedLanguage === 'fr' ? action.erreur.message : t('echecEcriture')}
  </Alert>;
  if (action.attente) return <Typography role="status">{t('enregistrement')}</Typography>;
  if (action.fait) return <Typography role="status">{t(confirmation)}</Typography>;
  return null;
}
