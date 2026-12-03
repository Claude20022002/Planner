/**
 * La période du contrôle de place (réponse 14) : la proposée choisie d'abord (en cours, sinon la
 * suivante, parmi les années actives), modifiable ; « Pas de contrôle de place » ; sans période : un message.
 */
import { useTranslation } from 'react-i18next';
import { MenuItem, TextField, Typography } from '@mui/material';
import { nomDePeriode, periodesActives } from './periodes';

export default function ChoixPeriode({ annees = [], valeur, onChange }) {
    const { t } = useTranslation();
    const periodes = periodesActives(annees);
    if (!periodes.length) {
        return (
            <Typography variant="body2" color="text.secondary">
                {t('configuration.regles.place.aucunePeriode')}
            </Typography>
        );
    }
    return (
        <TextField
            select
            size="small"
            label={t('configuration.apercu.periode')}
            value={valeur ?? ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            helperText={valeur ? t('configuration.regles.place.aide') : ' '}
            sx={{ minWidth: { xs: '100%', sm: 280 } }}
        >
            {periodes.map((p) => (
                <MenuItem key={p.id_periode} value={p.id_periode}>
                    {nomDePeriode(p)}
                </MenuItem>
            ))}
            <MenuItem value="">{t('configuration.regles.place.sansControle')}</MenuItem>
        </TextField>
    );
}
