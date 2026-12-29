import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { Assessment, PlayArrow, QrCode2 } from '@mui/icons-material';
import { studioAPI } from '../../../services/studioApi';
import { useToast } from '../../../contexts/ToastContext';
import ConfirmDialog from '../../common/ConfirmDialog';
import FormReglages from './FormReglages';
import CodeAcces from './CodeAcces';
import RouvrirDialog from './RouvrirDialog';
import { ChampEtiquettes } from './NouveauQuizDialog';
import { localeEcran } from '../../../utils/dates';
import { actionsDirect, estDirect, pourcent } from '../../../utils/passationDirect';

/** Onglet « Réglages » : titre, consignes, étiquettes ; anonymat du questionnaire ; réglages du quiz noté. */
export function OngletReglages({ quiz, onModifie }) {
  const { t } = useTranslation();
  const toast = useToast();
  const questionnaire = quiz.nature === 'questionnaire';
  const [champs, setChamps] = useState({ titre: quiz.titre, description: quiz.description ?? '', etiquettes: quiz.etiquettes, reglages: quiz.reglages, anonyme: quiz.anonyme === true });
  const [envoi, setEnvoi] = useState(false);
  const enregistrer = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    try {
      const corps = questionnaire ? { titre: champs.titre, description: champs.description, etiquettes: champs.etiquettes, anonyme: champs.anonyme } : champs;
      onModifie(await studioAPI.modifier(quiz.id_questionnaire, corps));
      toast.success(t('studio.reglages.enregistres'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEnvoi(false);
    }
  };
  return (
    <Paper component="form" onSubmit={enregistrer} variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, maxWidth: 760 }}>
      <Stack spacing={2}>
        <TextField label={t('studio.reglages.titreQuiz')} value={champs.titre} onChange={(e) => setChamps({ ...champs, titre: e.target.value })} required inputProps={{ maxLength: 200 }} />
        <TextField label={t('studio.reglages.description')} value={champs.description} onChange={(e) => setChamps({ ...champs, description: e.target.value })} multiline minRows={2} inputProps={{ maxLength: 2000 }} />
        <ChampEtiquettes valeur={champs.etiquettes} onChange={(etiquettes) => setChamps({ ...champs, etiquettes })} />
        {questionnaire ? (
          <Box>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
              {t('studio.reglages.anonymat')}
            </Typography>
            <TextField select fullWidth label={t('studio.reglages.anonymat')} value={champs.anonyme ? 'anonyme' : 'nominatif'} onChange={(e) => setChamps({ ...champs, anonyme: e.target.value === 'anonyme' })} sx={{ mt: 1 }}>
              <MenuItem value="nominatif">{t('studio.reglages.nominatif')}</MenuItem>
              <MenuItem value="anonyme">{t('studio.reglages.anonyme')}</MenuItem>
            </TextField>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('studio.reglages.anonymatAide')}
            </Typography>
          </Box>
        ) : (
          <Box>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
              {t('studio.reglages.titre')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('studio.reglages.aide')}
            </Typography>
            <FormReglages reglages={champs.reglages} onChange={(reglages) => setChamps({ ...champs, reglages })} />
          </Box>
        )}
        <Box>
          <Button type="submit" variant="contained" disabled={envoi || !champs.titre.trim()} sx={{ minHeight: 44 }}>
            {t('studio.reglages.enregistrer')}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}

/** Boutons d'une diffusion : ceux d'un direct dépendent aussi de l'étape de la partie. */
const boutonsDe = (s) => (estDirect(s) ? actionsDirect(s) : { code: !s.fermee, fermer: !s.fermee, rouvrir: s.fermee });

/** Le corrigé de ce quiz s'ouvre-t-il à sa fermeture ? */
const corrigeALaFermeture = (s) => !estDirect(s) && s?.reglages.correction === 'fin';

