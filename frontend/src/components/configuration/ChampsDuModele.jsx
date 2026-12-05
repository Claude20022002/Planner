/**
 * « Quand ou combien » dans l'assistant (ADM-02c) : les champs du modèle, rendus par leur type
 * (GET /gabarits) : jours, heure (HH:MM), choix, entier (bornes reçues), listes de matières.
 * Chaque refus du serveur s'affiche sous son champ (EP-4).
 */
import { useTranslation } from 'react-i18next';
import { Autocomplete, Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, MenuItem, TextField } from '@mui/material';
import { optionsDe } from './contraintes';

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

function Champ({ champ, valeur, poser, listes, erreur }) {
    const { t } = useTranslation();
    const libelle = t(`configuration.regles.champs.${champ.cle}`, { defaultValue: champ.cle });
    const aide = erreur || ' ';
    if (champ.type === 'jours') {
        const jours = valeur ?? [];
        const basculer = (j, coche) => poser(coche ? JOURS.filter((x) => x === j || jours.includes(x)) : jours.filter((x) => x !== j));
        return (
            <FormControl component="fieldset" error={Boolean(erreur)}>
                <FormLabel component="legend">{libelle}</FormLabel>
                <FormGroup row>
                    {JOURS.map((j) => (
                        <FormControlLabel key={j} control={<Checkbox size="small" checked={jours.includes(j)} onChange={(e) => basculer(j, e.target.checked)} />} label={t(`configuration.regles.jours.${j}`)} />
                    ))}
                </FormGroup>
                <FormHelperText>{aide}</FormHelperText>
            </FormControl>
        );
    }
    if (champ.type === 'matieres') {
        const options = optionsDe('matiere', listes, t);
        const choisis = new Set(valeur ?? []);
        return (
            <Autocomplete
                multiple
                size="small"
                options={options}
                value={options.filter((o) => choisis.has(o.id))}
                onChange={(_, v) => poser(v.map((o) => o.id))}
                getOptionLabel={(o) => o.nom}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                renderInput={(params) => <TextField {...params} label={libelle} error={Boolean(erreur)} helperText={aide} />}
            />
        );
    }
    if (champ.type === 'choix') {
        return (
            <TextField select size="small" label={libelle} value={valeur ?? ''} onChange={(e) => poser(e.target.value)} error={Boolean(erreur)} helperText={aide} sx={{ minWidth: 240 }}>
                {champ.valeurs.map((v) => (
                    <MenuItem key={v} value={v}>
                        {t(`configuration.regles.valeurs.${v}`, { defaultValue: v })}
                    </MenuItem>
                ))}
            </TextField>
        );
    }
    if (champ.type === 'entier') {
        return (
            <TextField
                type="number"
                size="small"
                label={libelle}
                value={valeur ?? ''}
                onChange={(e) => poser(e.target.value === '' ? undefined : Number(e.target.value))}
                error={Boolean(erreur)}
                helperText={aide}
                slotProps={{ htmlInput: { min: champ.min, max: champ.max, step: 1 } }}
                sx={{ width: 200 }}
            />
        );
    }
    // heure : HH:MM, sans fuseau (heures de la grille)
    return (
        <TextField
            type="time"
            size="small"
            label={libelle}
            value={valeur ?? ''}
            onChange={(e) => poser(e.target.value || undefined)}
            error={Boolean(erreur)}
            helperText={aide}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { step: 300 } }}
            sx={{ width: 160 }}
        />
    );
}

export default function ChampsDuModele({ gabarit, contrainte, listes, onChange, texteRefus }) {
    return gabarit.champs.map((champ) => (
        <Champ
            key={champ.cle}
            champ={champ}
            valeur={contrainte.parametres[champ.cle]}
            listes={listes}
            erreur={texteRefus(champ.cle)}
            poser={(v) =>
                onChange((c) => {
                    const { [champ.cle]: _ancien, ...reste } = c.parametres;
                    return { ...c, parametres: v === undefined ? reste : { ...reste, [champ.cle]: v } };
                })
            }
        />
    ));
}
