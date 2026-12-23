// Sélection paginée et composition complète, y compris le responsable.
import { useCallback, useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { projetsFiliere } from '../../services/api';
import { ChampProjet } from './ChampsProjet';
import { choixLivrables, cible, erreurLivrable, MOTIFS } from './modeleLivrables';
import { nomEncadrant } from './modeleProjet';
import EtatLecture from './EtatLecture';
import PaginationLivrables from './PaginationLivrables';
import useLecture from './useLecture';

export default function EditeurEquipe({ id, taille, equipe, acteur, fermer, terminer }) {
  const { t } = useTranslation();
  const correction = !acteur;
  const [responsable, setResponsable] = useState(equipe?.id_responsable ?? acteur?.id_etudiant);
  const [membres, setMembres] = useState(equipe?.membres ?? [acteur]);
  const [motif, setMotif] = useState('');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const charger = useCallback((signal) => projetsFiliere.eligibles(id, { page, recherche }, signal), [id, page, recherche]);
  const lecture = useLecture(charger);
  const ids = membres.map((m) => m.id_etudiant);
  const ajouter = (personne) => { setMembres([...membres, personne]); setErreur(null); };
  const retirer = (personne) => { setMembres(membres.filter((m) => m.id_etudiant !== personne.id_etudiant)); setErreur(null); };
  const sauver = async () => {
    if (envoi) return;
    if (ids.length !== taille || !ids.includes(responsable) || (correction && !motif)) {
      setErreur('compositionIncomplete');
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const resultat = correction
        ? await projetsFiliere.corrigerEquipe(id, equipe.id_equipe, { membres: ids, id_responsable: responsable, motif })
        : await projetsFiliere.enregistrerEquipe(id, { membres: ids });
      terminer(resultat);
    } catch (e) {
      setErreur(erreurLivrable(e, 'equipe'));
      lecture.relire();
    } finally {
      setEnvoi(false);
    }
  };

  return <Stack spacing={1}>
    <Typography role="status">{t('projetsFiliere.compositionNombre', { nombre: membres.length, taille })}</Typography>
    {!correction && <Typography>{t('projetsFiliere.responsableInclus')}</Typography>}
    <Stack component="ul" spacing={1} sx={{ paddingInlineStart: 3 }}>
      {membres.map((personne) => <Box component="li" key={personne.id_etudiant} sx={{ overflowWrap: 'anywhere' }}>
        <bdi>{nomEncadrant(personne) || t('projetsFiliere.moi')}</bdi>
        {personne.id_etudiant === responsable && <> · {t('projetsFiliere.responsableEquipe')}</>}
        {(correction || personne.id_etudiant !== responsable) && <Button disabled={envoi} sx={cible}
          onClick={() => retirer(personne)}>{t('projetsFiliere.retirerMembre', { nom: nomEncadrant(personne) })}</Button>}
      </Box>)}
    </Stack>
    <Stack component="form" spacing={1} onSubmit={(event) => {
      event.preventDefault();
      setRecherche(saisie.trim());
      setPage(1);
    }}>
      <ChampProjet nom="rechercheEtudiant" value={saisie} onChange={(event) => setSaisie(event.target.value)} bornes={{ maxLength: 100 }} />
      <Box><Button type="submit" sx={cible} variant="outlined">{t('projetsFiliere.rechercherEtudiants')}</Button></Box>
    </Stack>
    {!lecture.donnees && <EtatLecture lecture={lecture} referentiel />}
    {lecture.donnees && <>
      {lecture.donnees.etudiants.length === 0 && <Typography role="status">{t(recherche
        ? 'projetsFiliere.aucunEtudiantRecherche' : 'projetsFiliere.aucunEligible')}</Typography>}
      {lecture.donnees.etudiants.map((personne) => {
        const choisi = ids.includes(personne.id_etudiant);
        const fixe = !correction && personne.id_etudiant === responsable;
        return <FormControlLabel key={personne.id_etudiant} sx={{ m: 0, minBlockSize: 44, overflowWrap: 'anywhere' }}
          label={<bdi>{nomEncadrant(personne)}</bdi>}
          control={<Checkbox sx={cible} checked={choisi} disabled={fixe || envoi || (!choisi && ids.length >= taille)}
            onChange={() => choisi ? retirer(personne) : ajouter(personne)} />} />;
      })}
      <PaginationLivrables donnees={lecture.donnees} surPage={setPage} />
    </>}
    {correction && <>
      <ChampProjet nom="responsableEquipe" value={ids.includes(responsable) ? responsable : ''} disabled={envoi}
        options={[{ id: '', nom: t('projetsFiliere.choisir') }, ...membres.map((m) => ({ id: m.id_etudiant, nom: nomEncadrant(m) }))]}
        onChange={(e) => { setResponsable(Number(e.target.value)); setErreur(null); }} />
      <ChampProjet nom="motifCorrection" value={motif} disabled={envoi}
        options={choixLivrables(t, ['', ...MOTIFS], 'motif')} onChange={(e) => { setMotif(e.target.value); setErreur(null); }} />
    </>}
    {erreur && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
      <Button variant="contained" sx={cible} disabled={envoi} onClick={sauver}>{t(envoi ? 'projetsFiliere.envoi' : 'projetsFiliere.enregistrerEquipe')}</Button>
      <Button sx={cible} disabled={envoi} onClick={fermer}>{t('projetsFiliere.annuler')}</Button>
    </Stack>
  </Stack>;
}
