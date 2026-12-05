import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Typography } from '@mui/material';
import { affectationAPI } from '../../services/api';
import { DepartureBoard } from '../../design-system/board';
import { byStart, findSpotlight, toBoardSession } from '../../utils/session';
import { ds } from '../../design-system/tokens';
import useBloc from './useBloc';
import { PLAFOND_SEANCES } from './lignesDuVolet';
import { joursSuivants } from './periodes';

/** Aujourd'hui et les 2 jours suivants, comme avant UIX-11. */
const JOURS_SUIVANTS = 2;

const charger = (campus) => {
  const { debut, fin } = joursSuivants(JOURS_SUIVANTS);
  // Les plus proches d'abord : la page est plafonnée à 100 séances par le serveur, et sans cet ordre
  // un campus chargé perdait les séances du jour au profit de celles du surlendemain
  return affectationAPI
    .getAll({
      date_from: debut, date_to: fin, ordre: 'asc', limit: PLAFOND_SEANCES,
      ...(campus && { id_campus: campus.id_campus }),
    })
    .then((r) => (r?.data || []).map(toBoardSession).sort(byStart));
};

/**
 * Panneau des séances à venir. Le serveur filtre le campus avant pagination.
 * La lampe s'allume sur la prochaine séance qui démarre.
 */
export default function BlocSeances({ campus }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { donnees, chargement, erreur, recharger } = useBloc(useCallback(() => charger(campus), [campus]));
  const [maintenant, setMaintenant] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const aVenir = useMemo(
    () => (donnees ?? []).filter((seance) => !seance.end || seance.end > maintenant),
    [donnees, maintenant]
  );
  const lampe = useMemo(() => findSpotlight(aVenir, maintenant), [aVenir, maintenant]);
  const titre = t('tableauDeBord.blocs.seances.titre');

  return (
    <Box component="section" aria-label={titre} data-bloc="seances" sx={{ minWidth: 0 }}>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem', mb: 1.5 }}>
        {t('tableauDeBord.blocs.seances.periode')}
        {' · '}{campus?.nom ?? t('tableauDeBord.filtres.tousCampus')}
      </Typography>
      {erreur ? (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={recharger}>{t('common.retry')}</Button>}>
          {t('tableauDeBord.erreurBloc')}
        </Alert>
      ) : (
        <DepartureBoard
          title={titre}
          sessions={aVenir}
          loading={chargement}
          spotlight={lampe}
          columns={['time', 'course', 'group', 'room', 'status']}
          empty={
            <Box sx={{ color: ds.board.letter }}>
              <Typography component="p" sx={{ fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '1.125rem' }}>
                {t('tableauDeBord.blocs.seances.vide')}
              </Typography>
              <Button variant="outlined" sx={{ mt: 2, color: ds.board.letter, borderColor: ds.board.seam }} onClick={() => navigate('/gestion/emplois-du-temps')}>
                {t('tableauDeBord.blocs.seances.emplois')}
              </Button>
            </Box>
          }
        />
      )}
    </Box>
  );
}
