// Dépôt explicite, progression arrêtée à la demande et relecture après une réponse incertaine.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { projetsFiliere } from '../../services/api';
import { ChampProjet } from './ChampsProjet';
import EtatLecture from './EtatLecture';
import RenduConfirme from './RenduConfirme';
import { acceptes, cible, conditionDepot, erreurLivrable, lienHttps, MAX_RENDU, mimeRendu, resoudreDepot } from './modeleLivrables';
import useLecture from './useLecture';

export default function DepotLivrable({ id, jalon }) {
  const { t } = useTranslation();
  const { id_jalon: numero, type_livrable: type } = jalon;
  const titre = useId();
  const charger = useCallback((signal) => projetsFiliere.monRendu(id, numero, signal), [id, numero]);
  const lecture = useLecture(charger);
  const [courant, setCourant] = useState(null);
  const [lien, setLien] = useState('');
  const [fichier, setFichier] = useState(null);
  const [phase, setPhase] = useState(null);
  const [progression, setProgression] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(null);
  const [relireAvant, setRelireAvant] = useState(null);
  const controleEnvoi = useRef(null);
  const controleLecture = useRef(null);
  const entree = useRef(null);
  const reference = courant ?? lecture.donnees;
  const envoi = Boolean(phase);

  useEffect(() => () => {
    controleEnvoi.current?.abort();
    controleLecture.current?.abort();
    controleEnvoi.current = null;
    controleLecture.current = null;
  }, []);

  const vider = () => {
    setLien('');
    setFichier(null);
    if (entree.current) entree.current.value = '';
  };
  const confirmer = (rendu, etag, avant) => {
    setCourant({ ...avant, rendu, etat: rendu.etat, etag });
    vider();
    setStatut('renduConfirme');
    setErreur(null);
  };
  const rapprocher = async ({ avant, contenu, interrompu }) => {
    const controle = new AbortController();
    controleLecture.current = controle;
    setPhase('lectureRendu');
    try {
      const apres = await charger(controle.signal);
      const confirme = await resoudreDepot(avant, apres, contenu);
      if (controle.signal.aborted) return;
      setCourant(apres);
      setRelireAvant(null);
      if (confirme) confirmer(apres.rendu, apres.etag, apres);
      else if (apres.rendu?.version !== avant.rendu?.version) setErreur('renduModifie');
      else setErreur(interrompu ? 'depotArrete' : 'depotARejouer');
    } catch (e) {
      if (controle.signal.aborted) return;
      if ([401, 403, 404].includes(e.status)) {
        setCourant({ peut_rendre: false });
        setRelireAvant(null);
        setErreur(erreurLivrable(e, 'depot'));
      } else setErreur('relireRenduErreur');
    } finally {
      if (controleLecture.current === controle) {
        setPhase(null);
        controleLecture.current = null;
      }
    }
  };
  const deposer = async (event) => {
    event.preventDefault();
    if (envoi || !reference?.peut_rendre || relireAvant) return;
    setStatut(null);
    const condition = conditionDepot(reference);
    const adresse = lien.trim();
    const mime = fichier && mimeRendu(fichier, type);
    const cle = type === 'lien' ? (!lienHttps(adresse) && 'adresseHttps')
      : !fichier?.size || !mime ? 'formatRendu' : fichier.size > MAX_RENDU && 'renduTropGros';
    if (cle || !condition) {
      if (!cle && !condition) {
        const tentative = { avant: reference, contenu: {}, interrompu: false };
        setRelireAvant(tentative);
        setErreur('etagAbsent');
      } else setErreur(cle);
      return;
    }
    const controle = new AbortController();
    controleEnvoi.current = controle;
    setErreur(null);
    setPhase('depotEnCours');
    setProgression(null);
    const contenu = type === 'lien' ? { lien: adresse } : { fichier };
    const entetes = type === 'lien' ? { 'Content-Type': 'application/json' }
      : { 'Content-Type': mime, 'X-Nom-Fichier': encodeURIComponent(fichier.name) };
    try {
      const { rendu, etag } = await projetsFiliere.envoyerRendu(id, numero, contenu.fichier ?? contenu, { ...condition, ...entetes },
        controle.signal, setProgression);
      if (!controleEnvoi.current) return;
      confirmer(rendu, etag, reference);
      setPhase(null);
    } catch (e) {
      const status = e.status ?? e.response?.status;
      if (controle.signal.aborted || !status || [408, 412, 428].includes(status) || status >= 500 && status !== 503) {
        if (!controleEnvoi.current) return;
        const tentative = { avant: reference, contenu, interrompu: controle.signal.aborted };
        setRelireAvant(tentative);
        await rapprocher(tentative);
      } else {
        setErreur(status === 400 ? (type === 'lien' ? 'adresseHttps' : 'formatRendu') : erreurLivrable(e, 'depot'));
        setPhase(null);
      }
    } finally {
      controleEnvoi.current = null;
    }
  };

  if (!reference) return <EtatLecture lecture={lecture} />;
  return <Stack spacing={1}>
    {reference.etat && <Typography>{t(`projetsFiliere.etat_${reference.etat}`)}</Typography>}
    {reference.rendu && <RenduConfirme id={id} jalon={numero} rendu={reference.rendu} />}
    {reference.peut_rendre && <Stack component="form" onSubmit={deposer} spacing={1}>
      {type === 'lien' ? <ChampProjet nom="adresseRendu" type="url" value={lien} disabled={envoi} required
        bornes={{ maxLength: 2048 }} message={erreur === 'adresseHttps' ? erreur : null}
        onChange={(e) => { setLien(e.target.value); setErreur(null); setStatut(null); }} />
        : <>
          <input ref={entree} type="file" accept={acceptes(type)} hidden onChange={(e) => {
            setFichier(e.target.files?.[0] ?? null);
            setErreur(null);
            setStatut(null);
          }} />
          <Box><Button aria-describedby={titre} variant="outlined" sx={cible} disabled={envoi}
            onClick={() => entree.current.click()}>{t('projetsFiliere.choisirRendu')}</Button></Box>
          <Typography id={titre}>{t(`projetsFiliere.formats_${type}`)}</Typography>
          {fichier && <Typography sx={{ overflowWrap: 'anywhere' }}><bdi>{fichier.name}</bdi></Typography>}
        </>}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="contained" sx={cible} type="submit" disabled={envoi || !!relireAvant || (type === 'lien' ? !lien.trim() : !fichier)}>
          {t(erreur === 'depotOccupe' ? 'projetsFiliere.reessayer'
            : reference.rendu ? 'projetsFiliere.remplacerRendu' : 'projetsFiliere.deposerRendu')}
        </Button>
        {!envoi && (fichier || lien) && <Button sx={cible} onClick={() => { vider(); setErreur(null); }}>{t('projetsFiliere.annuler')}</Button>}
        {phase === 'depotEnCours' && <Button sx={cible} onClick={() => controleEnvoi.current?.abort()}>{t('projetsFiliere.arreter')}</Button>}
        {phase === 'lectureRendu' && <Button sx={cible} onClick={() => {
          controleLecture.current?.abort();
          setErreur('relireRenduErreur');
        }}>{t('projetsFiliere.arreter')}</Button>}
        {relireAvant && !envoi && <Button sx={cible} onClick={() => rapprocher(relireAvant)}>{t('projetsFiliere.relireRendu')}</Button>}
      </Stack>
    </Stack>}
    {phase === 'depotEnCours' && <LinearProgress aria-label={t('projetsFiliere.depotEnCours')}
      variant={progression === null ? 'indeterminate' : 'determinate'} value={progression ?? undefined} />}
    <Typography role="status">{phase ? t(`projetsFiliere.${phase}`) : statut && t(`projetsFiliere.${statut}`)}</Typography>
    {erreur && erreur !== 'adresseHttps' && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
  </Stack>;
}
