// Rôle : Mes projets de l'enseignant (MOB-23, lot 4) : ceux qu'il gère et ceux de ses groupes, page par page ; « Créer un projet » s'il gère au moins une filière (le serveur tranche) ; en ligne seulement.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Groupe from '../../ui/Groupe';
import Appui from '../../ui/Appui';
import { jour } from '../../quand';
import { libelleRattachement } from '../../projets/lire';
import { chargerProjetsEnseignant } from '../../enseignant/projets/api';

/** Peut-il créer ? Responsable d'une filière, ou portée de planification (comme le site). */
export const peutCreer = (u) => Boolean(u?.responsabilites?.length) || ((u?.droits ?? []).includes('planning.ecrire') && (u?.portees ?? []).some((p) => p.role === 'resp_planification'));

export default function ProjetsEnseignant() {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.projetsEnseignant.${cle}`, options);
  const router = useRouter();
  const { utilisateur } = useAuth();
  const [liste, setListe] = useState({ projets: [], page: 1, suite: false });
  const [lecture, setLecture] = useState('chargement');
  const numero = useRef(0);

  const charger = useCallback(async (page = 1) => {
    const ici = ++numero.current;
    try {
      const lue = await chargerProjetsEnseignant(page);
      if (ici !== numero.current) return;
      setListe((l) => (page === 1 ? lue : { ...lue, projets: [...l.projets, ...lue.projets] }));
      setLecture(null);
    } catch (e) {
      if (ici === numero.current) setLecture(classerLecture(e));
    }
  }, []);
  useFocusEffect(useCallback(() => { charger(1); }, [charger]));

  return (
    <Ecran titre={tx('titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 32, paddingTop: 8 }}>
        {peutCreer(utilisateur) ? (
          <Appui onPress={() => router.push('/projets-enseignant/nouveau')} accessibilityRole="button" accessibilityLabel={tx('creer')} className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx('creer')}</Text>
          </Appui>
        ) : null}
        {lecture === 'chargement' ? <EtatLecture etat="chargement" /> : null}
        {lecture && lecture !== 'chargement' ? <EtatLecture etat={lecture} phrase={tx('echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger(1)} /> : null}
        {!lecture && !liste.projets.length ? <EtatLecture etat="vide" phrase={tx('vide')} /> : null}
        {!lecture ? (
          <Groupe>
            {liste.projets.map((p) => (
              <Appui key={p.id} onPress={() => router.push(`/projets-enseignant/${p.id}`)} accessibilityRole="button" accessibilityLabel={p.titre} accessibilityHint={tx('ouvrir')} className="min-h-12 gap-1 px-4 py-3">
                <Text className="font-demi text-base text-lettre">{p.titre}</Text>
                {p.rattachement ? <Text className="font-texte text-sm text-lettre-attenuee">{libelleRattachement(p.rattachement, t)}</Text> : null}
                {p.gerable ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('aGerer')}</Text> : null}
                {p.prochainJalon ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('prochainJalon', { titre: p.prochainJalon.titre, date: jour(p.prochainJalon.date, i18n.language) })}</Text> : null}
              </Appui>
            ))}
          </Groupe>
        ) : null}
        {!lecture && liste.suite ? (
          <View className="px-4">
            <Appui onPress={() => charger(liste.page + 1)} accessibilityRole="button" accessibilityLabel={tx('plus')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{tx('plus')}</Text>
            </Appui>
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
