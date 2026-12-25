// Rôle : supports d'une classe, rangés par section (MOB-23, lot 1, sorti de PartieSupportsEnseignant au lot 3 de MOB-16) : état publié ou brouillon, nombre de lecteurs.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { lecteursDuSupport } from '../../classes/api';
import EtatLecture from '../../ui/EtatLecture';

/** `espace` : la réponse de chargerEspace ; les lecteurs se lisent un support à la fois, un échec n'affiche rien. */
export default function ListeSupports({ espace }) {
  const { t } = useTranslation();
  const [lecteurs, setLecteurs] = useState({});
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

  return (
    <>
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
    </>
  );
}
