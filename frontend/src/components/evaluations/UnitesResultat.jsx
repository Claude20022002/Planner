// Affiche les résultats des modules et matières, ainsi que les épreuves publiées ou les alertes du jury.
import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import EpreuvePubliee from './EpreuvePubliee';
import { formaterNombreEvaluation } from './nombres';

const liste = { margin: 0, paddingInlineStart: 2 };
const moyenne = (valeur, t, langue) => valeur == null
  ? t('moyenneIndisponible') : formaterNombreEvaluation(valeur, langue, { moyenne: true });

function Alertes({ lignes, t, langue }) {
  return lignes.map(({ portee, cote, seuil }) => <Typography key={portee}>
    {t('alerte.' + portee + '.' + cote, { seuil: formaterNombreEvaluation(seuil, langue) })}
  </Typography>);
}

export default function UnitesResultat({ resultat, alertes }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const langue = i18n.language;
  const matieres = new Map(resultat.lignes_modules.map((ligne) => [ligne.id_module, ligne]));
  const etudiant = resultat.format === 'unites';
  const coefficients = resultat.mode_affichage_resultats === 'coefficients';
  const afficherCoefficient = (valeur) => valeur != null && (
    <Typography>{t('resumeMatiere', { coefficient: formaterNombreEvaluation(valeur, langue) })}</Typography>
  );
  const note = (valeur) => valeur != null && resultat.echelle != null
    ? t('noteSurBareme', { note: moyenne(valeur, t, langue), bareme: formaterNombreEvaluation(resultat.echelle, langue) })
    : moyenne(valeur, t, langue);
  return <Stack component="ul" spacing={2} sx={liste}>
    {(etudiant ? resultat.unites : resultat.lignes_unites).map((unite) => {
      const alertesUnite = alertes.filter(({ id_unite }) => id_unite === unite.id_unite);
      return <Box component="li" key={unite.id_unite}>
        <Typography component="h3" variant="subtitle1">{t('uniteLibelle', { libelle: unite.libelle })}</Typography>
        <Typography>{t('moyenneLigne', { moyenne: note(unite.moyenne) })}{' · '}{t('etat.' + unite.etat)}</Typography>
        {coefficients ? afficherCoefficient(unite.coefficient) : <Typography>{t('creditsSurTotal', {
          acquis: formaterNombreEvaluation(unite.credits_acquis, langue), total: formaterNombreEvaluation(unite.credits, langue),
        })}</Typography>}
        <Alertes lignes={alertesUnite.filter(({ id_module }) => id_module == null)} t={t} langue={langue} />
        <Stack component="ul" spacing={1} sx={liste}>
          {unite.matieres.map((item) => etudiant ? item : matieres.get(item)).map((matiere) => <Box component="li" key={matiere.id_module}>
            <Typography component="h4" variant="subtitle2">{t('matiereLibelle', { libelle: matiere.libelle })}</Typography>
            <Typography>{t('moyenneLigne', { moyenne: note(matiere.moyenne) })}{' · '}{t('etat.' + matiere.etat)}</Typography>
            {coefficients && afficherCoefficient(matiere.coefficient)}
            <Alertes lignes={alertesUnite.filter(({ id_module }) => id_module === matiere.id_module)} t={t} langue={langue} />
            {etudiant && <>
              <Typography component="h5" variant="subtitle2">{t('epreuvesPubliees')}</Typography>
              {matiere.epreuves.length ? <Stack component="ul" spacing={1} sx={liste}>
                {matiere.epreuves.map((ligne) => <li key={ligne.id_epreuve + '/' + ligne.tentative}>
                  <EpreuvePubliee ligne={ligne} />
                </li>)}
              </Stack> : <Typography>{t('aucuneEpreuveMatiere')}</Typography>}
            </>}
          </Box>)}
        </Stack>
      </Box>;
    })}
  </Stack>;
}
