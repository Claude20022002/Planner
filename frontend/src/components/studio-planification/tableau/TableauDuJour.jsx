/**
 * Tableau du jour du studio (EDT-09 P1 ; avenant 2 § 8.3, avenant 1 § 4.5.1) : la région, son titre (« Tableau du
 * jour · Mardi 9 janvier »), la barre, l'aide, puis la grille ressources × créneaux (sous 700 px, la liste d'une
 * ressource), la pastille et le panneau après dépose. Les gestes (clavier, glisser, clic puis clic) donnent le verdict
 * de la séance saisie sur toute la vue, et la dépose part à la piste S (`onDeposer`) ; elle rend le panneau par
 * `dernierDepot`. Le regroupement, le zoom et l'aide déjà vue sont retenus par personne (`idPersonne`) ; les
 * propriétés `regroupement`, `campus` et `zoom` ne donnent que le départ. Interface : plan EDT-09 P1, § 4.2. La piste
 * S donne `jeu`, `libelles` et `date`, et inscrit les textes sous `studioPlanificationTableau`.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import useRaisons from '../useRaisons.js';
import BarreTableau from './BarreTableau.jsx';
import { campusDesSalles } from './contexteTableau.js';
import { EtatAvantModele, EtatsDuJour } from './EtatsTableau.jsx';
import GrilleTableau from './GrilleTableau.jsx';
import ListeRessource from './ListeRessource.jsx';
import PanneauDepose from './PanneauDepose.jsx';
import PastilleVerdict from './PastilleVerdict.jsx';
import { modeleTableau } from './modeleTableau.js';
import { jourSuivantAvecSeances } from './navigationTableau.js';
import { phrasesDuPanneau } from './phrasesPanneau.js';
import { motsDuTableau, rangeesDe, textesDuJour, titreDuJour } from './phrasesTableau.js';
import { chercherSeances, regleDeRecherche } from './rechercheTableau.js';
import { REGROUPEMENT_PAR_DEFAUT } from './regroupements.js';
import { ZOOM, styleTableau, zoomBorne } from './styleTableau.js';
import useGestesTableau from './useGestesTableau.js';
import usePreferencesTableau from './usePreferencesTableau.js';
import useVerdictsTableau from './useVerdictsTableau.js';
import { texteDuVerdict } from './verdictsTableau.js';

const ETROIT = '(max-width: 699.95px)';

/**
 * @param {object} props jeu, libelles, date (AAAA-MM-JJ), etat ('pret' | 'chargement' | 'erreur'), onRecharger,
 *   idPersonne, regroupement, campus et zoom de départ, estDansLaPortee (fonction stable), marques (Map id_affectation
 *   → marque), peutEcrire, peutForcer, onDeposer, onChangerJour, dernierDepot, onFermerPanneau, onAnnulerDepot,
 *   onOuvrirSeance, onDemanderAssistant, pleinEcran, onPleinEcran, onNote, onSignet, onMenu
 */
