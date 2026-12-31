// Rôle : onglet Supports d'une classe (MOB-23, lot 1 ; MOB-16, lot 3) : sections, dépôt fichier ou lien, publier ou brouillon, progression et Arrêter après 10 s ;
// reçu avec la section, refus du § 12, relecture de l'espace après une réponse perdue.
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { chargerEspace, creerSection, publierSupport, TITRES_SECTIONS } from './api';
import { choisirFichierSupport } from './choix';
import { cleRefusDepot, deposerFichier, deposerLien, reponsePerdue } from './depot';
import { cleRecu, idsSupports, supportArrive, titreAttendu, titreSection } from '../enseignant/supports/recu';
import CopieSections from '../enseignant/supports/CopieSections';
import FeuilleSection from '../enseignant/supports/FeuilleSection';
import FormulaireSupport from '../enseignant/supports/FormulaireSupport';
import ListeSupports from '../enseignant/supports/ListeSupports';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import Appui from '../ui/Appui';
import EnvoiReussi from '../ui/EnvoiReussi';
import EtatLecture from '../ui/EtatLecture';
import ProgressionEnvoi from '../ui/ProgressionEnvoi';
import { useCopieTemporaire } from '../fichiers/copies';

const DELAI_ARRETER_MS = 10_000;
/** Un fichier fait filer la barre avant la coche ; un lien n'a que la coche */
const SANS_RECU = { fichier: '', lien: '' };

