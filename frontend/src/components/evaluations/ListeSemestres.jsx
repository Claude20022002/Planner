// Affiche les semestres dans la portée du compte et leurs coordonnées.
import { useCallback } from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import { Link as LienRoute } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { calendrierAPI, filiereAPI } from '../../services/api';
import useLecture from '../projets-filiere/useLecture';
import ListeEvaluations from './ListeEvaluations';

export default function ListeSemestres({ racine, etudiant = false }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const charger = useCallback(async (signal) => {
    const [filieres, annees] = await Promise.allSettled([filiereAPI.getTous({}, signal), calendrierAPI.getAnnees(signal)]);
    return { filieres: filieres.value ?? [], annees: annees.value ?? [] };
  }, []);
  const { donnees } = useLecture(etudiant ? null : charger);
  return <ListeEvaluations chemin={etudiant ? '/mes-publications' : '/contextes'}
    champ={etudiant ? 'publications' : 'contextes'} vide={etudiant ? 'aucunResultat' : 'aucunSemestre'}
    rendre={(ligne) => {
      const filiere = donnees?.filieres.find(({ id_filiere }) => id_filiere === ligne.id_filiere)?.nom_filiere;
      const annee = donnees?.annees.find(({ id_annee }) => id_annee === ligne.id_annee)?.libelle;
      return <Box component="li" key={ligne.id_contexte}>
        <Link component={LienRoute} to={racine + '/' + ligne.id_contexte} sx={{ display: 'inline-flex', alignItems: 'center', minBlockSize: 44, fontWeight: 600 }}>
          <bdi>{t('semestreLien', { semestre: ligne.semestre_cursus, niveau: ligne.niveau, numero: ligne.id_contexte })}</bdi>
        </Link>
        <Stack component="p" direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ m: 0 }}>
          <bdi>{filiere ?? t('filiereNumero', { numero: ligne.id_filiere })}</bdi>
          <bdi>{annee ?? t('anneeNumero', { numero: ligne.id_annee })}</bdi>
          {ligne.etat && <Typography component="span" color="text.secondary">{t('etat.' + ligne.etat)}</Typography>}
        </Stack>
      </Box>;
    }} />;
}
