// Rôle : suivi et dépôt des demandes de documents de l’enseignant (MOB-23, lot 7a).
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { transitionPermise } from '../../../../shared/documents.js';
import { demandesDocuments as api, erreurDemande, titreDemande, useEnLigne } from '../../services/demandesDocuments';
import { documentsAPI } from '../../services/api';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { Frise } from './MesDemandes';
import {
  CODES_ENSEIGNANT, TEXTE_LIBRE_MAX, corpsDepotEnseignant, depotOuvert, documentRevoque,
  periodeRefusee, referenceCreation, texteLibreRefuse,
} from './reglesEnseignant';

const dateHeure = (valeur, langue) => new Date(valeur).toLocaleString(langue, { dateStyle: 'short', timeStyle: 'short' });

function NouvelleDemande({ enLigne, catalogue, onCreee, onAnnuler }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const [choix, setChoix] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const reference = useRef(null);
  const empreinte = useRef('');

  const actuel = `${choix}|${debut}|${fin}|${texte.trim()}`;
  useEffect(() => {
    if (empreinte.current !== actuel) {
      empreinte.current = actuel;
      reference.current = null;
    }
  }, [actuel]);

  async function envoyer(e) {
    e.preventDefault();
    if (choix === 'attestation_travail' && periodeRefusee(debut, fin)) {
      setErreur(t('demandes.enseignant.datesRefusees'));
      return;
    }
    if (choix === 'demande_libre' && texteLibreRefuse(texte)) {
      setErreur(t('demandes.enseignant.texteRefuse'));
      return;
    }
    if (empreinte.current !== actuel) {
      empreinte.current = actuel;
      reference.current = null;
    }
    if (!reference.current) reference.current = referenceCreation();
    const corps = corpsDepotEnseignant({ code: choix, debut, fin, texte, reference: reference.current });
    if (!corps) {
      setErreur(t('demandes.enseignant.saisieIncomplete'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      onCreee(await api.creer(corps));
    } catch (echec) {
      setErreur(erreurDemande(t, echec));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Dialog open aria-labelledby="nouvelle-demande-enseignant" fullWidth
      onClose={(_, raison) => { if (raison === 'escapeKeyDown' && !envoi) onAnnuler(); }}
      slotProps={{ paper: { component: 'form', onSubmit: envoyer } }}>
      <DialogTitle id="nouvelle-demande-enseignant">{t('demandes.nouvelle')}</DialogTitle>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        {erreur && <Alert severity="error">{erreur}</Alert>}
        <TextField select required label={t('demandes.document')} value={choix} onChange={(e) => setChoix(e.target.value)}>
          {(catalogue?.data ?? CODES_ENSEIGNANT.map((code) => ({ code }))).map((item) => (
            <MenuItem key={item.code} value={item.code}>{t('demandes.catalogue.' + item.code)}</MenuItem>
          ))}
        </TextField>
        {choix === 'attestation_travail' && <>
          <TextField type="date" required label={t('demandes.enseignant.debut')} value={debut}
            onChange={(e) => setDebut(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField type="date" required label={t('demandes.enseignant.fin')} value={fin}
            onChange={(e) => setFin(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
          <Typography variant="body2">{t('demandes.enseignant.datesAide')}</Typography>
        </>}
        {choix === 'demande_libre' && <TextField required multiline minRows={3} label={t('demandes.enseignant.texte')}
          value={texte} onChange={(e) => setTexte(e.target.value)}
          helperText={t('demandes.enseignant.texteAide')}
          slotProps={{ htmlInput: { maxLength: TEXTE_LIBRE_MAX, dir: 'auto' } }} />}
      </Stack></DialogContent>
      <DialogActions>
        <Button onClick={onAnnuler} disabled={envoi}>{t('demandes.annuler')}</Button>
        <Button type="submit" variant="contained" disabled={!enLigne || envoi || !choix}>{t('demandes.envoyer')}</Button>
      </DialogActions>
    </Dialog>
  );
}

function Suivi({ id }) {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'documents' });
  const navigate = useNavigate();
  const enLigne = useEnLigne();
  const [lecture, setLecture] = useState(null);
  const [catalogue, setCatalogue] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [tentative, relire] = useState(0);
  const [dialogue, setDialogue] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [attestation, setAttestation] = useState(null);

  useEffect(() => {
    const controle = new AbortController();
    if (enLigne) {
      const appel = id ? api.detail(id, controle.signal) : api.lister(null, controle.signal);
      Promise.all([appel, id ? Promise.resolve(null) : api.catalogueEnseignant(controle.signal)]).then(([rep, cat]) => {
        if (controle.signal.aborted) return;
        setLecture({ contenu: id ? rep : rep.data, le: new Date() });
        if (cat) setCatalogue(cat);
        setErreur(null);
      }).catch((e) => {
        if (controle.signal.aborted) return;
        if ([401, 403, 404].includes(e.status)) setLecture(null);
        setErreur(e);
      });
    }
    return () => controle.abort();
  }, [id, tentative, enLigne]);

  useEffect(() => {
    const idDocument = lecture?.contenu?.id_document;
    if (!id || !idDocument || documentRevoque(lecture.contenu)) {
      setAttestation(null);
      return undefined;
    }
    let vivant = true;
    documentsAPI.detail(idDocument).then((doc) => {
      if (vivant) setAttestation(doc);
    }).catch(() => {
      if (vivant) setAttestation(null);
    });
    return () => { vivant = false; };
  }, [id, lecture]);

  async function retirer() {
    setEnvoi(true);
    try {
      await api.geste(id, 'retirer');
      navigate('/documents', { replace: true, state: { retraitConfirme: true } });
    } catch (echec) {
      setErreur(echec);
    } finally {
      setEnvoi(false);
    }
  }

  const contenu = lecture?.contenu;
  const ouvert = depotOuvert(catalogue);
  const fichier = id && contenu?.fichier;
  return (
    <Stack spacing={2} aria-label={t('onglets.mesDemandes')}>
      {!id && <Typography component="h2" variant="h5">{t('onglets.mesDemandes')}</Typography>}
      <Box>{id
        ? <Button component={Link} to="/documents">{t('onglets.mesDemandes')}</Button>
        : <Button variant="contained" disabled={!enLigne || !ouvert} onClick={() => setDialogue('nouvelle')}>{t('demandes.nouvelle')}</Button>}
      </Box>
      {!id && catalogue && !ouvert && <Alert severity="info">{t('demandes.enseignant.creationFermee')}</Alert>}
      {!enLigne && <Alert severity="info">{t('demandes.horsLigne')}{lecture && ' ' + t('demandes.derniereLecture', { date: dateHeure(lecture.le, i18n.language) })}</Alert>}
      {erreur && dialogue !== 'retrait' && <Alert severity="error" action={erreur.status !== 404 && <Button onClick={() => { setErreur(null); relire(tentative + 1); }}>{t('demandes.reessayer')}</Button>}>
        {erreurDemande(t, erreur)}
      </Alert>}
      {!lecture && enLigne && !erreur && <Skeleton height={72} aria-label={t('demandes.chargement')} />}
      {!id && contenu?.length === 0 && <Typography>{t('demandes.enseignant.vide')}</Typography>}
      {!id && contenu?.map((d) => (
        <Paper key={d.id} variant="outlined" sx={{ p: 2 }}>
          <Button component={Link} to={'/demandes/' + d.id}>{titreDemande(t, d)}</Button>
          <Typography variant="body2">{t('demandes.etats.' + d.etat)} · {dateHeure(d.cree_le, i18n.language)}</Typography>
        </Paper>
      ))}
      {id && contenu && (
        <Stack component={Paper} variant="outlined" spacing={2} sx={{ p: 2 }}>
          <Typography component="h1" variant="h5" dir="auto">{titreDemande(t, contenu)}</Typography>
          <Typography>{t('demandes.etats.' + contenu.etat)}</Typography>
          {contenu.periode_debut && contenu.periode_fin && <Typography>{t('demandes.enseignant.periode', { debut: contenu.periode_debut, fin: contenu.periode_fin })}</Typography>}
          {contenu.texte && <Typography dir="auto">{contenu.texte}</Typography>}
          {contenu.mode_delivrance === 'guichet' && <Typography>{t('demandes.guichet')} · {dateHeure(contenu.pret_guichet_le, i18n.language)}</Typography>}
          {fichier && <>
            <Typography>{t('demandes.fichier')}</Typography>
            <Typography dir="auto">{fichier.nom} · {new Intl.NumberFormat(i18n.language, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }).format(fichier.taille / 1000)}</Typography>
            {enLigne && <Button href={api.fichier(id)}>{t('demandes.telecharger')}</Button>}
          </>}
          {attestation && <>
            <Typography dir="auto">{attestation.titre}</Typography>
            {attestation.texte && <Typography dir="auto" sx={{ whiteSpace: 'pre-line' }}>{attestation.texte}</Typography>}
            {attestation.code && <Typography><bdi dir="ltr">{attestation.code}</bdi></Typography>}
          </>}
          {contenu.id_document && !documentRevoque(contenu) && !documentRevoque(attestation) && (
            <Button component={Link} to={'/documents/' + contenu.id_document + '/imprimer'}>{t('demandes.enseignant.imprimer')}</Button>
          )}
          {documentRevoque(contenu) && <Alert severity="warning">{t('demandes.enseignant.revoque')}</Alert>}
          <Frise demande={contenu} />
          {transitionPermise(contenu.etat, 'retiree') && <Button disabled={!enLigne} onClick={() => { setErreur(null); setDialogue('retrait'); }}>{t('demandes.gestes.retirer')}</Button>}
        </Stack>
      )}
      {dialogue === 'nouvelle' && <NouvelleDemande enLigne={enLigne} catalogue={catalogue} onAnnuler={() => setDialogue(null)}
        onCreee={(d) => navigate('/demandes/' + d.id)} />}
      <Dialog open={dialogue === 'retrait'} onClose={envoi ? undefined : () => setDialogue(null)} aria-labelledby="confirmer-retrait-enseignant">
        <DialogTitle id="confirmer-retrait-enseignant">{t('demandes.gestes.retirer')}</DialogTitle>
        <DialogContent>{t('demandes.retraitConsequences')}{erreur && <Alert severity="error">{erreurDemande(t, erreur)}</Alert>}</DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogue(null)} disabled={envoi}>{t('demandes.annuler')}</Button>
          <Button color="error" variant="contained" disabled={envoi || !enLigne} onClick={retirer}>{t('demandes.gestes.retirer')}</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

export default function MesDemandesEnseignant({ depuisAlerte = false }) {
  const { id } = useParams();
  const { t } = useTranslation();
  if (!depuisAlerte) return <Suivi />;
  return (
    <DashboardLayout>
      {/^[0-9]+$/.test(id)
        ? <Suivi id={id} key={id} />
        : <Alert severity="warning">{t('documents.demandes.erreurs.INTROUVABLE')}</Alert>}
    </DashboardLayout>
  );
}
