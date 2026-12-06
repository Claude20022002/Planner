// Liste des fils de la classe, filtres et pagination par curseur.
import { useCallback, useState } from 'react';
import { Box, Button, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { hauteurAction, useLecture } from './lecture';
import { EtatLecture, TexteSaisi } from './EtatsLecture';

const fusionner = (avant, page) => ({
  ...page, fils: [...new Map([...avant.fils, ...page.fils].map((fil) => [fil.id_question, fil])).values()],
});

const filtres = ['tous', 'sans_reponse', 'avec_reponse'];

export function OptionsQuestions({ nom, valeurs, valeur, onChange }) {
  const { t } = useTranslation();
  return (
    <FormControl component="fieldset">
      <FormLabel component="legend">{t(`questionsClasse.${nom}`)}</FormLabel>
      <RadioGroup row value={valeur} onChange={(_, v) => onChange(v)} sx={{ gap: 1 }}>
        {valeurs.map((option) => (
          <FormControlLabel key={option} value={option} label={t(`questionsClasse.${option}`)}
            control={<Radio />} sx={{ margin: 0, minBlockSize: 44 }} />
        ))}
      </RadioGroup>
    </FormControl>
  );
}

export default function ListeQuestions({ api, cachee, onOuvrir, onPoser, referenceListe, revision, peutPublier }) {
  const { t } = useTranslation();
  const [filtre, setFiltre] = useState('tous');
  const charger = useCallback(
    (signal, curseur) => api.fils({ filtre: filtre === 'tous' ? undefined : filtre, curseur }, signal),
    [api, filtre],
  );
  const cle = `${filtre}:${revision}`;

  return (
    <Box hidden={cachee}>
      <Stack spacing={2}>
        {peutPublier && <Button ref={referenceListe} sx={{ ...hauteurAction, alignSelf: 'start' }} variant="contained" onClick={onPoser}>
          {t('questionsClasse.poser')}
        </Button>}
        <OptionsQuestions nom="filtres" valeurs={filtres} valeur={filtre} onChange={setFiltre} />
        <PageQuestions key={cle} charger={charger} filtre={filtre} onOuvrir={onOuvrir} />
      </Stack>
    </Box>
  );
}

function PageQuestions({ charger, filtre, onOuvrir }) {
  const { t } = useTranslation();
  const lecture = useLecture(charger, fusionner);
  const { donnees } = lecture;
  return (
    <Stack spacing={1}>
      <EtatLecture lecture={lecture} />
      {!lecture.attente && !lecture.erreur && donnees?.fils.length === 0 && (
        <Typography role="status">{t(`questionsClasse.${filtre === 'tous' ? 'aucuneQuestion' : 'aucunResultat'}`)}</Typography>
      )}
      {!!donnees?.fils.length && (
        <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none', borderBlockStart: 1, borderColor: 'divider' }}>
          {donnees.fils.map((fil) => (
            <Box component="li" key={fil.id_question} sx={{ borderBlockEnd: 1, borderColor: 'divider' }}>
              <Button fullWidth onClick={(e) => onOuvrir(fil.id_question, e.currentTarget)} sx={{
                ...hauteurAction, py: 1, alignItems: 'flex-start', flexDirection: 'column', textAlign: 'start',
              }}>
                <TexteSaisi component="span" fontWeight={600}>{fil.titre}</TexteSaisi>
                <Typography component="span" variant="body2" color="text.secondary">
                  {t(`questionsClasse.${fil.etat}`)}
                </Typography>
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