export default function TableauDuJour({
  jeu, libelles, date, etat = 'pret', onRecharger, idPersonne, regroupement: regroupementDepart = REGROUPEMENT_PAR_DEFAUT,
  campus: campusDepart = null, estDansLaPortee, marques, zoom: zoomDepart = ZOOM.defaut, peutEcrire = false,
  peutForcer = false, onDeposer, onChangerJour, dernierDepot = null, onFermerPanneau, onAnnulerDepot, onOuvrirSeance,
  onDemanderAssistant, pleinEcran = false, onPleinEcran, onNote, onSignet, onMenu,
}) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanificationTableau' });
  const langue = i18n.language;
  const idTitre = useId();
  const portee = useId().replace(/[^\w-]/g, '');
  const etroit = useMediaQuery(ETROIT);
  const preferences = usePreferencesTableau({ idPersonne, regroupement: regroupementDepart, zoom: zoomDepart });
  const { regroupement, zoom } = preferences;
  const [campus, setCampus] = useState(campusDepart);
  const [recherche, setRecherche] = useState('');
  const pret = etat === 'pret' && jeu && date;
  const modele = useMemo(
    () => (pret ? modeleTableau(jeu, libelles ?? {}, { date, regroupement, campus, estDansLaPortee }) : null),
    [pret, jeu, libelles, date, regroupement, campus, estDansLaPortee],
  );
  const vide = modele && modele.lignes.every((l) => l.compte === 0);
  const textes = useMemo(() => (modele ? textesDuJour(modele, { t }) : null), [modele, t]);
  const rangees = useMemo(() => (modele ? rangeesDe(modele, t) : []), [modele, t]);
  const trouvees = useMemo(() => (textes ? chercherSeances(rangees, textes, recherche) : []), [rangees, textes, recherche]);
  const campusListe = useMemo(() => campusDesSalles(libelles), [libelles]);
  const racine = useRef(null);
  const refVerdicts = useRef(null);
  const gestes = useGestesTableau({
    racine, modele, jeu, verdicts: refVerdicts, rtl: i18n.dir?.(langue) === 'rtl', peutEcrire, peutForcer, onDeposer,
    onChangerJour, panneauOuvert: Boolean(dernierDepot), onFermerPanneau, pleinEcran, onPleinEcran, onNote, onSignet, onMenu,
  });
  const choisie = gestes.saisie?.seance ?? null;
  const verdicts = useVerdictsTableau({ jeu, modele, choisie, premiere: gestes.premiere });
  useLayoutEffect(() => { refVerdicts.current = verdicts; }, [verdicts]);
  const raccourcis = [onNote && 'N', onSignet && 'B', onMenu && 'Shift+F10'].filter(Boolean).join(' ');
  const donnees = useMemo(() => ({ jeu, libelles }), [jeu, libelles]);
  const raisons = useRaisons({ donnees, choisie });
  const mots = useMemo(() => motsDuTableau(t), [t]);
  const phrases = useMemo(
    () => (dernierDepot && modele ? phrasesDuPanneau(dernierDepot, { jeu, contexte: modele.contexte, t, langue }) : null),
    [dernierDepot, modele, jeu, t, langue],
  );
  const verdictAtteint = gestes.premiere ? verdicts.verdictDe(gestes.premiere) : null;
  const vue = { modele, marques, t, langue, verdicts, raisonCourte: raisons.courte, gestes, enveloppe: racine, peutEcrire, textes, rangees };
  return (
    <Box
      component="section"
      aria-labelledby={idTitre}
      aria-busy={etat === 'chargement' || undefined}
      sx={styleTableau}
      style={{ '--tdj-zoom': zoomBorne(zoom) }}
      data-tdj={portee}
    >
      <Typography id={idTitre} variant="h6" component="h2">
        {date ? `${t('region')} · ${titreDuJour(date, langue)}` : t('region')}
      </Typography>
      <EtatAvantModele etat={etat} t={t} onRecharger={onRecharger} />
      {modele && (
        <>
          <BarreTableau t={t} recherche={recherche} onRecherche={setRecherche} trouvees={trouvees.length}
            onAllerPremiere={() => gestes.aller(trouvees[0]?.cle)} regroupement={regroupement}
            onRegroupement={preferences.changerRegroupement} campusListe={campusListe} campus={campus} onCampus={setCampus}
            zoom={zoom} onZoom={preferences.changerZoom} pleinEcran={pleinEcran} onPleinEcran={onPleinEcran} />
          {trouvees.length > 0 && <style>{regleDeRecherche(portee, trouvees)}</style>}
          <EtatsDuJour t={t} langue={langue} peutEcrire={peutEcrire} aideVue={preferences.aideVue}
            onAideVue={preferences.marquerAideVue} vide={vide} jourSuivant={vide ? jourSuivantAvecSeances(jeu, date) : null}
            onChangerJour={onChangerJour} />
          {modele.colonnes.length > 0 && (etroit
            ? <ListeRessource {...vue} mots={mots} />
            : <GrilleTableau {...vue} idTitre={idTitre} raccourcis={raccourcis} />)}
          <PastilleVerdict etat={verdictAtteint?.verdict} texte={texteDuVerdict(verdictAtteint, mots, raisons.courte)}
            x={gestes.pointeur?.x} y={gestes.pointeur?.y} />
        </>
      )}
      <PanneauDepose depot={modele ? dernierDepot : null} phrases={phrases} t={t} etroit={etroit} onFermer={onFermerPanneau}
        onAnnuler={onAnnulerDepot} onOuvrir={onOuvrirSeance} onAssistant={onDemanderAssistant} />
    </Box>
  );
}
