// Rôle : une simulation (même moteur que le site), sans page web.
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ecran from '../board/Ecran';
import useSimulation from '../jeux/useSimulation';
import AtelierSimulation, { BoutonSimulation } from '../jeux/AtelierSimulation';
import SolutionSimulation from '../jeux/SolutionSimulation';
import { simulationParCode } from '../../../shared/simulations/catalogue.js';
import { libelle } from '../../../shared/jeux/catalogue.js';

const TEXTE = 'font-texte text-base leading-6 text-lettre';

export default function Simulation() {
  const { code } = useLocalSearchParams();
  const jeu = simulationParCode(code);
  const { t, i18n } = useTranslation();
  const router = useRouter();
  return (
    <Ecran espaces={false} titre={jeu ? libelle(jeu.titre, i18n.language) : t('simulations.parcours')}>
      <View className="px-4 py-2">
        <BoutonSimulation onPress={() => (router.canGoBack() ? router.back() : router.replace('/jeux'))}>{t('simulations.retour')}</BoutonSimulation>
      </View>
      {jeu ? <Partie key={jeu.code} jeu={jeu} /> : <Text className={`px-4 ${TEXTE}`}>{t('simulations.acces')}</Text>}
    </Ecran>
  );
}

function Partie({ jeu }) {
  const { t: traduire, i18n } = useTranslation();
  const t = (cle, valeurs = {}) => String(traduire(`simulations.${cle}`, valeurs));
  const texte = (v) => libelle(v, i18n.language);
  const marges = useSafeAreaInsets();
  const { etat, session } = useSimulation(jeu);
  const { resultat } = etat;
  const defi = jeu.defis.find((d) => d.id === etat.defiId);
  const prochain = jeu.defis[jeu.defis.indexOf(defi) + 1];
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: marges.bottom + 24 }}>
        <View className="gap-4 p-4">
          <Text className={TEXTE}>{texte(jeu.objectif)}</Text>
          <Text className={TEXTE}>{t('cadre')}</Text>
          <Text className={TEXTE}>{t('regles')}</Text>
          {etat.statut !== 'pret' ? (
            <View className="gap-2">
              <Text className={TEXTE}>{t(etat.statut === 'chargement' ? 'charger' : etat.statut === 'interdit' ? 'acces' : 'chargementErreur')}</Text>
              {etat.statut !== 'chargement' ? <BoutonSimulation onPress={session.charger}>{t('reessayer')}</BoutonSimulation> : null}
            </View>
          ) : (
            <>
              <Text className={TEXTE}>{t('progression', { count: etat.reussis.length, total: jeu.defis.length, points: etat.points })}</Text>
              {etat.aides.length > 0 ? <Text className={TEXTE}>{t('aides', { count: etat.aides.length })}</Text> : null}
              <View className="flex-row flex-wrap gap-2">
                {jeu.defis.map((d) => {
                  const suite = etat.reussis.includes(d.id) ? t(etat.aides.includes(d.id) ? 'avecSolution' : 'reussi') : '';
                  return (
                    <BoutonSimulation key={d.id} selected={d.id === defi.id} onPress={() => session.choisir(d.id)}>
                      {suite ? `${t('niveau', { n: d.niveau })}, ${suite}` : t('niveau', { n: d.niveau })}
                    </BoutonSimulation>
                  );
                })}
              </View>
              <Text accessibilityRole="header" className="font-demi text-lg text-lettre">{texte(defi.titre)}</Text>
              <Text className={TEXTE}>{texte(defi.consigne)}</Text>
              <AtelierSimulation jeu={jeu} defi={defi} etat={etat} session={session} t={t} texte={texte} />
              <View className="flex-row flex-wrap gap-2">
                <BoutonSimulation disabled={etat.occupe} onPress={session.essayer}>{t(etat.occupe ? 'testEnCours' : 'tester')}</BoutonSimulation>
                <BoutonSimulation disabled={etat.indice} onPress={session.aider}>{t('indice')}</BoutonSimulation>
                <BoutonSimulation onPress={() => session.choisir(defi.id)}>{t('recommencer')}</BoutonSimulation>
                {resultat?.enregistre && prochain ? <BoutonSimulation onPress={() => session.choisir(prochain.id)}>{t('suivant')}</BoutonSimulation> : null}
              </View>
              {etat.indice ? <Text className={TEXTE}>{texte(defi.indice)}</Text> : null}
              <View accessibilityLiveRegion="polite">
                {etat.erreur ? <Text className={TEXTE}>{t(etat.erreur)}</Text> : null}
                {resultat ? (
                  <>
                    <Text className="font-demi text-lg text-lettre">{t(resultat.ok ? 'succes' : 'ajuste')}</Text>
                    {resultat.enregistre ? (
                      <Text className={TEXTE}>
                        {t(resultat.cree ? 'sauvegarde' : 'deja', { points: resultat.points })}
                        {resultat.avec_solution ? `, ${t('avecSolution')}` : ''}
                      </Text>
                    ) : null}
                    {resultat.problemes.map((p, i) => <Text key={i} className={TEXTE}>{t(`problemes.${p.code}`, p.valeurs)}</Text>)}
                  </>
                ) : null}
              </View>
              <SolutionSimulation jeu={jeu} defi={defi} etat={etat} session={session} />
              {(resultat?.enregistre || etat.solution) ? (
                <View>
                  <Text accessibilityRole="header" className="font-demi text-lg text-lettre">{t('bilan')}</Text>
                  <Text className={TEXTE}>{texte(defi.bilan)}</Text>
                </View>
              ) : null}
            </>
          )}
          <Text className={TEXTE}>{t('curriculum', { discipline: texte(jeu.curriculum.discipline), niveaux: jeu.curriculum.niveaux.join(', ') })}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
