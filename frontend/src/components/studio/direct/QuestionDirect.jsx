import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import MediaQuestion from '../MediaQuestion';
import ReponseQuestion from '../reponses/ReponseQuestion';
import Chrono from './Chrono';

/**
 * Une question du quiz en direct sur l'écran de l'étudiant : numéro, chrono, énoncé, média et réponses à
 * choisir. En correction, `correction` colore la bonne réponse, comme dans le Studio. Le tableau de la
 * classe a son propre affichage (SceneQuestion.jsx).
 */
export default function QuestionDirect({ vue, restant = null, srcMedia = null, valeur = null, onChange, desactive = true, correction = null }) {
  const { t } = useTranslation();
  const question = vue.question;
  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Typography variant="overline" component="p" color="text.secondary" sx={{ fontSize: 13 }}>
          {t('direct.ecran.question', { n: vue.index + 1, total: vue.total })}
        </Typography>
        <Chrono restant={restant} duree={vue.duree_s} taille={64} />
      </Stack>
      <Typography component="h2" sx={{ fontWeight: 700, fontSize: 20, lineHeight: 1.25, whiteSpace: 'pre-line' }}>
        {question.enonce}
      </Typography>
      {vue.media && srcMedia && (
        <Box sx={{ maxWidth: '100%' }}>
          <MediaQuestion media={vue.media} src={srcMedia} extrait={question.extrait} />
        </Box>
      )}
      <ReponseQuestion question={question} valeur={valeur} onChange={onChange} desactive={desactive} correction={correction} />
    </Stack>
  );
}
