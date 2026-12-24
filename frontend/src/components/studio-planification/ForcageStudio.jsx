/**
 * Forçage d'un dépôt impossible (EDT-09 E3b) : « Poser quand même » demande une justification dans un champ
 * avec son libellé, sans fenêtre de confirmation (RI-07). 3 à 500 caractères après les espaces des bouts.
 * À l'ouverture, le focus va sur ce champ (A5, WCAG 2.4.3).
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Button, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { justificationOk } from './lotStudio.js';

export default function ForcageStudio({ ouvert, onConfirmer, onRenoncer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.forcage' });
  const id = useId();
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const champ = useRef(null);
  useEffect(() => { if (ouvert) champ.current?.focus(); }, [ouvert]);
  if (!ouvert) return null;
  const envoyer = (e) => {
    e.preventDefault();
    if (!justificationOk(texte)) { setErreur(t('tropCourt')); return; }
    if (onConfirmer(texte)) { setTexte(''); setErreur(''); }
  };
  return (
    <Stack component="form" onSubmit={envoyer} spacing={1} sx={{ padding: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Typography component="h2" variant="subtitle1">{t('titre')}</Typography>
      <TextField
        id={id} label={t('libelle')} value={texte} onChange={(e) => { setTexte(e.target.value); setErreur(''); }}
        helperText={erreur || t('aide')} error={Boolean(erreur)} multiline minRows={2} fullWidth
        inputRef={champ} inputProps={{ maxLength: 500 }}
      />
      <Stack direction="row" spacing={1}>
        <Button type="submit" variant="contained" sx={{ minBlockSize: 44 }}>{t('poser')}</Button>
        <Button type="button" variant="outlined" onClick={onRenoncer} sx={{ minBlockSize: 44 }}>{t('renoncer')}</Button>
      </Stack>
    </Stack>
  );
}
