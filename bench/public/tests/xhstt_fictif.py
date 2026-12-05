"""Instance XHSTT fictive pour les tests de MOT-16a : aucune donnée publique, tout est écrit ici.

Temps `J{jour}P{période}` (groupes `Tous`, `Premieres`, `Fins`, et un `Day` par jour) ; enseignants P1 et P2 (groupe gT),
classes C1 et C2 (gC), salles S1 à S3 (S1 et S2 forment le domaine gS) ; chaque événement est dans le groupe gE.
"""

import xml.etree.ElementTree as ET

TYPES = "".join(f'<ResourceType Id="{t}"><Name>{t}</Name></ResourceType>' for t in ("Teacher", "Class", "Room", "Student"))
RESSOURCES = {"P1": ("Teacher", "gT"), "P2": ("Teacher", "gT"), "C1": ("Class", "gC"), "C2": ("Class", "gC"),
              "S1": ("Room", "gS"), "S2": ("Room", "gS"), "S3": ("Room", "")}
GROUPES = {"gT": "Teacher", "gC": "Class", "gS": "Room"}


def contrainte(tag: str, ident: str, obligatoire: bool = True, poids: int = 1, interieur: str = "", fonction: str = "Linear") -> str:
    return (f'<{tag}Constraint Id="{ident}"><Name>{ident}</Name><Required>{str(obligatoire).lower()}</Required><Weight>{poids}</Weight>'
            f"<CostFunction>{fonction}</CostFunction>{interieur}</{tag}Constraint>")


def evenements(*refs: str) -> str:
    return "<AppliesTo><Events>" + "".join(f'<Event Reference="{r}"/>' for r in refs) + "</Events></AppliesTo>"


def groupes(balise: str, *refs: str) -> str:
    return f"<AppliesTo><{balise}s>" + "".join(f'<{balise} Reference="{r}"/>' for r in refs) + f"</{balise}s></AppliesTo>"


def temps_groupes(*refs: tuple) -> str:
    """Groupes de temps d'une contrainte : (référence,) ou (référence, minimum, maximum)."""
    corps = "".join(f'<TimeGroup Reference="{r[0]}">' + (f"<Minimum>{r[1]}</Minimum><Maximum>{r[2]}</Maximum>" if len(r) > 1 else "")
                    + "</TimeGroup>" for r in refs)
    return f"<TimeGroups>{corps}</TimeGroups>"


def texte(evts=(), contraintes=(), jours: int = 5, periodes: int = 4, liens: dict | None = None) -> str:
    """`evts` : (identifiant, durée, références fixées, rôles (rôle, type) à choisir) ; `liens` : groupe d'événements → identifiants."""
    liens = liens or {}
    jours_xml = "".join(f'<Day Id="J{d}"><Name>J{d}</Name></Day>' for d in range(jours))
    groupes_temps = "".join(f'<TimeGroup Id="{g}"><Name>{g}</Name></TimeGroup>' for g in ("Tous", "Premieres", "Fins"))
    temps = "".join(
        f'<Time Id="J{d}P{p}"><Name>J{d}P{p}</Name><Day Reference="J{d}"/><TimeGroups><TimeGroup Reference="Tous"/>'
        + ('<TimeGroup Reference="Premieres"/>' if p == 0 else "") + ('<TimeGroup Reference="Fins"/>' if p == periodes - 1 else "")
        + "</TimeGroups></Time>" for d in range(jours) for p in range(periodes))
    ressources = "".join(f'<Resource Id="{r}"><Name>{r}</Name><ResourceType Reference="{t}"/>'
                         + (f'<ResourceGroups><ResourceGroup Reference="{g}"/></ResourceGroups>' if g else "") + "</Resource>"
                         for r, (t, g) in RESSOURCES.items())
    groupes_r = "".join(f'<ResourceGroup Id="{g}"><Name>{g}</Name><ResourceType Reference="{t}"/></ResourceGroup>' for g, t in GROUPES.items())
    noms_groupes = {"gE"} | set(liens)
    groupes_e = "".join(f'<EventGroup Id="{g}"><Name>{g}</Name></EventGroup>' for g in sorted(noms_groupes))
    corps = ""
    for ident, duree, fixees, roles in evts:
        appartient = ["gE"] + [g for g, membres in liens.items() if ident in membres]
        corps += (f'<Event Id="{ident}"><Name>{ident}</Name><Duration>{duree}</Duration><Resources>'
                  + "".join(f'<Resource Reference="{r}"/>' for r in fixees)
                  + "".join(f'<Resource><Role>{role}</Role><ResourceType Reference="{t}"/></Resource>' for role, t in roles)
                  + "</Resources><EventGroups>" + "".join(f'<EventGroup Reference="{g}"/>' for g in appartient) + "</EventGroups></Event>")
    return (f'<HighSchoolTimetableArchive Id="Essai"><Instances><Instance Id="XX-ESSAI"><Times><TimeGroups>{jours_xml}{groupes_temps}'
            f"</TimeGroups>{temps}</Times><Resources><ResourceTypes>{TYPES}</ResourceTypes><ResourceGroups>{groupes_r}</ResourceGroups>"
            f"{ressources}</Resources><Events><EventGroups>{groupes_e}</EventGroups>{corps}</Events>"
            f"<Constraints>{''.join(contraintes)}</Constraints></Instance></Instances></HighSchoolTimetableArchive>")


def instance(evts=(), contraintes=(), **options) -> ET.Element:
    return ET.fromstring(texte(evts, contraintes, **options)).find("Instances")[0]


TOUT_PLACER = contrainte("AssignTime", "placer", interieur=groupes("EventGroup", "gE"))
