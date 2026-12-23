import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Stack } from '@mui/material';
import { BusinessCenter } from '@mui/icons-material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import EmptyState from '../../design-system/components/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TableSkeleton } from '../../design-system/components/PremiumSkeleton';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { filiereAPI, offreStageAPI } from '../../services/api';
import { estResponsable } from '../../utils/droits';
import { lienPartage } from '../../utils/offresStage';
import { filtrerOffres, manquesPourPublier, verifierOffre } from '../../../../shared/offresStage.js';
import { versChamps } from './champs';
import BarreFiltres from './BarreFiltres';
import CarteOffre from './CarteOffre';
import FormulaireOffre from './FormulaireOffre';

/**
 * Offres de stage (STA-01, espace Carrière). L'administration et les responsables de filière
 * écrivent, publient, ferment et partagent ; l'étudiant consulte les offres publiées et postule.
 * Le prix est affiché tel qu'il a été saisi (aucun calcul de paie ici).
 */
export default function OffresStage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const toast = useToast();
  const peutPublier = user?.role === 'admin' || estResponsable(user);

  const [offres, setOffres] = useState(null);
  const [filieres, setFilieres] = useState([]);
  const [erreur, setErreur] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [idFiliere, setIdFiliere] = useState('');
  const [niveau, setNiveau] = useState('');
  const [statut, setStatut] = useState('');
  const [champ, setChamp] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [aSupprimer, setASupprimer] = useState(null);

  const charger = useCallback(() => {
    setErreur(false);
    offreStageAPI
      .lister()
      .then((reponse) => setOffres(reponse?.data ?? []))
      .catch(() => setErreur(true));
  }, []);

  useEffect(() => {
    charger();
    filiereAPI.getTous().then((liste) => setFilieres(liste ?? [])).catch(() => setFilieres([]));
  }, [charger]);

  const visibles = useMemo(() => {
    const filtrees = filtrerOffres(offres ?? [], { recherche, id_filiere: idFiliere, niveau });
    return statut ? filtrees.filter((offre) => offre.statut === statut) : filtrees;
  }, [offres, recherche, idFiliere, niveau, statut]);

  // Niveaux proposés : ceux déjà écrits dans les offres, sans liste inventée
  const niveaux = useMemo(
    () => [...new Set((offres ?? []).map((offre) => offre.niveau).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')),
    [offres]
  );

  const controle = useMemo(() => (champ ? verifierOffre(champ) : {}), [champ]);
  // Publication possible : contenu valide et un moyen de postuler (lien ou courriel)
  const publiabe = Boolean(champ) && !controle.motif && manquesPourPublier(controle.offre).length === 0;

  // Sans montant, pas de devise : effacer la gratification efface la devise du même geste
  const modifierChamp = (cle, valeur) =>
    setChamp((actuel) =>
      cle === 'gratification' && String(valeur ?? '').trim() === ''
        ? { ...actuel, gratification: valeur, devise: '' }
        : { ...actuel, [cle]: valeur }
    );

  const remplacer = (mise) => {
    setOffres((liste) => (liste ?? []).map((offre) => (offre.id === mise.id ? mise : offre)));
    setChamp((actuel) => (actuel?.id === mise.id ? versChamps(mise) : actuel));
  };

  const enregistrer = async (publier) => {
    if (!champ || controle.motif) return;
    setEnvoi(true);
    try {
      const corps = { ...controle.offre, id_filiere: champ.id_filiere === '' ? null : champ.id_filiere };
      const gardee = champ.id ? await offreStageAPI.modifier(champ.id, corps) : await offreStageAPI.creer(corps);
      let finale = gardee;
      if (publier && gardee.statut !== 'publiee') finale = await offreStageAPI.changerStatut(gardee.id, 'publiee');
      setOffres((liste) => [finale, ...(liste ?? []).filter((offre) => offre.id !== finale.id)]);
      toast.success(t(publier ? 'offresStage.publiee' : 'offresStage.enregistree'));
      setChamp(null);
    } catch (e) {
      toast.error(e?.message || t('offresStage.erreur'));
    } finally {
      setEnvoi(false);
    }
  };

  const changer = async (offre, cible) => {
    try {
      const mise = await offreStageAPI.changerStatut(offre.id, cible);
      remplacer(mise);
      toast.success(t(cible === 'publiee' ? (offre.statut === 'close' ? 'offresStage.rouverte' : 'offresStage.publiee') : 'offresStage.fermee'));
    } catch (e) {
      toast.error(e?.message || t('offresStage.erreur'));
    }
  };

  const supprimer = async () => {
    const offre = aSupprimer;
    setASupprimer(null);
    if (!offre) return;
    try {
      await offreStageAPI.supprimer(offre.id);
      setOffres((liste) => (liste ?? []).filter((autre) => autre.id !== offre.id));
      toast.success(t('offresStage.supprimee'));
    } catch (e) {
      toast.error(e?.message || t('offresStage.erreur'));
    }
  };

  const copier = async (offre) => {
    try {
      await navigator.clipboard.writeText(lienPartage(offre.jeton_partage, window.location.origin));
      toast.success(t('offresStage.lienCopie'));
    } catch {
      toast.error(t('offresStage.lienImpossible'));
    }
  };

  const mien = (offre) => peutPublier && (user?.role === 'admin' || offre.id_user_auteur === user?.id_user);

  return (
    <DashboardLayout>
      <PageHeader
        title={t('offresStage.titre')}
        subtitle={peutPublier ? t('offresStage.sousTitreAuteur') : t('offresStage.sousTitre')}
        actions={peutPublier ? [{ label: t('offresStage.nouvelle'), variant: 'contained', onClick: () => setChamp(versChamps()) }] : []}
      />

      <BarreFiltres
        filieres={filieres}
        niveaux={niveaux}
        peutPublier={peutPublier}
        recherche={recherche}
        onRecherche={setRecherche}
        idFiliere={idFiliere}
        onFiliere={setIdFiliere}
        niveau={niveau}
        onNiveau={setNiveau}
        statut={statut}
        onStatut={setStatut}
      />

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={charger}>
              {t('common.retry')}
            </Button>
          }
        >
          {t('offresStage.erreur')}
        </Alert>
      )}

      {!erreur && offres === null && <TableSkeleton rows={4} />}

      {!erreur && offres !== null && visibles.length === 0 && (
        <EmptyState
          icon={<BusinessCenter />}
          title={offres.length === 0 ? t('offresStage.aucune') : t('offresStage.aucuneFiltre')}
          actionLabel={peutPublier && offres.length === 0 ? t('offresStage.nouvelle') : undefined}
          onAction={() => setChamp(versChamps())}
        />
      )}

      {!erreur && visibles.length > 0 && (
        <Stack spacing={1.5}>
          {visibles.map((offre) => (
            <CarteOffre
              key={offre.id}
              offre={offre}
              peutPublier={peutPublier}
              mien={mien(offre)}
              onModifier={(choisie) => setChamp(versChamps(choisie))}
              onChanger={changer}
              onSupprimer={setASupprimer}
              onCopier={copier}
            />
          ))}
        </Stack>
      )}

      {champ && (
        <FormulaireOffre
          champ={champ}
          filieres={filieres}
          user={user}
          controle={controle}
          publiabe={publiabe}
          envoi={envoi}
          onModifierChamp={modifierChamp}
          onFermer={() => setChamp(null)}
          onEnregistrer={enregistrer}
        />
      )}

      <ConfirmDialog
        open={Boolean(aSupprimer)}
        title={t('offresStage.supprimerTitre')}
        message={aSupprimer ? t('offresStage.supprimerMessage', { titre: aSupprimer.titre }) : ''}
        confirmLabel={t('offresStage.supprimer')}
        onConfirm={supprimer}
        onCancel={() => setASupprimer(null)}
      />
    </DashboardLayout>
  );
}
