import { useTranslation } from 'react-i18next';
import { Box, Button, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Add, Close } from '@mui/icons-material';
import { idLibre } from '../outils';

/** Champs d'un questionnaire non noté : liste, échelle linéaire, grille à choix, saisie sans barème. */

const LIGNES = { min: 2, max: 10 };
const COLONNES = { min: 2, max: 8 };

export function ChampsListe({ question, maj }) {
  const { t } = useTranslation();
  const d = question.donnees;
  const options = d.options ?? [];
  const changer = (id, texte) => maj({ ...d, options: options.map((o) => (o.id === id ? { ...o, texte } : o)) });
  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {t('studio.question.options')}
      </Typography>
      <Stack spacing={1}>
        {options.map((o, i) => (
          <Stack key={o.id} direction="row" spacing={1} alignItems="center">
            <TextField fullWidth size="small" value={o.texte} onChange={(e) => changer(o.id, e.target.value)} label={t('studio.question.option', { n: i + 1 })} inputProps={{ maxLength: 300 }} />
            <IconButton onClick={() => maj({ ...d, options: options.filter((x) => x.id !== o.id) })} disabled={options.length <= 2} aria-label={`${t('studio.question.retirer')} ${i + 1}`}>
              <Close />
            </IconButton>
          </Stack>
        ))}
      </Stack>
      <Button startIcon={<Add />} onClick={() => maj({ ...d, options: [...options, { id: idLibre(options, 'o'), texte: '' }] })} disabled={options.length >= 8} sx={{ mt: 1 }}>
        {t('studio.question.ajouterOption')}
      </Button>
    </Box>
  );
}

export function ChampsEchelle({ question, maj }) {
  const { t } = useTranslation();
  const d = question.donnees;
  const n = (v) => (v === '' ? '' : Number(v));
  return (
    <Stack spacing={1.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <TextField type="number" label={t('studio.question.echelleMin')} value={d.minimum ?? 1} onChange={(e) => maj({ ...d, minimum: n(e.target.value) })} inputProps={{ min: 0, max: 10, step: 1 }} />
        <TextField type="number" label={t('studio.question.echelleMax')} value={d.maximum ?? 5} onChange={(e) => maj({ ...d, maximum: n(e.target.value) })} inputProps={{ min: 0, max: 10, step: 1 }} />
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <TextField label={t('studio.question.libelleMin')} value={d.libelle_min ?? ''} onChange={(e) => maj({ ...d, libelle_min: e.target.value })} inputProps={{ maxLength: 40 }} fullWidth />
        <TextField label={t('studio.question.libelleMax')} value={d.libelle_max ?? ''} onChange={(e) => maj({ ...d, libelle_max: e.target.value })} inputProps={{ maxLength: 40 }} fullWidth />
      </Stack>
    </Stack>
  );
}

function ListeElements({ titre, liste, prefixe, min, max, onChange, label }) {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {titre}
      </Typography>
      <Stack spacing={1}>
        {liste.map((el, i) => (
          <Stack key={el.id} direction="row" spacing={1} alignItems="center">
            <TextField fullWidth size="small" value={el.texte} onChange={(e) => onChange(liste.map((x) => (x.id === el.id ? { ...x, texte: e.target.value } : x)))} label={label(i)} inputProps={{ maxLength: 300 }} />
            <IconButton onClick={() => onChange(liste.filter((x) => x.id !== el.id))} disabled={liste.length <= min} aria-label={`${t('studio.question.retirer')} ${i + 1}`}>
              <Close />
            </IconButton>
          </Stack>
        ))}
      </Stack>
      <Button startIcon={<Add />} onClick={() => onChange([...liste, { id: idLibre(liste, prefixe), texte: '' }])} disabled={liste.length >= max} sx={{ mt: 1 }}>
        {t('studio.question.ajouter')}
      </Button>
    </Box>
  );
}

export function ChampsGrille({ question, maj }) {
  const { t } = useTranslation();
  const d = question.donnees;
  return (
    <Stack spacing={2}>
      <ListeElements titre={t('studio.question.lignes')} liste={d.lignes ?? []} prefixe="l" min={LIGNES.min} max={LIGNES.max} onChange={(lignes) => maj({ ...d, lignes })} label={(i) => t('studio.question.ligne', { n: i + 1 })} />
      <ListeElements titre={t('studio.question.colonnes')} liste={d.colonnes ?? []} prefixe="c" min={COLONNES.min} max={COLONNES.max} onChange={(colonnes) => maj({ ...d, colonnes })} label={(i) => t('studio.question.colonne', { n: i + 1 })} />
      <Typography variant="caption" color="text.secondary">
        {t('studio.question.grilleAide')}
      </Typography>
    </Stack>
  );
}

export function ChampsSaisieQuestionnaire({ question, maj }) {
  const { t } = useTranslation();
  const d = question.donnees ?? {};
  if (question.type === 'numerique') {
    return <TextField label={t('studio.question.unite')} value={d.unite ?? ''} onChange={(e) => maj({ ...d, unite: e.target.value })} inputProps={{ maxLength: 20 }} sx={{ maxWidth: 240 }} />;
  }
  if (question.type === 'reponse_libre') {
    return <TextField type="number" label={t('studio.question.longueurMax')} value={d.longueur_max ?? 1500} onChange={(e) => maj({ ...d, longueur_max: Number(e.target.value) })} inputProps={{ min: 50, max: 5000, step: 50 }} sx={{ maxWidth: 240 }} />;
  }
  return (
    <Typography variant="body2" color="text.secondary">
      {t('studio.question.saisieLibre')}
    </Typography>
  );
}

/** Saut d'une option : suite de la section, une section plus loin, ou l'envoi. */
export function ChampsSauts({ question, sections, majSauts }) {
  const { t } = useTranslation();
  const options = question.donnees?.options ?? [];
  const plusLoin = (sections ?? []).filter((s) => {
    const ici = (sections ?? []).find((x) => x.id_section === question.id_section);
    return ici ? s.ordre > ici.ordre : false;
  });
  const valeurDe = (id) => {
    const saut = question.sauts?.[id];
    if (!saut) return '';
    if (saut.vers === 'envoi') return 'envoi';
    if (saut.vers === 'section') return `section:${saut.id_section}`;
    return '';
  };
  const changer = (id, valeur) => {
    const suivants = { ...(question.sauts ?? {}) };
    if (!valeur) delete suivants[id];
    else if (valeur === 'envoi') suivants[id] = { vers: 'envoi' };
    else suivants[id] = { vers: 'section', id_section: Number(valeur.slice(8)) };
    majSauts(suivants);
  };
  if (!options.length) return null;
  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {t('studio.question.selonReponse')}
      </Typography>
      <Stack spacing={1}>
        {options.map((o) => (
          <TextField key={o.id} select size="small" label={o.texte || t('studio.question.optionSansTexte')} value={valeurDe(o.id)} onChange={(e) => changer(o.id, e.target.value)} fullWidth>
            <MenuItem value="">{t('studio.question.suiteSection')}</MenuItem>
            {plusLoin.map((s) => (
              <MenuItem key={s.id_section} value={`section:${s.id_section}`}>
                {s.titre}
              </MenuItem>
            ))}
            <MenuItem value="envoi">{t('studio.question.envoi')}</MenuItem>
          </TextField>
        ))}
      </Stack>
    </Box>
  );
}
