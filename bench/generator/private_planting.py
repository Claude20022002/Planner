"""Construction d'un témoin par réservation de créneaux, salles et feuilles."""

from collections import Counter, defaultdict

from .instance import MAX_LESSONS, load_counts
from .specs import GenerationError, TOLERANCE


def masque(ids):
    """Encode les créneaux indépendants d'une ressource sous forme de bits."""
    return sum(1 << (i - 1) for i in ids)


class Placement:
    """Place des activités sur leur campus et leurs disponibilités déclarées."""

    def __init__(self, probleme, calendrier, vacataires, parametres, rng):
        self.probleme = probleme
        self.rng = rng
        self.vacataires = vacataires
        self.assignations = []
        self.charges, self.offres = load_counts(probleme)
        self.occupation = defaultdict(int)
        self.catalogue = defaultdict(list)
        self.salles = defaultdict(list)
        self.disponibles = {site: {t: masque(ids) for t, ids in personnes.items()} for site, personnes in calendrier.items()}
        self.nombre_seances = parametres["seances_par_cours"]
        self.enseignement = {}
        self.nombre_enseignements = 0
        self.demandes_enseignants = Counter()
        for c in probleme["creneaux"]:
            for longueur in (1, 2):
                if longueur == 1 or c["suivantId"]:
                    ids = (c["id"],) if longueur == 1 else (c["id"], c["suivantId"])
                    depart = (c["id"], masque(ids))
                    self.catalogue[c["regime"], longueur].append(depart)
                    self.catalogue[None, longueur].append(depart)
        for salle in probleme["salles"]:
            self.salles[salle["campusId"], salle["type"]].append(salle)

    def ratio(self):
        return max(self.charges[cle] / valeur for cle, valeur in self.offres.items())

    def placer(self, activite, longueur, plafond, preferer_vacataire=False):
        increments = dict(rooms=longueur, teachers=longueur, groups=longueur * len(activite.feuilles))
        if any(self.charges[k] + n > plafond * self.offres[k] + 1e-12 for k, n in increments.items()):
            return False
        salles_admissibles = [s["id"] for s in self.salles[activite.campus, activite.salle] if s["capacite"] >= activite.effectif]
        occupations_groupe = 0
        for gid in activite.feuilles:
            occupations_groupe |= self.occupation["g", gid]
        offres = self.disponibles[activite.campus]
        id_ens, prof, n = self.enseignement.get(activite, (None, None, 0))
        choix = list(offres)
        self.rng.shuffle(choix)
        choix.sort(key=lambda t: (preferer_vacataire and t not in self.vacataires, self.demandes_enseignants[t]))
        prof_actuel = n < self.nombre_seances and prof is not None
        if prof_actuel:
            choix.remove(prof)
            choix.insert(0, prof)
        creneaux = self.catalogue[activite.regime, longueur].copy()
        self.rng.shuffle(creneaux)
        for cid, bits in creneaux:
            if occupations_groupe & bits:
                continue
            salle = next((s for s in salles_admissibles if not self.occupation["s", s] & bits), None)
            if salle is None:
                continue
            enseignant = next((t for t in choix if offres[t] & bits == bits and not self.occupation["e", t] & bits), None)
            if enseignant is not None:
                if not prof_actuel or enseignant != prof:
                    self.nombre_enseignements += 1
                    id_ens, n = self.nombre_enseignements, 0
                self.enseignement[activite] = (id_ens, enseignant, n + 1)
                self.reserver(activite, longueur, cid, bits, salle, enseignant, id_ens, increments)
                return True
        return False

    def reserver(self, a, longueur, cid, bits, salle, enseignant, enseignement, increments):
        self.occupation["s", salle] |= bits
        self.occupation["e", enseignant] |= bits
        for groupe in a.feuilles:
            self.occupation["g", groupe] |= bits
        self.charges.update(increments)
        self.demandes_enseignants[enseignant] += longueur
        lid = f"l{len(self.assignations) + 1}"
        self.probleme["lecons"].append(dict(
            id=lid, enseignementId=enseignement, coursId=a.cours, type=a.type, regime=a.regime,
            longueur=longueur, enseignants=[enseignant], groupesDirects=list(a.directs),
            groupes=list(a.groupes), feuilles=list(a.feuilles), effectif=a.effectif, typeSalleRequis=a.salle,
            equipementsRequis=["poste"] if a.salle == "labo" else [], distanciel=False, epinglee=False,
        ))
        self.assignations.append(dict(lesson_id=lid, slot_id=cid, room_id=salle))

    def planter(self, activites, cible):
        groupes = defaultdict(list)
        for a in activites:
            groupes[a.famille].append(a)
        for famille, liste in sorted(groupes.items()):
            self.rng.shuffle(liste)
            longueurs = (2, 1) if famille == "tp" else (1,)
            if not any(self.placer(a, l, cible + TOLERANCE, preferer_vacataire=famille == "continue")
                       for a in liste for l in longueurs):
                raise GenerationError(f"Impossible de planter une activité {famille}.")
        activites = activites.copy()
        while self.ratio() < cible - 1e-12 and len(self.assignations) < MAX_LESSONS:
            self.rng.shuffle(activites)
            avant = len(self.assignations)
            for a in activites:
                longueurs = (2, 1) if a.type == "TP" or self.rng.random() < .18 else (1,)
                for longueur in longueurs:
                    if self.placer(a, longueur, cible + TOLERANCE):
                        break
                if self.ratio() >= cible - 1e-12 or len(self.assignations) == MAX_LESSONS:
                    break
            if len(self.assignations) == avant:
                break
        if abs(self.ratio() - cible) > TOLERANCE + 1e-12:
            raise GenerationError(f"Tension non atteinte : {self.ratio():.4f} pour {cible:.4f}.")
        return self.assignations
