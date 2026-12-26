import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Chip, List, ListItemButton, ListItemText, Paper, Typography } from '@mui/material';
import { questionnaireAPI } from '../../services/studioApi';
import { localeEcran } from '../../utils/dates';

/** Le fond d'une ligne suit les coins du cadre ; son contour de focus passe à l'intérieur, sinon le cadre le couperait. */
const LIGNE = {
  gap: 2,
  minHeight: 56,
  borderRadius: 0,
  '&:first-of-type': { borderTopLeftRadius: 'inherit', borderTopRightRadius: 'inherit' },
  '&:last-of-type': { borderBottomLeftRadius: 'inherit', borderBottomRightRadius: 'inherit' },
  '&:focus-visible': { outlineOffset: -3 },
};

/**
 * « À remplir » (QJE-14c) : questionnaires ouverts des classes de l'étudiant, sur la page Quiz et dans
 * l'espace de la classe (`idCours`). Rien ne s'affiche s'il n'y en a pas ou si l'école les a fermés :
 * une panne de cette liste ne doit pas gêner le reste de la page.
 */
export default function ARemplir({ idCours }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [questionnaires, setQuestionnaires] = useState([]);

  useEffect(() => {
    let actif = true;
    questionnaireAPI
      .aRemplir(idCours)
      .then((r) => actif && setQuestionnaires(r.questionnaires))
      .catch(() => actif && setQuestionnaires([]));
    return () => {
      actif = false;
    };
  }, [idCours]);

  if (!questionnaires.length) return null;
  const date = (jour) => new Date(`${jour}T12:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short' });
  const action = (q) => (!q.a_repondu ? 'remplir' : q.modifiable ? 'modifier' : 'dejaRempli');
  return (
    <Box component="section" aria-labelledby="a-remplir" sx={{ mb: idCours ? 3 : 0 }}>
      <Typography id="a-remplir" variant="h6" component="h2" sx={{ mb: 1 }}>
        {t('questionnaires.aRemplir')}
      </Typography>
      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <List disablePadding sx={{ borderRadius: 'inherit' }}>
          {questionnaires.map((q, i) => (
            <ListItemButton key={q.id_session} divider={i < questionnaires.length - 1} onClick={() => navigate(`/quiz/questionnaire/${q.id_session}`)} sx={LIGNE}>
              <ListItemText
                primary={q.titre}
                secondary={[idCours ? null : q.cours?.nom_cours, t(q.anonyme ? 'questionnaires.anonyme' : 'questionnaires.nominatif'), t('questionnaires.jusquau', { date: date(q.close_le) })].filter(Boolean).join(' · ')}
                primaryTypographyProps={{ fontWeight: 600, dir: 'auto', sx: { overflowWrap: 'anywhere' } }}
              />
              <Chip size="small" color={q.a_repondu ? 'default' : 'primary'} variant={q.a_repondu ? 'outlined' : 'filled'} label={t(`questionnaires.${action(q)}`)} />
            </ListItemButton>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
