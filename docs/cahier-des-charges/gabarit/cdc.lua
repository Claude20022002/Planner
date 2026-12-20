-- Filtre pandoc du cahier des charges (QUA-18).
-- 1. Un bloc ```mermaid devient l'image rendue par generer.ps1 (build/figures/<sha1>.png) ;
--    la légende est le paragraphe qui suit, s'il est en italique et commence par « Figure ».
-- 2. Le titre « Suivi des révisions » n'est pas numéroté ; « Annexes » ouvre l'ordre alphabétique.
function Blocks(blocs)
  local sortie = {}
  local i = 1
  while i <= #blocs do
    local b = blocs[i]
    if b.t == "CodeBlock" and b.classes:includes("mermaid") then
      local h = pandoc.sha1(b.text)
      local legende = {}
      -- la légende précède le bloc (lecture sur GitHub) ou le suit
      local precedent = sortie[#sortie]
      local suivant = blocs[i + 1]
      local source, avant = nil, false
      local function estLegende(p)
        return p and p.t == "Para" and #p.content == 1 and p.content[1].t == "Emph"
          and pandoc.utils.stringify(p.content[1]):sub(1, 6) == "Figure"
      end
      if estLegende(precedent) then source, avant = precedent, true
      elseif estLegende(suivant) then source = suivant end
      if source then
        do
          legende = source.content[1].content
          -- « Figure 8.1 — texte » : le préfixe sert à GitHub ; LaTeX numérote lui-même
          for k, el in ipairs(legende) do
            if el.t == "Str" and el.text == "—" then
              local reste = {}
              for j = k + 1, #legende do
                if not (j == k + 1 and legende[j].t == "Space") then table.insert(reste, legende[j]) end
              end
              legende = reste
              break
            end
          end
          if avant then table.remove(sortie) else i = i + 1 end
        end
      end
      local image = pandoc.Image(legende, "build/figures/" .. h .. ".png", "fig:", pandoc.Attr("", {}, { width = "100%", height = "80%" }))
      local figure = pandoc.Figure({ pandoc.Plain({ image }) }, { long = { pandoc.Plain(legende) } })
      table.insert(sortie, figure)
    else
      table.insert(sortie, b)
    end
    i = i + 1
  end
  return sortie
end

function Header(h)
  if h.level == 1 then
    local texte = pandoc.utils.stringify(h)
    if texte == "Suivi des révisions" then
      h.classes:insert("unnumbered")
    elseif texte == "Annexes" then
      return { pandoc.RawBlock("latex", "\\appendix"), h }
    end
  end
  return h
end

-- Une image de légende « Figure 8.1 — texte » (figure du dépôt) : même retrait du préfixe.
function Figure(f)
  local inlines = f.caption.long[1] and f.caption.long[1].content or {}
  for k, el in ipairs(inlines) do
    if el.t == "Str" and el.text == "—" then
      local reste = {}
      for j = k + 1, #inlines do
        if not (j == k + 1 and inlines[j].t == "Space") then table.insert(reste, inlines[j]) end
      end
      if inlines[1] and inlines[1].t == "Str" and inlines[1].text == "Figure" then
        f.caption.long = { pandoc.Plain(reste) }
      end
      break
    end
  end
  return f
end

-- Largeur des colonnes d'un tableau : proportionnelle à la longueur du texte (moyenne et maximum,
-- bornés), car les séparateurs du Markdown sont tous égaux et gaspillent la place.
local function longueur(cellule)
  return #pandoc.utils.stringify(cellule.contents)
end

function Table(t)
  local n = #t.colspecs
  if n < 2 then return t end
  local somme, maxi, lignes = {}, {}, 0
  for i = 1, n do somme[i] = 0; maxi[i] = 0 end
  local function lire(rangees)
    for _, r in ipairs(rangees) do
      lignes = lignes + 1
      for i, c in ipairs(r.cells) do
        local l = longueur(c)
        somme[i] = (somme[i] or 0) + l
        if l > maxi[i] then maxi[i] = l end
      end
    end
  end
  lire(t.head.rows)
  for _, corps in ipairs(t.bodies) do lire(corps.body) end
  if lignes == 0 then return t end
  local poids, total = {}, 0
  for i = 1, n do
    local moyenne = somme[i] / lignes
    local p = (moyenne + math.min(maxi[i], 70)) / 2
    if p < 6 then p = 6 end
    poids[i] = p
    total = total + p
  end
  for i = 1, n do
    t.colspecs[i] = { t.colspecs[i][1], poids[i] / total }
  end
  -- Dans une cellule, tout code en ligne peut se couper : une colonne étroite ne doit pas déborder.
  -- (codeSecable est global, défini plus bas, appelé à l'exécution)
  return t:walk({ Code = function(c) return codeSecable(c.text) end })
end

-- Un code en ligne long (chemin de fichier), ou tout code dans un tableau, peut se couper après
-- « / », « - », « _ », « . » et « : », et entre une minuscule et une majuscule.
local function echapper(s)
  s = s:gsub("[\\{}$&#^_%%~]", function(c)
    if c == "\\" then return "\\textbackslash{}" end
    if c == "^" then return "\\textasciicircum{}" end
    if c == "~" then return "\\textasciitilde{}" end
    return "\\" .. c
  end)
  return s
end

function codeSecable(texte)
  local s = echapper(texte)
  s = s:gsub("([/%-%.:])", "%1\\allowbreak{}"):gsub("(\\_)", "%1\\allowbreak{}")
  s = s:gsub("(%l)(%u)", "%1\\allowbreak{}%2")
  return pandoc.RawInline("latex", "{\\small\\texttt{" .. s .. "}}")
end

function Code(c)
  if #c.text < 24 then return c end
  return codeSecable(c.text)
end
