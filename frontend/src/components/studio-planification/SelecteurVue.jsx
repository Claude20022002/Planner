/**
 * Choix de la vue du studio (EDT-09 E2) : groupe, enseignant ou salle, puis l'entité. Les groupes viennent de la
 * liste de l'école ; les enseignants et les salles, de ceux que la semaine affichée nomme. Un type sans choix
 * n'est pas proposé (aucune commande éteinte, question 6).
 */
import { Autocomplete, MenuItem, Stack, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { choixDe } from './formats.js';

const TYPES = ['groupe', 'enseignant', 'salle'];

export default function SelecteurVue({ type, id, libelles, groupes, onChoisir }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.vue' });
  const types = TYPES.filter((ty) => ty === type || choixDe(ty, { libelles, groupes }).length);
  const choix = choixDe(type, { libelles, groupes });
  const valeur = choix.find((c) => c.id === id) ?? null;

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexWrap: 'wrap', alignItems: { sm: 'center' } }}>
      <TextField
        select size="small" label={t('type')} value={type}
        onChange={(e) => onChoisir(e.target.value, null)} sx={{ minInlineSize: 160 }}
      >
        {types.map((ty) => <MenuItem key={ty} value={ty}>{t(ty)}</MenuItem>)}
      </TextField>
      <Autocomplete
        size="small" options={choix} value={valeur} noOptionsText={t('aucune')}
        getOptionLabel={(c) => c.nom} isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, c) => c && onChoisir(type, c.id)}
        renderInput={(params) => <TextField {...params} label={t(type)} />}
        sx={{ minInlineSize: 260 }}
      />
    </Stack>
  );
}
