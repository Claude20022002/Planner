import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Chip, CircularProgress, LinearProgress, Stack, Tab, Tabs, Typography, useMediaQuery } from '@mui/material';
import { ArrowBack, Print, Send } from '@mui/icons-material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import ListeQuestions from '../../components/studio/editeur/ListeQuestions';
import ApercuEditeur from '../../components/studio/editeur/ApercuEditeur.jsx';
import GenererIaDialog from '../../components/studio/editeur/GenererIaDialog';
import OuvrirPassationDialog from '../../components/studio/editeur/OuvrirPassationDialog';
import OuvrirQuestionnaireDialog from '../../components/studio/editeur/OuvrirQuestionnaireDialog';
import PassationsQuestionnaire from '../../components/studio/editeur/PassationsQuestionnaire';
import { OngletPassations, OngletReglages } from '../../components/studio/editeur/OngletsQuiz';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { studioAPI } from '../../services/studioApi';
import { useToast } from '../../contexts/ToastContext';
import { ouvrirFeuille } from './feuilleQuiz';

/**
 * Éditeur du Studio sur une page : cartes, réglages, aperçu local.
 * Quiz noté : impression, diffusion et accès aux passations. Questionnaire : ouverture à une classe et réponses.
 */
export default function EditeurQuiz() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const large = useMediaQuery((theme) => theme.breakpoints.up('md'));
  const boutonApercu = useRef(null);
  const fermerApercu = useRef(null);
  const [params, setParams] = useSearchParams();
  const ongletsOk = ['questions', 'reglages', 'passations'];
  const onglet = ongletsOk.includes(params.get('onglet')) ? params.get('onglet') : 'questions';
  const [quiz, setQuiz] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [ferme, setFerme] = useState(false);
  const [medias, setMedias] = useState({});
  const [dispo, setDispo] = useState(null);
  const [generer, setGenerer] = useState(false);
  const [ouvrir, setOuvrir] = useState(false);
  const [rafraichir, setRafraichir] = useState(0);
  const [apercu, setApercu] = useState(false);
  const [sale, setSale] = useState(false);
  const [quitter, setQuitter] = useState(false);

  const charger = useCallback(async () => {
    try {
      const q = await studioAPI.detail(id);
      setQuiz(q);
      setErreur(null);
      setFerme(false);
    } catch (e) {
      if (e.response?.data?.code === 'QUESTIONNAIRES_FERMES') setFerme(true);
      setErreur(e.message);
    }
  }, [id]);

  useEffect(() => {
    charger();
    studioAPI.medias().then((r) => setMedias(Object.fromEntries(r.medias.map((m) => [m.id_media, m])))).catch(() => {});
    studioAPI.disponibiliteIa().then(setDispo).catch(() => setDispo(null));
  }, [charger]);

  const enGeneration = quiz?.generation?.statut === 'en_cours';
  useEffect(() => {
    if (!enGeneration) return undefined;
    const minuterie = setInterval(charger, 2500);
    return () => clearInterval(minuterie);
  }, [enGeneration, charger]);

  useEffect(() => {
    if (apercu && !large) fermerApercu.current?.focus();
  }, [apercu, large]);

  const questions = quiz?.questions ?? [];
  const etiquettes = quiz?.etiquettes ?? [];
  const aRelire = useMemo(() => (quiz?.questions ?? []).filter((q) => q.a_relire).length, [quiz]);
  const note = (quiz?.nature ?? 'quiz') !== 'questionnaire';

  const imprimer = () => {
    const ok = ouvrirFeuille(quiz, {
      langue: (i18n.language || 'fr').slice(0, 2),
      nom: t('studio.editeur.feuille.nom'),
      vrai: t('studio.editeur.feuille.vrai'),
      faux: t('studio.editeur.feuille.faux'),
      nombre: (count) => t('studio.editeur.feuille.nombre', { count }),
      ligne: t('studio.editeur.feuille.ligne'),
      ordre: t('studio.editeur.feuille.ordre'),
      associer: t('studio.editeur.feuille.associer'),
      image: t('studio.editeur.feuille.image'),
      media: t('studio.editeur.feuille.media'),
      points: (points) => t('studio.editeur.feuille.points', { points }),
    });
    if (!ok) toastRef.current.warning(t('studio.editeur.feuille.bloque'));
  };

  const partir = () => {
    if (sale) setQuitter(true);
    else navigate('/studio-quiz');
  };

  const basculerApercu = () => {
    setApercu((v) => {
      const suivant = !v;
      if (!suivant) requestAnimationFrame(() => boutonApercu.current?.focus());
      return suivant;
    });
  };

  if (erreur) {
    return (
      <DashboardLayout>
        <Alert severity={ferme ? 'warning' : 'error'} action={<Button onClick={() => navigate('/studio-quiz')}>{t('studio.editeur.retour')}</Button>}>
          {ferme ? t('studio.editeur.questionnairesFermes') : erreur}
        </Alert>
      </DashboardLayout>
    );
  }
  if (!quiz) {
    return (
      <DashboardLayout>
        <CircularProgress aria-label={t('common.loading')} />
      </DashboardLayout>
    );
  }

  const montrerApercu = apercu && onglet === 'questions';
  const fermerDansLaBarre = apercu && large;
  return (
    <DashboardLayout>
      <Box sx={{ pb: { xs: 'calc(64px + env(safe-area-inset-bottom, 0px))', md: 0 } }}>
      <Button startIcon={<ArrowBack />} onClick={partir} sx={{ mb: 1, minHeight: 44 }}>
        {t('studio.editeur.retourBanque')}
      </Button>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }} sx={{ mb: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h1" component="h1" dir="auto" sx={{ overflowWrap: 'anywhere' }}>
            {quiz.titre}
          </Typography>
          <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mt: 0.75 }}>
            <Chip size="small" label={note ? t('studio.banque.natureQuiz') : t('studio.banque.natureQuestionnaire')} />
            {note && (
              <Typography variant="body2" color="text.secondary">
                {t('studio.editeur.total', { questions: questions.length, points: questions.reduce((s, q) => s + (Number(q.points) || 0), 0) })}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary" role="status">
              {sale ? t('studio.question.modifiee') : t('studio.editeur.modificationsGardees')}
            </Typography>
            {etiquettes.map((e) => (
              <Chip key={e} size="small" label={e} sx={{ bgcolor: 'action.hover' }} />
            ))}
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {note && (
            <Button variant="outlined" startIcon={<Print />} onClick={imprimer} disabled={!questions.length || enGeneration} title={t('studio.editeur.feuille.aide')} sx={{ minHeight: 44 }}>
              {t('studio.editeur.feuille.imprimer')}
            </Button>
          )}
          <Button
            ref={boutonApercu}
            variant="outlined"
            color="primary"
            aria-pressed={apercu}
            onClick={basculerApercu}
            disabled={!questions.length || enGeneration}
            sx={{ minHeight: 44, ...(apercu ? { borderWidth: 2, fontWeight: 700 } : {}) }}
          >
            {fermerDansLaBarre ? t('studio.editeur.fermerApercu') : t('studio.editeur.apercu')}
          </Button>
          <Button variant="outlined" onClick={() => setParams({ onglet: 'passations' }, { replace: true })} sx={{ minHeight: 44 }}>
            {note ? t('studio.editeur.onglets.passations') : t('questionnaires.passations.onglet')}
          </Button>
          <Button variant="contained" startIcon={<Send />} onClick={() => setOuvrir(true)} disabled={!questions.length || (note && aRelire > 0) || enGeneration} sx={{ minHeight: 44 }}>
            {note ? t('studio.editeur.ouvrir') : t('questionnaires.ouvrir.action')}
          </Button>
        </Stack>
      </Stack>

      {enGeneration && (
        <Alert severity="info" icon={false} sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            {t('studio.editeur.generationEnCours')}
          </Typography>
          <LinearProgress />
        </Alert>
      )}
      {quiz.generation?.statut === 'erreur' && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {quiz.generation.erreur}
        </Alert>
      )}
      {aRelire > 0 && note && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t('studio.editeur.aRelireBandeau', { count: aRelire })}
        </Alert>
      )}

      <Tabs value={onglet === 'passations' ? false : onglet} onChange={(_, v) => setParams({ onglet: v }, { replace: true })} variant="scrollable" sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        {['questions', 'reglages'].map((o) => (
          <Tab key={o} value={o} label={t(`studio.editeur.onglets.${o}`)} />
        ))}
      </Tabs>

      {onglet === 'questions' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: montrerApercu && large ? 'minmax(0, 1fr) minmax(280px, 380px)' : '1fr' }, gap: 2, alignItems: 'start' }}>
          {montrerApercu && !large && (
            <ApercuEditeur quiz={quiz} medias={medias} enAttente={sale} onFermer={basculerApercu} fermerRef={fermerApercu} />
          )}
          <ListeQuestions quiz={quiz} medias={medias} dispo={dispo} onQuiz={setQuiz} onMediaMaj={(m) => setMedias((x) => ({ ...x, [m.id_media]: m }))} onSale={setSale} onGenerer={() => setGenerer(true)} iaDisponible={note && Boolean(dispo?.texte)} />
          {montrerApercu && large && <ApercuEditeur quiz={quiz} medias={medias} enAttente={sale} />}
        </Box>
      )}
      {onglet === 'reglages' && <OngletReglages key={quiz.modifie_le} quiz={quiz} onModifie={setQuiz} />}
      {onglet === 'passations' && (note ? <OngletPassations quiz={quiz} rafraichir={rafraichir} /> : <PassationsQuestionnaire quiz={quiz} rafraichir={rafraichir} />)}

      <GenererIaDialog ouvert={generer} onFermer={() => setGenerer(false)} idQuestionnaire={quiz.id_questionnaire} onLancee={() => { setGenerer(false); toast.info(t('studio.ia.lance')); charger(); }} />
      {note ? (
        <OuvrirPassationDialog ouvert={ouvrir} onFermer={() => setOuvrir(false)} quiz={quiz} onOuverte={() => setRafraichir((n) => n + 1)} />
      ) : (
        ouvrir && <OuvrirQuestionnaireDialog onFermer={() => setOuvrir(false)} quiz={quiz} onOuverte={() => setRafraichir((n) => n + 1)} />
      )}
      <ConfirmDialog
        open={quitter}
        title={t('studio.editeur.quitterTitre')}
        message={t('studio.editeur.quitterTexte')}
        confirmLabel={t('studio.editeur.quitter')}
        cancelLabel={t('studio.editeur.rester')}
        confirmColor="primary"
        onCancel={() => setQuitter(false)}
        onConfirm={() => navigate('/studio-quiz')}
      />
      </Box>
    </DashboardLayout>
  );
}
