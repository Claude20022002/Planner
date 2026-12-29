import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import MediaQuestion from '../../components/studio/MediaQuestion';
import ReponsesQuestionnaire from '../../components/studio/reponses/ReponsesQuestionnaire';
import { avecReponse, erreursDePage, pageDesQuestions, pagesDuChemin, reponsesAEnvoyer } from '../../components/studio/joueur/repondreQuestionnaire';
import { garderBrouillon, lireBrouillon, oublierBrouillon } from '../../components/studio/joueur/brouillonQuestionnaire';
import { questionnaireAPI } from '../../services/studioApi';
import { useAuth } from '../../contexts/AuthContext';
import useTitreOnglet from '../../hooks/useTitreOnglet';
import { localeEcran } from '../../utils/dates';

/**
 * L'étudiant répond à un questionnaire non noté (QJE-14c) : une section par page, un seul envoi à la
 * fin. Le brouillon reste dans l'onglet. Le serveur refait le chemin et tous les contrôles.
 */

const dateLongue = (jour, langue) => new Date(`${jour}T12:00:00`).toLocaleDateString(localeEcran(langue), { day: 'numeric', month: 'long', year: 'numeric' });

function Question({ question, media, srcMedia, valeur, erreur, onChange }) {
  const { t } = useTranslation();
  const id = `question-${question.id_question}`;
  return (
    <Box component="fieldset" id={id} tabIndex={-1} aria-describedby={erreur ? `${id}-erreur` : undefined} sx={{ border: 0, p: 0, m: 0, minWidth: 0, scrollMarginTop: 96, '&:focus': { outline: 'none' } }}>
      <Typography component="legend" dir="auto" sx={{ fontWeight: 600, whiteSpace: 'pre-line', overflowWrap: 'anywhere', p: 0, mb: 1 }}>
        {question.enonce}
        {question.obligatoire ? ` (${t('questionnaires.repondre.obligatoire')})` : ''}
      </Typography>
      {media && (
        <Box sx={{ mb: 1.5 }}>
          <MediaQuestion media={media} src={srcMedia} extrait={question.extrait} />
        </Box>
      )}
      <ReponsesQuestionnaire question={question} valeur={valeur} onChange={onChange} srcMedia={srcMedia} />
      {erreur && (
        <Typography id={`${id}-erreur`} variant="body2" color="error" sx={{ mt: 1, fontWeight: 600 }}>
          {t(erreur === 'invalide' ? 'questionnaires.repondre.illisible' : 'questionnaires.repondre.manque')}
        </Typography>
      )}
    </Box>
  );
}

/** Fin du parcours : envoyée, déjà enregistrée ou fermé. Le focus y arrive pour être lu. */
function Fin({ etat, modifiable, date }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const titre = useRef(null);
  useEffect(() => titre.current?.focus(), []);
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
      <Typography ref={titre} tabIndex={-1} variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1, '&:focus': { outline: 'none' } }}>
        {t(`questionnaires.repondre.${etat}Titre`)}
      </Typography>
      <Typography sx={{ mb: 2 }}>{t(`questionnaires.repondre.${etat}`)}</Typography>
      {etat === 'envoye' && modifiable && <Typography sx={{ mb: 2 }}>{t('questionnaires.repondre.modifiable', { date })}</Typography>}
      <Button variant="outlined" onClick={() => navigate('/quiz')} sx={{ minHeight: 44 }}>
        {t('questionnaires.repondre.retour')}
      </Button>
    </Paper>
  );
}

const FIN_SELON_ETAT = { repondu: 'deja', ferme: 'ferme' };
const FIN_SELON_CODE = { DEJA_REPONDU: 'deja', QUESTIONNAIRE_FERME: 'ferme' };

