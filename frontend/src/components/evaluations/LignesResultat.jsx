// Présente les moyennes du semestre, les crédits ou coefficients et les alertes de délibération.
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { formaterNombreEvaluation } from './nombres';
import UnitesResultat from './UnitesResultat';

function Alertes({ lignes }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  return lignes.map(({ portee, cote, seuil }) => <Chip key={portee} size="small" variant="outlined"
    sx={{ maxInlineSize: '100%', height: 'auto', '& .MuiChip-label': { whiteSpace: 'normal' } }}
    label={t('alerte.' + portee + '.' + cote, { seuil: formaterNombreEvaluation(seuil, i18n.language) })} />);
}

export default function LignesResultat({ resultat, alertes = [] }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const moyenne = (valeur) => valeur == null ? t('moyenneIndisponible') : formaterNombreEvaluation(valeur, i18n.language, { moyenne: true });
  const unites = resultat.format === 'unites' || Array.isArray(resultat.lignes_unites);
  const coefficients = resultat.mode_affichage_resultats === 'coefficients';
  const moyenneSemestre = resultat.echelle != null && resultat.moyenne_semestre != null
    ? t('noteSurBareme', { note: moyenne(resultat.moyenne_semestre), bareme: formaterNombreEvaluation(resultat.echelle, i18n.language) })
    : moyenne(resultat.moyenne_semestre);
  return <Stack spacing={2}>
    <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" useFlexGap>
      <Typography sx={{ fontWeight: 600 }}>{t('moyenneSemestre', { moyenne: moyenneSemestre })}</Typography>
      {!unites && <Alertes lignes={alertes.filter(({ portee }) => portee === 'compensation')} />}
    </Stack>
    {!coefficients && <Typography>{t('creditsAcquis', { credits: formaterNombreEvaluation(resultat.credits_acquis, i18n.language) })}</Typography>}
    {unites ? <UnitesResultat resultat={resultat} alertes={alertes} /> :
    <Stack component="ul" divider={<Divider component="li" aria-hidden="true" />} spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {resultat.lignes_modules.map((ligne) => <Box component="li" key={ligne.id_module}>
        <Typography sx={{ fontWeight: 600 }}><bdi>{ligne.libelle}</bdi></Typography>
        <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
          <Typography>{t('moyenneModule', { moyenne: moyenne(ligne.moyenne) })}</Typography>
          <Alertes lignes={alertes.filter(({ id_module }) => id_module === ligne.id_module)} />
        </Stack>
        <Typography>
          {coefficients ? (
            ligne.coefficient != null && <>{t('resumeMatiere', { coefficient: formaterNombreEvaluation(ligne.coefficient, i18n.language) })}{' '}</>
          ) : <>{t('creditsAcquis', { credits: formaterNombreEvaluation(ligne.credits_acquis, i18n.language) })}{' · '}</>}
          {t('etat.' + ligne.etat)}
        </Typography>
      </Box>)}
    </Stack>}
  </Stack>;
}
