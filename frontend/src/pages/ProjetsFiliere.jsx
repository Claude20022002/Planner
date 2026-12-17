// Point d'entrée du lot site, liste paginée et fiche adressable séparément.
import { useCallback, useState } from 'react';
import { Box, Button, Divider, Link, Stack, Typography } from '@mui/material';
import { Link as LienRoute, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../components/layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { projetsFiliere } from '../services/api';
import { aPorteeCycle, porteeDirecte } from '../components/projets-filiere/accesProjets';
import { dateCivile } from '../components/projets-filiere/modeleProjet';
import useLecture from '../components/projets-filiere/useLecture';
import EtatLecture from '../components/projets-filiere/EtatLecture';
import FormulaireProjet from '../components/projets-filiere/FormulaireProjet';
import DetailProjet from '../components/projets-filiere/DetailProjet';

const CHEMIN = '/projets-filiere';
const cible = { minBlockSize: 44, overflowWrap: 'anywhere' };

function ListeProjets({ page, surPage }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const naviguer = useNavigate();
  const [creation, setCreation] = useState(false);
  const charger = useCallback((signal) => projetsFiliere.liste({ page }, signal), [page]);
  const lecture = useLecture(charger);
  const accesGestion = porteeDirecte(user) || aPorteeCycle(user) || lecture.donnees?.projets.some((p) => p.gerable);
  const liste = lecture.donnees;
  const pages = liste ? Math.max(1, Math.ceil(liste.total / liste.limite)) : 1;

  return <Stack spacing={2}>
    {accesGestion && <Box><Button variant="contained" sx={cible} onClick={() => setCreation(true)}>{t('projetsFiliere.creer')}</Button></Box>}
    {!liste && <EtatLecture lecture={lecture} />}
    {liste?.total === 0 && <Typography role="status">{t(accesGestion ? 'projetsFiliere.videGestion' : 'projetsFiliere.videLecture')}</Typography>}
    {liste && liste.total > 0 && <>
      {liste.projets.length === 0 && <Typography role="status">{t('projetsFiliere.pageVide')}</Typography>}
      <Stack component="ul" divider={<Divider component="li" aria-hidden="true" />} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {liste.projets.map((projet) => <Box key={projet.id_projet} component="li" sx={{ paddingBlockEnd: 1, overflowWrap: 'anywhere' }}>
          <Link component={LienRoute} to={`${CHEMIN}/${projet.id_projet}?page=${page}`} sx={{ ...cible, display: 'inline-flex', alignItems: 'center', fontWeight: 600 }}>
            <bdi>{projet.titre}</bdi>
          </Link>
          <Typography color="text.secondary" variant="body2">
            <bdi>{projet.rattachement.nom_cours ?? projet.rattachement.nom_projet_annuel}</bdi>
            {projet.etat && <> · {t(`projetsFiliere.${projet.etat}`)}</>}
          </Typography>
          {projet.prochain_jalon && <Typography variant="body2" dir="auto">
            {t('projetsFiliere.prochainJalon', { date: dateCivile(projet.prochain_jalon.date_jalon, i18n.language), titre: projet.prochain_jalon.titre })}
          </Typography>}
        </Box>)}
      </Stack>
      {pages > 1 && <Stack component="nav" aria-label={t('projetsFiliere.pagination')} direction="row" alignItems="center" useFlexGap flexWrap="wrap" spacing={1}>
        <Button disabled={page <= 1} onClick={() => surPage(Math.min(page - 1, pages))} sx={cible}>{t('projetsFiliere.precedente')}</Button>
        <Typography role="status" variant="body2">{t('projetsFiliere.page', { page, pages })}</Typography>
        <Button disabled={page >= pages} onClick={() => surPage(page + 1)} sx={cible}>{t('projetsFiliere.suivante')}</Button>
      </Stack>}
      {pages === 1 && page > 1 && <Button onClick={() => surPage(1)} sx={cible}>{t('projetsFiliere.precedente')}</Button>}
    </>}
    {creation && <FormulaireProjet fermer={() => setCreation(false)} terminer={(projet) => {
      setCreation(false);
      naviguer(`${CHEMIN}/${projet.id_projet}`, { state: { cree: true } });
    }} />}
  </Stack>;
}

function FicheProjet({ id, retour }) {
  const { t } = useTranslation();
  const charger = useCallback((signal) => projetsFiliere.detail(id, signal), [id]);
  const lecture = useLecture(charger);
  return <Stack spacing={2} alignItems="stretch">
    <Box><Button component={LienRoute} to={retour} sx={cible}>{t('projetsFiliere.retour')}</Button></Box>
    {lecture.donnees ? <DetailProjet projetInitial={lecture.donnees} retour={retour} /> : <EtatLecture lecture={lecture} />}
  </Stack>;
}

export default function ProjetsFiliere() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const numero = Number(params.get('page'));
  const page = Number.isInteger(numero) && numero > 0 && numero <= 2147483647 ? numero : 1;
  return <DashboardLayout>
    <Box sx={{ maxInlineSize: '52rem', marginInline: 'auto', paddingBlock: { xs: 2, sm: 3 }, minInlineSize: 0 }}>
      {id ? <FicheProjet key={id} id={id} retour={`${CHEMIN}?page=${page}`} /> : <ListeProjets page={page} surPage={(p) => setParams({ page: p })} />}
    </Box>
  </DashboardLayout>;
}