/** Un seul bouton d'ajout à la fois : créer les sections, puis « Ajouter », qui laisse sa place au choix et au formulaire. */
export default function PartieSupportsEnseignant({ idCours, idGroupe, espace, lecture, onReessayer }) {
  const { t } = useTranslation();
  const [choix, setChoix] = useState(null);
  const [section, setSection] = useState(null);
  const [publier, setPublier] = useState(true);
  const [lienTitre, setLienTitre] = useState('');
  const [lienUrl, setLienUrl] = useState('');
  const [fichier, setFichier] = useState(null);
  const pendantEnvoi = useCopieTemporaire(fichier?.uri);
  const [pourcent, setPourcent] = useState(null);
  const [peutArreter, setPeutArreter] = useState(false);
  const [refus, setRefus] = useState('');
  const [idBrouillon, setIdBrouillon] = useState(null);
  const [recu, setRecu] = useState(SANS_RECU);
  // La section ouverte dans sa feuille : { section }, ou { section: null } pour une nouvelle ; null : feuille fermée
  const [edition, setEdition] = useState(null);
  const controle = useRef(null);

  const sections = espace?.sections ?? [];

  const creerTrois = async () => {
    for (const titre of TITRES_SECTIONS) await creerSection(idCours, idGroupe, titre);
    onReessayer?.();
  };

  const reessayerBrouillon = async () => {
    if (!idBrouillon) return;
    try {
      await publierSupport(idBrouillon, false);
      setIdBrouillon(null);
      setRefus('');
      onReessayer?.();
    } catch {
      setRefus(t('app.classes.brouillonPublie'));
    }
  };

  const reussi = (nomSection) => {
    setRecu({ ...SANS_RECU, [choix]: t(cleRecu(publier), { section: nomSection }) });
    setChoix(null);
    setFichier(null);
    onReessayer?.();
  };

  // Réponse perdue : l'envoi a pu arriver ; l'espace relu le dit avant tout nouvel essai (§ 10 du plan MOB-16)
  const verifierArrivee = async (attendu) => {
    try {
      return supportArrive(await chargerEspace(idCours, idGroupe), attendu);
    } catch {
      return null;
    }
  };

  const brouillonVisible = (idSupport) => {
    setIdBrouillon(idSupport);
    setRefus(t('app.classes.brouillonPublie'));
    setChoix(null);
    setFichier(null);
    onReessayer?.();
  };

  const lancerDepot = async () => {
    if (!section) return;
    setRefus('');
    setRecu(SANS_RECU);
    setIdBrouillon(null);
    const nomSection = titreSection(espace, section);
    const attendu = { idSection: section, avant: idsSupports(espace), titre: titreAttendu({ mode: choix, titreLien: lienTitre, nomFichier: fichier?.nom }) };
    const abort = new AbortController();
    controle.current = abort;
    const debut = Date.now();
    setPourcent(0);
    const timer = setTimeout(() => setPeutArreter(true), DELAI_ARRETER_MS);
    try {
      if (choix === 'lien') {
        await deposerLien({ idSection: section, titre: lienTitre, url: lienUrl, publier });
      } else if (fichier) {
        await deposerFichier({
          idSection: section,
          uri: fichier.uri,
          nom: fichier.nom,
          type: fichier.type,
          octets: fichier.octets,
          publier,
          signal: abort.signal,
          surProgression: (p) => {
            if (Date.now() - debut >= 1000) setPourcent(p);
          },
        });
      }
      reussi(nomSection);
    } catch (erreur) {
      if (erreur?.name === 'AbortError') setRefus(t('app.classes.depotArrete'));
      else if (erreur?.name === 'BrouillonNonMasque') brouillonVisible(erreur.id_support);
      else {
        const arrive = reponsePerdue(erreur) ? await verifierArrivee(attendu) : null;
        // Arrivé sans réponse : publié ; s'il devait rester en brouillon, son masquage n'a pas eu lieu
        if (arrive && (publier || !arrive.visible)) reussi(nomSection);
        else if (arrive) brouillonVisible(arrive.id_support);
        else {
          setRefus(t(cleRefusDepot(erreur, choix)));
          if (reponsePerdue(erreur)) onReessayer?.();
        }
      }
    } finally {
      clearTimeout(timer);
      setPourcent(null);
      setPeutArreter(false);
    }
  };

  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={onReessayer} />;

  return (
    <View className="gap-3 pb-10">
      {!sections.length ? (
        <View className="gap-3 px-4">
          <Text className="font-texte text-base text-lettre">{t('app.classes.creerSectionsAide')}</Text>
          <BoutonEnvoi titre={t('app.classes.creerSections')} onPress={creerTrois} />
        </View>
      ) : null}
      {sections.length && !choix ? <Appui onPress={() => { setRecu(SANS_RECU); setChoix('menu'); }} accessibilityRole="button" accessibilityLabel={t('app.classes.ajouter')} className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
        <Text className="font-demi text-base text-sur-accent">{t('app.classes.ajouter')}</Text>
      </Appui> : null}
      {choix === 'menu' ? (
        <View className="mx-4 gap-2">
          {[
            ['fichier', t('app.classes.fichier'), async () => { const choisi = await choisirFichierSupport(); if (choisi) { setFichier(choisi); setChoix('fichier'); } }],
            ['lien', t('app.classes.lien'), () => setChoix('lien')],
            ['section', t('app.classes.section'), () => { setChoix(null); setEdition({ section: null }); }],
          ].map(([cle, libelle, action]) => (
            <Appui key={cle} onPress={action} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{libelle}</Text>
            </Appui>
          ))}
        </View>
      ) : null}
      {refus ? (
        <View className="gap-2 px-4">
          <Text className="font-texte text-sm text-lettre">{refus}</Text>
          {idBrouillon ? (
            <Appui onPress={reessayerBrouillon} accessibilityRole="button" accessibilityLabel={t('app.tableau.reessayer')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{t('app.tableau.reessayer')}</Text>
            </Appui>
          ) : null}
        </View>
      ) : null}
      {choix === 'lien' || choix === 'fichier' ? (
        <FormulaireSupport
          mode={choix}
          fichier={fichier}
          lien={{ titre: lienTitre, url: lienUrl }}
          onLien={({ titre, url }) => { setLienTitre(titre); setLienUrl(url); }}
          sections={sections}
          section={section}
          onSection={setSection}
          publier={publier}
          onPublier={setPublier}
          onEnvoyer={() => pendantEnvoi(lancerDepot)}
        />
      ) : null}
      {/* Hors du formulaire, qui se ferme à la réussite : la même barre va jusqu'à la coche */}
      {choix === 'fichier' || recu.fichier || recu.lien ? <View className="px-4">
        <ProgressionEnvoi pourcent={choix === 'fichier' ? pourcent : null} onArreter={peutArreter ? () => controle.current?.abort() : undefined} recu={recu.fichier} />
        <EnvoiReussi>{recu.lien}</EnvoiReussi>
      </View> : null}
      {choix && pourcent === null ? (
        <Appui onPress={() => { setChoix(null); setFichier(null); setRefus(''); }} accessibilityRole="button" accessibilityLabel={t('app.commun.annuler')} className="mx-4 min-h-12 items-center justify-center">
          <Text className="font-demi text-sm text-lettre-attenuee">{t('app.commun.annuler')}</Text>
        </Appui>
      ) : null}
      <ListeSupports espace={espace} onModifierSection={(s) => setEdition({ section: s })} />
      {sections.length ? <CopieSections idCours={idCours} idGroupe={idGroupe} /> : null}
      {edition ? <FeuilleSection idCours={idCours} idGroupe={idGroupe} section={edition.section} relire={onReessayer} fermer={() => setEdition(null)} /> : null}
    </View>
  );
}
