import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import ReponsesQuestionnaire from '../reponses/ReponsesQuestionnaire';
import MediaQuestion from '../MediaQuestion';
import { studioAPI } from '../../../services/studioApi';
import { allerApercu, envoyerApercu, etatInitialApercu, projectionApercu, questionDuChemin, repondreApercu, sectionDeQuestion } from './apercuEditeur.js';

/**
 * Aperçu élève, en mémoire : réponses simulées, médias à la demande, aucun appel d'écriture.
 */

export default function ApercuEditeur({ quiz, medias = {}, enAttente = false, onFermer, fermerRef }) {
  const { t } = useTranslation();
  const contexte = useMemo(() => ({ nature: quiz.nature ?? 'quiz', sections: quiz.sections ?? [], questions: quiz.questions ?? [] }), [quiz]);
  const [etat, setEtat] = useState(etatInitialApercu);
  const projection = useMemo(() => projectionApercu({ ...contexte, reponses: etat.reponses }), [contexte, etat.reponses]);
  const question = questionDuChemin(projection, contexte.questions, etat.index);
  const section = sectionDeQuestion(question, contexte.sections);
  const media = question?.id_media ? medias[question.id_media] : null;
  const dernier = etat.index >= projection.chemin.length - 1;
  const valeur = question ? etat.reponses[question.id_question] ?? etat.reponses[String(question.id_question)] ?? null : null;

  useEffect(() => {
    setEtat(etatInitialApercu());
  }, [quiz.id_questionnaire, quiz.modifie_le]);

  const recommencer = () => setEtat(etatInitialApercu());

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, position: 'relative', top: { md: 88 }, insetInlineStart: 0 }} component="aside" aria-labelledby="apercu-titre">
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <Typography id="apercu-titre" variant="h2" component="h2" sx={{ flex: 1, fontSize: '1.1rem', fontWeight: 700 }}>
          {t('studio.editeur.apercuEleve')}
        </Typography>
        <Button onClick={recommencer} sx={{ minHeight: 44 }}>
          {t('studio.editeur.recommencer')}
        </Button>
        {onFermer && (
          <Button ref={fermerRef} variant="outlined" color="primary" onClick={onFermer} sx={{ minHeight: 44, borderWidth: 2, fontWeight: 700 }}>
            {t('studio.editeur.fermerApercu')}
          </Button>
        )}
      </Stack>
      {enAttente && (
        <Alert severity="info" role="status" sx={{ mb: 1.5 }}>
          {t('studio.editeur.apercuEnAttente')}
        </Alert>
      )}
      <Typography variant="subtitle1" dir="auto" sx={{ fontWeight: 700, mb: 1 }}>
        {quiz.titre}
      </Typography>
      {etat.envoye ? (
        <Alert severity="success" role="status">
          {t('studio.editeur.apercuEnvoye')}
        </Alert>
      ) : !question ? (
        <Typography color="text.secondary">{t('studio.editeur.aucuneQuestion')}</Typography>
      ) : (
        <Stack spacing={2}>
          {section && (
            <Typography variant="overline" color="text.secondary" dir="auto">
              {section.titre}
            </Typography>
          )}
          <Typography variant="body1" dir="auto" sx={{ fontWeight: 600, whiteSpace: 'pre-line' }}>
            {question.enonce}
            {question.obligatoire ? ` (${t('studio.question.obligatoire')})` : ''}
          </Typography>
          {media && question.type !== 'zone_image' && <MediaQuestion media={media} src={studioAPI.urlMedia(question.id_media)} extrait={question.extrait} />}
          <ReponsesQuestionnaire question={question} valeur={valeur} onChange={(v) => setEtat((e) => repondreApercu(e, question.id_question, v, contexte))} srcMedia={question.id_media ? studioAPI.urlMedia(question.id_media) : null} />
          {etat.manquants.length > 0 && (
            <Alert severity="warning" role="alert">
              {t('studio.editeur.apercuObligatoire')}
            </Alert>
          )}
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button onClick={() => setEtat((e) => allerApercu(e, -1, projection))} disabled={etat.index === 0} sx={{ minHeight: 44 }}>
              {t('studio.joueur.precedent')}
            </Button>
            {dernier ? (
              <Button variant="contained" onClick={() => setEtat((e) => envoyerApercu(e, contexte))} sx={{ minHeight: 44 }}>
                {t('studio.question.envoi')}
              </Button>
            ) : (
              <Button variant="contained" onClick={() => setEtat((e) => allerApercu(e, 1, projection))} sx={{ minHeight: 44 }}>
                {t('studio.joueur.suivant')}
              </Button>
            )}
          </Stack>
        </Stack>
      )}
      <Box sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }} role="status">
        {question ? t('studio.joueur.question', { n: etat.index + 1, total: projection.chemin.length }) : ''}
      </Box>
    </Paper>
  );
}
