/**
 * Section « Marge de capacité » de l'onglet Réglages (MOT-14) : un type par fiche, deux nombres,
 * la case seulement pour activer. Le brouillon, l'aperçu et la version sont ceux des autres réglages.
 */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Checkbox, FormControlLabel, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { salleAPI } from '../../services/api';
import { texteDuRefus } from './refus';
import { CLE_ACTIVE, CLE_PCT, CLE_PLACES, activeAffichee, carteAffichee, caseRequise, defautPct, defautPlaces, lirePlaces, lirePourcentage } from './margeAffichage';

const champHaut = { '& .MuiInputBase-root': { minHeight: 40 } };

export default function SectionMarge({ marge, brouillon, refusParCle }) {
    const { t } = useTranslation();
    const [types, setTypes] = useState([]);
    const [typesPrets, setTypesPrets] = useState(false);
    const enVigueur = marge ?? { active: false, pct: {}, places: {} };
    const b = brouillon.brouillon;
    const active = activeAffichee(b, enVigueur.active);
    const pct = carteAffichee(CLE_PCT, types, b, enVigueur.pct, defautPct);
    const places = carteAffichee(CLE_PLACES, types, b, enVigueur.places, defautPlaces);
    const [erreurs, setErreurs] = useState({});

    useEffect(() => {
        let vivant = true;
        salleAPI.getReferentiel().then((r) => {
            if (vivant) setTypes(r.types_salle || []);
        }).catch(() => {
            if (vivant) setTypes([]);
        }).finally(() => {
            if (vivant) setTypesPrets(true);
        });
        return () => {
            vivant = false;
        };
    }, []);

    const poserCartes = (suivantPct, suivantPlaces) => {
        const poser = (cle, valeur, actuel) => {
            if (JSON.stringify(valeur) === JSON.stringify(actuel ?? {})) brouillon.retirer(cle);
            else brouillon.poser(cle, valeur, undefined);
        };
        poser(CLE_PCT, suivantPct, enVigueur.pct);
        poser(CLE_PLACES, suivantPlaces, enVigueur.places);
    };

    const changerActive = (voulu) => {
        brouillon.poser(CLE_ACTIVE, voulu, enVigueur.active);
        if (voulu && types.length) poserCartes(pct, places);
        if (!voulu) brouillon.confirmerMarge(false);
    };

    const changerNombre = (cleCarte, type, texte, lire) => {
        const lu = lire(texte);
        setErreurs((e) => ({ ...e, [`${cleCarte}|${type}`]: lu.erreur || false }));
        if (lu.erreur) return;
        const source = cleCarte === CLE_PCT ? pct : places;
        const suivant = { ...source, [type]: lu.valeur };
        if (cleCarte === CLE_PCT) poserCartes(suivant, places);
        else poserCartes(pct, suivant);
    };

    const refus = (cle) => {
        const r = refusParCle?.get(cle);
        return r ? texteDuRefus(r, t) : '';
    };

    if (!typesPrets) return null;

    return (
        <Paper component="section" aria-labelledby="titre-marge" sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography id="titre-marge" variant="h6" component="h2">{t('configuration.marge.titre')}</Typography>
            <Typography variant="body2" sx={{ mt: 0.5, mb: 2 }}>{t('configuration.marge.intro')}</Typography>
            <FormControlLabel
                control={<Switch checked={active} onChange={(e) => changerActive(e.target.checked)} inputProps={{ 'aria-describedby': 'refus-marge-active' }} />}
                label={t('configuration.marge.activer')}
                sx={{ minHeight: 40 }}
            />
            {refus(CLE_ACTIVE) ? <Typography id="refus-marge-active" color="error" variant="body2">{refus(CLE_ACTIVE)}</Typography> : null}
            <Box sx={{ display: 'grid', gap: 2, mt: 2, gridTemplateColumns: '1fr', '@media (min-width: 700px)': { gridTemplateColumns: '1fr 1fr' } }}>
                {types.map((type) => (
                    <Stack key={type} spacing={1} component="fieldset" sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1.5, m: 0 }}>
                        <Typography component="legend" variant="subtitle2">{t(`ref.roomTypes.${type}`, { defaultValue: type })}</Typography>
                        <TextField size="small" type="number" label={t('configuration.marge.pourcentage')} value={pct[type] ?? ''}
                            error={Boolean(erreurs[`${CLE_PCT}|${type}`])}
                            helperText={erreurs[`${CLE_PCT}|${type}`] ? t('configuration.marge.entier') : ' '}
                            onChange={(e) => changerNombre(CLE_PCT, type, e.target.value, lirePourcentage)}
                            slotProps={{ htmlInput: { min: 0, max: 100 } }} sx={champHaut} />
                        <TextField size="small" type="number" label={t('configuration.marge.places')} value={places[type] ?? ''}
                            error={Boolean(erreurs[`${CLE_PLACES}|${type}`])}
                            helperText={erreurs[`${CLE_PLACES}|${type}`] ? t('configuration.marge.placesEntier') : t('configuration.marge.placesVides')}
                            onChange={(e) => changerNombre(CLE_PLACES, type, e.target.value, lirePlaces)}
                            slotProps={{ htmlInput: { min: 0 } }} sx={champHaut} />
                    </Stack>
                ))}
            </Box>
            {caseRequise(active, enVigueur.active) ? (
                <FormControlLabel
                    sx={{ mt: 2, alignItems: 'flex-start', minHeight: 40 }}
                    control={<Checkbox checked={Boolean(b.confirmationMarge)} onChange={(e) => brouillon.confirmerMarge(e.target.checked)} />}
                    label={t('configuration.marge.confirmation')}
                />
            ) : null}
            {refus(CLE_PCT) || refus(CLE_PLACES) ? <Typography color="error" variant="body2" sx={{ mt: 1 }}>{refus(CLE_PCT) || refus(CLE_PLACES)}</Typography> : null}
        </Paper>
    );
}
