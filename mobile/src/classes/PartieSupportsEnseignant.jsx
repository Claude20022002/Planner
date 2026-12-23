// Rôle : onglet Supports d'une classe (MOB-23, lot 1) : sections, dépôt fichier ou lien, publier ou brouillon, progression et Arrêter après 10 s.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { creerSection, lecteursDuSupport, publierSupport, TITRES_SECTIONS } from './api';
import { choisirFichierSupport } from './choix';
import { cleRefusDepot, deposerFichier, deposerLien } from './depot';
import ChampTexte from '../formulaire/ChampTexte';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import Appui from '../ui/Appui';
import EtatLecture from '../ui/EtatLecture';
import ProgressionEnvoi from '../ui/ProgressionEnvoi';

const DELAI_ARRETER_MS = 10_000;

export default function PartieSupportsEnseignant({ idCours, idGroupe, espace, lecture, onReessayer }) {
  const { t } = useTranslation();
  const [choix, setChoix] = useState(null);
  const [section, setSection] = useState(null);
  const [publier, setPublier] = useState(true);
  const [lienTitre, setLienTitre] = useState('');
  const [lienUrl, setLienUrl] = useState('');
  const [fichier, setFichier] = useState(null);
  const [pourcent, setPourcent] = useState(null);
  const [peutArreter, setPeutArreter] = useState(false);
  const [refus, setRefus] = useState('');
  const [idBrouillon, setIdBrouillon] = useState(null);
  const [lecteurs, setLecteurs] = useState({});
  const controle = useRef(null);

  const sections = espace?.sections ?? [];

  useEffect(() => {
    let vivant = true;
    const ids = (espace?.sections ?? []).flatMap((s) => (s.supports ?? []).map((x) => x.id_support));
    Promise.all(ids.map(async (id) => {
      try {
        const liste = await lecteursDuSupport(id);
        return [id, (liste ?? []).filter((l) => l.ouvert_le).length];
      } catch {
        return [id, null];
      }
    })).then((paires) => {
      if (vivant) setLecteurs(Object.fromEntries(paires));
    });
    return () => { vivant = false; };
  }, [espace]);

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

  const lancerDepot = async () => {
    if (!section) return;
    setRefus('');
    setIdBrouillon(null);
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
      setChoix(null);
      setFichier(null);
      onReessayer?.();
    } catch (erreur) {
      if (erreur?.name === 'AbortError') setRefus(t('app.classes.depotArrete'));
      else if (erreur?.name === 'BrouillonNonMasque') {
        setIdBrouillon(erreur.id_support);
        setRefus(t('app.classes.brouillonPublie'));
        setChoix(null);
        setFichier(null);
        onReessayer?.();
      } else setRefus(t(cleRefusDepot(erreur)));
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
      <Appui onPress={() => setChoix('menu')} accessibilityRole="button" accessibilityLabel={t('app.classes.ajouter')} className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
        <Text className="font-demi text-base text-sur-accent">{t('app.classes.ajouter')}</Text>
      </Appui>
      {choix === 'menu' ? (
        <View className="mx-4 gap-2">
          {[
            ['fichier', t('app.classes.fichier'), async () => { setFichier(await choisirFichierSupport()); setChoix('fichier'); }],
            ['lien', t('app.classes.lien'), () => setChoix('lien')],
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
        <View className="gap-3 px-4">
          {choix === 'lien' ? (
            <>
              <ChampTexte libelle={t('app.classes.titreLien')} value={lienTitre} onChangeText={setLienTitre} />
              <ChampTexte libelle={t('app.classes.adresseLien')} value={lienUrl} onChangeText={setLienUrl} autoCapitalize="none" />
            </>
          ) : (
            <Text className="font-texte text-base text-lettre">{fichier?.nom}</Text>
          )}
          <Text className="font-texte text-sm text-lettre-attenuee">{t('app.classes.section')}</Text>
          {sections.map((s) => (
            <Appui key={s.id_section} onPress={() => setSection(s.id_section)} accessibilityRole="button" accessibilityState={{ selected: section === s.id_section }} className={`min-h-12 justify-center rounded-petit px-4 ${section === s.id_section ? 'bg-accent' : 'bg-cellule'}`}>
              <Text className={section === s.id_section ? 'font-demi text-base text-sur-accent' : 'font-texte text-base text-lettre'}>{s.titre}</Text>
            </Appui>
          ))}
          <Appui onPress={() => setPublier(true)} accessibilityRole="button" className="min-h-12 justify-center">
            <Text className="font-texte text-base text-lettre">{publier ? '● ' : ''}{t('app.classes.publier')}</Text>
          </Appui>
          <Appui onPress={() => setPublier(false)} accessibilityRole="button" className="min-h-12 justify-center">
            <Text className="font-texte text-base text-lettre">{!publier ? '● ' : ''}{t('app.classes.brouillon')}</Text>
          </Appui>
          {pourcent != null ? <ProgressionEnvoi pourcent={pourcent} onArreter={peutArreter ? () => controle.current?.abort() : undefined} /> : null}
          <BoutonEnvoi titre={t('app.classes.deposer')} onPress={lancerDepot} raison={!section ? t('app.classes.section') : ''} />
        </View>
      ) : null}
      {!sections.some((s) => (s.supports ?? []).length) && sections.length ? <EtatLecture etat="vide" phrase={t('app.classes.aucunSupport')} /> : null}
      {sections.map((s) => (
        <View key={s.id_section} className="gap-2 px-4">
          <Text className="font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{s.titre}</Text>
          {(s.supports ?? []).map((support) => (
            <View key={support.id_support} className="rounded-petit bg-cellule p-4">
              <Text className="font-demi text-base text-lettre">{support.titre}</Text>
              <Text className="font-texte text-sm text-lettre-attenuee">
                {support.visible ? t('app.classes.publieEtat') : t('app.classes.brouillonEtat')}
                {lecteurs[support.id_support] != null ? ` · ${t('app.classes.lecteurs', { count: lecteurs[support.id_support] })}` : ''}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
