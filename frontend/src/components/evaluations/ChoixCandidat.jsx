// Recherche paginée des personnes du semestre dans un champ accessible au clavier.
import { useEffect, useState } from 'react';
import { Alert, Autocomplete, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { lireEvaluation } from '../../services/evaluations';
import { nomPersonne } from './modele';
import PaginationEvaluations from './PaginationEvaluations';

export default function ChoixCandidat({ chemin, usage, valeur, changer, disabled }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [saisie, changerSaisie] = useState('');
  const [page, changerPage] = useState(1);
  const [recherche, changerRecherche] = useState(null);
  const texte = saisie.trim();
  const q = !disabled && !valeur && [...texte].length >= 2 ? texte : '';
  const adresse = q ? chemin + '/candidats?' + new URLSearchParams({ usage, q, page }) : '';
  const resultat = recherche?.adresse === adresse ? recherche : null;

  useEffect(() => {
    if (!adresse) return;
    const controle = new AbortController();
    const attendre = setTimeout(async () => {
      try {
        const donnees = await lireEvaluation(adresse, controle.signal);
        if (!controle.signal.aborted) changerRecherche({ adresse, donnees });
      } catch {
        if (!controle.signal.aborted) changerRecherche({ adresse, erreur: true });
      }
    }, 300);
    return () => {
      clearTimeout(attendre);
      controle.abort();
    };
  }, [adresse]);

  const saisir = (_evenement, nouveau, raison) => {
    if (raison === 'input') {
      changerSaisie(nouveau);
      changerPage(1);
      changerRecherche(null);
      if (valeur) changer(null);
    }
  };
  const selectionner = (_evenement, personne) => {
    changer(personne);
    changerSaisie(personne ? nomPersonne(personne) : '');
    changerPage(1);
    changerRecherche(null);
  };

  return <Stack spacing={1}>
    <Autocomplete
      disabled={disabled}
      value={valeur}
      inputValue={saisie}
      onChange={selectionner}
      onInputChange={saisir}
      openOnFocus
      options={valeur ? [valeur] : resultat?.donnees?.candidats ?? []}
      filterOptions={(options) => options}
      getOptionKey={({ id_user }) => id_user}
      getOptionLabel={nomPersonne}
      isOptionEqualToValue={(option, choix) => option.id_user === choix.id_user}
      loading={Boolean(adresse && !resultat)}
      loadingText={t('chargement')}
      noOptionsText={t(resultat?.erreur ? 'rechercheCandidatsEchec' : q ? 'aucunCandidat' : 'rechercheCandidatsAide')}
      renderOption={({ key, ...props }, candidat) => <li key={key} {...props}>
        <Stack>
          <bdi>{nomPersonne(candidat)}</bdi>
          {candidat.enseigne_dans_le_semestre && <Typography variant="body2">{t('enseigneCeSemestre')}</Typography>}
        </Stack>
      </li>}
      renderInput={(params) => <TextField {...params} label={t(usage === 'mandat' ? 'chercherCorrecteur' : 'chercherMembre')}
        helperText={t('rechercheCandidatsAide')} autoComplete="off" />}
    />
    {resultat?.erreur && <Alert severity="info">{t('rechercheCandidatsEchec')}</Alert>}
    {resultat?.donnees && <PaginationEvaluations donnees={resultat.donnees} changer={changerPage} />}
  </Stack>;
}
