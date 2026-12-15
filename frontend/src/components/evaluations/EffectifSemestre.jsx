// Rapprochement et lecture de l'effectif, avec confirmation explicite des transferts.
import { useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, List, ListItem, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation } from '../../services/evaluations';
import ListeEvaluations from './ListeEvaluations';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';
import DelivranceReleve from './DelivranceReleve';

export default function EffectifSemestre({ chemin, contexte, peutEcrire, peutDelivrer, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [version, changerVersion] = useState(0);
  const [transferts, changerTransferts] = useState([]);
  const action = useActionEvaluation();
  const anomalies = action.erreur?.response?.data?.anomalies ?? [];
  const rapprocher = async () => {
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/effectif', {
      revision: contexte.revision, transferts_confirmes: transferts,
    }));
    if (resultat?.enregistre) {
      changerVersion((v) => v + 1);
      changerTransferts([]);
    }
  };
  const etatCompatible = ['brouillon', 'saisie_ouverte', 'remis'].includes(contexte.etat);
  return <Stack spacing={2}>
    <Typography component="h2" variant="h5">{t('effectif')}</Typography>
    <ListeEvaluations key={version} chemin={chemin + '/effectif'} champ="inscriptions"
      vide="aucuneInscription" rendre={(ligne) => <Box component="li" key={ligne.id_inscription}>
        <Typography>{t('etudiantNumero', { numero: ligne.id_etudiant })}</Typography>
        <Typography variant="body2">{t('groupesNumeros', { numeros: ligne.groupes.join(', ') })}</Typography>
        {peutDelivrer && contexte.etat === 'publie' && contexte.id_publication_active &&
          <DelivranceReleve key={contexte.id_publication_active} contexte={contexte} etudiant={ligne.id_etudiant} relire={relire} />}
      </Box>} />
    {anomalies.length > 0 && <Alert severity="warning">
      {t('effectifAnomalies')}
      <List dense>
        {anomalies.map(({ code, libelles = {}, ...references }, index) => <ListItem key={code + index} disableGutters>
          <Stack>
            <Typography>{t('anomalie.' + code, { defaultValue: t('anomalieInconnue') })}</Typography>
            {Object.entries(references).filter(([, valeur]) => Number.isInteger(valeur)).map(([cle, valeur]) =>
              <Typography key={cle} variant="body2"><bdi>{libelles[cle] ??
                t('reference.' + cle, { numero: valeur, defaultValue: t('reference.numero', { numero: valeur }) })}</bdi></Typography>)}
            {code === 'transfert_a_confirmer' && <FormControlLabel control={<Checkbox
              checked={transferts.includes(references.id_etudiant)}
              onChange={(e) => changerTransferts(e.target.checked
                ? [...transferts, references.id_etudiant]
                : transferts.filter((id) => id !== references.id_etudiant))} />}
              label={libelles.id_etudiant
                ? <>{t('confirmerTransfertNom')} <bdi>{libelles.id_etudiant}</bdi></>
                : t('confirmerTransfert', { numero: references.id_etudiant })} />}
          </Stack>
        </ListItem>)}
      </List>
    </Alert>}
    {peutEcrire && etatCompatible && <Button variant="contained" onClick={rapprocher} disabled={action.bloquee}
      sx={{ alignSelf: 'start' }}>{t('rapprocherEffectif')}</Button>}
    <RetourAction action={action} relire={relire} afficherErreur={!anomalies.length} confirmation="effectifRapproche" />
  </Stack>;
}
