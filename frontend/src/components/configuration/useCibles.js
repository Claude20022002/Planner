/**
 * Les listes du référentiel que l'onglet des règles et l'historique lisent (ADM-02c) : les cibles que
 * l'assistant propose (rien d'autre, R-8), leurs noms pour composer les phrases, et les périodes du
 * contrôle de place. Lues une fois, par les routes existantes ; les rythmes sont les `regime` des créneaux.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { calendrierAPI, coursAPI, creneauAPI, enseignantAPI, filiereAPI, groupeAPI, salleAPI } from '../../services/api';
import { nomsDesCibles } from './phrases';

const VIDES = { filieres: [], groupes: [], matieres: [], salles: [], enseignants: [], rythmes: [], annees: [] };

export default function useCibles() {
    const { t } = useTranslation();
    const [listes, setListes] = useState(null);
    const charge = useRef(false);

    const chargerUneFois = useCallback(async () => {
        if (charge.current) return;
        charge.current = true;
        try {
            const [filieres, groupes, matieres, salles, enseignants, creneaux, annees] = await Promise.all([
                filiereAPI.getTous(),
                groupeAPI.getTous(),
                coursAPI.getTous(),
                salleAPI.getTous(),
                enseignantAPI.getTous(),
                creneauAPI.getTous(),
                calendrierAPI.getAnnees(),
            ]);
            const rythmes = [...new Set(creneaux.map((c) => c.regime).filter(Boolean))];
            setListes({ filieres, groupes, matieres, salles, enseignants, rythmes, annees });
        } catch {
            // Sans listes, les phrases nomment les cibles par leur numéro ; un nouvel essai à la prochaine ouverture
            charge.current = false;
            setListes(VIDES);
        }
    }, []);

    const noms = useMemo(() => nomsDesCibles(listes ?? VIDES, t), [listes, t]);
    return { listes, noms, chargerUneFois };
}
