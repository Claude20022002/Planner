/**
 * Entrées des questions de la classe dans le Flux (COU-04, COU-16) : une par classe où l'école les a ouvertes. Le
 * panneau ouvert est celui de la classe de l'adresse, qui garde aussi le fil lu.
 */
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import EntreeQuestions from '../questionsClasse/EntreeQuestions';

export default function QuestionsDuCours({ cours, idGroupe, ouvertes, parametres, setParametres }) {
  const navigate = useNavigate();
  // Panneau ouvert : la classe de l'adresse seule, même absente de ma liste ; le serveur dit si elle est à moi
  const classes = ouvertes ? [cours.classes.find((c) => c.id_groupe === idGroupe) ?? { id_groupe: idGroupe }] : cours.classes.filter((c) => c.questions_actives);
  const changer = (c) => (c.id_groupe === idGroupe ? setParametres : (url, options) => navigate({ pathname: `/mes-cours/${cours.id_cours}/${c.id_groupe}`, search: `?${url}` }, options));
  return classes.map((c) => (
    <Box key={c.id_groupe}>
      {cours.classes.length > 1 && <Typography variant="body2" color="text.secondary">{c.nom_groupe}</Typography>}
      <EntreeQuestions idCours={cours.id_cours} idGroupe={c.id_groupe} groupe={c.nom_groupe} role="etudiant" parametres={parametres} setParametres={changer(c)} />
    </Box>
  ));
}
