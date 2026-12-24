import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, IconButton, Menu, MenuItem, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { AutoAwesome, CheckCircle, MoreVert, Save } from '@mui/icons-material';
import { validerQuestion } from '../../../../../shared/quiz/studio/types.js';
import { POLITIQUE_QJE14, validerSelonNature } from '../../../../../shared/quiz/studio/typesQuestionnaire.js';
import { studioAPI } from '../../../services/studioApi';
import { useToast } from '../../../contexts/ToastContext';
import ConfirmDialog from '../../common/ConfirmDialog';
import { IconeType } from '../typesQuestion';
import { questionInitiale, TYPES_A_SAUT, typesSelonNature } from '../outils';
import { ChampsChoix, ChampsVraiFaux } from './ChampsChoix';
import { ChampsCourte, ChampsLibre, ChampsNumerique, ChampsTrous } from './ChampsSaisie';
import { ChampsAssociation, ChampsOrdre, ChampsZone } from './ChampsInteractifs';
import { ChampsEchelle, ChampsGrille, ChampsListe, ChampsSaisieQuestionnaire, ChampsSauts } from './ChampsQuestionnaire';
import MediaEditeur from './MediaEditeur';

/**
 * Carte d'une question : énoncé, champs du type, média, obligatoire et sauts selon la nature.
 * Le brouillon peut être tenu par la liste (une carte ouverte à la fois). Ctrl/Cmd+S enregistre.
 */

const CHAMPS_QUIZ = { choix_unique: ChampsChoix, choix_multiple: ChampsChoix, vrai_faux: ChampsVraiFaux, reponse_courte: ChampsCourte, numerique: ChampsNumerique, texte_trous: ChampsTrous, association: ChampsAssociation, ordre: ChampsOrdre, zone_image: ChampsZone, reponse_libre: ChampsLibre };
const CHAMPS_QUEST = { choix_unique: ChampsChoix, choix_multiple: ChampsChoix, liste_deroulante: ChampsListe, echelle_lineaire: ChampsEchelle, grille_choix: ChampsGrille, numerique: ChampsSaisieQuestionnaire, reponse_courte: ChampsSaisieQuestionnaire, reponse_libre: ChampsSaisieQuestionnaire };

const vide = (liste) => (liste ?? []).map((x) => String(x ?? '').trim()).filter(Boolean);

const nettoyer = (q, nature) => {
  const d = { ...(q.donnees ?? {}) };
  if (d.acceptees) d.acceptees = vide(d.acceptees);
  if (d.distracteurs) d.distracteurs = vide(d.distracteurs);
  if (d.trous) d.trous = d.trous.map((tr) => ({ ...tr, acceptees: vide(tr.acceptees), ...(vide(tr.options).length ? { options: vide(tr.options) } : { options: undefined }) }));
  const base = { type: q.type, enonce: q.enonce, points: nature === 'questionnaire' ? 0 : q.points, explication: q.explication || null, id_media: q.id_media ?? null, extrait: q.extrait ?? null, duree_s: q.duree_s ?? null, donnees: d, id_section: q.id_section ?? null };
  if (nature === 'questionnaire') return { ...base, obligatoire: q.obligatoire === true, sauts: q.sauts ?? {} };
  return base;
};

