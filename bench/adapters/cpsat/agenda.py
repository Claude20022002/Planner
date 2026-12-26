"""Intervalles et plafonds de travail des ressources CP-SAT."""

from collections import defaultdict

from .neighbors import travel


def add_room_intervals(model, decisions):
    rooms, domains = defaultdict(list), defaultdict(list)
    for key, decision in decisions.items():
        if None not in decision.z:
            domains[frozenset(decision.z)].append(decision)
        for room, flag in decision.z.items():
            if room is None:
                continue
            name = f"room[{key},{room}]"
            if isinstance(decision.duration, int):
                interval = model.new_optional_fixed_size_interval_var(decision.start, decision.duration, flag, name)
            else:
                interval = model.new_optional_interval_var(decision.start, decision.duration, decision.end, flag, name)
            rooms[room].append(interval)
    for intervals in rooms.values():
        if len(intervals) > 1:
            model.add_no_overlap(intervals)
    for domain, lessons in domains.items():
        if len(lessons) > len(domain):
            at_most_by_time(model, lessons, len(domain))


def at_most_by_time(model, decisions, capacity=1):
    """Propage aussi les conflits entre les booléens de créneaux."""
    events = defaultdict(lambda: ([], []))
    for decision in decisions:
        for time in decision.times:
            flag = decision.y[time.slot]
            events[time.start][0].append(flag)
            events[time.end][1].append(flag)
    active = set()
    for start, (incoming, outgoing) in sorted(events.items()):
        active.difference_update(outgoing)
        active.update(incoming)
        if incoming and len(active) > capacity:
            flags = sorted(active, key=lambda flag: flag.index)
            if capacity == 1:
                model.add_at_most_one(flags)
            else:
                model.add(sum(flags) <= capacity)


def days_for(decisions):
    """Regroupe les choix temporels possibles des leçons par jour."""
    result = defaultdict(list)
    for decision in decisions:
        by_day = defaultdict(list)
        for t in decision.times:
            by_day[t.day].append(t)
        for day, times in by_day.items():
            result[day].append((decision, times))
    return result


def constrain_resources(model, calendars, limit, params):
    for decisions in calendars.values():
        if len(decisions) > 1:
            model.add_no_overlap([decision.interval for decision in decisions])
            at_most_by_time(model, decisions)
        for day, entries in days_for(decisions).items():
            possible_minutes = sum(max(t.end - t.start for t in times) for _, times in entries)
            if possible_minutes > limit:
                model.add(sum((t.end - t.start) * d.y[t.slot] for d, times in entries for t in times) <= limit)
            travel(model, day, entries, params)


def add_calendars(model, decisions, params):
    """Applique les chevauchements, plafonds et trajets aux ressources."""
    groups, teachers = defaultdict(list), defaultdict(list)
    for decision in decisions.values():
        lesson = decision.lesson
        for teacher in sorted(set(lesson["enseignants"]), key=str):
            teachers[teacher].append(decision)
        for leaf in sorted(set(lesson["feuilles"] or lesson["groupesDirects"]), key=str):
            groups[leaf].append(decision)
    add_room_intervals(model, decisions)
    constrain_resources(model, groups, params["maxMinutesJourGroupe"], params)
    constrain_resources(model, teachers, params["maxMinutesJourEnseignant"], params)
    return groups
