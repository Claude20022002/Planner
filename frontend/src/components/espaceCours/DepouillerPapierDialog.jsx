import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { espaceCoursAPI } from '../../services/espaceCours';
import { useToast } from '../../contexts/ToastContext';

/**
 * Dépouillement papier (EP-18) : un entier ≥ 0 par choix ; remplace la saisie précédente.
 */

export default function DepouillerPapierDialog({ sondage, ouvert, onFermer, onEnregistre }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState({});
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (!ouvert || !sondage) return;
    setValeurs(Object.fromEntries((sondage.choix ?? []).map((c) => [c.id_choix, String(c.papier ?? 0)])));
  }, [ouvert, sondage]);

  const enregistrer = async () => {
    setEnvoi(true);
    try {
      const voix = (sondage.choix ?? []).map((c) => ({ id_choix: c.id_choix, papier: Number(valeurs[c.id_choix] ?? 0) }));
      await espaceCoursAPI.depouillerPapier(sondage.id_sondage, voix);
      toast.success(t('espaceCours.sondages.papierOk'));
      onEnregistre?.();
      onFermer();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open={ouvert} onClose={envoi ? undefined : onFermer} maxWidth="xs" fullWidth>
      <DialogTitle>{t('espaceCours.sondages.depouiller')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('espaceCours.sondages.depouillerAide')}
        </Typography>
        <Stack spacing={1.5}>
          {(sondage?.choix ?? []).map((c) => (
            <TextField
              key={c.id_choix}
              size="small"
              type="number"
              label={c.libelle}
              value={valeurs[c.id_choix] ?? '0'}
              onChange={(e) => setValeurs((v) => ({ ...v, [c.id_choix]: e.target.value }))}
              inputProps={{ min: 0, step: 1 }}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onFermer} disabled={envoi}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={enregistrer} disabled={envoi}>
          {t('espaceCours.sondages.enregistrerPapier')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
