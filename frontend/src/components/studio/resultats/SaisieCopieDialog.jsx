import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { studioAPI } from '../../../services/studioApi';
import { useToast } from '../../../contexts/ToastContext';
import ReponseQuestion from '../reponses/ReponseQuestion';
import { vueEtudiant } from '../../../../../shared/quiz/studio/vueEtudiant.js';

/**
 * Dialogue « Saisir une copie » : l'enseignant choisit un élève sans appareil et remplit ses réponses.
 */

export default function SaisieCopieDialog({ idSession, questions = [], open, onFermer, onCreee }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [eleves, setEleves] = useState(null);
  const [idUser, setIdUser] = useState('');
  const [reponses, setReponses] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    if (!open || !idSession) return;
    setEleves(null);
    setIdUser('');
    setReponses({});
    setErreur(null);
    studioAPI
      .elevesPassation(idSession)
      .then(setEleves)
      .catch((e) => setErreur(e.message));
  }, [open, idSession]);

  const disponibles = (eleves ?? []).filter((e) => !e.a_copie);
  const enregistrer = async () => {
    if (!idUser) return;
    setEnvoi(true);
    setErreur(null);
    try {
      const corps = {
        id_user: Number(idUser),
        reponses: Object.fromEntries(Object.entries(reponses).filter(([, v]) => v !== null && v !== undefined && v !== '')),
        rendre: true,
      };
      const copie = await studioAPI.creerCopieSaisie(idSession, corps);
      toast.success(t('studio.resultats.saisieOk'));
      onCreee?.(copie);
      onFermer();
    } catch (e) {
      setErreur(e.message);
      toast.error(e.message);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open={open} onClose={envoi ? undefined : onFermer} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>{t('studio.resultats.saisirCopie')}</DialogTitle>
      <DialogContent dividers>
        {erreur && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {erreur}
          </Alert>
        )}
        {!eleves ? (
          <CircularProgress aria-label={t('common.loading')} />
        ) : disponibles.length === 0 ? (
          <Typography color="text.secondary">{t('studio.resultats.aucunEleveSaisie')}</Typography>
        ) : (
          <Stack spacing={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="saisie-eleve">{t('studio.resultats.choisirEleve')}</InputLabel>
              <Select
                labelId="saisie-eleve"
                label={t('studio.resultats.choisirEleve')}
                value={idUser}
                onChange={(e) => setIdUser(e.target.value)}
              >
                {disponibles.map((e) => (
                  <MenuItem key={e.id_user} value={String(e.id_user)}>
                    {e.prenom} {e.nom}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack spacing={2.5} divider={<Divider flexItem />}>
              {questions.map((q, i) => {
                const vue = vueEtudiant(q);
                return (
                  <Box key={q.id_question}>
                    <Typography variant="overline" color="text.secondary">
                      {i + 1}. {t(`studio.types.${q.type}.nom`)}
                    </Typography>
                    <Typography sx={{ fontWeight: 600, mb: 1, whiteSpace: 'pre-line' }}>{q.enonce}</Typography>
                    <ReponseQuestion
                      question={vue}
                      valeur={reponses[q.id_question] ?? null}
                      onChange={(v) => setReponses((r) => ({ ...r, [q.id_question]: v }))}
                    />
                  </Box>
                );
              })}
            </Stack>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onFermer} disabled={envoi}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={enregistrer} disabled={envoi || !idUser || disponibles.length === 0}>
          {envoi ? <CircularProgress size={20} /> : t('studio.resultats.enregistrerSaisie')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
