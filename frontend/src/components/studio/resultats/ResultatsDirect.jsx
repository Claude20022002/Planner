import { useTranslation } from 'react-i18next';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, LinearProgress, Stack, Typography } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import Indicateur from './Indicateur';
import Repartition from '../direct/Repartition';
import { IconeType } from '../typesQuestion';
import { localeEcran } from '../../../utils/dates';
import { bonneReponseEnClair, estTermine, pourcent } from '../../../utils/passationDirect';

/**
 * Résultats d'un quiz en direct (QJE-19, lot 1a) : la réussite de la classe, puis chaque question
 * posée avec ce que la classe a répondu. Aucun nom d'étudiant : le classement reste sur l'écran du
 * direct. Pendant la partie, la page ne montre que le nombre de participants.
 */

function QuestionPosee({ numero, ligne, locale }) {
  const { t } = useTranslation();
  const reussite = pourcent(ligne.facilite, locale);
  const bonne = bonneReponseEnClair(ligne.detail, locale);
  const id = `question-directe-${ligne.id_question}`;
  return (
    <Accordion variant="outlined" disableGutters>
      <AccordionSummary expandIcon={<ExpandMore />} aria-controls={`${id}-contenu`} id={`${id}-titre`}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2 }} alignItems={{ sm: 'center' }} sx={{ flex: 1, minWidth: 0, pr: 1.5 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {numero}
            </Typography>
            <IconeType type={ligne.type} fontSize="small" color="action" />
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {ligne.enonce}
            </Typography>
          </Stack>
          <Box sx={{ width: { sm: 180 }, flexShrink: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {reussite ? t('studio.direct.reussite', { valeur: reussite }) : '—'}
            </Typography>
            <LinearProgress variant="determinate" value={ligne.facilite ?? 0} aria-hidden sx={{ height: 6, borderRadius: 3 }} />
            {ligne.sans_reponse > 0 && (
              <Typography variant="caption" color="text.secondary">
                {t('studio.direct.sansReponse', { count: ligne.sans_reponse })}
              </Typography>
            )}
          </Box>
        </Stack>
      </AccordionSummary>
      <AccordionDetails id={`${id}-contenu`}>
        <Stack spacing={1.5}>
          {bonne && (
            <Typography variant="body2">
              <strong>{t('studio.direct.bonneReponse')} : </strong>
              <bdi>{bonne}</bdi>
            </Typography>
          )}
          <Repartition question={ligne.detail.question} correction={ligne.detail} />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

/** @param {{ resultats: object }} props réponse de GET /studio-quiz/sessions/:id/resultats pour un direct */
export default function ResultatsDirect({ resultats }) {
  const { t, i18n } = useTranslation();
  const { session, statistiques: s, questions, questions_posees: posees } = resultats;
  const locale = localeEcran(i18n.language);

  if (!estTermine(session)) {
    return (
      <Alert severity="info">
        {t('studio.direct.participants', { count: session.participants })}. {t('studio.direct.enCours')}
      </Alert>
    );
  }
  if (!session.participants) return <Typography color="text.secondary">{t('studio.direct.personne')}</Typography>;
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5, mb: 1.5 }}>
        <Indicateur libelle={t('studio.direct.participantsTitre')} valeur={session.participants} />
        <Indicateur libelle={t('studio.direct.reussiteTitre')} valeur={pourcent(s.moyenne, locale)} />
        <Indicateur libelle={t('studio.direct.mediane')} valeur={pourcent(s.mediane, locale)} />
        <Indicateur libelle={t('studio.direct.auSeuil', { seuil: pourcent(session.reglages.seuil_reussite, locale) })} valeur={pourcent(s.taux_reussite, locale)} />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 820 }}>
        {t('studio.direct.regle')}
      </Typography>

      <Typography variant="h6" component="h2">
        {t('studio.direct.questions')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {t('studio.direct.posees', { posees, total: session.nb_questions })}
      </Typography>
      {questions.map((ligne, i) => (
        <QuestionPosee key={ligne.id_question} numero={i + 1} ligne={ligne} locale={locale} />
      ))}
    </>
  );
}
