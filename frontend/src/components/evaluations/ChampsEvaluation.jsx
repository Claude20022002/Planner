// Champs de formulaire et légendes communs aux écrans d'évaluation.
import { useId } from 'react';
import { Button, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export function GroupeChamps({ titre, children }) {
  return <Stack component="fieldset" spacing={2} sx={{ minInlineSize: 0, margin: 0, padding: 2, borderRadius: 2, border: 1, borderColor: 'divider' }}>
    <Typography component="legend" variant="h6" sx={{ paddingInline: 1 }}>{titre}</Typography>
    {children}
  </Stack>;
}

export function Champ({ cle, children, select = false, ...props }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const id = useId();
  return <TextField id={id} label={t(cle)} fullWidth select={select}
    slotProps={select ? { select: { native: true }, inputLabel: { shrink: true } } : undefined} {...props}>
    {children}
  </TextField>;
}

export function Valider({ cle, disabled }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  return <Button type="submit" variant="contained" disabled={disabled} sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t(cle)}</Button>;
}
