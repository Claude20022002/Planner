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
      local suivant = blocs[i + 1]
      if suivant and suivant.t == "Para" and #suivant.content == 1 and suivant.content[1].t == "Emph" then
        local texte = pandoc.utils.stringify(suivant.content[1])
        if texte:sub(1, 6) == "Figure" then
          legende = suivant.content[1].content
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
          i = i + 1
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
