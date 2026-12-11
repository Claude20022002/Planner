/**
 * Pastille de l'état d'une absence (VSC-03a, lot 3) : une icône ET un texte, jamais la couleur seule (RI-03).
 */
import { useTranslation } from 'react-i18next';
import { Chip } from '@mui/material';
import { CheckCircleOutline, ErrorOutline, EventBusy, HighlightOff, HourglassEmpty } from '@mui/icons-material';
import { etatDe } from './regles';

const ICONES = {
  aJustifier: <ErrorOutline />,
  enAttente: <HourglassEmpty />,
  justifiee: <CheckCircleOutline />,
  refusee: <HighlightOff />,
  delaiDepasse: <EventBusy />,
};

export default function PastilleEtat({ absence }) {
  const { t } = useTranslation();
  const { icone, couleur } = etatDe(absence);
  return <Chip size="small" variant="outlined" color={couleur} icon={ICONES[icone]} label={t(`justificatifs.etats.${icone}`)} />;
}
