"""Restrictions et coûts des voisins ayant une salle selon le contrat."""

from itertools import permutations

from ..model_rules import travel_route


def reify(model, positive, negative, name):
    """Représente exactement une comparaison entière."""
    flag = model.new_bool_var(name)
    model.add(positive).only_enforce_if(flag)
    model.add(negative).only_enforce_if(~flag)
    return flag


def all_of(model, literals, name):
    """Représente exactement une conjonction."""
    if len(literals) == 1:
        return literals[0]
    flag = model.new_bool_var(name)
    model.add_bool_and(literals).only_enforce_if(flag)
    model.add_bool_or([~value for value in literals]).only_enforce_if(~flag)
    return flag


def lieux(decision):
    """Q40 : une séance à distance ne situe personne, même si elle porte une salle."""
    return {} if decision.lesson["distanciel"] else decision.campuses


def housed(decision):
    """Donne les conditions de présence d'une salle."""
    return [~decision.z[None]] if None in decision.z else []


def can_follow(left_times, right_times, limit):
    return any(0 <= b.start - a.end <= limit for a in left_times for b in right_times)


def neighbor_conditions(model, first, second, day, entries, limit):
    """Active le cas où les deux leçons sont voisines à une pause bornée."""
    pause = second.start - first.end
    conditions = [
        first.days[day], second.days[day],
        reify(model, pause >= 0, pause < 0, "after"),
        reify(model, pause <= limit, pause > limit, "near"),
        *housed(first), *housed(second),
    ]
    # Des intervalles positifs ne peuvent partager un début sur une
    # même ressource. Le départage par fin et id est donc sans effet ici.
    for middle, times in entries:
        if middle is first or middle is second or not lieux(middle):
            continue
        if min(t.end - t.start for t in times) > limit:
            continue
        between = all_of(model, [
            middle.days[day], *housed(middle),
            reify(model, middle.start > first.start, middle.start <= first.start, "after_first"),
            reify(model, middle.start < second.start, middle.start >= second.start, "before_second"),
        ], "between")
        conditions.append(~between)
    return conditions


def travel(model, day, entries, params):
    """Interdit une transition de campus trop courte entre voisins."""
    campuses = {campus for decision, _ in entries for campus in lieux(decision) if campus is not None}
    if len(campuses) < 2:
        return
    for (first, left), (second, right) in permutations(entries, 2):
        routes = [(a, b, travel_route(params, a, b)) for a in lieux(first) for b in lieux(second)
                  if a is not None and b is not None and a != b]
        routes = [(a, b, duration) for a, b, duration in routes if duration and can_follow(left, right, duration - 1)]
        if routes:
            conditions = neighbor_conditions(model, first, second, day, entries, max(t for _, _, t in routes) - 1)
            for a, b, duration in routes:
                model.add(second.start - first.end >= duration).only_enforce_if(
                    [*conditions, first.campuses[a], second.campuses[b]]
                )


def room_changes(model, day, entries):
    """Compte les changements de salle entre voisins libres de type."""
    candidates = [(decision, times) for decision, times in entries
                  if lieux(decision) and decision.lesson["typeSalleRequis"] is None]
    for (first, left), (second, right) in permutations(candidates, 2):
        if len((first.z.keys() | second.z.keys()) - {None}) < 2 or not can_follow(left, right, 30):
            continue
        different = reify(model, first.room_code != second.room_code, first.room_code == second.room_code, "new_room")
        conditions = neighbor_conditions(model, first, second, day, entries, 30)
        yield all_of(model, [*conditions, different], "room_change")
