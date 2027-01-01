/**
 * Page d'un devoir fichier (COU-02, lot b) : l'enseignant dépose l'énoncé, note et peut accepter tous les formats (COU-19),
 * l'étudiant lit les consignes, coche les points à vérifier (COU-17), dépose sa copie et voit le retard, la règle du devoir, la note et le commentaire.
 * Le drapeau éteint ramène à la page d'où chacun vient.
 */
import { Link as RouterLink, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import { natureLue } from '../../../../shared/devoirs/natures.js';
import { pointsLus } from '../../../../shared/devoirs/pointsAVerifier.js';
import { useAuth } from '../../contexts/AuthContext';
import { localeEcran } from '../../utils/dates';
import { devoirsFichierAPI, ouvrirLien, preparerEnvoi } from '../../services/devoirsFichier';
import { useToast } from '../../contexts/ToastContext';
import { EtatsDevoir } from '../../components/devoirsFichier/etats';
import { cleRegle, estTraite, poidsLisible } from '../../components/devoirsFichier/phrases';
import { useDetailDevoir } from '../../components/devoirsFichier/charger';
import DepotFichier from '../../components/devoirsFichier/DepotFichier';
import Copies from '../../components/devoirsFichier/Copies';
import NaturePubliee from '../../components/devoirsFichier/NaturePubliee';
import PointsPublies from '../../components/devoirsFichier/PointsPublies';

const cible = { minHeight: 44 };
// L'étudiant vient d'« À faire », seule liste de ses devoirs (COU-16)
const A_FAIRE = '/mes-cours/a-faire';
const dateEcrite = (iso, langue) => new Date(iso).toLocaleString(localeEcran(langue), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** Ce que permet la règle de retard, sous la date limite (COU-02, lot 2). */
function RegleRetard({ devoir }) {
  const { t, i18n } = useTranslation();
  const cle = cleRegle(devoir);
  if (!cle) return null;
  return <Typography variant="body2" color="text.secondary">{t(`devoirsFichier.${cle}`, { date: devoir.date_fermeture ? dateEcrite(devoir.date_fermeture, i18n.language) : '' })}</Typography>;
}

function Coquille({ children, retour }) {
  const { t } = useTranslation();
  return (
    <DashboardLayout>
      <Button component={RouterLink} to={retour} sx={{ ...cible, marginBlockEnd: 1 }}>{t('devoirsFichier.retour')}</Button>
      <Box sx={{ display: 'grid', gap: 1.5 }}>{children}</Box>
    </DashboardLayout>
  );
}

function Enseignant({ id }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { donnees, etat, charger } = useDetailDevoir(id);
  const textes = { ...t('devoirsFichier.etats.etudiant', { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };
  const unites = { ko: t('devoirsFichier.ko'), mo: t('devoirsFichier.mo') };
  const telechargerEnonce = () => devoirsFichierAPI.lienEnonce(id).then((r) => ouvrirLien(r.url)).catch(() => toast.error(t('devoirsFichier.echecEnvoi')));
  if (etat !== 'contenu') {
    return (
      <Coquille retour="/jeux">
        <EtatsDevoir etat={etat} textes={textes} onReessayer={charger} onAction={() => navigate('/jeux')} />
      </Coquille>
    );
  }
  const { devoir, enonce, copies } = donnees;
  const date = dateEcrite(devoir.date_limite, i18n.language);
  return (
    <Coquille retour="/jeux">
      <Typography variant="h5" component="h1">{devoir.titre}</Typography>
      <Typography variant="body2" color="text.secondary">{t(devoir.ouvert ? 'devoirsFichier.avant' : 'devoirsFichier.clos', { date })}</Typography>
      <RegleRetard devoir={devoir} />
      <Typography variant="h6" component="h2">{t('devoirsFichier.consignes')}</Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{devoir.consignes || t('devoirsFichier.sansConsigne')}</Typography>
      <NaturePubliee idDevoir={id} nature={natureLue(devoir.nature)} onFait={charger} />
      <PointsPublies idDevoir={id} points={pointsLus(devoir.points_a_verifier)} onFait={charger} />
      <Typography variant="h6" component="h2">{t('devoirsFichier.enonce')}</Typography>
      {enonce && (
        <Button variant="outlined" sx={cible} onClick={telechargerEnonce}>
          {t('devoirsFichier.telecharger', { poids: poidsLisible(enonce.taille, unites) })}
        </Button>
      )}
      <DepotFichier
        existant={enonce}
        envoyer={(fichier, progres) => preparerEnvoi(`/devoirs/${id}/enonce`, fichier, progres)}
        onFini={charger}
        libelleDeposer={t('devoirsFichier.deposerEnonce')}
        libelleRemplacer={t('devoirsFichier.remplacerEnonce')}
      />
      <Copies idDevoir={id} copies={copies ?? []} onNote={charger} />
    </Coquille>
  );
}

function Etudiant({ id }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { donnees, etat, charger } = useDetailDevoir(id);
  const textes = { ...t('devoirsFichier.etats.etudiant', { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };
  const unites = { ko: t('devoirsFichier.ko'), mo: t('devoirsFichier.mo') };
  if (etat !== 'contenu') {
    return (
      <Coquille retour={A_FAIRE}>
        <EtatsDevoir
          etat={etat}
          textes={textes}
          onReessayer={charger}
          onAction={() => navigate(A_FAIRE)}
        />
      </Coquille>
    );
  }
  const { devoir, enonce, copie, rendu } = donnees;
  const date = dateEcrite(devoir.date_limite, i18n.language);
  const note = (rendu?.note ?? null) !== null;
  const traite = estTraite(rendu);
  return (
    <Coquille retour={A_FAIRE}>
      <Typography variant="h5" component="h1">{devoir.titre}</Typography>
      <Typography variant="body2">{t(devoir.ouvert ? 'devoirsFichier.avant' : 'devoirsFichier.clos', { date })}</Typography>
      <RegleRetard devoir={devoir} />
      {rendu?.en_retard && <Typography role="status">{t('devoirsFichier.enRetard')}</Typography>}
      <Typography variant="h6" component="h2">{t('devoirsFichier.consignes')}</Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{devoir.consignes || t('devoirsFichier.etats.etudiant.vide')}</Typography>
      <Typography variant="h6" component="h2">{t('devoirsFichier.enonce')}</Typography>
      {enonce ? (
        <Button variant="outlined" sx={cible} onClick={() => devoirsFichierAPI.lienEnonce(id).then((r) => ouvrirLien(r.url)).catch(() => toast.error(t('devoirsFichier.echecEnvoi')))}>
          {t('devoirsFichier.telecharger', { poids: poidsLisible(enonce.taille, unites) })}
        </Button>
      ) : (
        <Typography variant="body2">{t('devoirsFichier.aucunFichier')}</Typography>
      )}
      {traite && (
        <Box>
          <Typography>{note ? t('devoirsFichier.note', { note: rendu.note }) : t('devoirsFichier.valideSansNote')}</Typography>
          {rendu.commentaire && <Typography sx={{ whiteSpace: 'pre-wrap' }}>{rendu.commentaire}</Typography>}
        </Box>
      )}
      <Typography variant="h6" component="h2">{t('devoirsFichier.maCopie')}</Typography>
      <DepotFichier
        copie
        nature={natureLue(devoir.nature)}
        existant={copie}
        points={pointsLus(devoir.points_a_verifier)}
        bloque={traite && (note ? 'dejaNotee' : 'dejaValidee')}
        ferme={devoir.depot_ouvert === false}
        envoyer={(fichier, progres) => preparerEnvoi(`/devoirs/${id}/copie`, fichier, progres)}
        onFini={charger}
        libelleDeposer={t('devoirsFichier.deposerCopie')}
        libelleRemplacer={t('devoirsFichier.remplacerCopie')}
      />
    </Coquille>
  );
}

export default function DevoirFichier() {
  const { id } = useParams();
  const { user } = useAuth();
  const enseignant = user?.role === 'enseignant';
  if (!DEVOIRS_FICHIER_ACTIFS) return <Navigate to={enseignant ? '/jeux' : '/mes-cours'} replace />;
  return enseignant ? <Enseignant id={id} /> : <Etudiant id={id} />;
}
