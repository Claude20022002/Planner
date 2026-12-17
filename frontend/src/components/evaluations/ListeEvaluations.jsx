// Liste paginée qui charge chaque page seulement sur demande.
import { useCallback, useState } from 'react';
import { Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { listerEvaluations } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import EtatLecture from './EtatLecture';
import PaginationEvaluations from './PaginationEvaluations';

export default function ListeEvaluations({ chemin, champ, vide, rendre, suite, filtres }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [page, changer] = useState(1);
  const charger = useCallback((signal) => listerEvaluations(chemin, page, signal, filtres), [chemin, page, filtres]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const liste = lecture.donnees[champ];
  return <>
    {liste.length === 0 ? <Typography role="status">{t(vide)}</Typography> :
      <Stack component="ul" spacing={1} divider={<Divider component="li" aria-hidden="true" />} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {liste.map((ligne, rang) => rendre(ligne, lecture.donnees, rang))}
      </Stack>}
    <PaginationEvaluations donnees={lecture.donnees} changer={changer} />
    {suite?.(lecture.donnees)}
  </>;
}
