// Relecture et publication explicite, avec vérification du reçu après un envoi incertain.
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, LinearProgress, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { hauteurAction, statutAcces } from './lecture';
import { AlerteQuestion, TexteSaisi } from './EtatsLecture';

const clePublication = (erreur) => {
  if (erreur?.status === 429) return 'plafond';
  return statutAcces(erreur) ? 'inaccessible' : 'erreur';
};

export default function PublicationQuestion({ api, idQuestion, groupe, onPublie, onAnnuler, onConflit }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState('');
  const [texte, setTexte] = useState('');
  const [relecture, setRelecture] = useState(false);
  const [message, setMessage] = useState(null);
  const [reference, setReference] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const requete = useRef(null);
  const entete = useRef(null);
  const champ = useRef(null);
  const estReponse = idQuestion != null;

  useEffect(() => () => requete.current?.abort(), []);

  const agir = async (action) => {
    if (requete.current) return;
    const controle = new AbortController();
    requete.current = controle;
    setOccupe(true);
    setMessage(null);
    try {
      await action(controle.signal);
    } finally {
      requete.current = null;
      setOccupe(false);
    }
  };

  const publier = () => agir(async (signal) => {
    const demande = crypto.randomUUID();
    const donnees = { texte: texte.trim(), reference_demande: demande };
    try {
      const recu = estReponse
        ? await api.repondre(idQuestion, donnees, signal)
        : await api.publier({ ...donnees, titre: titre.trim() }, signal);
      if (!signal.aborted) onPublie(recu);
      else {
        setReference(demande);
        setMessage('incertain');
        setRelecture(false);
      }
    } catch (erreur) {
      if (estReponse && erreur.status === 409) {
        setMessage('concurrence');
        onConflit?.();
      } else if (signal.aborted || !erreur.status || erreur.status >= 500) {
        setReference(demande);
        setMessage('incertain');
      } else {
        setMessage(clePublication(erreur));
      }
      setRelecture(false);
    }
  });

  const verifier = () => agir(async (signal) => {
    try {
      await api.capacites(signal);
      if (estReponse) await api.fil(idQuestion, signal);
    } catch (erreur) {
      setMessage(statutAcces(erreur) ? 'inaccessible' : 'verificationEchouee');
      return;
    }
    try {
      const recu = await api.recu(idQuestion, reference, signal);
      if (!signal.aborted) onPublie(recu);
    } catch (erreur) {
      if (erreur.status === 404) {
        setReference(null);
        setMessage('aucunRecu');
      } else {
        setMessage('verificationEchouee');
      }
    }
  });

  const relire = (evenement) => {
    evenement.preventDefault();
    if (!texte.trim() || (!estReponse && !titre.trim()) || reference || message === 'concurrence') return;
    setMessage(null);
    setRelecture(true);
  };

  useEffect(() => {
    if (relecture) entete.current?.focus();
    else champ.current?.focus();
  }, [relecture]);

  const prefixe = (cle) => t(`questionsClasse.${cle}`);

  return (
    <Stack component="section" spacing={2} sx={{ maxInlineSize: '72ch', minInlineSize: 0 }}>
      <Typography ref={entete} tabIndex={-1} variant="h6" component="h3">
        {prefixe(relecture ? 'relecture' : (estReponse ? 'reponse' : 'poser'))}
      </Typography>
      <Typography component="p">
        {prefixe('groupe')} <bdi>{groupe}</bdi>. {prefixe('public')}
      </Typography>
      <Typography color="text.secondary">{prefixe('identite')} {prefixe('avis')}</Typography>
      {message && (message === 'aucunRecu'
        ? <Alert severity="info" role="status">{prefixe(message)}</Alert>
        : <AlerteQuestion cle={message} />)}
      {occupe && (
        <Stack spacing={1}>
          <LinearProgress aria-label={prefixe('traitement')} />
          <Button sx={{ ...hauteurAction, alignSelf: 'start' }} onClick={() => requete.current?.abort()}>
            {prefixe('arreter')}
          </Button>
        </Stack>
      )}
      {relecture ? (
        <>
          {!estReponse && <TexteSaisi component="h4" fontWeight={600}>{titre}</TexteSaisi>}
          <TexteSaisi>{texte}</TexteSaisi>
          <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
            <Button sx={hauteurAction} variant="contained" onClick={publier} disabled={occupe}>
              {prefixe(estReponse ? 'publierReponse' : 'publierQuestion')}
            </Button>
            <Button sx={hauteurAction} onClick={() => setRelecture(false)} disabled={occupe}>{prefixe('brouillon')}</Button>
          </Stack>
        </>
      ) : (
        <Box component="form" onSubmit={relire}>
          <Stack spacing={2}>
            {!estReponse && (
              <TextField label={prefixe('intitulé')} value={titre} onChange={(e) => setTitre(e.target.value)}
                inputRef={champ} required slotProps={{ htmlInput: { dir: 'auto', maxLength: 120, readOnly: Boolean(reference) } }} />
            )}
            <TextField label={prefixe(estReponse ? 'reponse' : 'question')} value={texte} onChange={(e) => setTexte(e.target.value)}
              inputRef={estReponse ? champ : undefined} required multiline minRows={4}
              slotProps={{ htmlInput: { dir: 'auto', maxLength: 2000, readOnly: Boolean(reference) } }} />
            <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
              {reference ? (
                <Button variant="contained" sx={hauteurAction} onClick={verifier} disabled={occupe}>{prefixe('verifier')}</Button>
              ) : (
                <Button variant="contained" sx={hauteurAction} type="submit"
                  disabled={occupe || message === 'concurrence' || !texte.trim() || (!estReponse && !titre.trim())}>
                  {prefixe(estReponse ? 'relireReponse' : 'relireQuestion')}
                </Button>
              )}
              <Button sx={hauteurAction} onClick={onAnnuler} disabled={occupe}>{prefixe('annuler')}</Button>
            </Stack>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}
