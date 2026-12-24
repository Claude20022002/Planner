// Suivi paginé par jalon et état, avec attestation papier sur les rendus attendus.
import { useCallback, useState } from 'react';
import { Alert, Box, Button, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import { projetsFiliere } from '../../services/api';
import { ChampProjet } from './ChampsProjet';
import EtatLecture from './EtatLecture';
import { EquipeSuivie } from './EquipeProjet';
import { choixLivrables, cible, erreurLivrable, ETATS } from './modeleLivrables';
import { nomEncadrant } from './modeleProjet';
import PaginationLivrables from './PaginationLivrables';
import RenduConfirme from './RenduConfirme';
import useLecture from './useLecture';

function AttestationPapier({ id, jalon, cibleRemise, annuler, terminer }) {
  const { t } = useTranslation();
  const [date, setDate] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  const sauver = async (event) => {
    event.preventDefault();
    if (envoi) return;
    setErreur(null);
    setEnvoi(true);
    try {
      terminer(await projetsFiliere.attesterPapier(id, jalon, { ...cibleRemise, remis_le: date }));
    } catch (e) {
      setErreur(erreurLivrable(e, 'papier'));
    } finally {
      setEnvoi(false);
    }
  };
  return <Stack component="form" spacing={1} onSubmit={sauver}>
    <ChampProjet nom="dateRemisePapier" required type="date" value={date} disabled={envoi} bornes={{ max: aujourdhui() }}
      message={erreur === 'datePapierInvalide' ? erreur : null} onChange={(e) => { setDate(e.target.value); setErreur(null); }} />
    {erreur && erreur !== 'datePapierInvalide' && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
      <Button type="submit" variant="contained" sx={cible} disabled={envoi}>{t(envoi ? 'projetsFiliere.envoi' : 'projetsFiliere.attesterPapier')}</Button>
      <Button sx={cible} onClick={annuler} disabled={envoi}>{t('projetsFiliere.annuler')}</Button>
    </Stack>
  </Stack>;
}

function ResultatsSuivi({ projet, jalon, etat, annoncer }) {
  const { t } = useTranslation();
  const id = projet.id_projet;
  const [page, setPage] = useState(1);
  const [papier, setPapier] = useState(null);
  const [equipe, setEquipe] = useState(null);
  const charger = useCallback((signal) => projetsFiliere.rendus(id, jalon, etat ? { page, etat } : { page }, signal), [id, jalon, page, etat]);
  const lecture = useLecture(charger);
  const donnees = lecture.donnees;
  if (!donnees) return <EtatLecture lecture={lecture} />;
  const lignes = donnees.rendus ?? donnees.etudiants ?? donnees.equipes;
  const ouverts = projet.livrables.date_cloture >= aujourdhui();
  return <>
    <Typography role="status">{t('projetsFiliere.resultatsSuivi', { count: donnees.total })}</Typography>
    {lignes.length === 0 && <Typography role="status">{t(donnees.total ? 'projetsFiliere.pageVide' : etat
      ? 'projetsFiliere.aucunResultatSuivi' : 'projetsFiliere.aucunRendu')}</Typography>}
    <Stack component="ul" spacing={1} divider={<Divider component="li" aria-hidden="true" />} sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {lignes.map((ligne) => {
        const cle = ligne.id_rendu ?? ligne.id_equipe ?? ligne.id_etudiant;
        const groupe = ligne.id_equipe != null;
        const nom = groupe ? t('projetsFiliere.numeroEquipe', { id: ligne.id_equipe })
          : nomEncadrant(ligne.deposant ?? ligne) || t('projetsFiliere.numeroEtudiant', { id: ligne.id_etudiant });
        const attestant = nomEncadrant(ligne.attestant);
        return <Stack component="li" spacing={1} key={cle} sx={{ overflowWrap: 'anywhere' }}>
          <Typography><bdi>{nom}</bdi>{' · '}{t(`projetsFiliere.etat_${ligne.etat ?? etat}`)}</Typography>
          {ligne.id_rendu && <RenduConfirme id={id} jalon={jalon} rendu={ligne} />}
          {attestant && <Typography>{t('projetsFiliere.attestePar')}{' '}<bdi>{attestant}</bdi></Typography>}
          {groupe && (equipe === cle
            ? <EquipeSuivie key={ligne.id_equipe} projet={projet} idEquipe={ligne.id_equipe}
              correction={ouverts && etat === 'a_rendre' && projet.livrables.capacites.corriger_equipes} fermer={() => setEquipe(null)} />
            : <Box><Button sx={cible} onClick={() => setEquipe(cle)}>{t('projetsFiliere.voirEquipe', { id: ligne.id_equipe })}</Button></Box>)}
          {ouverts && etat === 'a_rendre' && projet.livrables.capacites.attester_papier && (papier === cle
            ? <AttestationPapier id={id} jalon={jalon} cibleRemise={groupe ? { id_equipe: cle } : { id_etudiant: cle }}
              annuler={() => setPapier(null)} terminer={() => {
                setPapier(null);
                annoncer();
                lecture.relire();
              }} />
            : <Box><Button sx={cible} variant="outlined" onClick={() => setPapier(cle)}>{t('projetsFiliere.ouvrirPapier', { nom })}</Button></Box>)}
        </Stack>;
      })}
    </Stack>
    <PaginationLivrables donnees={donnees} surPage={(numero) => {
      setPapier(null);
      setEquipe(null);
      setPage(numero);
    }} />
  </>;
}

export default function SuiviLivrables({ projet, jalons }) {
  const { t } = useTranslation();
  const [choix, setChoix] = useState('');
  const [etat, setEtat] = useState('');
  const [statut, setStatut] = useState(false);
  const jalon = jalons.find((j) => j.id_jalon === choix)?.id_jalon ?? jalons[0]?.id_jalon;
  const etats = projet.livrables.mode_livrable === 'groupe' ? ETATS : ETATS.filter((s) => s !== 'sans_equipe');
  return <Stack spacing={1}>
    <Typography component="h4" variant="h6">{t('projetsFiliere.suiviLivrables')}</Typography>
    {projet.livrables.motif_attestation_papier === 'projet_non_publie' &&
      <Typography>{t('projetsFiliere.papierApresPublication')}</Typography>}
    {!jalon ? <Typography>{t('projetsFiliere.aucunJalonLivrable')}</Typography> : <>
      <ChampProjet nom="filtreJalon" value={jalon} options={jalons.map((j) => ({ id: j.id_jalon, nom: j.titre }))}
        onChange={(e) => { setChoix(Number(e.target.value)); setStatut(false); }} />
      <ChampProjet nom="filtreEtat" value={etat} options={choixLivrables(t, etats, 'etat')}
        onChange={(e) => { setEtat(e.target.value); setStatut(false); }} />
      <Box role="status">{statut && t('projetsFiliere.papierEnregistre')}</Box>
      <ResultatsSuivi key={`${jalon}-${etat}`} projet={projet} jalon={jalon} etat={etat} annoncer={() => setStatut(true)} />
    </>}
  </Stack>;
}
