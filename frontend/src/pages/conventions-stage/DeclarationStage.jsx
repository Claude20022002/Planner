// Rôle : présenter la déclaration et les contacts du stage.
import { Chip, Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { localeEcran } from '../../utils/dates';
import { lienCourriel } from './lienCourriel';
import { cible } from './modeleMonStage';

const enDate = (valeur) => (valeur ? new Date(`${valeur}T00:00:00`) : null);

/** Déclaration de Mon stage : l’état de la convention, dès le brouillon. */
export default function DeclarationStage({ convention, fiche, estEtudiant }) {
  const { t, i18n } = useTranslation();
  const date = (valeur) =>
    enDate(valeur)?.toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short', year: 'numeric' }) ?? null;
  const debut = date(convention.date_debut);
  const fin = date(convention.date_fin ?? fiche?.date_fin);
  const referent = estEtudiant ? convention.referent : null;
  const statut = t(`conventions.statut.${fiche?.statut ?? convention.statut}`, {
    defaultValue: fiche?.statut ?? convention.statut,
  });

  return (
    <Stack spacing={1.25}>
      <Typography variant="h3" component="p" dir="auto" sx={{ fontSize: '1.1rem' }}>
        {convention.entreprise}
      </Typography>
      <Typography variant="body2" color="text.secondary" dir="auto">
        {[convention.poste, convention.ville].filter(Boolean).join(' · ')}
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        <Chip size="small" label={statut} />
        {debut && fin ? <Chip size="small" variant="outlined" label={t('monStage.dates', { debut, fin })} /> : null}
        {convention.filiere ? <Chip size="small" variant="outlined" label={convention.filiere} /> : null}
        {convention.etudiant ? <Chip size="small" variant="outlined" label={t('monStage.etudiant', { nom: convention.etudiant })} /> : null}
      </Stack>
      {convention.missions ? (
        <Typography variant="body2" dir="auto">
          {convention.missions}
        </Typography>
      ) : null}
      {convention.role_vue === 'referent' ? null : (
        <Typography variant="body2" color="text.secondary" dir="auto">
          {convention.tuteur?.nom ? t('monStage.tuteur', { nom: convention.tuteur.nom }) : t('monStage.tuteurAbsent')}
        </Typography>
      )}
      {referent ? (
        <Stack direction="row" useFlexGap flexWrap="wrap" gap={1} alignItems="center">
          <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
            {t('monStage.referentEcole')}{' '}<bdi>{referent.nom}</bdi>
          </Typography>
          <Link
            variant="body2"
            underline="always"
            dir="ltr"
            href={lienCourriel(referent.email)}
            sx={{ ...cible, display: 'inline-grid', alignItems: 'center', maxInlineSize: '100%' }}
          >
            {referent.email}
          </Link>
        </Stack>
      ) : null}
      {!fiche?.suivi_ouvert ? <Typography variant="body2">{t('monStage.suiviFerme')}</Typography> : null}
    </Stack>
  );
}
