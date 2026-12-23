import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Close, Search } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { ideeProjetAPI } from '../../services/api';
import CarteIdee from './CarteIdee';
import DialogueIdee from './DialogueIdee';
import FormulaireIdee from './FormulaireIdee';
import FormulaireIa from './FormulaireIa';
import PaginationListe from './PaginationListe';
import useListeClavier from './useListeClavier';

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
 * Idées de projet (STA-03) : les idées publiées de l'école, une recherche et une demande à l'IA.
 * L'action pleine est unique — « Proposer une idée » ; la demande à l'IA reste secondaire, avec son
 * quota écrit. Un retrait s'annonce et se reprend par « Annuler », sans boîte de confirmation.
 */
export default function IdeesProjet() {
  const { t } = useTranslation();
  const toast = useToast();
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [page, setPage] = useState(1);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [detail, setDetail] = useState(null);
  const [depot, setDepot] = useState(false);
  const [ia, setIa] = useState(false);
  // Idée retirée, gardée le temps de proposer « Annuler » (reprise par un nouveau dépôt)
  const [aReprendre, setAReprendre] = useState(null);
  const [reprise, setReprise] = useState(false);
  const attenteVisible = useApresUneSeconde();

  const idees = donnees?.data ?? [];
  const pagination = donnees?.pagination;
  const { actif, setActif, onKeyDown, ref } = useListeClavier(idees.length);

  const charger = useCallback(async (terme, numero) => {
    setChargement(true);
    setErreur(false);
    try {
      const reponse = await ideeProjetAPI.lister({ q: terme, page: numero });
      setDonnees(reponse);
      return reponse;
    } catch {
      setErreur(true);
      return null;
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger(recherche, page);
  }, [charger, recherche, page]);

  const chercher = (evenement) => {
    evenement.preventDefault();
    setPage(1);
    setRecherche(saisie.trim());
  };

  const effacer = () => {
    setSaisie('');
    setPage(1);
    setRecherche('');
  };

  const premier = () => {
    if (page === 1) charger(recherche, 1);
    else setPage(1);
  };

  const retirer = async (ideeOuverte) => {
    setDetail(null);
    try {
      await ideeProjetAPI.retirer(ideeOuverte.id);
      setAReprendre(ideeOuverte);
      const reponse = await charger(recherche, page);
      if (reponse && reponse.data.length === 0 && page > 1) setPage(page - 1);
    } catch {
      toast.error(t('avisStage.idees.erreurs.retrait'));
    }
  };

  const reprendre = async () => {
    const ancienne = aReprendre;
    setAReprendre(null);
    if (!ancienne) return;
    setReprise(true);
    try {
      await ideeProjetAPI.proposer({
        titre: ancienne.title,
        description: ancienne.description,
        id_filiere: ancienne.id_filiere ?? null,
        niveau: ancienne.level ?? null,
        semaines: ancienne.estimated_weeks ?? null,
        difficulte: ancienne.difficulty ?? null,
      });
      toast.success(t('avisStage.idees.republie'));
      premier();
    } catch {
      toast.error(t('avisStage.idees.erreurs.defaut'));
    } finally {
      setReprise(false);
    }
  };

  const actionVide = recherche
    ? { label: t('avisStage.idees.effacer'), onClick: effacer }
    : { label: t('avisStage.idees.proposer'), onClick: () => setDepot(true) };

  return (
    <DashboardLayout>
      <PageHeader
        title={t('avisStage.idees.titre')}
        subtitle={t('avisStage.idees.sousTitre')}
        actions={[
          {
            label: t('avisStage.idees.ia.bouton'),
            variant: 'outlined',
            onClick: () => setIa(true),
            sx: { minHeight: 44 },
          },
          {
            label: t('avisStage.idees.proposer'),
            variant: 'contained',
            onClick: () => setDepot(true),
            sx: { minHeight: 44 },
          },
        ]}
      />

      <Box component="form" role="search" onSubmit={chercher} sx={{ mb: 2 }}>
        <TextField
          type="search"
          label={t('avisStage.idees.recherche')}
          value={saisie}
          onChange={(evenement) => setSaisie(evenement.target.value)}
          inputProps={{ 'aria-label': t('avisStage.idees.recherche') }}
          InputProps={{
            endAdornment: saisie || recherche ? (
              <InputAdornment position="end">
                <IconButton aria-label={t('avisStage.idees.effacer')} onClick={effacer} edge="end" sx={{ minWidth: 44, minHeight: 44 }}>
                  <Close fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : (
              <InputAdornment position="end">
                <Search fontSize="small" aria-hidden="true" />
              </InputAdornment>
            ),
          }}
          fullWidth
        />
      </Box>

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => charger(recherche, page)} sx={{ minHeight: 44 }}>
              {t('avisStage.idees.reessayer')}
            </Button>
          }
        >
          {t('avisStage.idees.erreur')}
        </Alert>
      )}

      {!erreur && chargement && !donnees && (
        <>
          {attenteVisible ? (
            <Stack direction="row" spacing={1.5} alignItems="center" role="status">
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t('avisStage.idees.chargement')}
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={1.5} aria-hidden="true">
              {[0, 1, 2].map((cle) => (
                <Skeleton key={cle} variant="rounded" height={124} />
              ))}
            </Stack>
          )}
        </>
      )}

      {!erreur && donnees && idees.length === 0 && (
        <EmptyState
          title={recherche ? t('avisStage.idees.aucunResultat') : t('avisStage.idees.aucun')}
          description={recherche ? '' : t('avisStage.idees.sousTitre')}
          actionLabel={actionVide.label}
          onAction={actionVide.onClick}
        />
      )}

      {!erreur && idees.length > 0 && (
        <>
          <Box component="ul" aria-label={t('avisStage.idees.titre')} onKeyDown={onKeyDown} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
            {idees.map((uneIdee, index) => (
              <Box component="li" key={uneIdee.id}>
                <CarteIdee
                  idee={uneIdee}
                  index={index}
                  actif={actif}
                  surFocus={setActif}
                  surOuvrir={setDetail}
                  innerRef={ref(index)}
                />
              </Box>
            ))}
          </Box>

          <PaginationListe cle="idees" pagination={pagination} chargement={chargement} surPage={setPage} />
        </>
      )}

      {detail && <DialogueIdee idee={detail} onFermer={() => setDetail(null)} onRetirer={retirer} />}
      {depot && (
        <FormulaireIdee
          onFermer={() => setDepot(false)}
          onPublie={() => {
            setDepot(false);
            premier();
          }}
        />
      )}
      {ia && (
        <FormulaireIa
          onFermer={() => setIa(false)}
          onRecues={() => {
            setIa(false);
            premier();
          }}
        />
      )}

      <Snackbar
        open={Boolean(aReprendre)}
        autoHideDuration={10000}
        onClose={() => setAReprendre(null)}
        message={t('avisStage.idees.retire')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={
          <Button color="inherit" size="small" onClick={reprendre} disabled={reprise} sx={{ minHeight: 44 }}>
            {t('avisStage.idees.annuler')}
          </Button>
        }
      />
    </DashboardLayout>
  );
}
