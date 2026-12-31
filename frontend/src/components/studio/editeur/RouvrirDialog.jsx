import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { studioAPI } from '../../../services/studioApi';
import { finAProposer, versInstant } from '../../../utils/passationSeul';

/**
 * Rouvrir un quiz fait seul : le prof choisit une nouvelle date de fin, ou aucune, et lit ce que
 * devient le corrigé. Un refus du serveur s'affiche sous le champ et garde la date saisie.
 */

const cible = { minHeight: 44 };

export default function RouvrirDialog({ session, onFermer, onRouvert }) {
  const { t } = useTranslation();
  const [fin, setFin] = useState(() => finAProposer(session));
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const corrige = session.reglages.correction === 'fin';

  const rouvrir = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      await studioAPI.modifierSession(session.id_session, { statut: 'ouverte', fermeture: versInstant(fin) });
      onRouvert();
    } catch (err) {
      setErreur(err.message);
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={onFermer} maxWidth="xs" fullWidth aria-labelledby="rouvrir-quiz" aria-describedby={corrige ? 'rouvrir-corrige' : undefined}>
      <form onSubmit={rouvrir} noValidate>
        <DialogTitle id="rouvrir-quiz">{t('studio.passation.rouvrirTitre')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <Stack spacing={2.5}>
            {corrige && (
              <Typography id="rouvrir-corrige">
                {t('studio.passation.rouvrirCorrige')}
                {session.copies_rendues > 0 && ` ${t('studio.passation.rouvrirDejaLu')}`}
              </Typography>
            )}
            <TextField
              type="datetime-local"
              name="fermeture"
              fullWidth
              label={t('studio.passation.nouvelleFin')}
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              error={Boolean(erreur)}
              helperText={erreur ?? t('studio.passation.nouvelleFinAide')}
              FormHelperTextProps={erreur ? { role: 'alert' } : undefined}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={onFermer} sx={cible}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="contained" disabled={envoi} sx={cible}>
            {t('studio.passation.rouvrir')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
