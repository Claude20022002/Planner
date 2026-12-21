import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import CommandeDeplacement from './CommandeDeplacement';
import ConfirmDialog from '../../common/ConfirmDialog';

/**
 * En-tête d'une section : titre, description, suite, déplacement, édition.
 * La première section nomme le bloc existant ; les suivantes s'ajoutent vides à la fin.
 */
export default function SectionEditeur({
  section,
  sections,
  nature,
  premiere,
  questionsAvant,
  destinations,
  onDestination,
  onAlt,
  onGlisserDebut,
  onGlisserFin,
  onCreer,
  onModifier,
  onSupprimer,
  enfants,
}) {
  const { t } = useTranslation();
  const [dialogue, setDialogue] = useState(false);
  const [edition, setEdition] = useState(false);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [supprimer, setSupprimer] = useState(false);
  const plusLoin = (sections ?? []).filter((s) => s.ordre > (section?.ordre ?? -1));

  const ouvrirCreation = () => {
    setTitre('');
    setDescription('');
    setDialogue(true);
  };

  if (!section) {
    return (
      <Box>
        <Button startIcon={<Add />} onClick={ouvrirCreation} sx={{ minHeight: 44 }}>
          {t('studio.editeur.ajouterSection')}
        </Button>
        <Dialog open={dialogue} onClose={() => setDialogue(false)} maxWidth="sm" fullWidth>
          <DialogTitle>{t('studio.editeur.ajouterSection')}</DialogTitle>
          <DialogContent sx={{ pt: '8px !important', display: 'grid', gap: 2 }}>
            {premiere && (
              <Alert severity="info" role="status">
                {t('studio.editeur.premiereSectionConsequence', { count: questionsAvant })}
              </Alert>
            )}
            <TextField label={t('studio.editeur.titreSection')} value={titre} onChange={(e) => setTitre(e.target.value)} inputProps={{ maxLength: 200 }} autoFocus fullWidth />
            <TextField label={t('studio.editeur.descriptionSection')} value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={2} fullWidth />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogue(false)}>{t('common.cancel')}</Button>
            <Button
              variant="contained"
              disabled={!titre.trim()}
              onClick={() => {
                setDialogue(false);
                onCreer({ titre: titre.trim(), description: description.trim() });
              }}
            >
              {t('studio.editeur.creerSection')}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  return (
    <Box
      component="section"
      aria-labelledby={`section-${section.id_section}`}
      onDragOver={(e) => e.preventDefault()}
      sx={{ display: 'grid', gap: 1.5 }}
    >
      <Stack direction="row" spacing={1} alignItems="flex-start" flexWrap="wrap" useFlexGap>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography id={`section-${section.id_section}`} variant="h2" component="h2" dir="auto" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
            {section.titre}
          </Typography>
          {section.description && (
            <Typography variant="body2" color="text.secondary" dir="auto">
              {section.description}
            </Typography>
          )}
        </Box>
        <CommandeDeplacement
          nom={section.titre}
          destinations={destinations}
          onDestination={onDestination}
          onAlt={onAlt}
          onGlisserDebut={onGlisserDebut}
          onGlisserFin={onGlisserFin}
        />
        <Button onClick={() => { setTitre(section.titre); setDescription(section.description ?? ''); setEdition(true); }} sx={{ minHeight: 44 }}>
          {t('studio.editeur.editerSection')}
        </Button>
        <IconButton onClick={() => setSupprimer(true)} aria-label={`${t('studio.editeur.supprimerSection')} : ${section.titre}`} sx={{ minWidth: 44, minHeight: 44 }}>
          <Delete />
        </IconButton>
      </Stack>
      {enfants}
      {nature === 'questionnaire' && (
        <TextField
          select
          size="small"
          label={t('studio.editeur.finSection')}
          value={section.suite === 'section' ? `section:${section.id_section_suite}` : section.suite || 'suivante'}
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'suivante' || v === 'envoi') onModifier({ suite: v, id_section_suite: null });
            else onModifier({ suite: 'section', id_section_suite: Number(v.slice(8)) });
          }}
          sx={{ maxWidth: 360 }}
        >
          <MenuItem value="suivante">{t('studio.editeur.suiteSuivante')}</MenuItem>
          {plusLoin.map((s) => (
            <MenuItem key={s.id_section} value={`section:${s.id_section}`}>
              {s.titre}
            </MenuItem>
          ))}
          <MenuItem value="envoi">{t('studio.question.envoi')}</MenuItem>
        </TextField>
      )}
      <Dialog open={edition} onClose={() => setEdition(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('studio.editeur.editerSection')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important', display: 'grid', gap: 2 }}>
          <TextField label={t('studio.editeur.titreSection')} value={titre} onChange={(e) => setTitre(e.target.value)} inputProps={{ maxLength: 200 }} fullWidth />
          <TextField label={t('studio.editeur.descriptionSection')} value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={2} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEdition(false)}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            disabled={!titre.trim()}
            onClick={() => {
              setEdition(false);
              onModifier({ titre: titre.trim(), description: description.trim() });
            }}
          >
            {t('studio.question.enregistrer')}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={supprimer}
        title={t('studio.editeur.supprimerSection')}
        message={t('studio.editeur.supprimerSectionConsequence', { titre: section.titre })}
        confirmLabel={t('common.delete')}
        onCancel={() => setSupprimer(false)}
        onConfirm={() => {
          setSupprimer(false);
          onSupprimer();
        }}
      />
    </Box>
  );
}
