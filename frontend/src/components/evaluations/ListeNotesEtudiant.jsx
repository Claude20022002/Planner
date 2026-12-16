// Filtres Année et Semestre partagés entre les publications et les épreuves classées par date.
import { useMemo } from 'react';
import { Box, Button, Link, Stack, Typography } from '@mui/material';
import { Link as LienRoute, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates';
import { calendrierAPI } from '../../services/api';
import useLecture from '../projets-filiere/useLecture';
import { Champ } from './ChampsEvaluation';
import EpreuvePubliee from './EpreuvePubliee';
import EtatLecture from './EtatLecture';
import ListeEvaluations from './ListeEvaluations';
import { dateCivileLocale, filtresNotes, selectionAnnee } from './notesEtudiant';

const charger = (signal) => calendrierAPI.getAnnees(signal);

function ListeFiltree({ annees, racine }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [params, changer] = useSearchParams();
  const jour = aujourdhui();
  const { annee, periode: courante } = selectionAnnee(annees, params.get('annee'), jour);
  const periodeChoisie = params.get('periode');
  const periode = periodeChoisie == null ? courante : annee?.periodes?.find(({ id_periode }) => String(id_periode) === periodeChoisie);
  const filtres = useMemo(() => filtresNotes(annee, periode), [annee, periode]);
  const parDate = params.get('vue') === 'date';
  const changerAnnee = (e) => changer((avant) => {
    const apres = new URLSearchParams(avant);
    apres.set('annee', e.target.value);
    apres.delete('periode');
    return apres;
  });
  const choisir = (cle, valeur) => changer((avant) => {
    const apres = new URLSearchParams(avant);
    apres.set(cle, valeur);
    return apres;
  });
  const requete = params.toString();
  return <Stack spacing={2}>
    {annee && <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
      <Champ cle="filtreAnnee" select value={annee.id_annee} onChange={changerAnnee}>
        {annees.map(({ id_annee, libelle }) => <option key={id_annee} value={id_annee}>{libelle}</option>)}
      </Champ>
      <Champ cle="filtreSemestre" select value={periode?.id_periode ?? 'tous'}
        onChange={(e) => choisir('periode', e.target.value)}>
        <option value="tous">{t('touteAnnee')}</option>
        {annee.periodes?.map(({ id_periode, libelle, code }) => <option key={id_periode} value={id_periode}>{libelle || code}</option>)}
      </Champ>
    </Stack>}
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap role="group" aria-label={t('vuesNotes')}>
      {[['semestre', 'parSemestre', !parDate], ['date', 'parDate', parDate]].map(([vue, cle, active]) =>
        <Button key={vue} variant={active ? 'outlined' : 'text'} aria-pressed={active}
          onClick={() => choisir('vue', vue)} sx={{ minBlockSize: 44 }}>{t(cle)}</Button>)}
    </Stack>
    {parDate ? <ListeEvaluations key={'date/' + annee?.id_annee + '/' + periode?.id_periode}
      chemin="/mes-epreuves" champ="epreuves" filtres={filtres} vide={annee ? 'aucuneEpreuveFiltree' : 'aucuneEpreuvePubliee'}
      rendre={(ligne, donnees, rang) => <Box component="li" key={[ligne.id_contexte, ligne.id_epreuve, ligne.tentative].join('/')}>
        {(rang === 0 || donnees.epreuves[rang - 1].date !== ligne.date) &&
          <Typography component="h2" variant="subtitle1">
            {ligne.date ? <time dateTime={ligne.date}>{dateCivileLocale(ligne.date, i18n.language)}</time> : t('dateIndisponible')}
          </Typography>}
        <EpreuvePubliee ligne={ligne} date={false} matiere />
      </Box>} /> : <ListeEvaluations key={'semestre/' + annee?.id_annee + '/' + periode?.id_periode}
      chemin="/mes-publications" champ="publications" filtres={filtres} vide={annee ? 'aucunResultatFiltre' : 'aucunResultat'}
      rendre={(ligne) => <Box component="li" key={ligne.id_contexte}>
        <Link component={LienRoute} to={racine + '/' + ligne.id_contexte + (requete ? '?' + requete : '')}
          sx={{ display: 'inline-flex', alignItems: 'center', minBlockSize: 44, fontWeight: 600 }}>
          {t('semestreEtudiant', { semestre: ligne.semestre_cursus, niveau: ligne.niveau })}
        </Link>
        <Typography>{t('publieLe', { date: new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(ligne.publie_le)) })}</Typography>
      </Box>} />}
  </Stack>;
}

export default function ListeNotesEtudiant({ racine }) {
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  return <ListeFiltree annees={lecture.donnees} racine={racine} />;
}
