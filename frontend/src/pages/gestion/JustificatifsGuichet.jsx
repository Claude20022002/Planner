import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Autocomplete, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import ListeAbsences from '../../components/justificatifs/ListeAbsences';
import ZoneDepot from '../../components/justificatifs/ZoneDepot';
import DialogueDecision from '../../components/justificatifs/DialogueDecision';
import { basculer, cleErreur, dansLOrdre, fonctionFermee } from '../../components/justificatifs/regles';
import { justificatifsAPI } from '../../services/justificatifs';
import { useToast } from '../../contexts/ToastContext';

/**
 * Dépôt au guichet (VSC-03a, lot 3, question 12 du plan) : l'étudiant sans téléphone remet son papier, la
 * scolarité le photographie ou le scanne et le dépose à sa place, sans délai. Le dépôt arrive « en attente »
 * et s'ouvre aussitôt en décision (« Déposer et traiter ») : un seul chemin de décision, celui qui décide
 * est enregistré. Seule la recherche de l'étudiant est propre à cet écran.
 */
export default function JustificatifsGuichet() {
  const { t } = useTranslation();
  const toast = useToast();
  const [texte, setTexte] = useState('');
  const [resultats, setResultats] = useState([]);
  const [etudiant, setEtudiant] = useState(null);
  const [absences, setAbsences] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [selection, setSelection] = useState([]);
  const [depot, setDepot] = useState(null);

  // Recherche après une courte pause de frappe, deux lettres au moins
  useEffect(() => {
    if (texte.trim().length < 2) {
      setResultats([]);
      return undefined;
    }
    let annule = false;
    const minuteur = setTimeout(async () => {
      try {
        const reponse = await justificatifsAPI.chercherEtudiants(texte.trim());
        if (!annule) setResultats(reponse.data);
      } catch (e) {
        if (!annule) setErreur(fonctionFermee(e) ? 'fermee' : cleErreur(e));
      }
    }, 300);
    return () => {
      annule = true;
      clearTimeout(minuteur);
    };
  }, [texte]);

  const chargerAbsences = useCallback(async (choisi) => {
    setAbsences(null);
    setSelection([]);
    if (!choisi) return;
    try {
      setAbsences((await justificatifsAPI.absencesAuGuichet(choisi.id_user)).data);
      setErreur(null);
    } catch (e) {
      setErreur(cleErreur(e));
    }
  }, []);
  const choisirEtudiant = (choisi) => {
    setEtudiant(choisi);
    chargerAbsences(choisi);
  };

  const choisies = useMemo(() => dansLOrdre(absences ?? [], selection), [absences, selection]);
  const nomComplet = etudiant ? `${etudiant.nom} ${etudiant.prenom}` : '';

  const envoyer = async (blob) => {
    setDepot(await justificatifsAPI.deposerAuGuichet(etudiant.id_user, choisies, blob));
    toast.success(t('justificatifs.guichet.depose'));
  };
  const apresDecision = () => {
    setDepot(null);
    toast.success(t('justificatifs.scolarite.enregistree'));
    chargerAbsences(etudiant);
  };

  return (
    <DashboardLayout>
      <Paper sx={{ p: { xs: 1.5, md: 2 }, border: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="h5" component="h1">{t('justificatifs.guichet.titre')}</Typography>
          <Button component={RouterLink} to="/gestion/justificatifs" variant="outlined" sx={{ minHeight: 44 }}>{t('justificatifs.guichet.retour')}</Button>
        </Stack>
        <Typography color="text.secondary" sx={{ mb: 2 }}>{t('justificatifs.guichet.intro')}</Typography>

        {erreur === 'fermee' ? (
          <Alert severity="info">{t('justificatifs.fermee')}</Alert>
        ) : (
          <Stack spacing={2}>
            <Autocomplete
              options={resultats}
              value={etudiant}
              onChange={(_, valeur) => choisirEtudiant(valeur)}
              inputValue={texte}
              onInputChange={(_, valeur, raison) => raison !== 'reset' && setTexte(valeur)}
              filterOptions={(options) => options}
              getOptionLabel={(e) => `${e.nom} ${e.prenom} · ${e.numero_etudiant}`}
              isOptionEqualToValue={(a, b) => a.id_user === b.id_user}
              noOptionsText={t('justificatifs.guichet.aucunEtudiant')}
              renderInput={(params) => <TextField {...params} label={t('justificatifs.guichet.chercher')} />}
            />
            {erreur && <Alert severity="error">{t(`justificatifs.erreurs.${erreur}`)}</Alert>}
            {etudiant && absences === null && !erreur && <Typography role="status">{t('justificatifs.chargement')}</Typography>}
            {etudiant && absences && (
              <>
                <Typography variant="h6" component="h2">{t('justificatifs.guichet.absencesDe', { nom: nomComplet })}</Typography>
                {absences.length === 0 ? (
                  <Typography color="text.secondary">{t('justificatifs.guichet.aucuneAbsence')}</Typography>
                ) : (
                  <>
                    <ListeAbsences absences={absences} selection={selection} onBasculer={(id) => setSelection((s) => basculer(s, id))} aide={false} />
                    <Typography role="status" variant="body2">
                      {choisies.length ? t('justificatifs.mesAbsences.choisies', { count: choisies.length }) : t('justificatifs.mesAbsences.aucuneChoisie')}
                    </Typography>
                    <ZoneDepot envoyer={envoyer} libelleEnvoyer={t('justificatifs.guichet.deposerEtTraiter')} desactive={!choisies.length} />
                  </>
                )}
              </>
            )}
          </Stack>
        )}
      </Paper>
      {depot && <DialogueDecision depot={depot} nomEtudiant={nomComplet} onFerme={() => { setDepot(null); chargerAbsences(etudiant); }} onDecide={apresDecision} />}
    </DashboardLayout>
  );
}
