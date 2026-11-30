/**
 * « Qui » dans l'assistant (ADM-02c) : un champ par type de cible que le modèle admet (`cibles` de
 * GET /gabarits), avec les seules options du référentiel (R-8) ; « Toute l'école » remplace les autres.
 */
import { useTranslation } from 'react-i18next';
import { Autocomplete, Checkbox, FormControlLabel, FormHelperText, Stack, TextField } from '@mui/material';
import { basculerEcole, optionsDe, poserCibles } from './contraintes';

export default function ChoixCibles({ gabarit, contrainte, listes, onChange, texteRefus }) {
    const { t } = useTranslation();
    const ecole = contrainte.cibles.some((x) => x.type === 'ecole');
    const types = gabarit.cibles.filter((type) => type !== 'ecole');
    return (
        <Stack spacing={1.5}>
            {gabarit.cibles.includes('ecole') && (
                <FormControlLabel control={<Checkbox checked={ecole} onChange={(e) => onChange((c) => basculerEcole(c, e.target.checked))} />} label={t('configuration.regles.cibles.ecole')} />
            )}
            {types.map((type) => {
                const options = optionsDe(type, listes, t);
                const choisis = new Set(contrainte.cibles.filter((x) => x.type === type).map((x) => x.id));
                return (
                    <Autocomplete
                        key={type}
                        multiple
                        size="small"
                        disabled={ecole}
                        options={options}
                        value={options.filter((o) => choisis.has(o.id))}
                        onChange={(_, valeurs) => onChange((c) => poserCibles(c, type, valeurs.map((v) => v.id)))}
                        getOptionLabel={(o) => o.nom}
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        renderInput={(params) => <TextField {...params} label={t(`configuration.regles.cibles.${type}`)} />}
                    />
                );
            })}
            {texteRefus && <FormHelperText error>{texteRefus}</FormHelperText>}
        </Stack>
    );
}
