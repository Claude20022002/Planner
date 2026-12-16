// Consultation de l'équipe privée, formation par l'étudiant et correction par l'encadrant.
import { useCallback, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { projetsFiliere } from '../../services/api';
import EditeurEquipe from './EditeurEquipe';
import EtatLecture from './EtatLecture';
import { cible } from './modeleLivrables';
import { dateCivile, nomEncadrant } from './modeleProjet';
import useLecture from './useLecture';

export function MembresEquipe({ equipe }) {
  const { t } = useTranslation();
  return <Box component="ul" sx={{ paddingInlineStart: 3, overflowWrap: 'anywhere' }}>
    {equipe.membres.map((membre) => <li key={membre.id_etudiant}>
      <bdi>{nomEncadrant(membre)}</bdi>{membre.id_etudiant === equipe.id_responsable && <> · {t('projetsFiliere.responsableEquipe')}</>}
    </li>)}
  </Box>;
}

export function MonEquipeProjet({ projet, surEquipe }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [edition, setEdition] = useState(false);
  const [statut, setStatut] = useState(false);
  const [derniereEquipe, setDerniereEquipe] = useState(null);
  const id = projet.id_projet;
  const { taille_equipe: taille, date_limite_equipes: date } = projet.livrables;
  const charger = useCallback((signal) => projetsFiliere.monEquipe(id, signal), [id]);
  const lecture = useLecture(charger);
  const equipe = lecture.donnees ? lecture.donnees.equipe : derniereEquipe;

  return <Stack spacing={1}>
    <Typography component="h4" variant="h6">{t('projetsFiliere.monEquipe')}</Typography>
    {date && <Typography>{t('projetsFiliere.formationJusqua', { date: dateCivile(date, i18n.language), nombre: taille })}</Typography>}
    {!lecture.donnees && <EtatLecture lecture={lecture} />}
    {equipe && <MembresEquipe equipe={equipe} />}
    {lecture.donnees && !equipe && <Typography>{t('projetsFiliere.etat_sans_equipe')}</Typography>}
    {lecture.donnees && !equipe && !lecture.donnees.peut_modifier && <Typography>{t('projetsFiliere.formationIndisponible')}</Typography>}
    {lecture.donnees?.peut_modifier && (edition
      ? <EditeurEquipe id={id} taille={taille} equipe={equipe} acteur={{ ...user, id_etudiant: user.id_user }} fermer={() => setEdition(false)}
        terminer={(resultat) => {
          setEdition(false);
          setStatut(true);
          setDerniereEquipe(resultat);
          surEquipe(resultat.id_equipe);
          lecture.relire();
        }} />
      : <Box><Button variant="outlined" sx={cible} onClick={() => { setEdition(true); setStatut(false); }}>{t(equipe
        ? 'projetsFiliere.modifierEquipe' : 'projetsFiliere.formerEquipe')}</Button></Box>)}
    <Box role="status">{statut && t('projetsFiliere.equipeEnregistree')}</Box>
  </Stack>;
}

export function EquipeSuivie({ projet, idEquipe, correction, fermer }) {
  const { t } = useTranslation();
  const id = projet.id_projet;
  const [editer, setEditer] = useState(false);
  const [corrigee, setCorrigee] = useState(null);
  const charger = useCallback((signal) => projetsFiliere.equipe(id, idEquipe, signal), [id, idEquipe]);
  const lecture = useLecture(charger);
  const equipe = corrigee ?? lecture.donnees;
  return <Stack spacing={1}>
    {equipe ? <MembresEquipe equipe={equipe} /> : <EtatLecture lecture={lecture} />}
    {correction && equipe && (editer
      ? <EditeurEquipe id={id} taille={projet.livrables.taille_equipe} equipe={equipe} fermer={() => setEditer(false)}
        terminer={(resultat) => { setCorrigee(resultat); setEditer(false); }} />
      : <Box><Button sx={cible} variant="outlined" onClick={() => setEditer(true)}>{t('projetsFiliere.corrigerEquipe')}</Button></Box>)}
    {corrigee && <Typography role="status">{t('projetsFiliere.equipeEnregistree')}</Typography>}
    {!editer && <Box><Button sx={cible} onClick={fermer}>{t('projetsFiliere.fermerEquipe')}</Button></Box>}
  </Stack>;
}