/** Onglet « Passations » : code et QR code de chacune, état, copies ou participants, accès aux résultats. */
export function OngletPassations({ quiz, rafraichir }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [sessions, setSessions] = useState(null);
  const [acces, setAcces] = useState(null);
  const [aFermer, setAFermer] = useState(null);
  const [aRouvrir, setARouvrir] = useState(null);

  const charger = useCallback(() => studioAPI.sessions(quiz.id_questionnaire).then(setSessions).catch(() => setSessions([])), [quiz.id_questionnaire]);
  useEffect(() => {
    charger();
  }, [charger, rafraichir]);

  const changerStatut = async (s, statut) => {
    try {
      await studioAPI.modifierSession(s.id_session, { statut });
      charger();
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (sessions === null) return null;
  if (!sessions.length) return <Typography color="text.secondary">{t('studio.passation.aucune')}</Typography>;
  const date = (d) => new Date(d).toLocaleString(localeEcran(i18n.language), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const bilan = (s) =>
    estDirect(s)
      ? [t('studio.direct.participants', { count: s.participants }), s.moyenne !== null ? t('studio.direct.reussite', { valeur: pourcent(s.moyenne, localeEcran(i18n.language)) }) : null]
      : [t('studio.passation.copies', { count: s.copies_rendues }), s.copies_en_cours ? t('studio.passation.enCours', { count: s.copies_en_cours }) : null, s.moyenne !== null ? t('studio.passation.moyenne', { valeur: s.moyenne }) : null];
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3 }}>
      <List disablePadding>
        {sessions.map((s) => (
          <ListItem key={s.id_session} divider sx={{ flexWrap: 'wrap', gap: 1.5, py: 1.5 }}>
            <ListItemText
              sx={{ flex: '1 1 260px' }}
              primary={
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography sx={{ fontWeight: 700, letterSpacing: '0.12em', fontVariantNumeric: 'tabular-nums' }}>{s.code}</Typography>
                  <Chip size="small" color={s.fermee ? 'default' : 'success'} variant={s.fermee ? 'outlined' : 'filled'} label={t(s.fermee ? 'studio.passation.fermee' : 'studio.passation.ouverte')} />
                  {estDirect(s) && <Chip size="small" color="primary" variant="outlined" label={t('studio.direct.etiquette')} />}
                  <Typography variant="body2">{s.titre}</Typography>
                </Stack>
              }
              secondary={[
                date(s.cree_le),
                ...bilan(s),
                s.fermeture ? t('studio.passation.jusqua', { date: date(s.fermeture) }) : null,
                corrigeALaFermeture(s) && !s.fermee && !s.fermeture ? t('studio.passation.corrigeALaFermeture') : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {boutonsDe(s).reprendre && (
                <Button size="small" variant="contained" startIcon={<PlayArrow />} onClick={() => navigate(`/studio-quiz/direct/${s.id_session}`)}>
                  {t('studio.direct.reprendre')}
                </Button>
              )}
              {boutonsDe(s).code && (
                <Button size="small" startIcon={<QrCode2 />} onClick={() => setAcces(s)}>
                  {t('studio.passation.qr')}
                </Button>
              )}
              <Button size="small" variant="outlined" startIcon={<Assessment />} onClick={() => navigate(`/studio-quiz/passations/${s.id_session}`)}>
                {t('studio.passation.resultats')}
              </Button>
              {boutonsDe(s).fermer && (
                <Button size="small" color="error" onClick={() => setAFermer(s)}>
                  {t('studio.passation.fermer')}
                </Button>
              )}
              {boutonsDe(s).rouvrir && (
                <Button size="small" onClick={() => (estDirect(s) ? changerStatut(s, 'ouverte') : setARouvrir(s))}>
                  {t('studio.passation.rouvrir')}
                </Button>
              )}
            </Stack>
          </ListItem>
        ))}
      </List>
      <Dialog open={Boolean(acces)} onClose={() => setAcces(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{acces?.titre}</DialogTitle>
        <DialogContent>{acces && <CodeAcces code={acces.code} titre={acces.titre} />}</DialogContent>
        <DialogActions>
          <Button onClick={() => setAcces(null)}>{t('common.close')}</Button>
        </DialogActions>
      </Dialog>
      {aRouvrir && (
        <RouvrirDialog
          session={aRouvrir}
          onFermer={() => setARouvrir(null)}
          onRouvert={() => {
            setARouvrir(null);
            charger();
          }}
        />
      )}
      <ConfirmDialog
        open={Boolean(aFermer)}
        title={t('studio.passation.fermerTitre')}
        message={[t(estDirect(aFermer) ? 'studio.direct.fermerTexte' : 'studio.passation.fermerTexte'), corrigeALaFermeture(aFermer) ? t('studio.passation.fermerCorrige') : null].filter(Boolean).join(' ')}
        confirmLabel={t('studio.passation.fermer')}
        cancelLabel={t('common.cancel')}
        onCancel={() => setAFermer(null)}
        onConfirm={() => {
          changerStatut(aFermer, 'fermee');
          setAFermer(null);
        }}
      />
    </Paper>
  );
}
