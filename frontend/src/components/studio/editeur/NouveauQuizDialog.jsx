import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Autocomplete, Box, Button, ButtonBase, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { AutoAwesome, EditNote, FileUpload, Quiz as IconeQuiz } from '@mui/icons-material';
import { studioAPI } from '../../../services/studioApi';

/**
 * Nouveau quiz : si les questionnaires sont ouverts, d'abord le choix de nature.
 * Le quiz noté garde les trois départs (zéro, IA, import). Le questionnaire demande le titre
 * et montre le rappel avant « Créer ». Capacité inconnue ou fermée : le dialogue noté seul.
 */

function Choix({ icone, titre, aide, onClick, desactive }) {
  return (
    <ButtonBase
      onClick={onClick}
      disabled={desactive}
      sx={{ width: '100%', p: 2, gap: 2, justifyContent: 'flex-start', textAlign: 'start', border: 1, borderColor: 'divider', borderRadius: 2, opacity: desactive ? 0.5 : 1, '&:hover, &.Mui-focusVisible': { borderColor: 'primary.main', bgcolor: 'action.hover' } }}
    >
      <Box sx={{ width: 44, height: 44, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: 'action.selected', color: 'primary.main', flex: '0 0 44px' }}>{icone}</Box>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{titre}</Typography>
        <Typography variant="body2" color="text.secondary">
          {aide}
        </Typography>
      </Box>
    </ButtonBase>
  );
}

export function ChampEtiquettes({ valeur, onChange, suggestions = [] }) {
  const { t } = useTranslation();
  return (
    <Autocomplete
      multiple
      freeSolo
      options={suggestions}
      value={valeur}
      onChange={(_, v) => onChange([...new Set(v.map((x) => String(x).trim()).filter(Boolean))].slice(0, 8))}
      renderTags={(liste, props) => liste.map((e, i) => <Chip size="small" label={e} {...props({ index: i })} key={e} />)}
      renderInput={(params) => <TextField {...params} label={t('studio.nouveau.etiquettes')} helperText={t('studio.nouveau.etiquettesAide')} inputProps={{ ...params.inputProps, maxLength: 40 }} />}
    />
  );
}

export default function NouveauQuizDialog({ ouvert, onFermer, onCree, onGenerer, iaDisponible, suggestions, questionnairesOuverts = false }) {
  const { t } = useTranslation();
  const [etape, setEtape] = useState('choix');
  const [titre, setTitre] = useState('');
  const [etiquettes, setEtiquettes] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const champ = useRef(null);

  useEffect(() => {
    if (!ouvert) return;
    setEtape(questionnairesOuverts ? 'nature' : 'choix');
    setTitre('');
    setEtiquettes([]);
    setErreur(null);
  }, [ouvert, questionnairesOuverts]);

  const fermer = () => {
    setEtape(questionnairesOuverts ? 'nature' : 'choix');
    setTitre('');
    setEtiquettes([]);
    setErreur(null);
    onFermer();
  };

  const creer = async (nature) => {
    setEnvoi(true);
    try {
      const corps = nature === 'questionnaire' ? { titre, etiquettes, nature: 'questionnaire', anonyme: false } : { titre, etiquettes };
      const quiz = await studioAPI.creer(corps);
      fermer();
      onCree(quiz.id_questionnaire);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnvoi(false);
    }
  };

  const importer = async (fichier) => {
    if (!fichier) return;
    setErreur(null);
    try {
      const donnees = JSON.parse(await fichier.text());
      const quiz = await studioAPI.importer(donnees);
      fermer();
      onCree(quiz.id_questionnaire, 'importe');
    } catch (e) {
      setErreur(e instanceof SyntaxError ? t('studio.nouveau.importIllisible') : e.message);
    }
  };

  const premiere = etape === 'nature' || (etape === 'choix' && !questionnairesOuverts);
  const formulaire = etape === 'titre' || etape === 'questionnaire';
  const reculer = () => {
    setErreur(null);
    if (etape === 'titre') setEtape('choix');
    else if (etape === 'questionnaire' || (etape === 'choix' && questionnairesOuverts)) setEtape('nature');
    else fermer();
  };

  return (
    <Dialog open={ouvert} onClose={fermer} maxWidth="sm" fullWidth>
      <DialogTitle>
        {etape === 'nature' ? t('studio.nouveau.choixNature') : etape === 'questionnaire' ? t('studio.nouveau.titreQuestionnaire') : t('studio.nouveau.titre')}
      </DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>
        {erreur && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {erreur}
          </Alert>
        )}
        {etape === 'nature' && (
          <Stack spacing={1.5}>
            <Choix icone={<IconeQuiz />} titre={t('studio.nouveau.quizNote')} aide={t('studio.nouveau.quizNoteAide')} onClick={() => setEtape('choix')} />
            <Choix icone={<EditNote />} titre={t('studio.nouveau.questionnaire')} aide={t('studio.nouveau.questionnaireAide')} onClick={() => setEtape('questionnaire')} />
          </Stack>
        )}
        {etape === 'choix' && (
          <Stack spacing={1.5}>
            <Choix icone={<EditNote />} titre={t('studio.nouveau.zero')} aide={t('studio.nouveau.zeroAide')} onClick={() => setEtape('titre')} />
            <Choix icone={<AutoAwesome />} titre={t('studio.nouveau.ia')} aide={iaDisponible ? t('studio.nouveau.iaAide') : t('studio.nouveau.iaIndisponible')} onClick={() => { fermer(); onGenerer(); }} desactive={!iaDisponible} />
            <Choix icone={<FileUpload />} titre={t('studio.nouveau.importer')} aide={t('studio.nouveau.importerAide')} onClick={() => champ.current?.click()} />
            <input ref={champ} type="file" hidden accept="application/json,.json" onChange={(e) => importer(e.target.files?.[0])} />
          </Stack>
        )}
        {formulaire && (
          <Stack spacing={2} component="form" id="form-nouveau-quiz" onSubmit={(e) => { e.preventDefault(); creer(etape === 'questionnaire' ? 'questionnaire' : 'quiz'); }}>
            {etape === 'questionnaire' && <Typography variant="body2">{t('studio.nouveau.rappel')}</Typography>}
            <TextField label={t(etape === 'questionnaire' ? 'studio.nouveau.titreQuestionnaire' : 'studio.nouveau.titreQuiz')} value={titre} onChange={(e) => setTitre(e.target.value)} autoFocus required inputProps={{ maxLength: 200 }} />
            <ChampEtiquettes valeur={etiquettes} onChange={setEtiquettes} suggestions={suggestions} />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={premiere ? fermer : reculer}>{premiere ? t('common.cancel') : t('common.back')}</Button>
        {formulaire && (
          <Button type="submit" form="form-nouveau-quiz" variant="contained" disabled={!titre.trim() || envoi}>
            {t('studio.nouveau.creer')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