export default function RepondreQuestionnaire() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [questionnaire, setQuestionnaire] = useState(null);
  const [reponses, setReponses] = useState({});
  const [index, setIndex] = useState(0);
  const [erreurs, setErreurs] = useState({});
  const [erreur, setErreur] = useState(null);
  const [essai, setEssai] = useState(0); // « Réessayer » relance la lecture
  const [envoi, setEnvoi] = useState(false);
  const [fin, setFin] = useState(null);
  const enTete = useRef(null);
  const cible = useRef(null);
  useTitreOnglet(questionnaire?.titre);

  useEffect(() => {
    let actif = true;
    setErreur(null);
    questionnaireAPI
      .lire(id)
      .then((q) => {
        if (!actif) return;
        setQuestionnaire(q);
        setFin(FIN_SELON_ETAT[q.etat] ?? null);
        setReponses(lireBrouillon(user.id_user, id) ?? q.reponses ?? {});
      })
      .catch((e) => actif && setErreur(e.message));
    return () => {
      actif = false;
    };
  }, [id, user.id_user, essai]);

  const pages = useMemo(() => (questionnaire?.questions ? pagesDuChemin(questionnaire, reponses) : []), [questionnaire, reponses]);
  const page = pages[Math.min(index, pages.length - 1)];
  const derniere = index >= pages.length - 1;

  // Après un changement de page ou un refus : le focus va au titre de la page, ou à la question à revoir
  useEffect(() => {
    if (!cible.current) return;
    const element = cible.current === 'page' ? enTete.current : document.getElementById(`question-${cible.current}`);
    cible.current = null;
    element?.focus();
  });

  const repondre = (idQuestion, valeur) => {
    const suivantes = avecReponse(reponses, idQuestion, valeur);
    setReponses(suivantes);
    garderBrouillon(user.id_user, id, suivantes);
    if (erreurs[idQuestion]) setErreurs(({ [idQuestion]: _corrigee, ...autres }) => autres);
  };

  const aller = (rang) => {
    cible.current = 'page';
    setErreurs({});
    setErreur(null);
    setIndex(rang);
  };

  const signaler = (rang, trouvees) => {
    cible.current = pages[rang].questions.find((q) => trouvees[q.id_question])?.id_question ?? 'page';
    setIndex(rang);
    setErreurs(trouvees);
  };

  const envoyer = async () => {
    setEnvoi(true);
    setErreur(null);
    try {
      const corps = reponsesAEnvoyer(questionnaire, reponses);
      await (questionnaire.etat === 'modifiable' ? questionnaireAPI.modifier(id, corps) : questionnaireAPI.repondre(id, corps));
      oublierBrouillon(user.id_user, id);
      setFin('envoye');
    } catch (e) {
      const { code, questions = [] } = e.response?.data ?? {};
      const rang = code === 'OBLIGATOIRE_MANQUANT' ? pageDesQuestions(pages, questions) : -1;
      if (FIN_SELON_CODE[code]) {
        oublierBrouillon(user.id_user, id);
        setFin(FIN_SELON_CODE[code]);
      } else if (rang >= 0) signaler(rang, Object.fromEntries(questions.map((q) => [q, 'obligatoire'])));
      else setErreur(e.isConnectionError ? 'coupure' : e.message);
    } finally {
      setEnvoi(false);
    }
  };

  const continuer = (e) => {
    e.preventDefault();
    if (envoi) return;
    const trouvees = erreursDePage(page, reponses);
    if (Object.keys(trouvees).length) signaler(pages.indexOf(page), trouvees);
    else if (derniere) envoyer();
    else aller(index + 1);
  };

  if (!questionnaire) {
    return (
      <DashboardLayout>
        {erreur ? (
          <Alert severity="warning" action={<Button color="inherit" onClick={() => setEssai((n) => n + 1)} sx={{ minHeight: 44 }}>{t('common.retry')}</Button>}>
            {erreur}
          </Alert>
        ) : (
          <CircularProgress aria-label={t('common.loading')} />
        )}
      </DashboardLayout>
    );
  }

  const date = dateLongue(questionnaire.close_le, i18n.language);
  const libelleEnvoi = envoi ? 'enCours' : erreur === 'coupure' ? 'reessayer' : questionnaire.etat === 'modifiable' ? 'enregistrer' : 'envoyer';
  return (
    <DashboardLayout>
      <Box sx={{ maxWidth: 720, display: 'grid', gap: 2.5 }}>
        <Box>
          <Typography variant="h1" component="h1" dir="auto" sx={{ overflowWrap: 'anywhere', mb: 1 }}>
            {questionnaire.titre}
          </Typography>
          <Chip size="small" label={t(questionnaire.anonyme ? 'questionnaires.anonyme' : 'questionnaires.nominatif')} />
        </Box>
        {fin ? (
          <Fin etat={fin} modifiable={questionnaire.modifiable} date={date} />
        ) : (
          <Paper component="form" noValidate variant="outlined" onSubmit={continuer} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
            <Stack spacing={3}>
              {index === 0 && (
                <Alert severity="info">
                  {t(questionnaire.anonyme ? 'questionnaires.repondre.anonyme' : 'questionnaires.repondre.nominatif')}{' '}
                  {questionnaire.auteur && t('questionnaires.repondre.auteur', { nom: questionnaire.auteur, date })}
                </Alert>
              )}
              {page.section && (
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {t('questionnaires.repondre.page', { n: index + 1, total: pages.length })}
                  </Typography>
                  <Typography ref={enTete} tabIndex={-1} variant="h5" component="h2" dir="auto" sx={{ fontWeight: 700, overflowWrap: 'anywhere', scrollMarginTop: 96, '&:focus': { outline: 'none' } }}>
                    {page.section.titre}
                  </Typography>
                  {page.section.description && (
                    <Typography dir="auto" color="text.secondary" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                      {page.section.description}
                    </Typography>
                  )}
                </Box>
              )}
              {page.questions.map((q) => (
                <Question
                  key={q.id_question}
                  question={q}
                  media={q.id_media ? questionnaire.medias[q.id_media] : null}
                  srcMedia={q.id_media ? questionnaireAPI.urlMedia(id, q.id_media) : null}
                  valeur={reponses[q.id_question] ?? null}
                  erreur={erreurs[q.id_question]}
                  onChange={(valeur) => repondre(q.id_question, valeur)}
                />
              ))}
              {erreur && (
                <Alert severity="error" role="alert">
                  {erreur === 'coupure' ? t('questionnaires.repondre.coupure') : erreur}
                </Alert>
              )}
              <Stack direction="row" spacing={1} justifyContent="space-between">
                <Button type="button" onClick={() => aller(index - 1)} disabled={envoi} sx={{ minHeight: 44, visibility: index === 0 ? 'hidden' : 'visible' }}>
                  {t('studio.joueur.precedent')}
                </Button>
                <Button type="submit" variant="contained" disabled={envoi} sx={{ minHeight: 44 }}>
                  {derniere ? t(`questionnaires.repondre.${libelleEnvoi}`) : t('studio.joueur.suivant')}
                </Button>
              </Stack>
            </Stack>
          </Paper>
        )}
      </Box>
    </DashboardLayout>
  );
}
