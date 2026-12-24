// Rôle : Mes classes de l'enseignant (MOB-23, lot 1) : une carte par cours et groupe, prochaine séance et nombre de supports.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../../board/Ecran';
import { chargerEspace, chargerMesClasses, compterSupports } from '../../classes/api';
import { dernierAppel } from '../../classes/lecture';
import { revenirVersApplications } from '../../navigation/applications';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';

const quand = (seance) => (seance ? `${seance.date} ${seance.heure_debut}` : null);

export default function MesClasses() {
  const { t } = useTranslation();
  const router = useRouter();
  const [liste, setListe] = useState(null);
  const [lecture, setLecture] = useState(null);
  // Seule la dernière demande s'affiche : une réponse en retard n'écrase pas un rechargement plus récent (MOB-16, lot 1a)
  const appels = useRef(dernierAppel()).current;

  const charger = useCallback(() => {
    const numero = appels.lancer();
    setLecture(null);
    chargerMesClasses()
      .then(async (classes) => {
        const lignes = Array.isArray(classes) ? classes : [];
        const avecSupports = await Promise.all(lignes.map(async (c) => {
          try {
            return { ...c, nbSupports: compterSupports(await chargerEspace(c.id_cours, c.id_groupe)) };
          } catch {
            return { ...c, nbSupports: null };
          }
        }));
        if (appels.estDernier(numero)) setListe(avecSupports);
      })
      .catch((erreur) => {
        if (!appels.estDernier(numero)) return;
        setListe([]);
        setLecture(classerLecture(erreur));
      });
  }, [appels]);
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
      <ScrollView>
        {(liste ?? []).map((c) => {
          const seance = quand(c.prochaine_seance);
          const supports = c.nbSupports == null ? null : t('app.classes.supports', { count: c.nbSupports });
          return (
            <Appui
              key={`${c.id_cours}-${c.id_groupe}`}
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
