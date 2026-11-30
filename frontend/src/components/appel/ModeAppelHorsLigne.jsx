/** Parcours de préparation, de saisie et de reprise pour une page d’appel. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Checkbox, FormControlLabel, Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { abandonnerAppel, codeAppel, enregistrerChoix, envoyerAppel, ouvrirBrouillon, preparerAppel } from '../../services/appelHorsLigne';
import { presenceAPI } from '../../services/api';
import BoutonImprimer from './BoutonImprimer';
import ComparaisonAppel from './ComparaisonAppel';
import { useAppelsLocaux } from './useAppelsLocaux';

const STATUTS = ['present', 'retard', 'absent'];

export default function ModeAppelHorsLigne({ id, compte, direct, children }) {
  const { t, i18n } = useTranslation();
  const texte = (cle, options) => t(`appelHorsLigne.${cle}`, options);
  const { lignes, disponible, connecte } = useAppelsLocaux(compte);
  const ligne = lignes?.find((l) => l.id === id);
  const [lecture, setLecture] = useState(null);
  const [confiance, setConfiance] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const [voirOfficiel, setVoirOfficiel] = useState(false);
  const [officiel, setOfficiel] = useState(null);
  const [reinitialiser, setReinitialiser] = useState(false);
  const donnees = lecture?.ligne === ligne && lecture?.lignes === lignes ? lecture.donnees : null;
  const attente = lignes?.filter((l) => l.etat === 'attente') ?? [];

  useEffect(() => {
    if (!ligne?.chiffre) {
      setLecture(null);
      setOfficiel(null);
      return undefined;
    }
    let actif = true;
    ouvrirBrouillon(ligne).then((valeur) => {
      if (actif) setLecture({ ligne, lignes, donnees: valeur });
    }).catch(() => { if (actif) setErreur('STOCKAGE'); });
    return () => { actif = false; };
  }, [ligne, lignes]);

  const agir = async (action, defaut = 'STOCKAGE') => {
    setOccupe(true);
    setErreur(null);
    try { await action(); } catch (e) {
      setErreur(codeAppel(e) ?? (e.isConnectionError ? 'RESEAU' : defaut));
    } finally { setOccupe(false); }
  };

  const preparer = () => agir(async () => {
    if (ligne?.chiffre) await abandonnerAppel(ligne);
    await preparerAppel(compte, id);
    setVoirOfficiel(false);
    setReinitialiser(false);
    setOfficiel(null);
  });
  const comparer = () => agir(async () => {
    if (await ouvrirBrouillon(ligne, true)) setOfficiel(await presenceAPI.liste(id));
  }, 'LECTURE');

  const formater = (valeur) => new Date(valeur).toLocaleString(i18n.language, {
    timeZone: donnees?.fuseau ?? ligne?.fuseau, dateStyle: 'medium', timeStyle: 'short',
  });
  const dernier = donnees && Math.max(0, ...Object.values(donnees.choix).map((c) => c.declare));
  const modeLocal = Boolean(direct || ligne);
  const peutPreparer = disponible && (!ligne || reinitialiser);

  if (!compte) return children;
  return (
    <>
      {(peutPreparer || modeLocal || attente.length > 0) && (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Stack spacing={2}>
            <Typography variant="h6" component="h3">{texte('titre')}</Typography>
            {ligne && (
              <Box role="status" aria-live="polite">
                <Typography fontWeight="bold">{texte(ligne.etat)}</Typography>
                {ligne.etat === 'attente' && <Typography>{texte(connecte ? 'attenteReponse' : 'attenteReseau')}</Typography>}
                {ligne.etat === 'envoye' && (
                  <>
                    <Typography>{texte('saisi', { heure: formater(ligne.termine_declare_le) })}</Typography>
                    <Typography>{texte('recu', { heure: formater(ligne.recu_le) })}</Typography>
                    {ligne.provenance === 'hors_ligne_apres_coup' && <Typography>{texte('tardif')}</Typography>}
                  </>
                )}
              </Box>
            )}
            {erreur && <Alert severity="error">{texte(`erreurs.${erreur}`, { defaultValue: texte('erreurs.STOCKAGE') })}</Alert>}
            {ligne?.code && <Alert severity="warning">{texte(`erreurs.${ligne.code}`)}</Alert>}
            {ligne?.chiffre && !donnees && <Alert severity="info">{texte('verrouille')}</Alert>}
            {peutPreparer && (
              <Stack direction={{ sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
                <FormControlLabel control={<Checkbox checked={confiance} onChange={(e) => setConfiance(e.target.checked)} />} label={texte('confiance')} />
                <Button variant="outlined" onClick={preparer} disabled={occupe || !confiance || !connecte}>{texte('preparer')}</Button>
              </Stack>
            )}
            {donnees && (
              <>
                <Typography>{[donnees.seance.cours, donnees.seance.date, donnees.seance.groupe].filter(Boolean).join(' · ')}</Typography>
                {dernier > 0 && <Typography>{texte('dernierChoix', { heure: formater(dernier) })}</Typography>}
              </>
            )}
            {donnees && ligne.etat === 'brouillon' && !voirOfficiel && (
              <>
                {donnees.attendus.map((e) => (
                  <Box key={e.id_user} component="fieldset" sx={{ border: 1, borderColor: 'divider', borderRadius: 1, m: 0 }}>
                    <Typography component="legend">{e.prenom} {e.nom}</Typography>
                    {e.statut && <Typography variant="body2">{texte('statutOfficiel')} · {texte(e.statut)}</Typography>}
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                      {STATUTS.map((statut) => (
                        <Button key={statut} size="small" disabled={occupe} aria-pressed={donnees.choix[e.id_user]?.statut === statut}
                          variant={donnees.choix[e.id_user]?.statut === statut ? 'contained' : 'outlined'}
                          onClick={() => agir(() => enregistrerChoix(ligne, donnees, e.id_user, statut))}>
                          {texte(statut)}
                        </Button>
                      ))}
                    </Stack>
                  </Box>
                ))}
                <Box><Button variant="contained" disabled={occupe} onClick={() => agir(() => enregistrerChoix(ligne, donnees))}>{texte('terminer')}</Button></Box>
              </>
            )}
            {donnees && officiel && <ComparaisonAppel donnees={donnees} officiel={officiel} />}
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {ligne?.etat === 'attente' && <Button disabled={!connecte || occupe} onClick={() => agir(() => envoyerAppel(ligne))}>{texte('reessayer')}</Button>}
              {ligne?.code === 'APPEL_MODIFIE' && donnees && <Button disabled={!connecte || occupe} onClick={comparer}>{texte('comparer')}</Button>}
              {ligne?.etat === 'refuse' && !reinitialiser && disponible && ligne.code !== 'DROIT_RETIRE' && (
                <Button disabled={!connecte || occupe} onClick={() => setReinitialiser(!ligne.chiffre || window.confirm(texte('confirmerAbandon')))}>{texte('nouvelle')}</Button>
              )}
              {ligne?.chiffre && <Button disabled={occupe} onClick={() => window.confirm(texte('confirmerAbandon')) && agir(() => abandonnerAppel(ligne))}>{texte('abandonner')}</Button>}
              {modeLocal && !voirOfficiel && ligne?.code !== 'DROIT_RETIRE' && <Button disabled={!connecte} onClick={() => setVoirOfficiel(true)}>{texte('officiel')}</Button>}
              {modeLocal && connecte && ligne?.code !== 'DROIT_RETIRE' && <BoutonImprimer idAffectation={id} />}
            </Stack>
            {attente.length > 0 && (
              <Box component="nav" aria-label={texte('envois')}>
                <Typography variant="subtitle2">{texte('envois')}</Typography>
                <ul>{attente.map((l) => <li key={l.id}><Link to={`/appel/${l.id}?hors-ligne=1`}>{texte('entree', { id: l.id })}</Link></li>)}</ul>
              </Box>
            )}
          </Stack>
        </Paper>
      )}
      {lignes && (!modeLocal || voirOfficiel) && ligne?.code !== 'DROIT_RETIRE' && children}
    </>
  );
}
