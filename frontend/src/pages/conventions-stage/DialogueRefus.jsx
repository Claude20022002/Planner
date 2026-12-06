import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CONVENTION_STAGE, verifierMotifRefus } from '../../../../shared/conventionsStage.js';

/**
 * Refus d'une convention (STA-02) : le motif est obligatoire — la règle partagée le contrôle ici,
 * le serveur le revérifie. Le motif est affiché ensuite à l'étudiant, pour qu'il corrige.
 */
export default function DialogueRefus({ convention, onFermer, onRefuser }) {
  const { t } = useTranslation();
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    if (verifierMotifRefus(motif).motif) {
      setErreur(t('conventions.refus.manquant'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      await onRefuser(motif);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFermer} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={envoyer} noValidate>
        <DialogTitle component="h2">{t('conventions.refus.titre')}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('conventions.refus.intro')}
          </Typography>
          <Typography variant="body2" dir="auto" sx={{ mb: 2 }}>
            {[convention.entreprise, convention.poste].filter(Boolean).join(' · ')}
          </Typography>
          <TextField
            label={t('conventions.refus.motif')}
            value={motif}
            onChange={(evenement) => setMotif(evenement.target.value)}
            error={Boolean(erreur)}
            helperText={erreur || t('conventions.refus.motifAide')}
            multiline
            minRows={3}
            inputProps={{ maxLength: CONVENTION_STAGE.motifRefusMax, dir: 'auto' }}
            required
            autoFocus
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onFermer} disabled={envoi} sx={{ minHeight: 44 }}>
            {t('conventions.actions.annuler')}
          </Button>
          <Button type="submit" color="error" variant="contained" disabled={envoi} sx={{ minHeight: 44 }}>
            {t('conventions.refus.confirmer')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
