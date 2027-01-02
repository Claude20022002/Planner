"""Construction de la grille et placement progressif d'un témoin faisable."""

from collections import Counter
from itertools import product
from math import ceil

from .instance import MAX_LESSONS, load_counts
from .specs import GenerationError, TOLERANCE

ROOM_TYPES = ("amphi", "salle", "salle", "labo", "labo")
ACTIVITY = {"CM": ("amphi", (0,)), "TD": ("salle", (1, 2)), "TP": ("labo", (3, 4, 5, 6))}
TRAVEL_MINUTES = 30


def grid(days, slots_per_day):
    """Prépare les deux demi-journées et leurs successeurs."""
    morning = slots_per_day // 2
    for day in range(1, days + 1):
        for rank in range(1, slots_per_day + 1):
            slot_id = (day - 1) * slots_per_day + rank
            afternoon = max(780, 480 + 60 * (morning + 1))
            starts = 480 + 60 * (rank - 1) if rank <= morning else afternoon + 60 * (rank - morning - 1)
            has_next = rank not in (morning, slots_per_day)
            yield dict(id=slot_id, jour=day, debut=starts, fin=starts + 60, rang=rank,
                       regime="initiale", suivantId=slot_id + 1 if has_next else None,
                       finAvecSuivant=starts + 120 if has_next else None)


def room_layout(room_count, campus_count):
    """Répartit les types par campus, en assurant la couverture complète si possible."""
    kinds = [ROOM_TYPES[i % len(ROOM_TYPES)] for i in range(room_count)]
    if room_count == 3:
        kinds[2] = "labo"
    counts = Counter(kinds)
    if room_count >= 3 * campus_count:
        for kind in counts:
            for _ in range(campus_count - counts[kind]):
                index = next(i for i in reversed(range(room_count)) if counts[kinds[i]] > campus_count)
                counts[kinds[index]] -= 1
                kinds[index] = kind
                counts[kind] += 1
    complete = min(campus_count, min(counts.values()))
    used = Counter()
    campuses = range(1, campus_count + 1)
    campus_load = Counter(dict.fromkeys(range(1, complete + 1), len(counts)))
    type_load = Counter({(kind, c): 1 for kind in counts for c in range(1, complete + 1)})
    for kind in kinds:
        ordinal = used[kind]
        if ordinal < complete:
            campus = ordinal + 1
        else:
            eligible = range(complete + 1, campus_count + 1) if ordinal < campus_count else campuses
            campus = min(eligible, key=lambda c: (type_load[kind, c], campus_load[c], c))
            type_load[kind, campus] += 1
            campus_load[campus] += 1
        used[kind] += 1
        yield kind, campus


def resources(spec, rng):
    """Crée la grille, les salles et les ressources synthétiques."""
    slots = list(grid(spec["days"], spec["slots_per_day"]))
    rooms = []
    for rid, (kind, campus) in enumerate(room_layout(spec["rooms"], spec["n_campus"]), 1):
        capacity = {"amphi": 100, "salle": 50, "labo": 25}[kind] + rng.choice((0, 5, 10, 20))
        rooms.append(dict(id=rid, nom=f"Salle {rid}", capacite=capacity, type=kind,
                          equipements=["poste"] if kind == "labo" else [], campusId=campus))
    teachers = range(1, spec["teachers"] + 1)
    leaves = range(1, ceil(spec["students"] / 25) + 1)
    return dict(
        creneaux=slots, salles=rooms, lecons=[],
        voeux=[],
        ressources=[dict(nature="GROUPE", id=g) for g in leaves]
        + [dict(nature="ENSEIGNANT", id=t) for t in teachers],
        parametres=dict(maxMinutesJourGroupe=60 * spec["slots_per_day"],
                        maxMinutesJourEnseignant=60 * spec["slots_per_day"],
                        trajetDefautMinutes=TRAVEL_MINUTES, trajets={}),
        poidsDesRegles=dict(spec["weights"]),
    )


