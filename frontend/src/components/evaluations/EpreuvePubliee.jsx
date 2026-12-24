// Présente une tentative publiée avec sa session, son barème et sa date civile.
import { Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { formaterNombreEvaluation } from './nombres';
import { dateCivileLocale } from './notesEtudiant';

export default function EpreuvePubliee({ ligne, date = true, matiere = false }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const nombre = (valeur) => formaterNombreEvaluation(valeur, i18n.language);
  const note = (valeur) => t('noteSurBareme', { note: nombre(valeur), bareme: nombre(ligne.bareme) });
  return <Stack spacing={0.25}>
    <Typography fontWeight={600}><bdi>{ligne.libelle}</bdi></Typography>
    {matiere && <Typography><bdi>{ligne.libelle_unite}</bdi>{' · '}<bdi>{ligne.libelle_matiere}</bdi></Typography>}
    <Typography>
      <bdi>{ligne.type}</bdi>{' · '}{t(ligne.tentative === 2 ? 'sessionRattrapage' : 'sessionNormale')}
      {date && <> {' · '}{ligne.date ? <time dateTime={ligne.date}>{dateCivileLocale(ligne.date, i18n.language)}</time> : t('dateIndisponible')}</>}
    </Typography>
    <Typography>{ligne.etat === 'absent' ? t('etat.absent') : <bdi>{note(ligne.note)}</bdi>}</Typography>
    {ligne.note_retenue != null && <Typography>{t('noteRetenue', { note: note(ligne.note_retenue) })}</Typography>}
  </Stack>;
}
