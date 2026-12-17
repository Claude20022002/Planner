// Charge une révision de gestion avant d'afficher les actions du semestre.
import { useCallback } from 'react';
import { Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { lireEvaluation, semestre } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import EtatLecture from './EtatLecture';

export default function DetailSemestre({ id, rendre }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const charger = useCallback((signal) => lireEvaluation(semestre(id), signal), [id]);
  const lecture = useLecture(charger);
  const contexte = lecture.donnees;
  if (!contexte) return <EtatLecture lecture={lecture} />;
  return <Stack spacing={3}>
    <Typography component="h2" variant="h5">{t('semestreLien', { semestre: contexte.semestre_cursus, niveau: contexte.niveau, numero: id })}</Typography>
    <Typography role="status">{t('revisionEtat', { revision: contexte.revision, etat: t('etat.' + contexte.etat) })}</Typography>
    {rendre(contexte, lecture.relire)}
  </Stack>;
}
