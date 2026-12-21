/**
 * Liste des devoirs fichier (COU-02, lot b), sur Activités pour l'enseignant et sur Quiz
 * pour l'étudiant. Rien ne s'affiche si le drapeau du site est éteint.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Button, TextField, Typography } from '@mui/material';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import { devoirsFichierAPI } from '../../services/devoirsFichier';
import { localeEcran } from '../../utils/dates';
import { EtatsDevoir } from './etats';
import { etatListe } from './phrases';
import FormulaireDevoir from './FormulaireDevoir';

const cible = { minHeight: 44 };

function statutEtudiant(d, t) {
  const morceaux = [];
  if (d.note !== null && d.note !== undefined) morceaux.push(t('devoirsFichier.note', { note: d.note }));
  if (d.en_retard) morceaux.push(t('devoirsFichier.enRetard'));
  else if (d.rendu) morceaux.push(t('devoirsFichier.remis'));
  else morceaux.push(t(d.ouvert ? 'devoirsFichier.aRendre' : 'devoirsFichier.nonRendu'));
  return morceaux.join(' · ');
}

function Zone({ enseignant }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [devoirs, setDevoirs] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [filtre, setFiltre] = useState('');
  const [donner, setDonner] = useState(false);
  const [preselection, setPreselection] = useState(null);

  const charger = useCallback(() => {
    setErreur(false);
    setDevoirs(null);
    devoirsFichierAPI.lister()
      .then((r) => setDevoirs(r?.data ?? []))
      .catch(() => { setDevoirs([]); setErreur(true); });
  }, []);

  useEffect(() => { charger(); }, [charger]);

  useEffect(() => {
    const classe = location.state?.donnerDevoirFichier;
    if (!classe || !enseignant) return;
    setPreselection(classe);
    setDonner(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, enseignant, navigate]);

  const date = (iso) => new Date(iso).toLocaleString(localeEcran(i18n.language), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const visibles = (devoirs ?? []).filter((d) => d.titre.toLocaleLowerCase().includes(filtre.trim().toLocaleLowerCase()));
  const etat = etatListe({ chargement: devoirs === null && !erreur, erreur, total: devoirs?.length ?? 0, visibles: visibles.length });
  const ecran = enseignant ? 'listeEnseignant' : 'listeEtudiant';
  const textes = { ...t(`devoirsFichier.etats.${ecran}`, { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };

  const actionVide = () => (enseignant ? setDonner(true) : navigate('/mes-cours'));

  return (
    <Box component="section" aria-labelledby="devoirs-fichier-titre" sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography id="devoirs-fichier-titre" variant="h6" component="h2">{t('devoirsFichier.titre')}</Typography>
        {enseignant && etat === 'contenu' && (
          <Button variant="contained" sx={cible} onClick={() => setDonner(true)}>{t('devoirsFichier.donner')}</Button>
        )}
      </Box>
      {(etat === 'contenu' || etat === 'aucun') && (
        <TextField label={t('devoirsFichier.filtreTitre')} value={filtre} onChange={(e) => setFiltre(e.target.value)} />
      )}
      {etat !== 'contenu' && (
        <EtatsDevoir etat={etat} textes={textes} onReessayer={charger} onAction={etat === 'vide' ? actionVide : () => setFiltre('')} />
      )}
      {etat === 'contenu' && visibles.map((d) => (
        <Box key={d.id} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', paddingBlock: 1, borderBlockEnd: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ flex: '1 1 16rem' }}>
            <Typography component="h3" variant="subtitle1">{d.titre}</Typography>
            <Typography variant="body2" color="text.secondary">
              {[d.module?.nom, d.groupe?.nom, t(d.ouvert ? 'devoirsFichier.avant' : 'devoirsFichier.clos', { date: date(d.date_limite) })].filter(Boolean).join(' · ')}
            </Typography>
            <Typography variant="body2">
              {enseignant
                ? t('devoirsFichier.resume', { count: d.rendus, moyenne: d.moyenne === null ? '–' : d.moyenne })
                : statutEtudiant(d, t)}
            </Typography>
          </Box>
          <Button variant="outlined" sx={cible} onClick={() => navigate(`/jeux/devoirs-fichier/${d.id}`)}>{t('devoirsFichier.ouvrir')}</Button>
        </Box>
      ))}
      {enseignant && (
        <FormulaireDevoir
          ouvert={donner}
          preselection={preselection}
          fermer={() => setDonner(false)}
          cree={() => { setDonner(false); charger(); }}
        />
      )}
    </Box>
  );
}

export default function ZoneDevoirsFichier({ enseignant }) {
  if (!DEVOIRS_FICHIER_ACTIFS) return null;
  return <Zone enseignant={enseignant} />;
}
