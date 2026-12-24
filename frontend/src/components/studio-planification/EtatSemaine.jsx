/**
 * États de la zone de la grille (EDT-09 E2, RI-27) : première utilisation, chargement (squelette), vide,
 * introuvable ou hors portée, interdit, erreur avec « Réessayer ». Chaque état a son texte ; aucun ne repose
 * sur la couleur. Le reflet du squelette n'existe que sans préférence de mouvement réduit (guide `skeleton`).
 */
import { Alert, Box, Button, Skeleton, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

const MESSAGES = { premiere: 'info', vide: 'info', introuvable: 'warning', interdit: 'warning', erreur: 'error' };

export default function EtatSemaine({ etat, onReessayer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.etats' });
  if (etat === 'chargement') {
    return (
      <Box sx={{ display: 'grid', gap: 1, '@media (prefers-reduced-motion: reduce)': { '& .MuiSkeleton-root': { animation: 'none' } } }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('chargement')}</Typography>
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={48} />)}
      </Box>
    );
  }
  if (etat === 'premiere') {
    return <Typography sx={{ paddingBlock: 3 }}>{t('premiere')}</Typography>;
  }
  return (
    <Alert
      severity={MESSAGES[etat] ?? 'info'}
      action={etat === 'erreur' ? <Button color="inherit" size="small" onClick={onReessayer}>{t('reessayer')}</Button> : null}
    >
      {t(etat)}
    </Alert>
  );
}
