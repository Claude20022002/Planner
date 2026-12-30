// Rôle : Mes classes de l'enseignant (MOB-23, lot 1) : une carte par cours et groupe, prochaine séance et nombre de supports, qui arrive après la liste.
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../../board/Ecran';
import { chargerEspace, chargerMesClasses, compterSupports } from '../../classes/api';
import { dernierAppel } from '../../classes/lecture';
import { revenirVersApplications } from '../../navigation/applications';
import { heure, jour } from '../../quand';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';

const LONG = { weekday: 'long', day: 'numeric', month: 'short' };
const quand = (seance, langue) => (seance ? [jour(seance.date, langue, LONG), heure(seance.heure_debut, langue)].filter(Boolean).join(', ') : null);
const cleDe = (c) => `${c.id_cours}-${c.id_groupe}`;

export default function MesClasses() {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const router = useRouter();
  const [liste, setListe] = useState(null);
  const [nombres, setNombres] = useState({}); // supports de chaque classe, au fur et à mesure
  const [lecture, setLecture] = useState(null);
  const [rafraichit, setRafraichit] = useState(false);
  // Seule la dernière demande s'affiche : une réponse en retard n'écrase pas un rechargement plus récent (MOB-16, lot 1a)
  const appels = useRef(dernierAppel()).current;

  const charger = useCallback(() => {
    const numero = appels.lancer();
    setLecture(null);
    // Un compte qui échoue n'est pas écrit : la classe s'ouvre quand même
    const compterClasse = (c) => chargerEspace(c.id_cours, c.id_groupe).then((espace) => {
      if (appels.estDernier(numero)) setNombres((n) => ({ ...n, [cleDe(c)]: compterSupports(espace) }));
    }).catch(() => {});
    return chargerMesClasses()
      .then((classes) => {
        if (!appels.estDernier(numero)) return;
        const lignes = Array.isArray(classes) ? classes : [];
        setListe(lignes);
        lignes.forEach(compterClasse);
      })
      .catch((erreur) => {
        if (!appels.estDernier(numero)) return;
        setListe((l) => l ?? []);
        setLecture(classerLecture(erreur));
      });
  }, [appels]);
  const tirer = async () => {
    setRafraichit(true);
    await charger();
    setRafraichit(false);
  };
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  return (
    <Ecran
      titre={t('app.classes.titre')}
      espaces={false}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}
    >
      {liste === null ? <EtatLecture etat="chargement" /> : null}
      {lecture ? <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? t('app.classes.horsLigne') : t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {liste && !lecture && !liste.length ? <EtatLecture etat="vide" phrase={t('app.classes.vide')} /> : null}
      <ScrollView refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}>
        {(liste ?? []).map((c) => {
          const seance = quand(c.prochaine_seance, i18n.language);
          const supports = nombres[cleDe(c)] == null ? null : t('app.classes.supports', { count: nombres[cleDe(c)] });
          return (
            <Appui
              key={cleDe(c)}
              onPress={() => router.push(`/classes/${c.id_cours}-${c.id_groupe}`)}
              accessibilityRole="button"
              accessibilityLabel={[c.nom_cours, c.nom_groupe, seance ? t('app.classes.seance', { quand: seance }) : t('app.classes.aucuneSeance'), supports].filter(Boolean).join('. ')}
              accessibilityHint={t('app.classes.ouvrirAide')}
              className="mx-4 mb-3 min-h-12 flex-row items-center gap-3 rounded-petit bg-cellule p-4"
            >
              <View className="flex-1 gap-1">
                <Text className="font-demi text-base text-lettre">{c.nom_cours}</Text>
                <Text className="font-texte text-sm text-accent">{c.nom_groupe}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{seance ? t('app.classes.seance', { quand: seance }) : t('app.classes.aucuneSeance')}</Text>
                {supports ? <Text className="font-texte text-sm text-lettre-attenuee">{supports}</Text> : null}
              </View>
              <Icone de={ChevronRight} taille={20} />
            </Appui>
          );
        })}
      </ScrollView>
    </Ecran>
  );
}
