/**
 * Liste des devoirs fichier donnés par l'enseignant (COU-02, lot b), sur Activités. Celle de l'étudiant est
 * « À faire » (COU-16). Rien ne s'affiche si le drapeau du site est éteint.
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

function Zone() {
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
    if (!classe) return;
    setPreselection(classe);
    setDonner(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const date = (iso) => new Date(iso).toLocaleString(localeEcran(i18n.language), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const visibles = (devoirs ?? []).filter((d) => d.titre.toLocaleLowerCase().includes(filtre.trim().toLocaleLowerCase()));
  const etat = etatListe({ chargement: devoirs === null && !erreur, erreur, total: devoirs?.length ?? 0, visibles: visibles.length });
  const textes = { ...t('devoirsFichier.etats.listeEnseignant', { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };

  return (
    <Box component="section" aria-labelledby="devoirs-fichier-titre" sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography id="devoirs-fichier-titre" variant="h6" component="h2">{t('devoirsFichier.titre')}</Typography>
        {etat === 'contenu' && (
          <Button variant="contained" sx={cible} onClick={() => setDonner(true)}>{t('devoirsFichier.donner')}</Button>
        )}
      </Box>
      {(etat === 'contenu' || etat === 'aucun') && (
        <TextField label={t('devoirsFichier.filtreTitre')} value={filtre} onChange={(e) => setFiltre(e.target.value)} />
      )}
      {etat !== 'contenu' && (
        <EtatsDevoir etat={etat} textes={textes} onReessayer={charger} onAction={etat === 'vide' ? () => setDonner(true) : () => setFiltre('')} />
      )}
      {etat === 'contenu' && visibles.map((d) => (
        <Box key={d.id} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', paddingBlock: 1, borderBlockEnd: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ flex: '1 1 16rem' }}>
            <Typography component="h3" variant="subtitle1">{d.titre}</Typography>
            <Typography variant="body2" color="text.secondary">
              {[d.module?.nom, d.groupe?.nom, t(d.ouvert ? 'devoirsFichier.avant' : 'devoirsFichier.clos', { date: date(d.date_limite) })].filter(Boolean).join(' · ')}
            </Typography>
            <Typography variant="body2">
              {t('devoirsFichier.resume', { count: d.rendus, moyenne: d.moyenne === null ? '–' : d.moyenne })}
            </Typography>
          </Box>
          <Button variant="outlined" sx={cible} onClick={() => navigate(`/jeux/devoirs-fichier/${d.id}`)}>{t('devoirsFichier.ouvrir')}</Button>
        </Box>
      ))}
      <FormulaireDevoir
        ouvert={donner}
        preselection={preselection}
        fermer={() => setDonner(false)}
        cree={() => { setDonner(false); charger(); }}
      />
    </Box>
  );
}

export default function ZoneDevoirsFichier() {
  if (!DEVOIRS_FICHIER_ACTIFS) return null;
  return <Zone />;
}
