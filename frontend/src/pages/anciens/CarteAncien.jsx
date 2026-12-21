import { Box, Card, CardContent, Chip, Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

const SITUATIONS = {
  poursuite_etudes: { cle: 'annuaire.annuaire.situation.poursuite_etudes', couleur: 'info' },
  en_poste: { cle: 'annuaire.annuaire.situation.en_poste', couleur: 'success' },
  en_recherche: { cle: 'annuaire.annuaire.situation.en_recherche', couleur: 'warning' },
  autre: { cle: 'annuaire.annuaire.situation.autre', couleur: 'default' },
};

// Un lien n'est rendu que s'il est une adresse web complète : jamais de `javascript:` à l'écran
const lienSur = (lien) => (/^https?:\/\/\S+$/i.test(String(lien ?? '')) ? lien : null);

/**
 * Une fiche de l'annuaire (STA-04) : le nom affiché suffit — « prénom + initiale » par défaut —,
 * puis le parcours. Aucune coordonnée n'existe dans la vue : la mise en relation passe par le lien
 * que la personne a elle-même donné, ouvert sans être suivi.
 */
export default function CarteAncien({ fiche }) {
  const { t } = useTranslation();
  const situation = SITUATIONS[fiche.situation] ?? null;
  const lien = lienSur(fiche.lien_externe);

  return (
    <Card component="article" variant="outlined" aria-label={t('annuaire.annuaire.lire', { nom: fiche.nom, annee: fiche.promotion })}>
      <CardContent>
        <Stack spacing={1}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 1.5 }} alignItems={{ xs: 'flex-start', sm: 'center' }}>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }} dir="auto">
              {fiche.nom}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('annuaire.annuaire.promotion', { annee: fiche.promotion })}
            </Typography>
            {fiche.filiere && (
              <Typography variant="body2" color="text.secondary" dir="auto">
                {fiche.filiere}
              </Typography>
            )}
            {situation && <Chip size="small" label={t(situation.cle)} color={situation.couleur} />}
          </Stack>

          {(fiche.entreprise || fiche.ville) && (
            <Typography variant="body2" dir="auto">
              {[fiche.entreprise, fiche.ville].filter(Boolean).join(' · ')}
            </Typography>
          )}
          {fiche.secteur && (
            <Typography variant="body2" color="text.secondary" dir="auto">
              {fiche.secteur}
            </Typography>
          )}
          {fiche.niveau_atteint && (
            <Typography variant="body2" color="text.secondary" dir="auto">
              {fiche.niveau_atteint}
            </Typography>
          )}
          {fiche.presentation && (
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }} dir="auto">
              {fiche.presentation}
            </Typography>
          )}
          {lien && (
            <Box>
              <Link href={lien} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">
                {t('annuaire.annuaire.lien')}
              </Link>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
