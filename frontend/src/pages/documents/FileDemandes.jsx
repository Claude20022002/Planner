// File DOC-03 : traitement, délivrance et réglages de l’école.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem,
  LinearProgress, Paper, Skeleton, Stack, TextField, Typography,
} from '@mui/material';
import { CODES_CATALOGUE, modePermis, reprisePermise } from '../../../../shared/catalogueDemandes.js';
import { ETATS_DEMANDE, LIMITES_DEMANDE, MOTIFS_BLOCAGE, transitionPermise } from '../../../../shared/documents.js';
import { demandesDocuments as api, erreurDemande, titreDemande, useEnLigne } from '../../services/demandesDocuments';
import { Frise, NouvelleDemande } from './MesDemandes';

const GESTES = [
  ['prendre', 'en_cours', 'envoyee'], ['debloquer', 'en_cours', 'bloquee'], ['bloquer', 'bloquee'],
  ['refuser', 'refusee'], ['delivrer', 'prete'], ['reprendre', 'en_cours', 'prete'],
];
const PDF_MAX = 20 * 1024 * 1024;

function Traitement({ demande, geste, enLigne, onTermine, onAnnuler, onFermer }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const [mode, setMode] = useState('');
  const [fichier, setFichier] = useState(null);
  const [frais, setFrais] = useState(false);
  const [semestres, setSemestres] = useState([]);
  const [contexte, setContexte] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [progres, setProgres] = useState(0);
  const [statutDepot, setStatutDepot] = useState(null);
  const depot = useRef(null);
  const boutonDelivrer = useRef(null);
  const delivrance = geste === 'delivrer';
  const modeAuChoix = delivrance && !modePermis({ id_modele: demande.modele?.id, code_catalogue: demande.code_catalogue }, 'genere');
  const motifRequis = ['bloquer', 'refuser'].includes(geste);
  const titre = titreDemande(t, demande);
  const confirmationFrais = delivrance && demande.exige_reglement_frais;
  const blocageFrais = confirmationFrais && !frais;

  useEffect(() => () => depot.current?.abort(), []);
  useEffect(() => {
    if (statutDepot === 'depotArrete') boutonDelivrer.current?.focus();
  }, [statutDepot]);

  function arreterDepot() {
    depot.current.abort();
    depot.current = null;
    setEnvoi(false);
    setStatutDepot('depotArrete');
  }

  async function soumettre(e) {
    e.preventDefault();
    if (envoi) return;
    if (mode === 'fichier' && fichier?.size > PDF_MAX && !blocageFrais) {
      setErreur(t('demandes.erreurs.TROP_VOLUMINEUX'));
      return;
    }
    const champs = new FormData(e.currentTarget);
    setEnvoi(true);
    setErreur('');
    setStatutDepot(null);
    const controle = mode === 'fichier' && !blocageFrais ? new AbortController() : null;
    depot.current = controle;
    let attente;
    try {
      let resultat;
      if (blocageFrais) {
        resultat = await api.geste(demande.id, 'bloquer', { motif: 'frais' });
      } else if (controle) {
        setProgres(0);
        attente = setTimeout(() => {
          if (!controle.signal.aborted) setStatutDepot('depotEnCours');
        }, 1000);
        resultat = await api.deposer(demande.id, fichier, frais, { signal: controle.signal, surProgression: setProgres });
      } else {
        const corps = motifRequis ? { motif: champs.get('motif'), texte: champs.get('texte').trim() } : {};
        if (delivrance) {
          if (mode) corps.mode = mode;
          if (contexte) corps.id_contexte = Number(contexte);
          if (confirmationFrais) corps.frais_regles = frais;
        }
        resultat = await api.geste(demande.id, geste, corps);
      }
      if (!controle?.signal.aborted) onTermine(resultat);
    } catch (echec) {
      if (controle?.signal.aborted) return;
      const donnees = echec.response?.data;
      if (echec.status === 409 && donnees?.code === 'BULLETIN_CONTEXTE_REQUIS') {
        setSemestres(donnees.semestres ?? []);
        setContexte('');
      }
      setErreur(erreurDemande(t, echec));
    } finally {
      clearTimeout(attente);
      if (!controle?.signal.aborted) {
        depot.current = null;
        setStatutDepot(null);
        setEnvoi(false);
      }
    }
  }

  const incomplet = !blocageFrais && ((modeAuChoix && !mode) || (mode === 'fichier' && !fichier) || (semestres.length > 0 && !contexte));
  return (
    <Dialog open aria-labelledby="traiter-demande" fullWidth
      onClose={(_, raison) => { if (raison === 'escapeKeyDown' && !envoi) onFermer(); }}
      slotProps={{ paper: { component: 'form', onSubmit: soumettre } }}>
      <DialogTitle id="traiter-demande">{t('demandes.gestes.' + geste)}</DialogTitle>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <Typography dir="auto">{titre}</Typography>
        {erreur && <Alert severity="error">{erreur}</Alert>}
        {confirmationFrais && <FormControlLabel control={<Checkbox checked={frais} disabled={envoi} onChange={(e) => setFrais(e.target.checked)} />}
          label={t('demandes.confirmerFrais')} />}
        {blocageFrais && <Typography>{t('demandes.fraisAction')}</Typography>}
        {modeAuChoix && !blocageFrais && <TextField select required disabled={envoi} label={t('demandes.mode')} value={mode} onChange={(e) => setMode(e.target.value)}>
          {['fichier', 'guichet'].map((m) => <MenuItem value={m} key={m}>{t('demandes.modes.' + m)}</MenuItem>)}
        </TextField>}
        {mode === 'fichier' && !blocageFrais && <Stack spacing={0.5}>
          <Typography component="label" htmlFor="pdf-demande">{t('demandes.pdf')}</Typography>
          <input id="pdf-demande" type="file" accept=".pdf,application/pdf" disabled={envoi}
            onChange={(e) => setFichier(e.target.files[0] ?? null)} />
          {fichier && <Typography variant="body2" dir="auto">{fichier.name}</Typography>}
          <Typography role="status" variant="body2">{statutDepot && t('demandes.' + statutDepot)}</Typography>
          {statutDepot === 'depotEnCours' && <LinearProgress variant="determinate" value={progres}
            aria-label={t('demandes.progressionDepot')} />}
        </Stack>}
        {semestres.length > 0 && !blocageFrais && <TextField select required label={t('demandes.semestre')} value={contexte}
          onChange={(e) => setContexte(e.target.value)}>
          {semestres.map((s) => <MenuItem value={s.id_contexte} key={s.id_contexte}>{s.libelle}</MenuItem>)}
        </TextField>}
        {motifRequis && <>
          <TextField select required name="motif" label={t('demandes.motif')} defaultValue="">
            {MOTIFS_BLOCAGE.map((m) => <MenuItem key={m} value={m}>{t('demandes.motifs.' + m)}</MenuItem>)}
          </TextField>
          <TextField name="texte" label={t('demandes.explication')} required multiline minRows={2}
            slotProps={{ htmlInput: { minLength: LIMITES_DEMANDE.texteMin, maxLength: LIMITES_DEMANDE.texteMax, dir: 'auto' } }} />
        </>}
        {geste === 'reprendre' && <Typography>{t('demandes.reprise.' + demande.mode_delivrance)}</Typography>}
      </Stack></DialogContent>
      <DialogActions>
        {statutDepot === 'depotEnCours'
          ? <Button onClick={arreterDepot}>{t('demandes.arreter')}</Button>
          : <Button onClick={onAnnuler} disabled={envoi}>{t('demandes.annuler')}</Button>}
        <Button ref={boutonDelivrer} type="submit" variant="contained" color={['refuser', 'reprendre'].includes(geste) ? 'error' : 'primary'}
          disabled={envoi || !enLigne || incomplet}>{t('demandes.gestes.' + (blocageFrais ? 'bloquer' : geste))}</Button>
      </DialogActions>
    </Dialog>
  );
}