def groups(students):
    """Décrit l'arbre de chaque promotion et le nombre d'étudiants par feuille."""
    cohorts = []
    for block in range(ceil(students / 100)):
        root = 1_000_000 + 7 * block
        leaf_ids = [4 * block + i + 1 for i in range(4) if students > 100 * block + 25 * i]
        occupancy = {g: min(students - (g - 1) * 25, 25) for g in leaf_ids}
        choices = {0: (root, [], leaf_ids)}
        for i, leaf in enumerate(leaf_ids):
            td = root + 1 + i // 2
            choices[1 + i // 2] = (td, [root], leaf_ids[i // 2 * 2:i // 2 * 2 + 2])
            choices[3 + i] = (leaf, [td, root], [leaf])
        cohorts.append((choices, occupancy))
    return cohorts


class Planting:
    """Recherche gloutonne par créneau, avec réservation des ressources."""

    def __init__(self, spec, problem, rng):
        self.spec = spec
        self.problem = problem
        self.rng = rng
        self.cohorts = groups(spec["students"])
        self.room_uses = set()
        self.teacher_uses = {}
        self.group_uses = {}
        self.slots = {s["id"]: s for s in problem["creneaux"]}
        self.neighbors = {s: [] for s in self.slots}
        for slot in self.slots.values():
            following = slot["suivantId"]
            if following:
                self.neighbors[slot["id"]].append(following)
                self.neighbors[following].append(slot["id"])
        self.by_type = {
            kind: [r for r in problem["salles"] if r["type"] == kind] for kind, _ in ACTIVITY.values()
        }
        self.teachers = list(range(1, spec["teachers"] + 1))
        self.teacher_demand = Counter()
        self.teacher_supply = len(self.slots) - round(len(self.slots) * spec["unavailability"])
        self.assignments = []
        self.counts = Counter()
        self.demand, self.supply = load_counts(problem)
        self.supply["teachers"] = self.teacher_supply * len(self.teachers)
        self.subject_count = Counter()

    def ratio(self):
        return max(self.demand[key] / supply for key, supply in self.supply.items() if supply) if any(self.supply.values()) else 0

    def available(self, usage, resource, occupied, campus):
        return all((resource, s) not in usage for s in occupied) and all(
            usage.get((resource, neighbor), campus) == campus
            for s in occupied for neighbor in self.neighbors[s]
        )

    def place(self, slot_id, length, kind):
        slot = self.slots[slot_id]
        if length == 2 and slot["suivantId"] is None:
            return False
        occupied = (slot_id, slot["suivantId"]) if length == 2 else (slot_id,)
        room_type, indexes = ACTIVITY[kind]
        rooms = self.by_type[room_type].copy()
        self.rng.shuffle(rooms)
        cohorts = self.cohorts.copy()
        self.rng.shuffle(cohorts)
        teachers = self.teachers.copy()
        self.rng.shuffle(teachers)
        teachers = [t for t in teachers if self.teacher_demand[t] + length <= self.teacher_supply]
        if not teachers:
            return False
        for room in rooms:
            if any((room["id"], s) in self.room_uses for s in occupied):
                continue
            campus = room["campusId"]
            teacher = next((t for t in teachers if self.available(self.teacher_uses, t, occupied, campus)), None)
            if teacher is None:
                continue
            for choices, occupancy in cohorts:
                for index in self.rng.sample(indexes, len(indexes)):
                    if index not in choices:
                        continue
                    direct, parents, leaves = choices[index]
                    if self.demand["groups"] + length * len(leaves) > self.group_limit + 1e-12:
                        continue
                    if all(self.available(self.group_uses, g, occupied, campus) for g in leaves):
                        related = [group for group, ancestors, _ in choices.values() if direct in ancestors]
                        self.reserve(kind, direct, parents + related, leaves, occupancy, teacher, room, occupied)
                        return True
        return False

    def reserve(self, kind, direct, related, leaves, occupancy, teacher, room, occupied):
        rid = room["id"]
        campus = room["campusId"]
        self.room_uses.update((rid, s) for s in occupied)
        self.teacher_uses.update({(teacher, s): campus for s in occupied})
        self.teacher_demand[teacher] += len(occupied)
        self.group_uses.update({(g, s): campus for g, s in product(leaves, occupied)})
        length = len(occupied)
        lesson_id = f"l{len(self.assignments) + 1}"
        # Un même enseignement peut avoir plusieurs séances de la même matière.
        course = self.subject_count[direct] % self.spec["subjects"] + 1
        self.subject_count[direct] += 1
        direct_groups = [direct]
        self.problem["lecons"].append(dict(
            id=lesson_id, enseignementId=direct * self.spec["subjects"] + course, coursId=course,
            type=kind, regime="initiale", longueur=length, enseignants=[teacher],
            groupesDirects=direct_groups, groupes=direct_groups + related, feuilles=list(leaves),
            effectif=sum(occupancy[g] for g in leaves), typeSalleRequis=room["type"],
            equipementsRequis=["poste"] if kind == "TP" else [], distanciel=False, epinglee=False,
        ))
        self.assignments.append(dict(lesson_id=lesson_id, slot_id=occupied[0], room_id=rid))
        self.counts[kind] += 1
        self.demand.update(dict(rooms=length, teachers=length, groups=length * len(leaves)))

    def run(self, *, prefer_cm=False):
        target = self.spec["rho"]
        self.group_limit = (target + TOLERANCE) * self.supply["groups"]
        slots = list(self.slots)
        # Répartition d'une leçon au plus par créneau et par passage.
        while self.ratio() < target - 1e-12:
            self.rng.shuffle(slots)
            placed = False
            for slot in slots:
                if len(self.assignments) >= MAX_LESSONS:
                    break
                if self.try_slot(slot, target, prefer_cm):
                    placed = True
                if self.ratio() >= target - 1e-12:
                    break
            if not placed:
                break
        observed = self.ratio()
        if abs(observed - target) > TOLERANCE + 1e-12:
            raise GenerationError(f"Tension non atteinte : {observed:.4f} pour {target:.4f}.")
        if 20 * self.counts["CM"] < 3 * len(self.assignments):
            raise GenerationError("Le témoin contient moins de 15 % de CM.")
        return self.assignments

    def try_slot(self, slot, target, prefer_cm):
        n = len(self.assignments)
        allowed = ("CM",) if 20 * self.counts["CM"] < 3 * (n + 1) else ("TD", "TP", "CM")
        preferred = "CM" if prefer_cm and n >= 3 else ("CM", "TD", "TP")[n % 3]
        kinds = sorted(allowed, key=lambda kind: kind != preferred)
        for kind in kinds:
            lengths = (2, 1) if n == 0 or (n > 2 and self.rng.random() < 0.19) else (1, 2)
            for length in lengths:
                if any(self.demand[k] + length > (target + TOLERANCE) * self.supply[k] + 1e-12
                       for k in ("rooms", "teachers")):
                    continue
                if self.place(slot, length, kind):
                    return True
        return False


def add_noise(problem, assignments, teacher_uses, spec, rng):
    """Ajoute des préférences et des contraintes déclarées disjointes du témoin."""
    slots = [s["id"] for s in problem["creneaux"]]
    quota = round(len(slots) * spec["unavailability"])
    for teacher in range(1, spec["teachers"] + 1):
        free = [s for s in slots if (teacher, s) not in teacher_uses]
        blocked = set(rng.sample(free, quota))
        problem["voeux"].extend(dict(enseignantId=teacher, creneauId=s, type="INDISPONIBLE") for s in sorted(blocked))
        offered = [s for s in slots if s not in blocked]
        for slot in rng.sample(offered, round(len(offered) * spec["wish_density"])):
            problem["voeux"].append(dict(enseignantId=teacher, creneauId=slot, type=rng.choice(("EVITER", "PREFERE"))))
    if spec["n_declared"]:
        planted = {a["lesson_id"]: a["slot_id"] for a in assignments}
        declared = []
        for cid in range(1, spec["n_declared"] + 1):
            if not assignments:
                raise GenerationError("Une contrainte déclarée requiert au moins une leçon.")
            lesson = rng.choice(problem["lecons"])
            start = planted[lesson["id"]]
            forbidden = rng.choice([slot for slot in slots if not start <= slot < start + lesson["longueur"]]) \
                if len(slots) > lesson["longueur"] else None
            declared.append(dict(id=cid, famille="PLAGE", niveau="DUR",
                                 lecons=[lesson["id"]], creneaux=[] if forbidden is None else [forbidden], salles=[]))
        problem["contraintesDeclarees"] = declared
