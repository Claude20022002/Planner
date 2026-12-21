// Panneau de signalement ou confirmation d’un retrait définitif.
import { useEffect, useRef, useState } from 'react';
import { Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { OptionsQuestions } from './ListeQuestions';
import { hauteurAction, statutAcces } from './lecture';
import { AlerteQuestion } from './EtatsLecture';

const motifs = ['contenu_personnel', 'comportement', 'autre'];

export default function ActionContenu({ action, api, id, onFermer, onSucces }) {
  const { t } = useTranslation();
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState(null);
  const [attente, setAttente] = useState(false);
  const entete = useRef(null);
  const enCours = useRef(null);
  const retirer = action.type === 'retirer';
  const suffixe = action.cible === 'question' ? 'Question' : 'Reponse';
  const titre = retirer ? `retirer${suffixe}` : `signaler${suffixe}`;

  useEffect(() => {
    entete.current?.focus();
    return () => enCours.current?.abort();
  }, []);

  const envoyer = async () => {
    if (enCours.current) return;
    const controle = new AbortController();
    enCours.current = controle;
    setAttente(true);
    setErreur(null);
    try {
      if (retirer) await api.retirer(id, action.cible, controle.signal);
      else await api.signaler(id, { cible: action.cible, motif }, controle.signal);
      if (!controle.signal.aborted) onSucces();
    } catch (e) {
      setErreur(statutAcces(e) ? 'inaccessible' : 'erreur');
    } finally {
      enCours.current = null;
      setAttente(false);
    }
  };

  return (
    <Stack component="section" spacing={1.5} sx={{ p: 2, border: 1, borderColor: 'divider' }}
      onKeyDown={(e) => { if (e.key === 'Escape' && !attente) onFermer(); }}>
      <Typography component="h4" variant="subtitle1" ref={entete} tabIndex={-1}>
        {t(`questionsClasse.${titre}`)}
      </Typography>
      <Typography>{t(`questionsClasse.${retirer ? `retrait${suffixe}` : 'signalerAvis'}`)}</Typography>
      {!retirer && <OptionsQuestions nom="motif" valeurs={motifs} valeur={motif} onChange={setMotif} />}
      {erreur && <AlerteQuestion cle={erreur} />}
      {attente && <LinearProgress aria-label={t('questionsClasse.traitement')} />}
      <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
        <Button sx={hauteurAction} variant="contained" color={retirer ? 'error' : 'primary'}
          onClick={envoyer} disabled={attente || (!retirer && !motif)}>
          {t(`questionsClasse.${retirer ? 'retirer' : 'envoyerSignalement'}`)}
        </Button>
        <Button sx={hauteurAction} onClick={() => attente ? enCours.current?.abort() : onFermer()}>
          {t(`questionsClasse.${attente ? 'arreter' : 'annuler'}`)}
        </Button>
      </Stack>
    </Stack>
  );
}