function Reglages({ enLigne }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const [valeurs, setValeurs] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [attente, setAttente] = useState(false);

  async function lire() {
    setAttente(true);
    setErreur(null);
    try {
      setValeurs((await api.reglages()).data);
    } catch (echec) {
      setErreur(echec);
    } finally {
      setAttente(false);
    }
  }
  async function changer(code, actif) {
    setAttente(true);
    setErreur(null);
    try {
      await api.regler(code, actif);
      setValeurs((precedentes) => precedentes.map((r) => r.code_catalogue === code ? { ...r, exige_reglement_frais: actif } : r));
    } catch (echec) {
      setErreur(echec);
    } finally {
      setAttente(false);
    }
  }
  return (
    <Box>
      <Button disabled={!enLigne || attente} onClick={lire}>{t(valeurs ? 'demandes.actualiserReglages' : 'demandes.reglages')}</Button>
      {erreur && <Alert severity="error">{erreurDemande(t, erreur)}</Alert>}
      {valeurs && <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
        <Typography component="legend" variant="subtitle2">{t('demandes.exigeFrais')}</Typography>
        {CODES_CATALOGUE.map((code) => (
          <FormControlLabel key={code} label={t('demandes.catalogue.' + code)}
            control={<Checkbox checked={valeurs.some((r) => r.code_catalogue === code && r.exige_reglement_frais)}
              onChange={(e) => changer(code, e.target.checked)} disabled={attente || !enLigne} />} />
        ))}
      </Box>}
    </Box>
  );
}

