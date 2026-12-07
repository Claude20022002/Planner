import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Rating,
  Stack,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { avisStageAPI } from '../../services/api';
import { localeEcran } from '../../utils/dates';

/**
 * Détail d'un avis (STA-03) : le texte entier, la photo à la demande (lien signé de 5 minutes) et
 * le retrait. Aucun `window.confirm` : le retrait s'annonce ensuite, avec « Annuler » (RI-07).
 */
export default function DialogueAvis({ avis, onFermer, onRetirer }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [photo, setPhoto] = useState({ url: null, chargement: false, erreur: false });

  if (!avis) return null;

  const peutRetirer = avis.mine || user?.role === 'admin';
  const lieu = [avis.city, avis.position].filter(Boolean).join(' · ');
  const publie = avis.published_at
    ? new Date(avis.published_at).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  const ouvrirPhoto = async () => {
    setPhoto({ url: null, chargement: true, erreur: false });
    try {
      const { url } = await avisStageAPI.lienPhoto(avis.id);
      setPhoto({ url, chargement: false, erreur: false });
    } catch {
      setPhoto({ url: null, chargement: false, erreur: true });
    }
  };

  return (
    <Dialog open onClose={onFermer} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle component="h2">{avis.company}</DialogTitle>
      <DialogContent dividers>
        <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap" sx={{ mb: 1.5 }}>
          <Rating value={avis.rating} readOnly size="small" aria-hidden="true" />
          <Typography variant="body2">{t('avisStage.avis.noteSur', { note: avis.rating })}</Typography>
          <Chip size="small" variant="outlined" label={avis.is_paid ? t('avisStage.avis.remunere') : t('avisStage.avis.nonRemunere')} />
          {avis.year_done ? <Chip size="small" variant="outlined" label={t('avisStage.avis.annee', { annee: avis.year_done })} /> : null}
          {avis.filiere ? <Chip size="small" variant="outlined" label={avis.filiere} /> : null}
        </Stack>

        {lieu && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {lieu}
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {avis.author || t('avisStage.avis.anonymous')}
          {publie ? ` · ${publie}` : ''}
        </Typography>

        <Typography variant="body1" dir="auto" sx={{ whiteSpace: 'pre-line' }}>
          {avis.description}
        </Typography>

        {avis.has_photo && (
          <Box sx={{ mt: 2.5 }}>
            {!photo.url && !photo.chargement && (
              <Button variant="outlined" size="small" onClick={ouvrirPhoto}>
                {t('avisStage.avis.voirPhoto')}
              </Button>
            )}
            {photo.chargement && (
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CircularProgress size={18} />
                <Typography variant="body2" color="text.secondary">
                  {t('avisStage.avis.photoChargement')}
                </Typography>
              </Stack>
            )}
            {photo.erreur && <Alert severity="warning">{t('avisStage.avis.photoErreur')}</Alert>}
            {photo.url && (
              <Box
                component="img"
                src={photo.url}
                alt={t('avisStage.avis.photoTitre')}
                loading="lazy"
                sx={{ display: 'block', maxWidth: '100%', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
              />
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {peutRetirer && (
          <Button color="error" onClick={() => onRetirer(avis)} sx={{ marginInlineEnd: 'auto', minHeight: 44 }}>
            {t('avisStage.avis.retirer')}
          </Button>
        )}
        <Button onClick={onFermer} sx={{ minHeight: 44 }}>
          {t('avisStage.avis.fermer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
