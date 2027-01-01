import { useTranslation } from 'react-i18next';
import { FormControl, FormControlLabel, FormLabel, MenuItem, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import ReponseQuestion from './ReponseQuestion';
import { vueEtudiant } from '../../../../../shared/quiz/studio/vueEtudiant.js';

/**
 * Zone de réponse d'une question de questionnaire non noté : liste, échelle et grille lui sont propres,
 * les autres types reprennent les champs du quiz. Sert à l'étudiant (QJE-14c) et à l'aperçu de l'éditeur.
 */

function ReponseListe({ question, valeur, onChange }) {
  const { t } = useTranslation();
  return (
    <TextField select fullWidth label={t('studio.joueur.saisie')} value={valeur ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      {(question.donnees?.options ?? []).map((o) => (
        <MenuItem key={o.id} value={o.id}>
          {o.texte}
        </MenuItem>
      ))}
    </TextField>
  );
}

function ReponseEchelle({ question, valeur, onChange }) {
  const d = question.donnees ?? {};
  const min = Number(d.minimum ?? 1);
  const max = Number(d.maximum ?? 5);
  const notes = Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i);
  return (
    <FormControl>
      <RadioGroup row aria-label={question.enonce} value={valeur ?? ''} onChange={(e) => onChange(Number(e.target.value))} sx={{ gap: 0.5 }}>
        {notes.map((n) => (
          <FormControlLabel key={n} value={n} control={<Radio />} label={String(n)} sx={{ minHeight: 44, mx: 0 }} />
        ))}
      </RadioGroup>
      <Stack direction="row" justifyContent="space-between" spacing={2}>
        <Typography variant="caption" color="text.secondary" dir="auto">
          {d.libelle_min || ''}
        </Typography>
        <Typography variant="caption" color="text.secondary" dir="auto">
          {d.libelle_max || ''}
        </Typography>
      </Stack>
    </FormControl>
  );
}

function ReponseGrille({ question, valeur, onChange }) {
  const d = question.donnees ?? {};
  const actuel = valeur && typeof valeur === 'object' ? valeur : {};
  return (
    <Stack spacing={1.5}>
      {(d.lignes ?? []).map((ligne) => {
        const id = `grille-${question.id_question}-${ligne.id}`;
        return (
          <FormControl key={ligne.id}>
            <FormLabel id={id} sx={{ mb: 0.5 }} dir="auto">
              {ligne.texte}
            </FormLabel>
            <RadioGroup row aria-labelledby={id} value={actuel[ligne.id] ?? ''} onChange={(e) => onChange({ ...actuel, [ligne.id]: e.target.value })} sx={{ columnGap: 1 }}>
              {(d.colonnes ?? []).map((col) => (
                <FormControlLabel key={col.id} value={col.id} control={<Radio />} label={col.texte} sx={{ minHeight: 44, mx: 0 }} />
              ))}
            </RadioGroup>
          </FormControl>
        );
      })}
    </Stack>
  );
}

const PROPRES = { liste_deroulante: ReponseListe, echelle_lineaire: ReponseEchelle, grille_choix: ReponseGrille };

export default function ReponsesQuestionnaire({ question, valeur, onChange, srcMedia = null }) {
  const Champ = PROPRES[question.type];
  if (Champ) return <Champ question={question} valeur={valeur} onChange={onChange} />;
  return <ReponseQuestion question={vueEtudiant(question)} valeur={valeur} onChange={onChange} srcMedia={srcMedia} />;
}
