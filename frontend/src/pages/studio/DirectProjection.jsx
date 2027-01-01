import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Fullscreen, FullscreenExit, QuestionMark } from '@mui/icons-material';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ClassementProjete, { FinProjetee } from '../../components/studio/direct/ClassementProjete';
import PanneauAcces from '../../components/studio/direct/PanneauAcces';
import RaccourcisDialog from '../../components/studio/direct/RaccourcisDialog';
import SceneQuestion from '../../components/studio/direct/SceneQuestion';
import { useRelecture, useRestant } from '../../components/studio/direct/outilsDirect';
import { variablesDirect } from '../../components/studio/direct/themeDirect';
import useEcranProjete from '../../hooks/useEcranProjete';
import useTelecommande from '../../hooks/useTelecommande';
import useTitreOnglet from '../../hooks/useTitreOnglet';
import { directAPI } from '../../services/studioApi';
import '../../components/studio/direct/tableau.css';

/**
 * Quiz en direct, tableau à projeter (QJE-19, lot A), en pleine page : à gauche, de quoi rejoindre et le
 * chrono ; à droite, la question, sa correction, le classement et la fin. L'enseignant fait avancer la
 * partie au bouton, au clavier ou à la télécommande ; le serveur ferme une question dès que le temps est
 * écoulé ou que tout le monde a répondu.
 */

/** Un second appui juste après un changement d'étape est un double clic : il sauterait la correction. */
const PAUSE_MS = 500;

/** Actions de chaque étape : [action, libellé], la principale en dernier. */
const actionsDe = ({ etape, index, total }) => {
  const suite = ['suivante', index + 1 >= total ? 'podium' : 'suivante'];
  if (etape === 'attente') return [['suivante', 'commencer']];
  if (etape === 'question') return [['fermer', 'fermerVote']];
  if (etape === 'correction') return [['classement', 'montrerClassement'], suite];
  return etape === 'classement' ? [suite] : [];
};

function Attente({ vue }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="fil">{t('direct.ecran.questions', { count: vue.total })}</p>
      <p className="compte" role="status">
        {vue.joueurs ? t('direct.ecran.arrives', { count: vue.joueurs }) : t('direct.ecran.personne')}
      </p>
      <ul className="noms">
        {(vue.arrivees ?? []).map((nom, i) => (
          <li key={`${nom}-${i}`} dir="auto">{nom}</li>
        ))}
      </ul>
    </>
  );
}

