// Champs natifs, avec des libellés persistants et les erreurs reliées au champ.
import { TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';

export function ChampProjet({ nom, message, options, bornes, ...props }) {
  const { t } = useTranslation();
  return <TextField
    fullWidth
    label={t(`projetsFiliere.${nom}`)}
    select={Boolean(options)}
    error={Boolean(message)}
    helperText={message && t(`projetsFiliere.${message}`)}
    slotProps={{ inputLabel: { shrink: true }, htmlInput: bornes, ...(options && { select: { native: true } }) }}
    sx={{ minInlineSize: 0, '& .MuiInputBase-root': { minBlockSize: 44 } }}
    {...props}
  >{options?.map(({ id, nom }) => <option key={id} value={id} dir="auto">{nom}</option>)}</TextField>;
}
