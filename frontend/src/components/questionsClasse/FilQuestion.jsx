// Détail en texte brut, réponse pédagogique et actions sur les deux contenus du fil.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import PublicationQuestion from './PublicationQuestion';
import ActionContenu from './ActionContenu';
import { hauteurAction, useLecture } from './lecture';
import { EtatLecture, TexteSaisi } from './EtatsLecture';

export default function FilQuestion({ api, id, groupe, peutRepondre, onRetour, onChanger, avis, annoncer }) {
  const { t } = useTranslation();
  const charger = useCallback((signal) => api.fil(id, signal), [api, id]);
  const lecture = useLecture(charger);
  const [repondre, setRepondre] = useState(false);
  const [action, setAction] = useState(null);
  const retour = useRef(null);
  const declencheur = useRef(null);
  const boutonReponse = useRef(null);
  const question = lecture.donnees;
  const reponse = question?.reponse;

  useEffect(() => retour.current?.focus(), []);
  const fermerAction = () => {
    setAction(null);
    requestAnimationFrame(() => (declencheur.current?.isConnected ? declencheur.current : retour.current)?.focus());
  };
  const modifier = (type, cible, bouton) => {
    declencheur.current = bouton;
    setAction({ type, cible });
  };

  return (
    <Stack spacing={2}>
      <Button ref={retour} sx={{ ...hauteurAction, alignSelf: 'start' }} onClick={() => onRetour()}>
        {t('questionsClasse.retourQuestions')}
      </Button>
      {avis && <Alert severity="success" role="status">{t(`questionsClasse.${avis}`)}</Alert>}
      <EtatLecture lecture={lecture} />
      {question && <>
        <Contenu contenu={question} cible="question" modifier={modifier} />
        {action?.cible === 'question' && <ActionContenu key={action.type} action={action} api={api} id={id} onFermer={fermerAction}
          onSucces={() => {
            if (action.type === 'retirer') {
              onChanger();
              onRetour('contenuRetire');
            } else {
              annoncer('signalementTransmis');
              fermerAction();
            }
          }} />}
        <Divider />
        {reponse ? (
          <Contenu contenu={reponse} cible="reponse" modifier={modifier} />
        ) : (
          <Typography>{t('questionsClasse.attenteReponse')}</Typography>
        )}
        {action?.cible === 'reponse' && <ActionContenu key={action.type} action={action} api={api} id={id} onFermer={fermerAction}
          onSucces={() => {
            annoncer(action.type === 'retirer' ? 'contenuRetire' : 'signalementTransmis');
            onChanger();
            fermerAction();
            if (action.type === 'retirer') lecture.lire();
          }} />}
        {!reponse && peutRepondre && groupe && !repondre && (
          <Button ref={boutonReponse} variant="contained" sx={{ ...hauteurAction, alignSelf: 'start' }} onClick={() => setRepondre(true)}>
            {t('questionsClasse.reponse')}
          </Button>
        )}
      </>}
      {repondre && <PublicationQuestion api={api} idQuestion={id} groupe={groupe}
        onAnnuler={() => {
          setRepondre(false);
          requestAnimationFrame(() => (boutonReponse.current ?? retour.current)?.focus());
        }}
        onPublie={() => {
          annoncer('publieeReponse');
          setRepondre(false);
          retour.current?.focus();
          lecture.lire();
          onChanger();
        }}
        onConflit={() => {
          lecture.lire();
          onChanger();
        }} />}
    </Stack>
  );
}

function Contenu({ contenu, cible, modifier }) {
  const { t } = useTranslation();
  const estQuestion = cible === 'question';
  const { auteur } = contenu;
  const signature = auteur.nom || t(`questionsClasse.${estQuestion && auteur.est_moi ? 'votreQuestion' : auteur.role}`);
  const cleCible = estQuestion ? 'Question' : 'Reponse';

  return (
    <Box component="article">
      <Stack spacing={1}>
        {estQuestion
          ? <TexteSaisi component="h3" variant="h6">{contenu.titre}</TexteSaisi>
          : <Typography component="h3" variant="h6">{t('questionsClasse.reponse')}</Typography>}
        <Typography component="p" color="text.secondary"><bdi>{signature}</bdi></Typography>
        <TexteSaisi>{contenu.texte}</TexteSaisi>
        <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
          <Button sx={hauteurAction} onClick={(e) => modifier('signaler', cible, e.currentTarget)}>
            {t(`questionsClasse.signaler${cleCible}`)}
          </Button>
          {auteur.est_moi && <Button sx={hauteurAction} color="error" onClick={(e) => modifier('retirer', cible, e.currentTarget)}>
            {t(`questionsClasse.retirer${cleCible}`)}
          </Button>}
        </Stack>
      </Stack>
    </Box>
  );
}
