import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { enseignantAPI } from '../../../services/api';
import { studioAPI } from '../../../services/studioApi';
import { aujourdhui } from '../../../../../shared/dates.js';
import { dateMaximale, dateProposee } from '../../../../../shared/quiz/studio/datesQuestionnaire.js';
import { localeEcran } from '../../../utils/dates';
import CodeAcces from './CodeAcces';

/**
 * Ouvrir un questionnaire non noté à une classe (QJE-14c) : classe et dernier jour obligatoires, puis
 * le code, le QR code et ce que la classe a reçu. Monté à l'ouverture : l'état repart de zéro.
 */

const cible = { minHeight: 44 };
const cleDe = (c) => `${c.id_cours}-${c.id_groupe}`;

/** Ce que la notification a donné ; rien si l'enseignant ne l'a pas demandée. */
function Prevenus({ notification }) {
  const { t } = useTranslation();
  if (!notification) return null;
  if (notification.echec) return <Alert severity="warning">{t('questionnaires.ouvrir.echec')}</Alert>;
  return (
    <Alert severity={notification.non_prevenus ? 'info' : 'success'}>
      {t('questionnaires.ouvrir.prevenus', { count: notification.prevenus })}
      {notification.non_prevenus > 0 && ` ${t('questionnaires.ouvrir.nonPrevenus', { count: notification.non_prevenus })}`}
    </Alert>
  );
}

export default function OuvrirQuestionnaireDialog({ quiz, onFermer, onOuverte }) {
  const { t, i18n } = useTranslation();
  const jour = aujourdhui();
  const [classes, setClasses] = useState(null);
  const [choix, setChoix] = useState('');
  const [fin, setFin] = useState(() => dateProposee(jour));
  const [modification, setModification] = useState(false);
  const [prevenir, setPrevenir] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [illisibles, setIllisibles] = useState(null); // message si la liste des classes n'a pas pu se lire
  const [essai, setEssai] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    let actif = true;
    setIllisibles(null);
    enseignantAPI
      .mesClasses()
      .then((r) => {
        if (!actif) return;
        const liste = Array.isArray(r) ? r : r?.classes ?? [];
        setClasses(liste);
        if (liste.length === 1) setChoix(cleDe(liste[0]));
      })
      .catch((e) => actif && setIllisibles(e.message));
    return () => {
      actif = false;
    };
  }, [essai]);

  const ouvrir = async (e) => {
    e.preventDefault();
    const classe = classes.find((c) => cleDe(c) === choix);
    setEnvoi(true);
    setErreur(null);
    try {
      const s = await studioAPI.ouvrir(quiz.id_questionnaire, { id_groupe: classe?.id_groupe, id_cours: classe?.id_cours, close_le: fin, modification, prevenir });
      setSession(s);
      onOuverte(s);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  };

  if (session) {
    const efface = new Date(`${session.efface_le}T12:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'long', year: 'numeric' });
    return (
      <Dialog open onClose={onFermer} maxWidth="sm" fullWidth aria-labelledby="ouvrir-questionnaire">
        <DialogTitle id="ouvrir-questionnaire">{session.titre}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Prevenus notification={session.notification} />
            <CodeAcces code={session.code} titre={session.titre} />
            <Typography variant="body2" color="text.secondary">
              {t('questionnaires.ouvrir.efface', { date: efface })}
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onFermer} sx={cible}>{t('common.close')}</Button>
        </DialogActions>
      </Dialog>
    );
  }

  const sansClasse = classes?.length === 0;
  return (
    <Dialog open onClose={onFermer} maxWidth="sm" fullWidth aria-labelledby="ouvrir-questionnaire">
      <form onSubmit={ouvrir}>
        <DialogTitle id="ouvrir-questionnaire">{t('questionnaires.ouvrir.titre')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {t('questionnaires.ouvrir.aide')}
            </Typography>
            {quiz.anonyme && <Alert severity="info">{t('questionnaires.ouvrir.anonyme')}</Alert>}
            {sansClasse && <Alert severity="warning">{t('questionnaires.ouvrir.aucuneClasse')}</Alert>}
            {illisibles && (
              <Alert severity="warning" action={<Button color="inherit" onClick={() => setEssai((n) => n + 1)} sx={cible}>{t('common.retry')}</Button>}>
                {illisibles}
              </Alert>
            )}
            {erreur && (
              <Alert severity="error" role="alert">
                {erreur}
              </Alert>
            )}
            <TextField select required label={t('questionnaires.ouvrir.classe')} value={choix} onChange={(e) => setChoix(e.target.value)} disabled={!classes?.length} helperText={!classes && !illisibles ? t('common.loading') : undefined}>
              {(classes ?? []).map((c) => (
                <MenuItem key={cleDe(c)} value={cleDe(c)}>
                  {`${c.nom_groupe} · ${c.nom_cours}`}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              type="date"
              required
              label={t('questionnaires.ouvrir.fin')}
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              helperText={t('questionnaires.ouvrir.finAide')}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: jour, max: dateMaximale(jour) }}
            />
            <Stack>
              {!quiz.anonyme && <FormControlLabel sx={cible} control={<Checkbox checked={modification} onChange={(e) => setModification(e.target.checked)} />} label={t('questionnaires.ouvrir.modification')} />}
              <FormControlLabel sx={cible} control={<Checkbox checked={prevenir} onChange={(e) => setPrevenir(e.target.checked)} />} label={t('questionnaires.ouvrir.prevenir')} />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onFermer} sx={cible}>{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={envoi || !classes?.length} sx={cible}>
            {t(envoi ? 'questionnaires.ouvrir.enCours' : 'questionnaires.ouvrir.valider')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
