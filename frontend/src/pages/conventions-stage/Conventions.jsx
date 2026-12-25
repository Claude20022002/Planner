// Rôle : lister les conventions et ouvrir les actions de l’étudiant et du personnel.
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { conventionStageAPI, offreStageAPI } from '../../services/api';
import { peutPreparer } from '../../utils/droits';
import { STATUTS_CONVENTION, estModifiable, filtrerConventions } from '../../../../shared/conventionsStage.js';
import CarteConvention from './CarteConvention';
import DialogueRefus from './DialogueRefus';
import DialogueSuivi from './DialogueSuivi';
import FormulaireConvention from './FormulaireConvention';
import MonStage from './MonStage';

/**
 * Conventions de stage (STA-02) : une page, deux usages. L'étudiant écrit sa convention, la dépose
 * et la corrige tant qu'elle n'est pas signée ; l'administration et le responsable de filière
 * signent ou refusent, avec un motif. Une convention signée ne se modifie plus : le serveur le
 * garantit, l'écran n'offre donc jamais l'action.
 */
export default function Conventions() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const toast = useToast();
  const estEtudiant = user?.role === 'etudiant';
  const personnel = peutPreparer(user);
  const [conventions, setConventions] = useState(null);
  const [offres, setOffres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState('');
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [aRefuser, setARefuser] = useState(null);
  const [avecSuivi, setAvecSuivi] = useState(null);
  const [avecMonStage, setAvecMonStage] = useState(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(false);
    try {
      const reponse = await conventionStageAPI.lister();
      setConventions(reponse.data ?? []);
    } catch {
      setErreur(true);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Offres publiées : la convention peut en être rapprochée, sans obligation. Un échec ne bloque rien.
  useEffect(() => {
    if (!estEtudiant) return;
    offreStageAPI
      .lister({ statut: 'publiee' })
      .then((reponse) => setOffres(reponse.data ?? []))
      .catch(() => setOffres([]));
  }, [estEtudiant]);

  const visibles = useMemo(() => filtrerConventions(conventions ?? [], { recherche, statut }), [conventions, recherche, statut]);

  const remplacer = (maj) => setConventions((liste) => (liste ?? []).map((convention) => (convention.id === maj.id ? maj : convention)));
  const oublier = (id) => setConventions((liste) => (liste ?? []).filter((convention) => convention.id !== id));
  const echec = (cause, defaut) =>
    toast.error(t(`conventions.erreurs.${cause?.response?.data?.code}`, { defaultValue: t(defaut) }));

  const deposer = async (convention) => {
    try {
      remplacer(await conventionStageAPI.deposer(convention.id));
      toast.success(t('conventions.messages.deposee'));
    } catch (cause) {
      echec(cause, 'conventions.messages.depotEchec');
    }
  };

  const signer = async (convention) => {
    try {
      remplacer(await conventionStageAPI.signer(convention.id));
      toast.success(t('conventions.messages.signee'));
    } catch (cause) {
      echec(cause, 'conventions.messages.signatureEchec');
    }
  };

  const supprimer = async () => {
    const convention = aSupprimer;
    setASupprimer(null);
    if (!convention) return;
    try {
      await conventionStageAPI.supprimer(convention.id);
      oublier(convention.id);
      toast.success(t('conventions.messages.supprimee'));
    } catch (cause) {
      echec(cause, 'conventions.messages.suppressionEchec');
    }
  };

  const refuser = async (motif) => {
    const convention = aRefuser;
    try {
      const maj = await conventionStageAPI.refuser(convention.id, motif);
      remplacer(maj);
      setARefuser(null);
      toast.success(t('conventions.messages.refusee'));
    } catch (cause) {
      echec(cause, 'conventions.messages.refusEchec');
    }
  };

  const enregistree = (convention) => {
    setFormulaire(null);
    if (conventions?.some((existante) => existante.id === convention.id)) remplacer(convention);
    else setConventions((liste) => [convention, ...(liste ?? [])]);
  };

  /** Les actions d'une carte viennent du rôle et du statut ; le serveur tranche de toute façon. */
  const actionsDe = (convention) => {
    // Vue limitée du référent hors filière : seul « Ouvrir Mon stage »
    if (convention.role_vue === 'referent') return [];
    // Le suivi ne s'ouvre que sur une convention signée : avant, il n'y a rien à constater
    const suivre =
      convention.statut === 'signee'
        ? [{ label: t('suiviStage.titre'), onClick: (une) => setAvecSuivi(une) }]
        : [];
    if (estEtudiant && convention.id_user_etudiant === user?.id_user) {
      const actions = [];
      if (estModifiable(convention.statut)) {
        actions.push({ label: t('conventions.actions.modifier'), onClick: (une) => setFormulaire({ convention: une }) });
      }
      if (convention.statut === 'brouillon') {
        actions.push({ label: t('conventions.actions.deposer'), variant: 'contained', onClick: deposer });
      }
      if (convention.statut === 'brouillon' || convention.statut === 'refusee') {
        actions.push({ label: t('conventions.actions.supprimer'), color: 'error', onClick: (une) => setASupprimer(une) });
      }
      return [...actions, ...suivre];
    }
    if (personnel && convention.statut === 'deposee') {
      return [
        { label: t('conventions.actions.signer'), variant: 'contained', onClick: signer },
        { label: t('conventions.actions.refuser'), color: 'error', onClick: (une) => setARefuser(une) },
      ];
    }
    return suivre;
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={t('conventions.liste.titre')}
        subtitle={t('conventions.liste.sousTitre')}
        actions={
          estEtudiant
            ? [
                {
                  label: t('conventions.liste.nouvelle'),
                  variant: 'contained',
                  onClick: () => setFormulaire({ convention: null }),
                  sx: { minHeight: 44 },
                },
              ]
            : []
        }
      />

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={charger} sx={{ minHeight: 44 }}>
              {t('conventions.liste.reessayer')}
            </Button>
          }
        >
          {t('conventions.liste.erreur')}
        </Alert>
      )}

      {!erreur && chargement && !conventions && (
        <Stack direction="row" spacing={1.5} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            {t('conventions.liste.chargement')}
          </Typography>
        </Stack>
      )}

      {!erreur && conventions && conventions.length > 0 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField
            size="small"
            label={t('conventions.liste.recherche')}
            value={recherche}
            onChange={(evenement) => setRecherche(evenement.target.value)}
            fullWidth
          />
          <TextField
            select
            size="small"
            label={t('conventions.liste.statut')}
            value={statut}
            onChange={(evenement) => setStatut(evenement.target.value)}
            sx={{ minWidth: { sm: 200 } }}
          >
            <MenuItem value="">{t('conventions.liste.tousStatuts')}</MenuItem>
            {STATUTS_CONVENTION.map((valeur) => (
              <MenuItem key={valeur} value={valeur}>
                {t(`conventions.statut.${valeur}`)}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      )}

      {!erreur && conventions && conventions.length === 0 && (
        <EmptyState
          title={user?.role === 'enseignant' ? t('conventions.liste.aucunAssigne') : t('conventions.liste.aucun')}
          description={estEtudiant ? t('conventions.liste.aucunDescription') : user?.role === 'enseignant' ? t('conventions.liste.aucunAssigne') : t('conventions.liste.aucun')}
          actionLabel={estEtudiant ? t('conventions.liste.nouvelle') : undefined}
          onAction={estEtudiant ? () => setFormulaire({ convention: null }) : undefined}
        />
      )}

      {!erreur && conventions && conventions.length > 0 && visibles.length === 0 && (
        <EmptyState title={t('conventions.liste.aucunFiltre')} description={t('conventions.liste.recherche')} />
      )}

      {!erreur && visibles.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {t('conventions.liste.total', { count: visibles.length })}
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
            {visibles.map((convention) => (
              <CarteConvention key={convention.id} convention={convention} actions={actionsDe(convention)} personnel={personnel}
                onMonStage={(estEtudiant && convention.id_user_etudiant === user?.id_user) || convention.statut === 'signee' || convention.role_vue === 'referent' ? setAvecMonStage : undefined} />
            ))}
          </Box>
        </>
      )}

      {formulaire && (
        <FormulaireConvention
          convention={formulaire.convention}
          offres={offres}
          onFermer={() => setFormulaire(null)}
          onEnregistre={enregistree}
        />
      )}

      {aSupprimer && (
        <Dialog open onClose={() => setASupprimer(null)} maxWidth="xs" fullWidth>
          <DialogTitle component="h2">{t('conventions.suppression.titre')}</DialogTitle>
          <DialogContent>
            <Typography variant="body2">{t('conventions.suppression.texte')}</Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setASupprimer(null)} sx={{ minHeight: 44 }}>
              {t('conventions.actions.annuler')}
            </Button>
            <Button color="error" variant="contained" onClick={supprimer} sx={{ minHeight: 44 }}>
              {t('conventions.suppression.confirmer')}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {aRefuser && <DialogueRefus convention={aRefuser} onFermer={() => setARefuser(null)} onRefuser={refuser} />}
      {avecSuivi && <DialogueSuivi convention={avecSuivi} estAdmin={user?.role === 'admin'} onFermer={() => setAvecSuivi(null)} />}
      {avecMonStage && <MonStage convention={avecMonStage} estEtudiant={estEtudiant} onFermer={() => setAvecMonStage(null)} />}
    </DashboardLayout>
  );
}
