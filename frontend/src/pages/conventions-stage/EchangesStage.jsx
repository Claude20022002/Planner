import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { monStageAPI } from '../../services/monStage';
import { localeEcran } from '../../utils/dates';
import { cible, cleClient, erreurMonStage } from './modeleMonStage';

/** Fil texte de Mon stage : lecture paginée, envoi selon les capacités, clé de répétition. */
export default function EchangesStage({ id, capacites }) {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [fil, setFil] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    setEtat('chargement');
    try {
      setFil(await monStageAPI.messages(id, { page, limite: 20 }));
      setEtat('pret');
    } catch {
      setEtat('erreur');
    }
  }, [id, page]);

  useEffect(() => {
    charger();
  }, [charger]);

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    if (!capacites.ecrire_message || envoi) return;
    setEnvoi(true);
    setErreur(null);
    try {
      await monStageAPI.envoyerMessage(id, texte.trim(), cleClient());
      setTexte('');
      setStatut('messageEnvoye');
      await charger();
    } catch (cause) {
      setErreur(erreurMonStage(cause, 'message'));
    } finally {
      setEnvoi(false);
    }
  };

  if (!capacites.echanger) return <Typography>{t('monStage.suiviFerme')}</Typography>;
  if (etat === 'chargement' && !fil) {
    return (
      <Stack direction="row" spacing={1.5} alignItems="center" role="status">
        <CircularProgress size={20} />
        <Typography variant="body2">{t('monStage.filChargement')}</Typography>
      </Stack>
    );
  }
  if (etat === 'erreur') {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={charger} sx={cible}>{t('monStage.reessayer')}</Button>}>
        {t('monStage.filErreur')}
      </Alert>
    );
  }

  const pages = Math.max(1, Math.ceil((fil?.total ?? 0) / (fil?.limite ?? 20)));
  return (
    <Stack spacing={1.5}>
      {fil?.total === 0 ? <Typography>{t('monStage.filVide')}</Typography> : (
        <Typography variant="body2">{t('monStage.messagesTotal', { count: fil.total })}</Typography>
      )}
      {fil?.lecture_seule ? <Alert severity="info">{t('monStage.filLectureSeule')}</Alert> : null}
      <Stack component="ol" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {(fil?.messages ?? []).map((message) => (
          <Box key={message.id} component="li" sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {t(`monStage.role_${message.role_auteur}`)}
              {' · '}
              {new Date(message.envoye_le).toLocaleString(localeEcran(i18n.language))}
            </Typography>
            <Typography dir="auto" sx={{ mt: 0.5 }}>{message.texte}</Typography>
          </Box>
        ))}
      </Stack>
      {pages > 1 ? (
        <Stack direction="row" spacing={1}>
          <Button sx={cible} disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>{t('monStage.pagePrecedente')}</Button>
          <Button sx={cible} disabled={page >= pages} onClick={() => setPage((n) => n + 1)}>{t('monStage.pageSuivante')}</Button>
        </Stack>
      ) : null}
      {capacites.ecrire_message && !fil?.lecture_seule ? (
        <Stack component="form" onSubmit={envoyer} spacing={1}>
          <TextField label={t('monStage.message')} helperText={t('monStage.messageAide')} value={texte}
            onChange={(e) => setTexte(e.target.value)} multiline minRows={3}
            inputProps={{ dir: 'auto', maxLength: 2000 }} />
          <Button type="submit" variant="contained" sx={cible} disabled={envoi || !texte.trim()}>
            {t('monStage.envoyerMessage')}
          </Button>
        </Stack>
      ) : null}
      <Typography role="status">{statut ? t(`monStage.${statut}`) : ''}</Typography>
      {erreur ? <Alert severity="error">{t(`monStage.${erreur}`, { defaultValue: t('monStage.actionEchouee') })}</Alert> : null}
    </Stack>
  );
}
