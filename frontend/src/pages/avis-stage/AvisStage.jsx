import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Skeleton, Snackbar, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { avisStageAPI } from '../../services/api';
import CarteAvis from './CarteAvis';
import DialogueAvis from './DialogueAvis';
import FormulaireAvis from './FormulaireAvis';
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
 * Avis de stage (STA-03) : les avis publiés de l'école, 12 par page. Un avis retiré se reprend
 * pendant quelques secondes, sans boîte de confirmation (RI-07) : le retrait s'annonce, « Annuler »
 * remet le même contenu en ligne.
 */
export default function AvisStage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [detail, setDetail] = useState(null);
  const [depot, setDepot] = useState(false);
  // Avis retiré, gardé le temps de proposer « Annuler » (reprise par un nouveau dépôt)
  const [aReprendre, setAReprendre] = useState(null);
  const [reprise, setReprise] = useState(false);
  const attenteVisible = useApresUneSeconde();

  const avis = donnees?.data ?? [];
  const pagination = donnees?.pagination;
  const { actif, setActif, onKeyDown, ref } = useListeClavier(avis.length);

  const charger = useCallback(async (numero) => {
    setChargement(true);
    setErreur(false);
    try {
      const reponse = await avisStageAPI.lister(numero);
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
    charger(page);
  }, [charger, page]);

  const retirer = async (avisOuvert) => {
    setDetail(null);
    try {
      await avisStageAPI.retirer(avisOuvert.id);
      setAReprendre(avisOuvert);
      const reponse = await charger(page);
      // Le dernier avis de la page vient de partir : on remonte d'une page plutôt que d'en montrer une vide
      if (reponse && reponse.data.length === 0 && page > 1) setPage(page - 1);
    } catch {
      toast.error(t('avisStage.avis.erreurs.retrait'));
    }
  };

  const reprendre = async () => {
    const ancien = aReprendre;
    setAReprendre(null);
    if (!ancien) return;
    setReprise(true);
    try {
      await avisStageAPI.publier({
        company_name: ancien.company,
        company_city: ancien.city ?? '',
        position: ancien.position ?? '',
        description: ancien.description,
        rating: ancien.rating,
        is_paid: Boolean(ancien.is_paid),
        year_done: ancien.year_done ?? null,
        auteur_nomme: Boolean(ancien.author),
        consent: true,
      });
      toast.success(t('avisStage.avis.republie'));
      if (page === 1) charger(1);
      else setPage(1);
    } catch {
      toast.error(t('avisStage.avis.erreurs.defaut'));
    } finally {
      setReprise(false);
    }
  };

  const publie = () => {
    setDepot(false);
    setDetail(null);
    if (page === 1) charger(1);
    else setPage(1);
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={t('avisStage.avis.titre')}
        subtitle={t('avisStage.avis.sousTitre')}
        actions={[
          {
            label: t('avisStage.avis.donner'),
            variant: 'contained',
            onClick: () => setDepot(true),
            sx: { minHeight: 44 },
          },
        ]}
      />

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => charger(page)} sx={{ minHeight: 44 }}>
              {t('avisStage.avis.reessayer')}
            </Button>
          }
        >
          {t('avisStage.avis.erreur')}
        </Alert>
      )}

      {!erreur && chargement && !donnees && (
        <>
          {attenteVisible ? (
            <Stack direction="row" spacing={1.5} alignItems="center" role="status">
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t('avisStage.avis.chargement')}
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={1.5} aria-hidden="true">
              {[0, 1, 2].map((cle) => (
                <Skeleton key={cle} variant="rounded" height={132} />
              ))}
            </Stack>
          )}
        </>
      )}

      {!erreur && donnees && avis.length === 0 && (
        <EmptyState
          title={t('avisStage.avis.aucun')}
          description={t('avisStage.avis.aucunDescription')}
          actionLabel={t('avisStage.avis.donner')}
          onAction={() => setDepot(true)}
        />
      )}

      {!erreur && avis.length > 0 && (
        <>
          <Box component="ul" aria-label={t('avisStage.avis.titre')} onKeyDown={onKeyDown} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
            {avis.map((unAvis, index) => (
              <Box component="li" key={unAvis.id}>
                <CarteAvis
                  avis={unAvis}
                  index={index}
                  actif={actif}
                  surFocus={setActif}
                  surOuvrir={setDetail}
                  innerRef={ref(index)}
                />
              </Box>
            ))}
          </Box>

          <PaginationListe cle="avis" pagination={pagination} chargement={chargement} surPage={setPage} />
        </>
      )}

      {detail && <DialogueAvis avis={detail} onFermer={() => setDetail(null)} onRetirer={retirer} />}
      {depot && <FormulaireAvis onFermer={() => setDepot(false)} onPublie={publie} />}

      <Snackbar
        open={Boolean(aReprendre)}
        autoHideDuration={10000}
        onClose={() => setAReprendre(null)}
        message={t('avisStage.avis.retire')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={
          <Button color="inherit" size="small" onClick={reprendre} disabled={reprise} sx={{ minHeight: 44 }}>
            {t('avisStage.avis.annuler')}
          </Button>
        }
      />
    </DashboardLayout>
  );
}
