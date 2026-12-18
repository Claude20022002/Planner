// Catalogue, création et suivi des demandes de l’étudiant.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { CODES_CATALOGUE, LIBELLE_DEMANDE_MAX } from '../../../../shared/catalogueDemandes.js';
import { LIMITES_DEMANDE, transitionPermise } from '../../../../shared/documents.js';
import { demandesDocuments as api, erreurDemande, titreDemande, useEnLigne } from '../../services/demandesDocuments';
import DashboardLayout from '../../components/layouts/DashboardLayout';

const dateHeure = (valeur, langue) => new Date(valeur).toLocaleString(langue, { dateStyle: 'short', timeStyle: 'short' });

export function NouvelleDemande({ guichet = false, enLigne, onCreee, onAnnuler }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'documents' });
  const [choix, setChoix] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  async function envoyer(e) {
    e.preventDefault();
    const champs = new FormData(e.currentTarget);
    const libelle = champs.get('libelle')?.trim();
    if (choix === 'autre' && !libelle) {
      setErreur(t('demandes.libelleRequis'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      const ancrage = choix === 'autre' ? { libelle } : { code_catalogue: choix };
      onCreee(await api.creer({ ...ancrage, usage: champs.get('usage').trim(), ...(guichet && { id_user: Number(champs.get('etudiant')) }) }));
    } catch (echec) {
      setErreur(erreurDemande(t, echec));
    } finally {
      setEnvoi(false);
    }
  }
  return (
    <Dialog open aria-labelledby="nouvelle-demande" fullWidth
      onClose={(_, raison) => { if (raison === 'escapeKeyDown' && !envoi) onAnnuler(); }}
      slotProps={{ paper: { component: 'form', onSubmit: envoyer } }}>
      <DialogTitle id="nouvelle-demande">{t(guichet ? 'demandes.nouvelleGuichet' : 'demandes.nouvelle')}</DialogTitle>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        {erreur && <Alert severity="error">{erreur}</Alert>}
        {guichet && <TextField name="etudiant" type="number" label={t('demandes.identifiantEtudiant')} required
          slotProps={{ htmlInput: { min: 1, step: 1 } }} />}
        <TextField select required label={t('demandes.document')} value={choix} onChange={(e) => setChoix(e.target.value)}>
          {[...CODES_CATALOGUE, 'autre'].map((code) => <MenuItem key={code} value={code}>{t('demandes.catalogue.' + code)}</MenuItem>)}
        </TextField>
        {choix === 'autre' && <TextField name="libelle" label={t('demandes.libelle')} required
          slotProps={{ htmlInput: { maxLength: LIBELLE_DEMANDE_MAX, dir: 'auto' } }} />}
        <TextField name="usage" label={t('demandes.usage')} slotProps={{ htmlInput: { maxLength: LIMITES_DEMANDE.usageMax, dir: 'auto' } }} />
      </Stack></DialogContent>
      <DialogActions>
        <Button onClick={onAnnuler} disabled={envoi}>{t('demandes.annuler')}</Button>
        <Button type="submit" variant="contained" disabled={!enLigne || envoi || !choix}>{t('demandes.envoyer')}</Button>
      </DialogActions>
    </Dialog>
  );
}

export function Frise({ demande }) {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'documents' });
  return (
    <Box component="ol" sx={{ marginBlock: 0, paddingInlineStart: 3 }}>
      {demande.etapes?.map((etape, index) => (
        <li key={etape.le + index}>
          <Typography component="span">{t('demandes.etats.' + etape.etat)} · <time dateTime={etape.le}>{dateHeure(etape.le, i18n.language)}</time></Typography>
          {etape.motif_code && <Typography variant="body2" dir="auto">
            {etape.motif_code === 'frais' ? t('demandes.fraisEtudiant') : [t('demandes.motifs.' + etape.motif_code), etape.motif_texte].filter(Boolean).join(' · ')}
          </Typography>}
        </li>
      ))}
    </Box>
  );
}

