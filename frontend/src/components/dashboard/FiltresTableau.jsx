/** Réglages de portée des heures, de l’usage et du panneau des prochaines séances. */
import { Alert, Box, Button, MenuItem, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { campusAPI } from '../../services/api';
import useBloc from './useBloc';

export default function FiltresTableau({ mois, moisCourant, choisirMois, campus, choisirCampus }) {
  const { t, i18n } = useTranslation();
  const { donnees, chargement, erreur, recharger } = useBloc(campusAPI.getAll);
  const campusDisponibles = donnees ?? [];

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
        <TextField
          type="month"
          size="small"
          label={t('tableauDeBord.filtres.mois')}
          value={mois}
          onChange={(e) => {
            const valeur = e.target.value;
            if (valeur === '' || /^\d{4}-(0[1-9]|1[0-2])$/.test(valeur)) choisirMois(valeur);
          }}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { lang: i18n.resolvedLanguage } }}
          sx={{ colorScheme: (theme) => theme.palette.mode }}
        />
        <TextField
          select
          size="small"
          label={t('tableauDeBord.filtres.campus')}
          value={campus ? String(campus.id_campus) : ''}
          onChange={(e) => choisirCampus(campusDisponibles.find(({ id_campus }) => String(id_campus) === e.target.value) ?? null)}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
          disabled={chargement || erreur}
          sx={{ minWidth: { xs: 220, sm: 260 } }}
        >
          <MenuItem value="">{t('tableauDeBord.filtres.tousCampus')}</MenuItem>
          {campusDisponibles.map(({ id_campus, nom }) => (
            <MenuItem key={id_campus} value={String(id_campus)}>{nom}</MenuItem>
          ))}
        </TextField>
        {(campus || mois !== moisCourant) && (
          <Button onClick={() => { choisirMois(''); choisirCampus(null); }}>
            {t('tableauDeBord.filtres.reinitialiser')}
          </Button>
        )}
      </Box>
      {erreur && (
        <Alert severity="error" sx={{ mt: 1 }} action={<Button onClick={recharger}>{t('common.retry')}</Button>}>
          {t('tableauDeBord.filtres.erreurCampus')}
        </Alert>
      )}
    </Box>
  );
}
