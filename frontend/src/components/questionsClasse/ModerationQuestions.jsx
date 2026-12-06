// File de modération par filière et décisions versionnées dans le cours.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { questionsClasseAPI } from './apiQuestions';
import { OptionsQuestions } from './ListeQuestions';
import { hauteurAction, statutAcces, useLecture } from './lecture';
import { AlerteQuestion, EtatLecture, TexteSaisi } from './EtatsLecture';

const etats = ['ouverts', 'traites'];
const fusionner = (avant, page) => ({
  ...page,
  signalements: [...new Map([...avant.signalements, ...page.signalements].map((s) => [s.id_signalement, s])).values()],
});

export default function ModerationQuestions({ onChanger }) {
  const { t } = useTranslation();
  const [etat, setEtat] = useState('ouverts');
  const [cible, setCible] = useState(null);
  const [revision, setRevision] = useState(0);
  const titre = useRef(null);
  const declencheur = useRef(null);
  const charger = useCallback((signal, curseur) => questionsClasseAPI.moderation({ etat, curseur }, signal), [etat]);
  const modifier = () => {
    setRevision((n) => n + 1);
    onChanger();
  };
  const revenir = () => {
    setCible(null);
    requestAnimationFrame(() => (declencheur.current?.isConnected ? declencheur.current : titre.current)?.focus());
  };

  return (
    <Stack spacing={2}>
      <Typography ref={titre} tabIndex={-1} component="h2" variant="h5">{t('questionsClasse.signalements')}</Typography>
      <Box hidden={Boolean(cible)}>
        <Stack spacing={1}>
          <OptionsQuestions nom="etatSignalements" valeurs={etats} valeur={etat} onChange={setEtat} />
          <File key={`${etat}:${revision}`} charger={charger} onOuvrir={(signalement, bouton) => {
            declencheur.current = bouton;
            setCible(signalement);
          }} />
        </Stack>
      </Box>
      {cible && <Detail cible={cible} onRetour={revenir} onChanger={modifier} />}
    </Stack>
  );
}

function File({ charger, onOuvrir }) {
  const { t, i18n } = useTranslation();
  const lecture = useLecture(charger, fusionner);
  const { donnees } = lecture;
  return (
    <Stack spacing={1}>
      <EtatLecture lecture={lecture} />
      {donnees && <Typography role="status">
        {t('questionsClasse.signalementsNombre', { nombre: new Intl.NumberFormat(i18n.language).format(donnees.ouverts) })}
      </Typography>}
      {donnees?.signalements.length === 0 && <Typography>{t('questionsClasse.aucunSignalement')}</Typography>}
      {!!donnees?.signalements.length && (
        <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none', borderBlockStart: 1, borderColor: 'divider' }}>
          {donnees.signalements.map((s) => (
            <Box component="li" key={s.id_signalement} sx={{ borderBlockEnd: 1, borderColor: 'divider' }}>
              <Button onClick={(e) => onOuvrir(s, e.currentTarget)} fullWidth
                sx={{ ...hauteurAction, justifyContent: 'start', textAlign: 'start', gap: 1, flexWrap: 'wrap' }}>
                {t(`questionsClasse.${s.cible}`)} · {t(`questionsClasse.${s.motif}`)}
                {' · '}<bdi>{new Date(s.cree_le).toLocaleString(i18n.language)}</bdi>
                {s.decision && <span>{t(`questionsClasse.${s.decision}`)}</span>}
              </Button>
            </Box>
          ))}
        </Box>
      )}
      {donnees?.curseur && <Button disabled={lecture.attente} sx={{ ...hauteurAction, alignSelf: 'start' }}
        onClick={() => lecture.lire(donnees.curseur)}>{t('questionsClasse.suite')}</Button>}
    </Stack>
  );
}

function Detail({ cible, onRetour, onChanger }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const enCours = useRef(null);
  const retour = useRef(null);
  const charger = useCallback((signal) => questionsClasseAPI.signalement(cible, signal), [cible]);
  const lecture = useLecture(charger);
  const detail = lecture.donnees;

  useEffect(() => {
    retour.current?.focus();
    return () => enCours.current?.abort();
  }, []);

  const decider = async (action) => {
    if (enCours.current) return;
    const controle = new AbortController();
    enCours.current = controle;
    setOccupe(true);
    setMessage(null);
    try {
      await questionsClasseAPI.moderer(cible, { action, version: detail.version }, controle.signal);
      if (!controle.signal.aborted) {
        setMessage('decisionPrise');
        onChanger();
      }
    } catch (erreur) {
      setMessage(erreur.status === 409 ? 'etatChange' : (statutAcces(erreur) ? 'inaccessible' : 'erreur'));
    } finally {
      enCours.current = null;
      setOccupe(false);
      if (retour.current) lecture.lire();
    }
  };

  const prefixe = (cle) => t(`questionsClasse.${cle}`);
  const auteur = detail?.auteur;
  const signature = [auteur?.prenom, auteur?.nom].filter(Boolean).join(' ');
  return (
    <Stack spacing={2}>
      <Button ref={retour} sx={{ ...hauteurAction, alignSelf: 'start' }} onClick={onRetour}>{prefixe('retourSignalements')}</Button>
      {message === 'decisionPrise' && <Alert severity="success" role="status">{prefixe(message)}</Alert>}
      {message && message !== 'decisionPrise' && <AlerteQuestion cle={message} />}
      <EtatLecture lecture={lecture} />
      {occupe && <Stack spacing={1}>
        <LinearProgress aria-label={prefixe('traitement')} />
        <Button sx={{ ...hauteurAction, alignSelf: 'start' }} onClick={() => enCours.current?.abort()}>{prefixe('arreter')}</Button>
      </Stack>}
      {detail && (
        <Stack spacing={1}>
          <Typography component="h3" variant="h6">{prefixe(detail.cible)} · {prefixe(detail.motif)}</Typography>
          <Typography>{prefixe(detail.visible ? 'visible' : 'masque')}{detail.decision && ` · ${prefixe(detail.decision)}`}</Typography>
          {detail.cible === 'reponse' && !detail.fil_visible && <Typography>{prefixe('originelMasque')}</Typography>}
          {signature && <Typography color="text.secondary">{prefixe('auteur')} <bdi>{signature}</bdi></Typography>}
          {detail.titre && <TexteSaisi component="h4" fontWeight={600}>{detail.titre}</TexteSaisi>}
          <TexteSaisi>{detail.texte}</TexteSaisi>
          <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
            <Button variant="contained" sx={hauteurAction} disabled={occupe || lecture.attente}
              onClick={() => decider(detail.visible ? 'masquer' : 'retablir')}>
              {prefixe(detail.visible ? 'masquer' : 'retablir')}
            </Button>
            {!detail.resolu_le && <Button sx={hauteurAction} disabled={occupe || lecture.attente} onClick={() => decider('ecarter')}>
              {prefixe('ecarter')}
            </Button>}
            {detail.peut_annuler && <Button sx={hauteurAction} disabled={occupe || lecture.attente} onClick={() => decider('annuler')}>
              {prefixe('annuler')}
            </Button>}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
