import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { AutoAwesomeOutlined } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { localeEcran } from '../../utils/dates';

/**
 * Détail d'une idée de projet (STA-03) : le texte entier, ses repères et le retrait pour son
 * auteur. Aucun `window.confirm` : le retrait s'annonce ensuite, avec « Annuler » (RI-07).
 */
export default function DialogueIdee({ idee, onFermer, onRetirer }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  if (!idee) return null;

  const peutRetirer = idee.mine || user?.role === 'admin';
  const duree = idee.estimated_weeks
    ? t('avisStage.idees.semaines', { count: idee.estimated_weeks })
    : t('avisStage.idees.dureeLibre');
  const publiee = idee.published_at
    ? new Date(idee.published_at).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  return (
    <Dialog open onClose={onFermer} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle component="h2" dir="auto">
        {idee.title}
      </DialogTitle>
      <DialogContent dividers>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2 }}>
          <Chip size="small" variant="outlined" label={duree} />
          <Chip size="small" variant="outlined" label={t(`avisStage.idees.difficulte.${idee.difficulty}`)} />
          {idee.level ? <Chip size="small" variant="outlined" label={t('avisStage.idees.niveau', { niveau: idee.level })} /> : null}
          {idee.filiere ? <Chip size="small" variant="outlined" label={idee.filiere} /> : null}
          {idee.origin === 'ia' ? <Chip size="small" icon={<AutoAwesomeOutlined />} label={t('avisStage.idees.origine.ia')} /> : null}
        </Stack>

        <Typography variant="body1" dir="auto" sx={{ whiteSpace: 'pre-line' }}>
          {idee.description}
        </Typography>

        {publiee && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {publiee}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {peutRetirer && (
          <Button color="error" onClick={() => onRetirer(idee)} sx={{ marginInlineEnd: 'auto', minHeight: 44 }}>
            {t('avisStage.idees.retirer')}
          </Button>
        )}
        <Button onClick={onFermer} sx={{ minHeight: 44 }}>
          {t('avisStage.idees.fermer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