export default function DirectProjection() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mode } = useTheme().palette;
  const [vue, setVue] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [fenetre, setFenetre] = useState(null); // « terminer » ou « raccourcis »
  const { pleinEcran, basculerPleinEcran } = useEcranProjete();
  const monte = useRef(true);
  const occupe = useRef(false);
  const changeLe = useRef(0);
  const actionsLancees = useRef(0);
  useTitreOnglet(vue?.titre);
  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
    };
  }, []);

  const lire = useCallback(async () => {
    const avant = actionsLancees.current;
    try {
      const v = await directAPI.vue(id);
      // Une lecture partie avant un appui, ou pendant, rapporterait l'étape d'avant
      if (!monte.current || avant !== actionsLancees.current) return;
      setVue(v);
      setErreur(null);
    } catch (e) {
      if (monte.current) setErreur(e?.message || t('direct.ecran.erreur'));
    }
  }, [id, t]);
  useRelecture(lire, vue?.etape !== 'termine');
  const restant = useRestant(vue, vue?.maintenant_ms);
  useEffect(() => {
    changeLe.current = Date.now();
  }, [vue?.etape, vue?.index]);

  const agir = async (action) => {
    if (occupe.current || (action !== 'terminer' && Date.now() - changeLe.current < PAUSE_MS)) return;
    occupe.current = true;
    actionsLancees.current += 1;
    setEnvoi(true);
    let relire = false;
    try {
      const v = await directAPI.agir(id, action);
      if (monte.current) {
        setVue(v);
        setErreur(null);
      }
    } catch (e) {
      // Le serveur a changé d'étape juste avant l'appui (temps écoulé) : on montre où il en est
      if (e?.status === 409) relire = true;
      else if (monte.current) setErreur(e?.message || t('direct.ecran.erreur'));
    } finally {
      actionsLancees.current += 1;
      occupe.current = false;
      if (monte.current) setEnvoi(false);
    }
    if (relire) await lire();
  };

  const termine = vue?.etape === 'termine';
  const actions = vue ? actionsDe(vue) : [];
  const principale = termine ? () => navigate(`/studio-quiz/passations/${id}`) : actions.length ? () => agir(actions.at(-1)[0]) : null;
  useTelecommande({ avancer: termine ? null : principale, aide: () => setFenetre('raccourcis') });

  const attente = vue?.etape === 'attente';
  return (
    <div className="cadre-direct" style={variablesDirect(mode)}>
      <main className={attente ? 'tableau-direct attente' : 'tableau-direct'}>
        {vue ? <PanneauAcces vue={vue} restant={restant} /> : <div className="acces" />}
        <div className="scene">
          {erreur && <p className="alerte" role="alert">{erreur}</p>}
          {!vue && !erreur && <Skeleton variant="rounded" height={320} />}
          {vue && <h1 className={attente ? 'grand-titre' : 'lecteur'}><bdi>{vue.titre}</bdi></h1>}
          <p className="lecteur" role="status">{vue?.etape === 'correction' ? t('direct.ecran.voteFerme') : ''}</p>
          {vue && (
            <div key={['question', 'correction'].includes(vue.etape) ? `question-${vue.index}` : vue.etape} className="entre">
              {attente && <Attente vue={vue} />}
              {vue.question && ['question', 'correction'].includes(vue.etape) && <SceneQuestion vue={vue} srcMedia={vue.media ? directAPI.urlMedia(id, vue.media.id_media) : null} />}
              {vue.etape === 'classement' && (
                <>
                  <p className="fil">{t('direct.ecran.apresQuestion', { n: vue.index + 1, total: vue.total })}</p>
                  <h2>{t('direct.ecran.classement')}</h2>
                  <ClassementProjete classement={vue.classement} equipes={vue.equipes} />
                </>
              )}
              {termine && (
                <>
                  <p className="fil"><bdi>{vue.titre}</bdi></p>
                  <h2>{t('direct.ecran.finTitre')}</h2>
                  <FinProjetee classement={vue.classement} equipes={vue.equipes} />
                </>
              )}
            </div>
          )}
          <div className="commandes">
            {vue && !termine && (
              <button type="button" className="bouton discret debut" onClick={() => setFenetre('terminer')}>
                {t('direct.ecran.terminer')}
              </button>
            )}
            {(!vue || attente || termine) && (
              <RouterLink className={termine || !vue ? 'bouton discret debut' : 'bouton discret'} to="/studio-quiz">
                {t('direct.ecran.retour')}
              </RouterLink>
            )}
            <button type="button" className="bouton discret" aria-label={t('direct.raccourcis.titre')} onClick={() => setFenetre('raccourcis')}>
              <QuestionMark fontSize="small" aria-hidden="true" />
            </button>
            <button type="button" className="bouton discret" onClick={basculerPleinEcran}>
              {pleinEcran ? <FullscreenExit aria-hidden="true" /> : <Fullscreen aria-hidden="true" />}
              {pleinEcran ? t('direct.ecran.quitterPleinEcran') : t('direct.ecran.pleinEcran')}
            </button>
            {actions.slice(0, -1).map(([action, libelle]) => (
              <button key={action} type="button" className="bouton trait" aria-disabled={envoi} onClick={() => agir(action)}>
                {t(`direct.ecran.${libelle}`)}
              </button>
            ))}
            {principale && (
              // Même bouton d'une étape à l'autre : le clavier garde sa place
              <button key="principale" type="button" className="bouton plein" aria-disabled={envoi} onClick={principale}>
                {t(`direct.ecran.${termine ? 'voirResultats' : actions.at(-1)[1]}`)}
              </button>
            )}
          </div>
        </div>
      </main>
      <RaccourcisDialog ouvert={fenetre === 'raccourcis'} onFermer={() => setFenetre(null)} />
      <ConfirmDialog
        open={fenetre === 'terminer'}
        title={t('direct.ecran.terminerTitre')}
        message={t('direct.ecran.terminerTexte')}
        confirmLabel={t('direct.ecran.terminer')}
        cancelLabel={t('common.cancel')}
        onConfirm={() => {
          setFenetre(null);
          agir('terminer');
        }}
        onCancel={() => setFenetre(null)}
      />
    </div>
  );
}
