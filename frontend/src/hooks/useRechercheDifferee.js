import { useEffect, useState } from 'react';

/**
 * Valeur d'un champ de recherche, rendue `delai` ms après la dernière frappe (fix-recherche-comptes) :
 * le texte tapé s'affiche aussitôt, seule la requête au serveur attend que la frappe s'arrête.
 * Les espaces autour sont retirés.
 */
export default function useRechercheDifferee(valeur, delai = 300) {
    const [differee, setDifferee] = useState(() => valeur.trim());

    useEffect(() => {
        const minuterie = setTimeout(() => setDifferee(valeur.trim()), delai);
        return () => clearTimeout(minuterie);
    }, [valeur, delai]);

    return differee;
}
