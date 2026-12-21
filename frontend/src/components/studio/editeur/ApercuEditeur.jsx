import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, FormControl, FormControlLabel, FormLabel, MenuItem, Paper, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import ReponseQuestion from '../reponses/ReponseQuestion';
import MediaQuestion from '../MediaQuestion';
import { studioAPI } from '../../../services/studioApi';
import { vueEtudiant } from '../../../../../shared/quiz/studio/vueEtudiant.js';
import { allerApercu, envoyerApercu, etatInitialApercu, projectionApercu, questionDuChemin, repondreApercu, sectionDeQuestion } from './apercuEditeur.js';

/**
 * Aperçu élève, en mémoire : réponses simulées, médias à la demande, aucun appel d'écriture.
 * Les types propres au questionnaire (liste, échelle, grille) vivent ici tant que 14c ne les réutilise pas.
 */

function ReponseListe({ question, valeur, onChange }) {
  const { t } = useTranslation();
  return (
    <TextField select fullWidth label={t('studio.joueur.saisie')} value={valeur ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      {(question.donnees?.options ?? []).map((o) => (
        <MenuItem key={o.id} value={o.id}>
          {o.texte}
        </MenuItem>
      ))}
    </TextField>
  );
}

function ReponseEchelle({ question, valeur, onChange }) {
  const d = question.donnees ?? {};
  const min = Number(d.minimum ?? 1);
  const max = Number(d.maximum ?? 5);
  const notes = [];
  for (let n = min; n <= max; n += 1) notes.push(n);
  return (
    <FormControl>
      <RadioGroup row value={valeur ?? ''} onChange={(e) => onChange(Number(e.target.value))} sx={{ gap: 0.5 }}>
        {notes.map((n) => (
          <FormControlLabel key={n} value={n} control={<Radio />} label={String(n)} sx={{ minHeight: 44, mx: 0 }} />
        ))}
      </RadioGroup>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="caption" color="text.secondary" dir="auto">
          {d.libelle_min || ''}
        </Typography>
        <Typography variant="caption" color="text.secondary" dir="auto">
          {d.libelle_max || ''}
        </Typography>
      </Stack>
    </FormControl>
  );
}

function ReponseGrille({ question, valeur, onChange }) {
  const d = question.donnees ?? {};
  const actuel = valeur && typeof valeur === 'object' ? valeur : {};
  return (
    <Stack spacing={1.5}>
      {(d.lignes ?? []).map((ligne) => (
        <FormControl key={ligne.id}>
          <FormLabel sx={{ mb: 0.5 }} dir="auto">
            {ligne.texte}
          </FormLabel>
          <RadioGroup row value={actuel[ligne.id] ?? ''} onChange={(e) => onChange({ ...actuel, [ligne.id]: e.target.value })}>
            {(d.colonnes ?? []).map((col) => (
              <FormControlLabel key={col.id} value={col.id} control={<Radio />} label={col.texte} sx={{ minHeight: 44 }} />
            ))}
          </RadioGroup>
        </FormControl>
      ))}
    </Stack>
  );
}

function ZoneReponse({ question, valeur, onChange }) {
  if (question.type === 'liste_deroulante') return <ReponseListe question={question} valeur={valeur} onChange={onChange} />;
  if (question.type === 'echelle_lineaire') return <ReponseEchelle question={question} valeur={valeur} onChange={onChange} />;
  if (question.type === 'grille_choix') return <ReponseGrille question={question} valeur={valeur} onChange={onChange} />;
  return <ReponseQuestion question={vueEtudiant(question)} valeur={valeur} onChange={onChange} srcMedia={question.id_media ? studioAPI.urlMedia(question.id_media) : null} />;
}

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
          <ZoneReponse question={question} valeur={valeur} onChange={(v) => setEtat((e) => repondreApercu(e, question.id_question, v, contexte))} />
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