function Suivi({ id }) {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'documents' });
  const navigate = useNavigate();
  const { state } = useLocation();
  const enLigne = useEnLigne();
  const [lecture, setLecture] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [tentative, relire] = useState(0);
  const [dialogue, setDialogue] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [retraitConfirme, setRetraitConfirme] = useState(false);
  const titreListe = useRef(null);
  useEffect(() => {
    if (!id && state?.retraitConfirme) {
      setRetraitConfirme(true);
      titreListe.current?.focus();
      navigate('/documents', { replace: true });
    }
  }, [id, navigate, state]);

  useEffect(() => {
    const controle = new AbortController();
    if (enLigne) {
      const appel = id ? api.detail(id, controle.signal) : api.lister(null, controle.signal);
      appel.then((rep) => {
        if (controle.signal.aborted) return;
        setLecture({ contenu: id ? rep : rep.data, le: new Date() });
        setErreur(null);
      }).catch((e) => {
        if (controle.signal.aborted) return;
        if ([401, 403, 404].includes(e.status)) setLecture(null);
        setErreur(e);
      });
    }
    return () => controle.abort();
  }, [id, tentative, enLigne]);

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
  const fichier = id && contenu?.fichier;
  return (
    <Stack spacing={2} aria-label={t('onglets.mesDemandes')}>
      {!id && <>
        <Typography component="h2" variant="h5" tabIndex={-1} ref={titreListe}>{t('onglets.mesDemandes')}</Typography>
        <Typography role="status" sx={{ '&:empty': { marginBlockStart: 0 } }}>
          {retraitConfirme && t('demandes.retraitConfirme')}
        </Typography>
      </>}
      <Box>{id
        ? <Button component={Link} to="/documents">{t('onglets.mesDemandes')}</Button>
        : <Button variant="contained" disabled={!enLigne} onClick={() => setDialogue('nouvelle')}>{t('demandes.nouvelle')}</Button>}
      </Box>
      {!enLigne && <Alert severity="info">{t('demandes.horsLigne')}{lecture && ' ' + t('demandes.derniereLecture', { date: dateHeure(lecture.le, i18n.language) })}</Alert>}
      {erreur && dialogue !== 'retrait' && <Alert severity="error" action={erreur.status !== 404 && <Button onClick={() => { setErreur(null); relire(tentative + 1); }}>{t('demandes.reessayer')}</Button>}>
        {erreurDemande(t, erreur)}
      </Alert>}
      {!lecture && enLigne && !erreur && <Skeleton height={72} aria-label={t('demandes.chargement')} />}
      {!id && contenu?.length === 0 && <Typography>{t('demandes.videEtudiant')}</Typography>}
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
          {contenu.usage && <Typography dir="auto">{contenu.usage}</Typography>}
          {contenu.mode_delivrance === 'guichet' && <Typography>{t('demandes.guichet')} · {dateHeure(contenu.pret_guichet_le, i18n.language)}</Typography>}
          {fichier && <>
            <Typography>{t('demandes.fichier')}</Typography>
            <Typography dir="auto">{fichier.nom} · {new Intl.NumberFormat(i18n.language, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }).format(fichier.taille / 1000)}</Typography>
            {enLigne && <Button href={api.fichier(id)}>{t('demandes.telecharger')}</Button>}
          </>}
          {contenu.id_document && <Button component={Link} to="/documents?onglet=registre">{t('demandes.documentGenere')}</Button>}
          <Frise demande={contenu} />
          {transitionPermise(contenu.etat, 'retiree') && <Button disabled={!enLigne} onClick={() => { setErreur(null); setDialogue('retrait'); }}>{t('demandes.gestes.retirer')}</Button>}
        </Stack>
      )}
      {dialogue === 'nouvelle' && <NouvelleDemande enLigne={enLigne} onAnnuler={() => setDialogue(null)}
        onCreee={(d) => navigate('/demandes/' + d.id)} />}
      <Dialog open={dialogue === 'retrait'} onClose={envoi ? undefined : () => setDialogue(null)} aria-labelledby="confirmer-retrait">
        <DialogTitle id="confirmer-retrait">{t('demandes.gestes.retirer')}</DialogTitle>
        <DialogContent>{t('demandes.retraitConsequences')}{erreur && <Alert severity="error">{erreurDemande(t, erreur)}</Alert>}</DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogue(null)} disabled={envoi}>{t('demandes.annuler')}</Button>
          <Button color="error" variant="contained" disabled={envoi || !enLigne} onClick={retirer}>{t('demandes.gestes.retirer')}</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

export default function MesDemandes({ depuisAlerte = false }) {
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
