import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { JALONS_STAGE } from '../../../../shared/presenceStage.js';
import { conventionStageAPI } from '../../services/api';
import { localeEcran } from '../../utils/dates';
import { cible } from './modeleMonStage';

const enDate = (valeur, langue) =>
  valeur
    ? new Date(`${String(valeur).slice(0, 10)}T00:00:00`).toLocaleDateString(localeEcran(langue), {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

/** Résumé du suivi STA-02 dans Mon stage : taux et jalons, sans reprendre les actions du dialogue. */
export default function SuiviResumeStage({ id }) {
  const { t, i18n } = useTranslation();
  const [suivi, setSuivi] = useState(null);
  const [etat, setEtat] = useState('chargement');

  const charger = useCallback(async () => {
    setEtat('chargement');
    try {
      setSuivi(await conventionStageAPI.suivi(id));
      setEtat('pret');
    } catch {
      setEtat('erreur');
    }
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  if (etat === 'chargement') {
    return (
      <Stack direction="row" spacing={1.5} alignItems="center" role="status">
        <CircularProgress size={20} />
        <Typography variant="body2">{t('monStage.suiviChargement')}</Typography>
      </Stack>
    );
  }
  if (etat === 'erreur') {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={charger} sx={cible}>{t('monStage.reessayer')}</Button>}>
        {t('monStage.suiviErreur')}
      </Alert>
    );
  }

  const jalon = (type) => suivi?.jalons?.find((ligne) => ligne.type === type) ?? null;
  return (
    <Stack spacing={1.5}>
      <Typography>
        {suivi?.taux?.taux == null ? t('monStage.suiviTauxAbsent') : t('monStage.suiviTaux', { taux: suivi.taux.taux })}
      </Typography>
      <Typography variant="subtitle2">{t('monStage.suiviJalons')}</Typography>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        {JALONS_STAGE.map((type) => {
          const ligne = jalon(type);
          const libelle = ligne?.fait_le
            ? t('monStage.jalonFait', { date: enDate(ligne.fait_le, i18n.language) })
            : ligne?.en_retard
              ? t('monStage.jalonRetard', { date: enDate(ligne.prevu_le, i18n.language) })
              : t('monStage.jalonAttente');
          return <Chip key={type} size="small" variant="outlined" label={`${t(`suiviStage.jalons.${type}`)} · ${libelle}`} />;
        })}
      </Stack>
    </Stack>
  );
}
