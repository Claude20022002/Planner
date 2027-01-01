import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText, Paper, Stack, TextField, Typography } from '@mui/material';
import { Assessment, QrCode2 } from '@mui/icons-material';
import { studioAPI } from '../../../services/studioApi';
import { useToast } from '../../../contexts/ToastContext';
import ConfirmDialog from '../../common/ConfirmDialog';
import { localeEcran } from '../../../utils/dates';
import { aujourdhui } from '../../../../../shared/dates.js';
import { finModifiable, finProposee } from '../../../../../shared/quiz/studio/datesQuestionnaire.js';
import SyntheseQuestionnaire from '../resultats/SyntheseQuestionnaire';
import CodeAcces from './CodeAcces';

/**
 * Onglet « Réponses » d'un questionnaire non noté (QJE-14c) : une ligne par ouverture à une classe, avec
 * son nombre de réponses, son code, sa date de fin et sa synthèse. Un anonyme fermé ne se rouvre pas.
 */

const cible = { minHeight: 44 };

/** Repousser la fin, ou rouvrir un nominatif : le même geste, une nouvelle date. */
function DateDeFinDialog({ session, onFermer, onEnregistree }) {
  const { t } = useTranslation();
  const jour = aujourdhui();
  const [fin, setFin] = useState(() => finProposee(session, jour));
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const enregistrer = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      await studioAPI.modifierSession(session.id_session, { statut: 'ouverte', close_le: fin });
      onEnregistree();
    } catch (err) {
      setErreur(err.message);
      setEnvoi(false);
    }
  };
  return (
    <Dialog open onClose={onFermer} maxWidth="xs" fullWidth aria-labelledby="date-de-fin">
      <form onSubmit={enregistrer}>
        <DialogTitle id="date-de-fin">{t(session.ouverte ? 'questionnaires.passations.changerFin' : 'questionnaires.passations.rouvrir')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <Stack spacing={2}>
            {erreur && (
              <Alert severity="error" role="alert">
                {erreur}
              </Alert>
            )}
            <TextField
              type="date"
              required
              fullWidth
              label={t('questionnaires.ouvrir.fin')}
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              helperText={t('questionnaires.ouvrir.finAide')}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: jour, max: session.close_le_max }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onFermer} sx={cible}>{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={envoi} sx={cible}>
            {t(envoi ? 'questionnaires.passations.enCours' : 'questionnaires.passations.enregistrerFin')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function LignePassation({ session: s, derniere, onQr, onSynthese, onDate, onFermer }) {
  const { t, i18n } = useTranslation();
  const date = (jour) => new Date(`${jour}T12:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short', year: 'numeric' });
  const p = (cle, options) => t(`questionnaires.passations.${cle}`, options);
  return (
    <ListItem divider={!derniere} sx={{ flexWrap: 'wrap', gap: 1.5, py: 1.5 }}>
      <ListItemText
        sx={{ flex: '1 1 260px' }}
        primary={
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography dir="auto" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
              {s.titre}
            </Typography>
            <Chip size="small" color={s.ouverte ? 'success' : 'default'} variant={s.ouverte ? 'filled' : 'outlined'} label={p(s.ouverte ? 'ouvert' : 'ferme')} />
            <Chip size="small" variant="outlined" label={t(s.anonyme ? 'questionnaires.anonyme' : 'questionnaires.nominatif')} />
          </Stack>
        }
        secondary={[p('reponses', { count: s.reponses }), p('fermeLe', { date: date(s.close_le) }), p('effaceLe', { date: date(s.efface_le) })].join(' · ')}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="outlined" startIcon={<Assessment />} onClick={onSynthese} sx={cible}>
          {p('synthese')}
        </Button>
        {s.ouverte && (
          <Button startIcon={<QrCode2 />} onClick={onQr} sx={cible}>
            {t('studio.passation.qr')}
          </Button>
        )}
        {finModifiable(s, aujourdhui()) && (
          <Button onClick={onDate} sx={cible}>
            {p(s.ouverte ? 'changerFin' : 'rouvrir')}
          </Button>
        )}
        {s.ouverte && (
          <Button color="error" onClick={onFermer} sx={cible}>
            {p('fermer')}
          </Button>
        )}
      </Stack>
    </ListItem>
  );
}

export default function PassationsQuestionnaire({ quiz, rafraichir }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [sessions, setSessions] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [acces, setAcces] = useState(null);
  const [aDater, setADater] = useState(null);
  const [aFermer, setAFermer] = useState(null);
  const [synthese, setSynthese] = useState(null);

  const charger = useCallback(
    () =>
      studioAPI
        .sessions(quiz.id_questionnaire)
        .then((liste) => {
          setSessions(liste);
          setErreur(null);
        })
        .catch((e) => setErreur(e.message)),
    [quiz.id_questionnaire]
  );
  useEffect(() => {
    charger();
  }, [charger, rafraichir]);

  const fermer = async () => {
    const { id_session: id } = aFermer;
    setAFermer(null);
    try {
      await studioAPI.modifierSession(id, { statut: 'fermee' });
      charger();
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (erreur) {
    return (
      <Alert severity="warning" action={<Button color="inherit" onClick={charger} sx={cible}>{t('common.retry')}</Button>}>
        {erreur}
      </Alert>
    );
  }
  if (sessions === null) return <CircularProgress aria-label={t('common.loading')} />;
  if (synthese) return <SyntheseQuestionnaire idSession={synthese} onRetour={() => { setSynthese(null); charger(); }} />;
  if (!sessions.length) return <Typography color="text.secondary">{t('questionnaires.passations.aucune')}</Typography>;
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3 }}>
      <List disablePadding>
        {sessions.map((s, i) => (
          <LignePassation key={s.id_session} session={s} derniere={i === sessions.length - 1} onQr={() => setAcces(s)} onSynthese={() => setSynthese(s.id_session)} onDate={() => setADater(s)} onFermer={() => setAFermer(s)} />
        ))}
      </List>
      <Dialog open={Boolean(acces)} onClose={() => setAcces(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{acces?.titre}</DialogTitle>
        <DialogContent>{acces && <CodeAcces code={acces.code} titre={acces.titre} />}</DialogContent>
        <DialogActions>
          <Button onClick={() => setAcces(null)} sx={cible}>{t('common.close')}</Button>
        </DialogActions>
      </Dialog>
      {aDater && <DateDeFinDialog session={aDater} onFermer={() => setADater(null)} onEnregistree={() => { setADater(null); charger(); }} />}
      <ConfirmDialog
        open={Boolean(aFermer)}
        title={t('questionnaires.passations.fermerTitre')}
        message={t(aFermer?.anonyme ? 'questionnaires.passations.fermerAnonyme' : 'questionnaires.passations.fermerNominatif')}
        confirmLabel={t('questionnaires.passations.fermer')}
        cancelLabel={t('common.cancel')}
        onCancel={() => setAFermer(null)}
        onConfirm={fermer}
      />
    </Paper>
  );
}
