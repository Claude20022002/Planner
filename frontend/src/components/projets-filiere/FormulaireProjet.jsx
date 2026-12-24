// Crée et modifie un brouillon en gardant tous les champs en cas de refus.
import { useCallback, useEffect, useId, useState } from 'react';
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import { useAuth } from '../../contexts/AuthContext';
import ConfirmDialog from '../common/ConfirmDialog';
import { calendrierAPI, coursAPI, enseignantAPI, filiereAPI, groupeAPI, projetsFiliere } from '../../services/api';
import { filieresDeCreation } from './accesProjets';
import { champsProjet, chargerEncadrants, corpsProjet, dateCivile, erreurDuProjet, nomEncadrant, purgePrevue, validerProjet } from './modeleProjet';
import { ChampProjet } from './ChampsProjet';
import EtatLecture from './EtatLecture';
import JalonsProjet from './JalonsProjet';
import useLecture from './useLecture';
import useConfirmationProjet from './useConfirmationProjet';

const cible = { minBlockSize: 44 };
const chargerBase = async (signal) => {
  const [filieres, annees] = await Promise.all([filiereAPI.getTous({}, signal), calendrierAPI.getAnnees(signal)]);
  return { filieres, annees };
};
const lireEncadrants = (signal) => chargerEncadrants(() => enseignantAPI.getTous({}, signal));
const options = (lignes, id, nom) => lignes.map((ligne) => ({ id: ligne[id], nom: ligne[nom] }));