export default function FileDemandes({ admin }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const enLigne = useEnLigne();
  const [filtre, setFiltre] = useState('ouvertes');
  const [lecture, setLecture] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [chargement, relire] = useState(0);
  const [detail, setDetail] = useState(null);
  const [geste, setGeste] = useState(null);
  const [resultat, setResultat] = useState(null);

  useEffect(() => {
    const controle = new AbortController();
    if (enLigne) api.lister(filtre, controle.signal).then(({ data }) => {
      if (controle.signal.aborted) return;
      setLecture({ filtre, data });
      setErreur(null);
    }).catch((e) => {
      if (controle.signal.aborted) return;
      if ([401, 403].includes(e.status)) setLecture(null);
      setErreur(e);
    });
    return () => controle.abort();
  }, [filtre, chargement, enLigne]);

  function termine(d) {
    setGeste(null);
    setDetail(d);
    setResultat(t('demandes.etats.' + d.etat));
    relire(chargement + 1);
  }

  const demandes = lecture?.filtre === filtre ? lecture.data : null;
  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Button variant="contained" disabled={!enLigne} onClick={() => setGeste('nouvelle')}>{t('demandes.nouvelleGuichet')}</Button>
        <TextField select value={filtre} label={t('demandes.filtre')} onChange={(e) => { setFiltre(e.target.value); setErreur(null); }}>
          {['ouvertes', '', ...ETATS_DEMANDE].map((etat) => <MenuItem key={etat} value={etat}>{t('demandes.etats.' + (etat || 'toutes'))}</MenuItem>)}
        </TextField>
      </Stack>
      {admin && <Reglages enLigne={enLigne} />}
      {!enLigne && <Alert severity="info">{t('demandes.horsLigne')}</Alert>}
      {erreur && <Alert severity="error" action={<Button disabled={!enLigne} onClick={() => { setErreur(null); relire(chargement + 1); }}>{t('demandes.reessayer')}</Button>}>
        {erreurDemande(t, erreur)}
      </Alert>}
      {resultat && <Typography role="status">{resultat}</Typography>}
      {!demandes && enLigne && !erreur && <Skeleton height={72} aria-label={t('demandes.chargement')} />}
      {demandes?.length === 0 && <Typography>{t(filtre ? 'demandes.videFiltre' : 'demandes.videFile')}</Typography>}
      {demandes?.map((d) => (
        <Stack key={d.id} component={Paper} variant="outlined" spacing={1} sx={{ p: 2 }}>
          <Typography component="h2" variant="subtitle1" dir="auto">{titreDemande(t, d)}</Typography>
          <Typography dir="auto">{d.etudiant?.prenom} {d.etudiant?.nom} · {t('demandes.etats.' + d.etat)}</Typography>
          <Box>
            <Button onClick={async () => {
              setErreur(null);
              setResultat(null);
              try {
                setDetail(await api.detail(d.id));
                setGeste('detail');
              } catch (echec) {
                setErreur(echec);
              }
            }} disabled={!enLigne} aria-label={t('demandes.ouvrirPour', { titre: titreDemande(t, d) })}>{t('demandes.ouvrir')}</Button>
          </Box>
        </Stack>
      ))}
      {geste === 'nouvelle' && <NouvelleDemande guichet enLigne={enLigne} onAnnuler={() => setGeste(null)} onCreee={termine} />}
      <Dialog open={geste === 'detail'} onClose={() => setGeste(null)} aria-labelledby="detail-demande" fullWidth>
        {geste === 'detail' && <>
          <DialogTitle id="detail-demande" dir="auto">{titreDemande(t, detail)}</DialogTitle>
          <DialogContent role="region" aria-labelledby="detail-demande" tabIndex={0} sx={{ outlineOffset: '-3px' }}><Stack spacing={2}>
            <Typography dir="auto">{detail.etudiant?.prenom} {detail.etudiant?.nom}</Typography>
            {detail.usage && <Typography dir="auto">{detail.usage}</Typography>}
            <Frise demande={detail} />
            {detail.fichier && <Button disabled={!enLigne} href={enLigne ? api.fichier(detail.id) : undefined}>{t('demandes.telecharger')} · {detail.fichier.nom}</Button>}
            {detail.mode_delivrance === 'guichet' && <Typography>{t('demandes.guichet')}</Typography>}
          </Stack></DialogContent>
          <DialogActions sx={{ flexWrap: 'wrap' }}>
            <Button onClick={() => setGeste(null)}>{t('demandes.fermer')}</Button>
            {GESTES.filter(([nom, vers, depuis]) => nom === 'reprendre'
              ? reprisePermise(detail.etat, detail.mode_delivrance)
              : (!depuis || depuis === detail.etat) && transitionPermise(detail.etat, vers))
              .map(([nom]) => <Button key={nom} onClick={() => setGeste(nom)} disabled={!enLigne}>{t('demandes.gestes.' + nom)}</Button>)}
          </DialogActions>
        </>}
      </Dialog>
      {geste && !['nouvelle', 'detail'].includes(geste) && <Traitement demande={detail} geste={geste} enLigne={enLigne}
        onAnnuler={() => setGeste('detail')} onFermer={() => setGeste(null)} onTermine={termine} />}
    </Stack>
  );
}
