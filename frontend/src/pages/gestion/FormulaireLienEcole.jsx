// Formulaire de création et de modification d'un lien de Bibliothèque.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material';
import { BORNES_LIENS, PUBLICS_LIENS, normaliserAdresseLien } from '../../../../shared/liensBibliotheque.js';

const saisieDe = (lien) => ({
  titre: lien.titre ?? '',
  adresse: lien.adresse ?? '',
  description: lien.description ?? '',
  public_vise: lien.public_vise ?? 'tous',
});

export default function FormulaireLienEcole({ lien, occupé, fermer, enregistrer }) {
  const { t } = useTranslation();
  const [saisie, setSaisie] = useState(() => saisieDe(lien));
  const [adresseInvalide, setAdresseInvalide] = useState(false);
  const modifier = (champ) => (event) => {
    if (champ === 'adresse') setAdresseInvalide(false);
    setSaisie((valeurs) => ({ ...valeurs, [champ]: event.target.value }));
  };
  const soumettre = (event) => {
    event.preventDefault();
    const adresse = normaliserAdresseLien(saisie.adresse);
    if (!adresse) return setAdresseInvalide(true);
    return enregistrer(lien.uid, { ...saisie, adresse });
  };

  return (
    <Dialog open onClose={occupé ? undefined : fermer} aria-labelledby="titre-formulaire-lien" fullWidth maxWidth="sm">
      <DialogTitle id="titre-formulaire-lien">{t(lien.uid ? 'liensEcole.modifier' : 'liensEcole.ajouter')}</DialogTitle>
      <form onSubmit={soumettre}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField autoFocus required label={t('liensEcole.titreLien')} value={saisie.titre} onChange={modifier('titre')} slotProps={{ htmlInput: { maxLength: BORNES_LIENS.titre } }} />
            <TextField required type="url" label={t('liensEcole.adresse')} value={saisie.adresse} error={adresseInvalide}
              helperText={t(adresseInvalide ? 'liensEcole.erreurs.LIEN_ADRESSE_INVALIDE' : 'liensEcole.aideAdresse')}
              onChange={modifier('adresse')} slotProps={{ htmlInput: { maxLength: BORNES_LIENS.adresse, dir: 'ltr' } }} />
            <TextField multiline minRows={2} label={t('liensEcole.description')} value={saisie.description} onChange={modifier('description')} slotProps={{ htmlInput: { maxLength: BORNES_LIENS.description } }} />
            <TextField select label={t('liensEcole.public')} value={saisie.public_vise} onChange={modifier('public_vise')}>
              {PUBLICS_LIENS.map((publicVise) => <MenuItem key={publicVise} value={publicVise}>{t(`liensEcole.publics.${publicVise}`)}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={occupé} onClick={fermer}>{t('liensEcole.annuler')}</Button>
          <Button type="submit" variant="contained" disabled={occupé || !saisie.titre.trim()}>{t('liensEcole.enregistrer')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
