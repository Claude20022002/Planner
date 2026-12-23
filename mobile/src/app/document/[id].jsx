// Rôle : une ancienne adresse de document ouvre l'aperçu. Un support de classe reste sur source=support. Plus d'appel hors de Planner.
import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { uidBibliotheque } from '../../documents/bibliothequePlanner';

const texte = (valeur) => (typeof valeur === 'string' ? valeur : '');

export default function Document() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const support = texte(params.support);
  const uid = uidBibliotheque(params.bibliotheque) || texte(params.id);
  const titre = texte(params.titre);
  const mime = texte(params.mime);
  const taille = texte(params.taille);

  useEffect(() => {
    if (/^\d{1,10}$/.test(support)) {
      router.replace({ pathname: '/apercu', params: { source: 'support', id: support, titre, mime, taille } });
      return;
    }
    router.replace({ pathname: '/apercu', params: { source: 'bibliotheque', id: uid, titre, mime, taille } });
  }, [router, support, uid, titre, mime, taille]);

  return null;
}