export default function FormulaireProjet({ projet, fermer, terminer }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [confirmer, confirmation] = useConfirmationProjet();
  const titreFormulaire = useId();
  const [champs, setChamps] = useState(() => champsProjet(projet));
  const [touches, setTouches] = useState({});
  const [modifie, setModifie] = useState(false);
  const [soumission, setSoumission] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const base = useLecture(chargerBase);
  const encadrants = useLecture(lireEncadrants);
  const annees = base.donnees?.annees ?? [];
  const filieres = projet ? base.donnees?.filieres ?? [] : filieresDeCreation(user, base.donnees?.filieres ?? []);
  const jour = aujourdhui();
  const courante = annees.find((a) => a.active) ?? annees.find((a) => a.date_debut <= jour && jour <= a.date_fin);
  const idAnnee = champs.id_annee ?? courante?.id_annee ?? '';
  const idFiliere = champs.id_filiere ?? (filieres.length === 1 ? filieres[0].id_filiere : '');
  const annee = annees.find((a) => a.id_annee === idAnnee);
  const chargerChoix = useCallback(async (signal) => {
    const [cours, groupes] = await Promise.all([
      coursAPI.getTous({ id_filiere: idFiliere }, signal), groupeAPI.getTous({ id_filiere: idFiliere, id_annee: idAnnee }, signal),
    ]);
    return { cours, groupes };
  }, [idFiliere, idAnnee]);
  const choix = useLecture(idFiliere && idAnnee ? chargerChoix : null);
  const valeurs = { ...champs, id_filiere: idFiliere, id_annee: idAnnee };
  const validation = validerProjet(valeurs, annee, projet?.etat === 'publie');
  const purge = purgePrevue(champs.garder, champs.jalons);
  const encadrantModifiable = encadrants.donnees?.modifiable === true;

  useEffect(() => {
    if (!modifie) return;
    const prevenir = (event) => event.preventDefault();
    window.addEventListener('beforeunload', prevenir);
    return () => window.removeEventListener('beforeunload', prevenir);
  }, [modifie]);

  const changer = (nom, valeur) => {
    setModifie(true);
    setErreur(null);
    setChamps((avant) => ({ ...avant, [nom]: valeur,
      ...(nom === 'id_filiere' && { id_cours: '', groupes: [] }), ...(nom === 'id_annee' && { groupes: [] }),
    }));
  };
  const champ = (nom, cle = nom, convertir = (v) => v) => ({
    nom, value: valeurs[cle], message: (soumission || touches[cle]) && validation.champsInvalides[cle],
    onChange: (e) => changer(cle, convertir(e.target.value)),
    onBlur: () => setTouches((avant) => ({ ...avant, [cle]: true })),
  });
  const liste = (choix) => [{ id: '', nom: t('projetsFiliere.choisir') }, ...choix];
  const enId = (v) => Number(v) || '';
  const annuler = async () => {
    if (envoi) return;
    if (!modifie || await confirmer({ titre: t('projetsFiliere.quitterSaisie'), message: t('projetsFiliere.perteSaisie'), libelle: t('projetsFiliere.quitter') })) fermer();
  };
  const sauver = async (event) => {
    event.preventDefault();
    setSoumission(true);
    setErreur(null);
    if (!validation.valide || !choix.donnees || envoi) return;
    setEnvoi(true);
    try {
      const corps = corpsProjet(valeurs, !projet, encadrantModifiable);
      terminer(await (projet ? projetsFiliere.modifier(projet.id_projet, corps) : projetsFiliere.creer(corps)));
    } catch (e) {
      setErreur(erreurDuProjet(e, projet ? 'modification' : 'creation'));
    } finally {
      setEnvoi(false);
    }
  };

  const enseignants = (encadrants.donnees?.enseignants ?? []).map(({ id_user, user }) => ({ id: id_user, nom: nomEncadrant(user) }));
  const actuel = projet?.gestion.id_encadrant_principal;
  if (actuel && !enseignants.some(({ id }) => id === actuel)) enseignants.push({ id: actuel, nom: nomEncadrant(projet.encadrant_principal) });
  const peutEnregistrer = base.donnees && filieres.length && annees.length && (!(idFiliere && idAnnee) || choix.donnees);

  return <><Dialog open onClose={annuler} aria-labelledby={titreFormulaire} fullWidth maxWidth="sm">
    <DialogTitle id={titreFormulaire}>{t(projet ? 'projetsFiliere.modifier' : 'projetsFiliere.creer')}</DialogTitle>
    <Stack component="form" noValidate onSubmit={sauver} sx={{ minBlockSize: 0 }}>
      <DialogContent dividers>
        <Stack component="fieldset" disabled={envoi} spacing={2} sx={{ border: 0, p: 0, m: 0, minInlineSize: 0 }}>
          {projet && <Typography>{t(`projetsFiliere.${projet.etat}`)}</Typography>}
          {(erreur || (soumission && !validation.valide)) && <Alert severity="error">{t(`projetsFiliere.${erreur ?? 'verifierChamps'}`)}</Alert>}
          {!base.donnees && <EtatLecture lecture={base} referentiel />}
          {base.donnees && (!filieres.length || !annees.length) && <Alert severity="info">{t('projetsFiliere.sansReferentiel')}</Alert>}
          {base.donnees && filieres.length > 0 && annees.length > 0 && <>
            <ChampProjet {...champ('filiere', 'id_filiere', enId)} options={liste(options(filieres, 'id_filiere', 'nom_filiere'))} required disabled={Boolean(projet)} />
            <ChampProjet {...champ('annee', 'id_annee', enId)} options={liste(options(annees, 'id_annee', 'libelle'))} required disabled={Boolean(projet)} />
            <ChampProjet {...champ('titreProjet', 'titre')} required bornes={{ maxLength: 255 }} />
            <ChampProjet {...champ('description')} multiline minRows={3} />
            <Typography variant="body2" color="text.secondary">{t('projetsFiliere.donneesIndividuelles')}</Typography>
            <ChampProjet {...champ('rattachement', 'type')} options={['annuel', 'cours'].map((id) => ({ id, nom: t(`projetsFiliere.${id}`) }))} />
            {champs.type === 'annuel' ? <ChampProjet {...champ('nomAnnuel', 'nom_projet_annuel')} required bornes={{ maxLength: 255 }} />
              : <ChampProjet {...champ('cours', 'id_cours', enId)} options={liste(options(choix.donnees?.cours ?? [], 'id_cours', 'nom_cours'))} required />}
            {!choix.donnees && idFiliere && idAnnee && <EtatLecture lecture={choix} referentiel />}
            {choix.donnees && <Stack component="fieldset" sx={{ border: 0, p: 0, m: 0, minInlineSize: 0 }}>
              <Typography component="legend" variant="h6">{t('projetsFiliere.groupes')}</Typography>
              {soumission && validation.champsInvalides.groupes && <Typography color="error">{t('projetsFiliere.groupesRequis')}</Typography>}
              {choix.donnees.groupes.length === 0 && <Typography>{t('projetsFiliere.sansGroupe')}</Typography>}
              {choix.donnees.groupes.map(({ id_groupe, nom_groupe }) => <FormControlLabel key={id_groupe} sx={{ m: 0, minBlockSize: 44, overflowWrap: 'anywhere' }}
                label={<bdi>{nom_groupe}</bdi>} control={<Checkbox checked={champs.groupes.includes(id_groupe)} onChange={(e) => changer('groupes',
                  e.target.checked ? [...champs.groupes, id_groupe] : champs.groupes.filter((id) => id !== id_groupe))} />} />)}
            </Stack>}
            {soumission && validation.champsInvalides.jalons && <Typography color="error">{t('projetsFiliere.jalonsRequis')}</Typography>}
            <JalonsProjet jalons={champs.jalons} annee={annee} changer={(jalons) => changer('jalons', jalons)} erreurs={validation.jalonsInvalides} soumission={soumission} />
            <ChampProjet {...champ('encadrant', 'id_encadrant_principal', enId)}
              {...(encadrantModifiable ? { options: [{ id: '', nom: t('projetsFiliere.sansEncadrant') }, ...enseignants] }
                : { value: nomEncadrant(projet?.encadrant_principal) || t('projetsFiliere.sansEncadrant'), slotProps: { inputLabel: { shrink: true }, input: { readOnly: true } }, onChange: undefined })} />
            {encadrants.donnees?.modifiable === false && <Typography role="status">{t('projetsFiliere.enseignantsInterdits')}</Typography>}
            {!encadrants.donnees && <EtatLecture lecture={encadrants} referentiel />}
            <FormControlLabel sx={{ m: 0, minBlockSize: 44 }} label={t('projetsFiliere.garder')}
              control={<Checkbox checked={champs.garder} onChange={(e) => changer('garder', e.target.checked)} />} />
            <Typography role="status">{purge ? t(projet?.livrables ? 'projetsFiliere.purgeLivrables' : 'projetsFiliere.purge', { date: dateCivile(purge, i18n.language) })
              : t(champs.garder ? (projet?.livrables ? 'projetsFiliere.gardeLivrables' : 'projetsFiliere.garde') : 'projetsFiliere.purgeSansJalon')}</Typography>
          </>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap' }}>
        <Button onClick={annuler} sx={cible} disabled={envoi}>{t('projetsFiliere.annuler')}</Button>
        <Button type="submit" variant="contained" sx={cible} disabled={!peutEnregistrer || envoi}>{t(envoi ? 'projetsFiliere.envoi' : 'projetsFiliere.enregistrer')}</Button>
      </DialogActions>
    </Stack>
  </Dialog><ConfirmDialog {...confirmation} /></>;
}
