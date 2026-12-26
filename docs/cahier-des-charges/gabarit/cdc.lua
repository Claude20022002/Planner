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
      -- Hauteur maximale : 80 % de la page, ou « %% hauteur: 50% » dans le bloc (commentaire ignoré par Mermaid)
      local hauteur = b.text:match("%%%%%s*hauteur%s*:%s*(%d+%%)") or "80%"
      local image = pandoc.Image(legende, "build/figures/" .. h .. ".png", "fig:", pandoc.Attr("", {}, { width = "100%", height = hauteur }))
      local figure = pandoc.Figure({ pandoc.Plain({ image }) }, { long = { pandoc.Plain(legende) } })
      -- « %% place: H » : la figure reste à sa place dans le texte (paquet float), au lieu de flotter
      -- après la conclusion quand un tableau long occupe les pages suivantes (figure 10.1).
      local fixe = b.text:match("%%%%%s*place%s*:%s*H") ~= nil
      if fixe then table.insert(sortie, pandoc.RawBlock("latex", "\\floatplacement{figure}{H}")) end
      table.insert(sortie, figure)
      if fixe then table.insert(sortie, pandoc.RawBlock("latex", "\\floatplacement{figure}{!htbp}")) end
    else
      table.insert(sortie, b)
    end
    i = i + 1
  end
  return sortie
end

function Header(h)
  if h.level == 1 and pandoc.utils.stringify(h) == "Suivi des révisions" then
    h.classes:insert("unnumbered")
  end
  return h
end

-- 3. Les annexes (1.4.1, point R7) : « # Annexes » devient un chapitre non numéroté qui ouvre
--    \appendix ; chaque « ## Annexe X. Titre » devient un chapitre d'annexe (« Annexe A », « Annexe B »…),
--    et les niveaux en dessous remontent d'un cran. L'en-tête des pages dit alors « ANNEXE D. … ».
function Pandoc(doc)
  local sortie, enAnnexe = {}, false
  for _, b in ipairs(doc.blocks) do
    if b.t == "Header" and b.level == 1 and pandoc.utils.stringify(b) == "Annexes" then
      enAnnexe = true
      b.classes:insert("unnumbered")
      table.insert(sortie, pandoc.RawBlock("latex", "\\appendix"))
      table.insert(sortie, b)
      table.insert(sortie, pandoc.RawBlock("latex", "\\markboth{\\MakeUppercase{Annexes}}{}"))
    elseif enAnnexe and b.t == "Header" and b.level == 2
        and pandoc.utils.stringify(b):match("^Annexe %u%. ") then
      local reste = {}
      for k = 5, #b.content do table.insert(reste, b.content[k]) end
      b.content = reste
      b.level = 1
      table.insert(sortie, b)
      -- Titre long : l'en-tête des pages n'en garde que le début, sinon il chevauche « Planner · Cahier des charges »
      local titre = pandoc.utils.stringify(reste)
      if utf8.len(titre) > 45 then
        local court = titre:match("^(.-),") or titre:match("^(.-) %(") or titre
        table.insert(sortie, pandoc.RawBlock("latex",
          "\\markboth{\\MakeUppercase{\\appendixname\\ \\thechapter.\\ " .. court .. "}}{}"))
      end
    elseif enAnnexe and b.t == "Header" and b.level > 2 then
      b.level = b.level - 1
      table.insert(sortie, b)
    elseif b.t == "Header" and b.level == 1 and b.classes:includes("unnumbered") then
      -- Chapitre sans numéro : LaTeX garderait l'en-tête de la page précédente (« LISTE DES TABLEAUX »)
      table.insert(sortie, b)
      local titre = pandoc.utils.stringify(b)
      table.insert(sortie, pandoc.RawBlock("latex", "\\markboth{\\MakeUppercase{" .. titre .. "}}{}"))
    else
      table.insert(sortie, b)
    end
  end
  doc.blocks = sortie
  return doc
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
  -- Une image marquée « .paysage » (1.4.1, point R6) est tournée d'un quart de tour, sur sa page.
  local image = nil
  pandoc.walk_block(f, { Image = function(i) image = image or i end })
  if image and image.classes:includes("paysage") then
    local legende = pandoc.write(pandoc.Pandoc({ pandoc.Plain(f.caption.long[1].content) }), "latex")
    return pandoc.RawBlock("latex", "\\begin{figure}[p]\\centering\n"
      .. "\\includegraphics[angle=90,width=\\textwidth,height=0.86\\textheight,keepaspectratio]{"
      .. image.src .. "}\n\\caption{" .. legende .. "}\n\\end{figure}")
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
  -- Des tirets en nombre différent dans le séparateur du Markdown fixent les largeurs (1.4.1,
  -- points R2 à R4 et R8 à R10) : on les garde.
  local w1, inegales = t.colspecs[1][2], false
  for i = 2, n do
    if type(t.colspecs[i][2]) == "number" and type(w1) == "number"
        and math.abs(t.colspecs[i][2] - w1) > 0.001 then inegales = true end
  end
  if inegales then
    return t:walk({ Code = function(c) return codeSecable(c.text) end })
  end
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
-- « / », « _ » et « : », et après un « - » précédé d'une lettre ou d'un chiffre. Pas après « . »,
-- ni au milieu d'un nom (1.4.1, points R9 et R16 : « MOT-moteur. / md », « - / Suivi »).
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
  s = s:gsub("([/:])", "%1\\allowbreak{}"):gsub("(\\_)", "%1\\allowbreak{}")
  s = s:gsub("(%w)%-", "%1-\\allowbreak{}")
  return pandoc.RawInline("latex", "{\\small\\texttt{" .. s .. "}}")
end

function Code(c)
  if #c.text < 24 then return c end
  return codeSecable(c.text)
end