export default function EditeurQuestion({ idQuestionnaire, question, numero, medias, onMediaMaj, onEnregistree, onSupprimee, onDupliquee, dispo, nature = 'quiz', anonyme = false, sections = [], brouillonExterne, onBrouillon, position, actif = true }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [interne, setInterne] = useState(question);
  const brouillon = brouillonExterne ?? interne;
  const setBrouillon = (maj) => {
    const suivant = typeof maj === 'function' ? maj(brouillon) : maj;
    if (onBrouillon) onBrouillon(suivant);
    else setInterne(suivant);
  };
  const [envoi, setEnvoi] = useState(false);
  const [menu, setMenu] = useState(null);
  const [supprimer, setSupprimer] = useState(false);
  const [illustrer, setIllustrer] = useState(null);
  const questionnaire = nature === 'questionnaire';

  useEffect(() => {
    if (!onBrouillon) setInterne(question);
  }, [question, onBrouillon]);

  const pret = useMemo(() => nettoyer(brouillon, nature), [brouillon, nature]);
  const modifiee = useMemo(() => JSON.stringify(pret) !== JSON.stringify(nettoyer(question, nature)), [pret, question, nature]);
  const verification = useMemo(() => (questionnaire ? validerSelonNature(pret, { nature, anonyme, politique: POLITIQUE_QJE14 }) : validerQuestion(pret)), [pret, questionnaire, nature, anonyme]);
  const media = brouillon.id_media ? medias[brouillon.id_media] : null;
  const Champs = (questionnaire ? CHAMPS_QUEST : CHAMPS_QUIZ)[brouillon.type];
  const nouvelle = !question.id_question;
  const types = typesSelonNature(nature, anonyme);

  const enregistrer = async () => {
    if (!verification.ok) return toast.error(verification.raison);
    setEnvoi(true);
    try {
      const corps = nouvelle ? { ...pret, ...(position !== undefined ? { position } : {}) } : pret;
      onEnregistree(nouvelle ? await studioAPI.ajouterQuestion(idQuestionnaire, corps) : await studioAPI.modifierQuestion(question.id_question, pret));
      toast.success(t('studio.question.enregistree'));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setEnvoi(false);
    }
  };

  useEffect(() => {
    if (!actif) return undefined;
    const clavier = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (modifiee || question.a_relire) enregistrer();
      }
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  });

  const action = async (fn, messageOk) => {
    setMenu(null);
    setEnvoi(true);
    try {
      const r = await fn();
      if (messageOk) toast.success(messageOk);
      return r;
    } catch (e) {
      toast.error(e.message);
      return null;
    } finally {
      setEnvoi(false);
    }
  };

  const changerType = (type) => {
    const modele = questionInitiale(type, nature);
    setBrouillon({ ...brouillon, type, donnees: modele.donnees, points: modele.points, sauts: {} });
  };

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <IconeType type={brouillon.type} color="primary" />
        <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
          {numero}. {t(`studio.types.${brouillon.type}.nom`)}
        </Typography>
        {question.a_relire && <Chip size="small" color="warning" label={t('studio.editeur.aRelire')} />}
        {question.origine === 'ia' && <Chip size="small" variant="outlined" icon={<AutoAwesome />} label={t('studio.question.origineIa')} />}
        <Box sx={{ flex: 1 }} />
        <TextField select size="small" label={t('studio.editeur.choisirType')} value={brouillon.type} onChange={(e) => changerType(e.target.value)} sx={{ minWidth: 180 }}>
          {types.map((type) => (
            <MenuItem key={type} value={type}>
              {t(`studio.types.${type}.nom`)}
            </MenuItem>
          ))}
        </TextField>
        {!nouvelle && (
          <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label={t('studio.banque.actions')} aria-haspopup="menu">
            <MoreVert />
          </IconButton>
        )}
      </Stack>

      <Stack spacing={2.5}>
        <TextField label={t('studio.question.enonce')} multiline minRows={2} value={brouillon.enonce} onChange={(e) => setBrouillon({ ...brouillon, enonce: e.target.value })} helperText={questionnaire ? t('studio.question.enonceQuestionnaire') : t('studio.question.enonceAide')} inputProps={{ maxLength: 1500 }} fullWidth />
        {questionnaire && (
          <FormControlLabel control={<Switch checked={brouillon.obligatoire === true} onChange={(e) => setBrouillon({ ...brouillon, obligatoire: e.target.checked })} />} label={t('studio.question.obligatoire')} />
        )}
        <MediaEditeur question={brouillon} media={media} dispo={dispo} onMediaMaj={onMediaMaj} onChanger={(champs) => setBrouillon({ ...brouillon, ...champs })} />
        {Champs && <Champs question={brouillon} maj={(donnees) => setBrouillon({ ...brouillon, donnees })} nature={nature} srcImage={media?.type === 'image' ? studioAPI.urlMedia(media.id_media) : null} />}
        {questionnaire && TYPES_A_SAUT.includes(brouillon.type) && sections.length > 0 && <ChampsSauts question={brouillon} sections={sections} majSauts={(sauts) => setBrouillon({ ...brouillon, sauts })} />}
        <Divider />
        {!questionnaire && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField type="number" label={t('studio.question.points')} value={brouillon.points} onChange={(e) => setBrouillon({ ...brouillon, points: e.target.value === '' ? '' : Number(e.target.value) })} inputProps={{ min: 0, max: 100, step: 0.5 }} sx={{ width: { sm: 120 } }} />
            <TextField type="number" label={t('studio.question.duree')} value={brouillon.duree_s ?? ''} onChange={(e) => setBrouillon({ ...brouillon, duree_s: e.target.value === '' ? null : Number(e.target.value) })} helperText={t('studio.question.dureeAide')} inputProps={{ min: 5, max: 120, step: 5 }} sx={{ width: { sm: 220 }, flexShrink: 0 }} />
            <TextField label={t('studio.question.explication')} multiline minRows={1} value={brouillon.explication ?? ''} onChange={(e) => setBrouillon({ ...brouillon, explication: e.target.value })} inputProps={{ maxLength: 1500 }} fullWidth />
          </Stack>
        )}
      </Stack>

      {!verification.ok && (modifiee || question.a_relire) && (
        <Alert severity="warning" sx={{ mt: 2 }} role="status">
          {verification.raison}
        </Alert>
      )}
      <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }} sx={{ mt: 3 }}>
        <Typography variant="caption" color={modifiee ? 'warning.main' : 'text.secondary'} sx={{ flex: 1 }} role="status">
          {modifiee ? t('studio.question.modifiee') : t('studio.question.raccourci')}
        </Typography>
        {question.a_relire && !modifiee && !questionnaire ? (
          <Button variant="contained" color="success" startIcon={<CheckCircle />} onClick={async () => { const r = await action(() => studioAPI.marquerRelue(question.id_question)); if (r) onEnregistree(r); }} disabled={envoi || !verification.ok}>
            {t('studio.question.valider')}
          </Button>
        ) : (
          <Button variant="contained" startIcon={<Save />} onClick={enregistrer} disabled={envoi || (!modifiee && !nouvelle)}>
            {question.a_relire ? t('studio.question.enregistrerRelire') : t('studio.question.enregistrer')}
          </Button>
        )}
      </Stack>

      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
        <MenuItem onClick={async () => { const r = await action(() => studioAPI.dupliquerQuestion(question.id_question)); if (r) onDupliquee(r); }}>{t('studio.question.dupliquer')}</MenuItem>
        {!questionnaire && dispo?.texte && brouillon.type !== 'zone_image' && (
          <MenuItem onClick={async () => { const r = await action(() => studioAPI.regenerer(question.id_question), t('studio.question.regeneree')); if (r) onEnregistree(r); }}>{t('studio.question.regenerer')}</MenuItem>
        )}
        {!questionnaire && dispo?.image && brouillon.type !== 'zone_image' && <MenuItem onClick={() => { setMenu(null); setIllustrer(''); }}>{t('studio.question.illustrer')}</MenuItem>}
        <MenuItem onClick={() => { setMenu(null); setSupprimer(true); }} sx={{ color: 'error.main' }}>{t('studio.question.supprimer')}</MenuItem>
      </Menu>
      <ConfirmDialog open={supprimer} title={t('studio.question.supprimer')} message={brouillon.enonce.slice(0, 160)} confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} onCancel={() => setSupprimer(false)} onConfirm={async () => { setSupprimer(false); const ok = await action(() => studioAPI.supprimerQuestion(question.id_question), t('studio.question.supprimee')); if (ok !== null) onSupprimee(question.id_question); }} />
      <Dialog open={illustrer !== null} onClose={() => setIllustrer(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('studio.question.illustrer')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <TextField fullWidth multiline minRows={2} label={t('studio.question.illustrerConsigne')} value={illustrer ?? ''} onChange={(e) => setIllustrer(e.target.value)} inputProps={{ maxLength: 600 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIllustrer(null)}>{t('common.cancel')}</Button>
          <Button variant="contained" startIcon={<AutoAwesome />} disabled={envoi} onClick={async () => { const consigne = illustrer; setIllustrer(null); const r = await action(() => studioAPI.illustrer(question.id_question, consigne), t('studio.question.illustree')); if (r) { onMediaMaj(r.media); onEnregistree(r.question); } }}>
            {t('studio.question.illustrer')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
