import { useRef, useState } from 'react';
import { Alert, Box, Button, LinearProgress, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { monStageAPI } from '../../services/monStage';
import { localeEcran } from '../../utils/dates';
import {
  MAX_REMISE, acceptes, cible, conditionDepot, erreurMonStage, mimeRemise, poidsLisible, resoudreDepot,
} from './modeleMonStage';

const jourAffiche = (valeur, langue) =>
  valeur
    ? new Date(`${String(valeur).slice(0, 10)}T00:00:00`).toLocaleDateString(localeEcran(langue), {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : null;

/** Un emplacement de remise : échéance, reçu, dépôt, papier, téléchargement annoncé. */
function EmplacementRemise({ id, remise, capacites, onMaj }) {
  const { t, i18n } = useTranslation();
  const type = remise.type;
  const [fichier, setFichier] = useState(null);
  const [echeance, setEcheance] = useState(remise.echeance_le ?? '');
  const [papier, setPapier] = useState('');
  const [phase, setPhase] = useState(null);
  const [progression, setProgression] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(null);
  const [relire, setRelire] = useState(null);
  const controle = useRef(null);
  const entree = useRef(null);
  const mime = fichier && mimeRemise(fichier, type);

  const vider = () => {
    setFichier(null);
    if (entree.current) entree.current.value = '';
  };

  const rapprocher = async (tentative) => {
    setPhase('lectureRecu');
    try {
      const fiche = await monStageAPI.lire(id);
      const apres = fiche.remises.find((ligne) => ligne.type === type);
      const confirme = await resoudreDepot(tentative.avant, apres, tentative.fichier);
      onMaj(fiche);
      setRelire(null);
      if (confirme) {
        vider();
        setStatut('recu');
        setErreur(null);
      } else if (apres?.version !== tentative.avant?.version) setErreur('recuModifie');
      else setErreur(tentative.interrompu ? 'depotArrete' : 'depotARejouer');
    } catch (cause) {
      setErreur(erreurMonStage(cause, 'depot') === 'ficheAbsente' ? 'relireErreur' : 'relireErreur');
    } finally {
      setPhase(null);
    }
  };

  const deposer = async (evenement) => {
    evenement.preventDefault();
    if (phase || relire || !capacites.deposer) return;
    const cle = !fichier?.size || !mime ? 'formatRefuse' : fichier.size > MAX_REMISE ? 'fichierTropGros' : null;
    if (cle) {
      setErreur(cle);
      return;
    }
    const abort = new AbortController();
    controle.current = abort;
    setErreur(null);
    setPhase('depotEnCours');
    setProgression(null);
    try {
      await monStageAPI.envoyerFichier(id, type, fichier, mime, conditionDepot(remise), abort.signal, setProgression);
      const fiche = await monStageAPI.lire(id);
      onMaj(fiche);
      vider();
      setStatut('recu');
    } catch (cause) {
      const status = cause.status ?? cause.response?.status;
      if (abort.signal.aborted || !status || [408, 412, 428].includes(status) || (status >= 500 && status !== 503)) {
        const tentative = { avant: remise, fichier, interrompu: abort.signal.aborted };
        setRelire(tentative);
        await rapprocher(tentative);
      } else setErreur(status === 400 ? 'formatRefuse' : erreurMonStage(cause, 'depot'));
    } finally {
      controle.current = null;
      setPhase(null);
    }
  };

  const telecharger = async () => {
    try {
      const { blob } = await monStageAPI.telecharger(id, type);
      const url = URL.createObjectURL(blob);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = remise.fichier.nom;
      lien.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setErreur(erreurMonStage(cause, 'depot'));
    }
  };

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Typography variant="subtitle1" component="h3">{t(`monStage.${type}`)}</Typography>
      <Typography variant="body2">{t(`monStage.etat_${remise.etat}`)}</Typography>
      <Typography variant="body2" color="text.secondary">
        {t('monStage.echeance', { date: jourAffiche(remise.echeance_le, i18n.language) })}
      </Typography>
      {remise.canal === 'numerique' && remise.confirme_le ? (
        <Typography variant="body2">{t('monStage.recu', { date: jourAffiche(remise.confirme_le, i18n.language) })}</Typography>
      ) : null}
      {remise.canal === 'papier' && remise.remis_le ? (
        <Typography variant="body2">{t('monStage.recuPapier', { date: jourAffiche(remise.remis_le, i18n.language) })}</Typography>
      ) : null}
      {remise.fichier ? (
        <Stack spacing={1} sx={{ mt: 1 }}>
          <Typography variant="body2">
            {t('monStage.telechargerAnnonce', {
              nom: remise.fichier.nom,
              type: remise.fichier.type_mime,
              poids: poidsLisible(remise.fichier.taille, i18n.language, t),
            })}
          </Typography>
          {capacites.telecharger ? (
            <Button variant="outlined" sx={cible} onClick={telecharger}>{t('monStage.telecharger')}</Button>
          ) : null}
        </Stack>
      ) : null}

      {capacites.fixer_echeance ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1.5 }}>
          <TextField type="date" size="small" label={t('monStage.echeanceChamp')} value={echeance}
            onChange={(e) => setEcheance(e.target.value)} InputLabelProps={{ shrink: true }} />
          <Button sx={cible} onClick={async () => {
            try {
              onMaj(await monStageAPI.fixerEcheance(id, type, echeance));
              setStatut('echeanceEnregistree');
            } catch (cause) {
              setErreur(erreurMonStage(cause, 'echeance'));
            }
          }}>{t('monStage.fixerEcheance')}</Button>
        </Stack>
      ) : null}

      {capacites.deposer && remise.canal !== 'papier' ? (
        <Stack component="form" onSubmit={deposer} spacing={1} sx={{ mt: 1.5 }}>
          <input ref={entree} type="file" accept={acceptes(type)} hidden
            onChange={(e) => { setFichier(e.target.files?.[0] ?? null); setErreur(null); setStatut(null); }} />
          <Button variant="outlined" sx={cible} disabled={Boolean(phase)} onClick={() => entree.current.click()}>
            {t('monStage.choisirFichier')}
          </Button>
          <Typography variant="body2">{t(`monStage.formats_${type}`)}</Typography>
          {fichier ? (
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {t('monStage.fichierChoisi', {
                nom: fichier.name,
                type: mime || fichier.type || fichier.name.split('.').at(-1),
                poids: poidsLisible(fichier.size, i18n.language, t),
              })}
            </Typography>
          ) : null}
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Button type="submit" variant="contained" sx={cible} disabled={Boolean(phase) || Boolean(relire) || !fichier}>
              {t(remise.version > 0 ? 'monStage.remplacer' : 'monStage.deposer')}
            </Button>
            {phase === 'depotEnCours' ? (
              <Button sx={cible} onClick={() => controle.current?.abort()}>{t('monStage.arreter')}</Button>
            ) : null}
            {relire && !phase ? <Button sx={cible} onClick={() => rapprocher(relire)}>{t('monStage.relireRecu')}</Button> : null}
          </Stack>
        </Stack>
      ) : null}

      {capacites.attester_papier && !remise.confirme_le ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1.5 }}>
          <TextField type="date" size="small" label={t('monStage.papierDate')} value={papier}
            onChange={(e) => setPapier(e.target.value)} InputLabelProps={{ shrink: true }} />
          <Button sx={cible} onClick={async () => {
            try {
              await monStageAPI.attesterPapier(id, type, papier);
              onMaj(await monStageAPI.lire(id));
              setStatut('papierAtteste');
            } catch (cause) {
              setErreur(erreurMonStage(cause, 'papier'));
            }
          }}>{t('monStage.attesterPapier')}</Button>
        </Stack>
      ) : null}

      {phase === 'depotEnCours' ? (
        <LinearProgress aria-label={t('monStage.depotEnCours')} sx={{ mt: 1 }}
          variant={progression === null ? 'indeterminate' : 'determinate'} value={progression ?? undefined} />
      ) : null}
      <Typography role="status" sx={{ mt: 1 }}>{phase ? t(`monStage.${phase}`) : statut && t(`monStage.${statut}`)}</Typography>
      {erreur ? <Alert severity="error" sx={{ mt: 1 }}>{t(`monStage.${erreur}`, { defaultValue: t('monStage.actionEchouee') })}</Alert> : null}
    </Box>
  );
}

/** Les deux remises d’une convention signée. Les boutons suivent les capacités du serveur. */
export default function DepotsStage({ id, fiche, onMaj }) {
  const { t, i18n } = useTranslation();
  if (!fiche.suivi_ouvert) return <Typography>{t('monStage.suiviFerme')}</Typography>;
  if (!fiche.contenus_conserves) return <Typography>{t('monStage.contenusPurges')}</Typography>;
  return (
    <Stack spacing={2}>
      {fiche.cloture_le ? (
        <Typography variant="body2">{t('monStage.cloture', { date: jourAffiche(fiche.cloture_le, i18n.language) })}</Typography>
      ) : null}
      {fiche.purge_le ? (
        <Typography variant="body2" color="text.secondary">
          {t('monStage.conservation', { date: jourAffiche(fiche.purge_le, i18n.language) })}
        </Typography>
      ) : null}
      {fiche.remises.map((remise) => (
        <EmplacementRemise key={remise.type} id={id} remise={remise} capacites={fiche.capacites} onMaj={onMaj} />
      ))}
    </Stack>
  );
}
