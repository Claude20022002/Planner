import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { annuaireAPI, filiereAPI } from '../../services/api';
import CarteAncien from './CarteAncien';

const VIDE = { recherche: '', promotion: '', filiere: '', secteur: '' };

/** Vrai une seconde après le montage : l'indicateur d'attente n'apparaît que s'il sert (RI-11). */
function useApresUneSeconde() {
  const [passe, setPasse] = useState(false);
  useEffect(() => {
    const minuteur = setTimeout(() => setPasse(true), 1000);
    return () => clearTimeout(minuteur);
  }, []);
  return passe;
}

/**
 * Annuaire des anciens élèves (STA-04) : les fiches publiées de l'école, 20 par page, de la
 * promotion la plus récente à la plus ancienne. Les filtres sont envoyés au serveur ; une fiche
 * retirée ou d'un compte anonymisé n'arrive jamais ici.
 */
export default function Annuaire() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filtres, setFiltres] = useState(VIDE);
  const [envoyes, setEnvoyes] = useState(VIDE);
  const [page, setPage] = useState(1);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [filieres, setFilieres] = useState([]);
  const attenteVisible = useApresUneSeconde();

  const fiches = donnees?.data ?? [];
  const pagination = donnees?.pagination;
  const filtreActif = Object.values(envoyes).some(Boolean);

  const charger = useCallback(async (numero, criteres) => {
    setChargement(true);
    setErreur(false);
    try {
      const reponse = await annuaireAPI.lister({ ...criteres, page: numero });
      setDonnees(reponse);
    } catch {
      setErreur(true);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger(page, envoyes);
  }, [charger, page, envoyes]);

  // Les filières ne servent qu'au filtre : leur absence ne bloque pas l'annuaire
  useEffect(() => {
    let vivant = true;
    filiereAPI
      .getTous()
      .then((liste) => vivant && setFilieres(liste))
      .catch(() => {});
    return () => {
      vivant = false;
    };
  }, []);

  const changer = (champ) => (evenement) => setFiltres((valeurs) => ({ ...valeurs, [champ]: evenement.target.value }));

  const appliquer = (evenement) => {
    evenement.preventDefault();
    setEnvoyes({ ...filtres });
    setPage(1);
  };

  const effacer = () => {
    setFiltres(VIDE);
    setEnvoyes(VIDE);
    setPage(1);
  };

  const completerFiche = () => navigate('/anciens/ma-fiche');

  return (
    <DashboardLayout>
      <PageHeader
        title={t('annuaire.annuaire.titre')}
        subtitle={t('annuaire.annuaire.sousTitre')}
        actions={[{ label: t('annuaire.annuaire.maFiche'), variant: 'contained', onClick: completerFiche, sx: { minHeight: 44 } }]}
      />

      <Box component="form" onSubmit={appliquer} sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <TextField
            size="small"
            label={t('annuaire.annuaire.filtres.recherche')}
            value={filtres.recherche}
            onChange={changer('recherche')}
            sx={{ flex: '1 1 260px', minWidth: 0 }}
          />
          <TextField
            size="small"
            type="number"
            label={t('annuaire.annuaire.filtres.promotion')}
            value={filtres.promotion}
            onChange={changer('promotion')}
            inputProps={{ min: 2000, max: new Date().getFullYear() }}
            sx={{ width: { xs: '100%', md: 150 } }}
          />
          <TextField
            size="small"
            select
            label={t('annuaire.annuaire.filtres.filiere')}
            value={filtres.filiere}
            onChange={changer('filiere')}
            sx={{ width: { xs: '100%', md: 220 } }}
          >
            <MenuItem value="">{t('annuaire.annuaire.filtres.toutesFilieres')}</MenuItem>
            {filieres.map((filiere) => (
              <MenuItem key={filiere.id_filiere} value={String(filiere.id_filiere)}>
                {filiere.nom_filiere}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            label={t('annuaire.annuaire.filtres.secteur')}
            value={filtres.secteur}
            onChange={changer('secteur')}
            sx={{ width: { xs: '100%', md: 180 } }}
          />
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
          <Button type="submit" variant="outlined" sx={{ minHeight: 44 }}>
            {t('annuaire.annuaire.filtres.appliquer')}
          </Button>
          <Button type="button" onClick={effacer} sx={{ minHeight: 44 }}>
            {t('annuaire.annuaire.effacer')}
          </Button>
        </Stack>
      </Box>

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => charger(page, envoyes)} sx={{ minHeight: 44 }}>
              {t('annuaire.annuaire.reessayer')}
            </Button>
          }
        >
          {t('annuaire.annuaire.erreur')}
        </Alert>
      )}

      {!erreur && chargement && !donnees && (
        <>
          {attenteVisible ? (
            <Stack direction="row" spacing={1.5} alignItems="center" role="status">
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t('annuaire.annuaire.chargement')}
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={1.5} aria-hidden="true">
              {[0, 1, 2].map((cle) => (
                <Skeleton key={cle} variant="rounded" height={148} />
              ))}
            </Stack>
          )}
        </>
      )}

      {!erreur && donnees && fiches.length === 0 && (
        <EmptyState
          title={t(filtreActif ? 'annuaire.annuaire.aucunResultat' : 'annuaire.annuaire.aucun')}
          description={filtreActif ? undefined : t('annuaire.annuaire.aucunDescription')}
          actionLabel={t(filtreActif ? 'annuaire.annuaire.effacer' : 'annuaire.annuaire.maFiche')}
          onAction={filtreActif ? effacer : completerFiche}
        />
      )}

      {!erreur && fiches.length > 0 && (
        <>
          <Box component="ul" aria-label={t('annuaire.annuaire.titre')} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
            {fiches.map((fiche) => (
              <Box component="li" key={`${fiche.nom}-${fiche.promotion}-${fiche.depuis}`}>
                <CarteAncien fiche={fiche} />
              </Box>
            ))}
          </Box>

          {pagination && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t('annuaire.annuaire.total', { count: pagination.total })}
              </Typography>
              {pagination.totalPages > 1 && (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ marginInlineStart: 'auto' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={!pagination.hasPrev || chargement}
                    onClick={() => setPage(pagination.page - 1)}
                    sx={{ minHeight: 44 }}
                  >
                    {t('annuaire.annuaire.precedent')}
                  </Button>
                  <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
                    {t('annuaire.annuaire.page', { page: pagination.page, pages: pagination.totalPages })}
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={!pagination.hasNext || chargement}
                    onClick={() => setPage(pagination.page + 1)}
                    sx={{ minHeight: 44 }}
                  >
                    {t('annuaire.annuaire.suivant')}
                  </Button>
                </Stack>
              )}
            </Stack>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
