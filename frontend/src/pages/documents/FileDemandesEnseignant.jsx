// Rôle : file des demandes de documents de l’enseignant, pour la direction (MOB-23, lot 7a).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, LinearProgress,
  MenuItem, Paper, Skeleton, Stack, TextField, Typography,
} from '@mui/material';
import { ETATS_DEMANDE, LIMITES_DEMANDE, MOTIFS_BLOCAGE, transitionPermise } from '../../../../shared/documents.js';
import { demandesDocuments as api, erreurDemande, titreDemande, useEnLigne } from '../../services/demandesDocuments';
import { Frise } from './MesDemandes';
import { LANGUES_DOCUMENT, PDF_MAX, documentRevoque, identiteTitulaire } from './reglesEnseignant';

const GESTES = [
  ['prendre', 'en_cours', 'envoyee'], ['debloquer', 'en_cours', 'bloquee'], ['bloquer', 'bloquee'],
  ['refuser', 'refusee'], ['delivrer', 'prete'], ['reprendre', 'en_cours', 'prete'],
];

function Traitement({ demande, geste, enLigne, onTermine, onAnnuler, onFermer }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const [mode, setMode] = useState('');
  const [fichier, setFichier] = useState(null);
  const [langue, setLangue] = useState('fr');
  const [confirmee, setConfirmee] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [progres, setProgres] = useState(0);
  const [statutDepot, setStatutDepot] = useState(null);
  const depot = useRef(null);
  const travail = demande.code_catalogue === 'attestation_travail';
  const libre = demande.code_catalogue === 'demande_libre';
  const motifRequis = ['bloquer', 'refuser'].includes(geste);
  const delivrance = geste === 'delivrer';

  useEffect(() => () => depot.current?.abort(), []);

  async function soumettre(e) {
    e.preventDefault();
    if (envoi) return;
    if (delivrance && libre && mode === 'fichier' && fichier?.size > PDF_MAX) {
      setErreur(t('demandes.erreurs.TROP_VOLUMINEUX'));
      return;
    }
    const champs = new FormData(e.currentTarget);
    setEnvoi(true);
    setErreur('');
    const controle = delivrance && libre && mode === 'fichier' ? new AbortController() : null;
    depot.current = controle;
    try {
      let resultat;
      if (controle) {
        setStatutDepot('depotEnCours');
        resultat = await api.deposer(demande.id, fichier, false, { signal: controle.signal, surProgression: setProgres });
      } else if (delivrance && travail) {
        resultat = await api.geste(demande.id, 'delivrer', { mode: 'genere', periode_confirmee: true, langue });
      } else if (delivrance && libre) {
        resultat = await api.geste(demande.id, 'delivrer', { mode: 'guichet' });
      } else {
        const corps = motifRequis ? { motif: champs.get('motif'), texte: String(champs.get('texte') ?? '').trim() } : {};
        resultat = await api.geste(demande.id, geste, corps);
      }
      if (!controle?.signal.aborted) onTermine(resultat);
    } catch (echec) {
      if (controle?.signal.aborted) return;
      setErreur(erreurDemande(t, echec));
    } finally {
      if (!controle?.signal.aborted) {
        depot.current = null;
        setStatutDepot(null);
        setEnvoi(false);
      }
    }
  }

  const incomplet = delivrance && ((travail && !confirmee) || (libre && !mode) || (libre && mode === 'fichier' && !fichier));
  return (
    <Dialog open aria-labelledby="traiter-demande-enseignant" fullWidth
      onClose={(_, raison) => { if (raison === 'escapeKeyDown' && !envoi) onFermer(); }}
      slotProps={{ paper: { component: 'form', onSubmit: soumettre } }}>
      <DialogTitle id="traiter-demande-enseignant">{t('demandes.gestes.' + geste)}</DialogTitle>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <Typography dir="auto">{titreDemande(t, demande)}</Typography>
        {erreur && <Alert severity="error">{erreur}</Alert>}
        {delivrance && travail && <>
          <Typography>{t('demandes.enseignant.periode', { debut: demande.periode_debut, fin: demande.periode_fin })}</Typography>
          <FormControlLabel control={<Checkbox checked={confirmee} disabled={envoi} onChange={(e) => setConfirmee(e.target.checked)} />}
            label={t('demandes.enseignant.periodeConfirmee')} />
          <TextField select required label={t('demandes.enseignant.langue')} value={langue} onChange={(e) => setLangue(e.target.value)}>
            {LANGUES_DOCUMENT.map((code) => <MenuItem key={code} value={code}>{t('demandes.enseignant.langues.' + code)}</MenuItem>)}
          </TextField>
        </>}
        {delivrance && libre && <TextField select required label={t('demandes.mode')} value={mode} onChange={(e) => setMode(e.target.value)}>
          {['fichier', 'guichet'].map((m) => <MenuItem value={m} key={m}>{t('demandes.modes.' + m)}</MenuItem>)}
        </TextField>}
        {delivrance && libre && mode === 'fichier' && <Stack spacing={0.5}>
          <Typography component="label" htmlFor="pdf-demande-enseignant">{t('demandes.pdf')}</Typography>
          <input id="pdf-demande-enseignant" type="file" accept=".pdf,application/pdf" disabled={envoi}
            onChange={(e) => setFichier(e.target.files[0] ?? null)} />
          {fichier && <Typography variant="body2" dir="auto">{fichier.name}</Typography>}
          <Typography role="status" variant="body2">{statutDepot && t('demandes.' + statutDepot)}</Typography>
          {statutDepot === 'depotEnCours' && <LinearProgress variant="determinate" value={progres} aria-label={t('demandes.progressionDepot')} />}
        </Stack>}
        {motifRequis && <>
          <TextField select required name="motif" label={t('demandes.motif')} defaultValue="">
            {MOTIFS_BLOCAGE.map((m) => <MenuItem key={m} value={m}>{t('demandes.motifs.' + m)}</MenuItem>)}
          </TextField>
          <TextField name="texte" label={t('demandes.enseignant.explication')} required multiline minRows={2}
            slotProps={{ htmlInput: { minLength: LIMITES_DEMANDE.texteMin, maxLength: LIMITES_DEMANDE.texteMax, dir: 'auto' } }} />
        </>}
      </Stack></DialogContent>
      <DialogActions>
        <Button onClick={onAnnuler} disabled={envoi}>{t('demandes.annuler')}</Button>
        <Button type="submit" variant="contained" color={['refuser', 'reprendre'].includes(geste) ? 'error' : 'primary'}
          disabled={envoi || !enLigne || incomplet}>{t('demandes.gestes.' + geste)}</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function FileDemandesEnseignant() {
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
    if (enLigne) api.lister(filtre, controle.signal, 'enseignant').then(({ data }) => {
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
      <TextField select value={filtre} label={t('demandes.filtre')} onChange={(e) => { setFiltre(e.target.value); setErreur(null); }}>
        {['ouvertes', '', ...ETATS_DEMANDE].map((etat) => <MenuItem key={etat} value={etat}>{t('demandes.etats.' + (etat || 'toutes'))}</MenuItem>)}
      </TextField>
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
          <Typography dir="auto">{identiteTitulaire(d)} · {t('demandes.etats.' + d.etat)}</Typography>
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
      <Dialog open={geste === 'detail'} onClose={() => setGeste(null)} aria-labelledby="detail-demande-enseignant" fullWidth>
        {geste === 'detail' && <>
          <DialogTitle id="detail-demande-enseignant" dir="auto">{titreDemande(t, detail)}</DialogTitle>
          <DialogContent><Stack spacing={2}>
            <Typography dir="auto">{identiteTitulaire(detail)}</Typography>
            {detail.periode_debut && <Typography>{t('demandes.enseignant.periode', { debut: detail.periode_debut, fin: detail.periode_fin })}</Typography>}
            {detail.texte && <Typography dir="auto">{detail.texte}</Typography>}
            <Frise demande={detail} />
            {detail.fichier && <Button disabled={!enLigne} href={enLigne ? api.fichier(detail.id) : undefined}>{t('demandes.telecharger')} · {detail.fichier.nom}</Button>}
            {detail.mode_delivrance === 'guichet' && <Typography>{t('demandes.guichet')}</Typography>}
            {detail.id_document && !documentRevoque(detail) && (
              <Button component={Link} to={'/documents/' + detail.id_document + '/imprimer'}>{t('demandes.enseignant.imprimer')}</Button>
            )}
          </Stack></DialogContent>
          <DialogActions sx={{ flexWrap: 'wrap' }}>
            <Button onClick={() => setGeste(null)}>{t('demandes.fermer')}</Button>
            {GESTES.filter(([nom, vers, depuis]) => nom === 'reprendre'
              ? detail.etat === 'prete' && (detail.mode_delivrance === 'fichier' || detail.mode_delivrance === 'guichet')
              : (!depuis || depuis === detail.etat) && transitionPermise(detail.etat, vers))
              .map(([nom]) => <Button key={nom} onClick={() => setGeste(nom)} disabled={!enLigne}>{t('demandes.gestes.' + nom)}</Button>)}
          </DialogActions>
        </>}
      </Dialog>
      {geste && !['detail'].includes(geste) && <Traitement demande={detail} geste={geste} enLigne={enLigne}
        onAnnuler={() => setGeste('detail')} onFermer={() => setGeste(null)} onTermine={termine} />}
    </Stack>
  );
}
