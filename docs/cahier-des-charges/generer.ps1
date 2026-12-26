<#
  Rôle : produit le PDF du cahier des charges (QUA-18) à partir des fichiers Markdown.
  Chaîne : verifier.mjs -> mermaid-cli (Docker) -> pandoc (Docker) -> xelatex (MiKTeX du poste).
  Rien n'est installé dans le système : les deux images Docker sont épinglées par empreinte.
  Sortie : build\cahier-des-charges-V<version>.pdf (ignoré par git).
  Lancement : powershell -File docs\cahier-des-charges\generer.ps1   (depuis n'importe quel dossier)
  Option : -Suivi <chemin> : le suivi.md dont etat-modules.mjs tire l'état des modules (--suivi),
           par exemple celui de la branche de coordination ; sans l'option, celui du dépôt.
#>
param([string]$Suivi = '')
$ErrorActionPreference = 'Stop'
# Le chemin du suivi se résout depuis le dossier de lancement, avant le changement de dossier
if ($Suivi) { $Suivi = (Resolve-Path $Suivi).Path }

# Images épinglées (relevées le 19 déc. 2026 : pandoc 3.1.13, mermaid-cli 11.4.2)
$ImagePandoc  = 'pandoc/core@sha256:3cb2db37ef4a5d65bbb511457bd5f42faa48de0a8bebfa1d938896ea1737a4a6'
$ImageMermaid = 'minlag/mermaid-cli@sha256:99c983b3ab4e14033f2880bc1b9de17e5090b4515dabd63fe9cf8c0ae6130956'

$Ici    = $PSScriptRoot
$Racine = (Resolve-Path (Join-Path $Ici '..\..')).Path
$Build  = Join-Path $Ici 'build'
$Fig    = Join-Path $Build 'figures'
New-Item -ItemType Directory -Force $Fig | Out-Null
Set-Location $Ici
$env:MSYS_NO_PATHCONV = '1'

function Executer($texte, [scriptblock]$bloc) {
  Write-Host "== $texte"
  & $bloc
  if ($LASTEXITCODE -ne 0) { throw "Échec : $texte (code $LASTEXITCODE)" }
}

# 0. Outils du poste
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker est absent du poste.' }
$Xelatex = (Get-Command xelatex -ErrorAction SilentlyContinue).Source
if (-not $Xelatex) {
  $Xelatex = Join-Path $env:LOCALAPPDATA 'Programs\MiKTeX\miktex\bin\x64\xelatex.exe'
  if (-not (Test-Path $Xelatex)) { throw 'xelatex (MiKTeX) est introuvable : installez MiKTeX ou ajoutez-le au PATH.' }
}

# 1. Contrôles : liens, neutralité, chiffres de la partie 9
if ($Suivi) { Executer "etat-modules.mjs --suivi $Suivi" { node (Join-Path $Ici 'etat-modules.mjs') --suivi $Suivi } }
else { Executer 'etat-modules.mjs' { node (Join-Path $Ici 'etat-modules.mjs') } }
Executer 'routes-api.mjs' { node (Join-Path $Ici 'routes-api.mjs') }
Executer 'verifier.mjs' { node (Join-Path $Ici 'verifier.mjs') }

# 2. Version et date
$revisions = Get-Content (Join-Path $Ici '00-revisions.md') -Raw -Encoding UTF8
if ($revisions -notmatch 'Version courante : \*\*([0-9][0-9.]*)\*\*') { throw 'Version courante absente de 00-revisions.md' }
$Version = $Matches[1]
# L'état décrit (date et heure du point d'arrêt) va sur la couverture ; la date de production, en petit
if ($revisions -notmatch 'État décrit : \*\*([^*]+)\*\*') { throw 'État décrit absent de 00-revisions.md' }
$Etat = $Matches[1]
$Date = (Get-Date).ToString('dd/MM/yyyy')

# 3. Diagrammes Mermaid -> PNG (échelle 3) (un rendu par figure nouvelle)
'{"executablePath":"/usr/bin/chromium-browser","args":["--no-sandbox","--disable-setuid-sandbox","--disable-gpu"]}' |
  Set-Content (Join-Path $Build 'pptr.json') -Encoding ASCII
$aRendre = @(node (Join-Path $Ici 'figures.mjs') | Where-Object { $_ })
foreach ($h in $aRendre) {
  Executer "figure $h" {
    docker run --rm -v "${Build}:/data" $ImageMermaid -p /data/pptr.json -q -i "/data/figures/$h.mmd" -o "/data/figures/$h.png" -s 3 -w 1400 -b white
  }
}

# 4. Page de garde
$couverture = @"
\begin{titlepage}
\centering
\vspace*{3cm}
{\Huge\bfseries Planner\par}
\vspace{0.6cm}
{\LARGE Cahier des charges d'ing\'enieur\par}
\vspace{0.4cm}
{\large Plateforme de planification et de gestion pour les \'etablissements d'enseignement\par}
\vspace{2cm}
{\large Version $Version\par}
{\large \'Etat au $Etat\par}
\vspace{0.3cm}
{\small Produit le $Date\par}
\vfill
{\small Document technique et chiffr\'e. Aucune donn\'ee d'une \'ecole r\'eelle.\par}
\end{titlepage}
"@
Set-Content (Join-Path $Build 'couverture.tex') $couverture -Encoding UTF8

# 5. Markdown -> LaTeX (pandoc en Docker : la racine du dépôt est montée, pour les images du dépôt)
$fichiers = @(Get-ChildItem $Ici -Filter *.md | Where-Object { $_.Name -match '^(\d\d|A)-' } | Sort-Object Name | ForEach-Object { $_.Name })
# Le tableau de l'état des modules (produit par etat-modules.mjs) entre dans la partie 6, à la place
# du marqueur « <!-- etat-modules.md », avant la conclusion : la partie est coupée en deux fichiers de build
$i6 = [array]::FindIndex($fichiers, [Predicate[string]]{ param($n) $n.StartsWith('06-') })
if ($i6 -ge 0) {
  $texte6 = Get-Content (Join-Path $Ici $fichiers[$i6]) -Raw -Encoding UTF8
  $m6 = $texte6.IndexOf('<!-- etat-modules.md')
  if ($m6 -lt 0) { throw "Marqueur de l'état des modules absent de $($fichiers[$i6])" }
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  [IO.File]::WriteAllText((Join-Path $Build '06-avant.md'), $texte6.Substring(0, $m6), $utf8)
  [IO.File]::WriteAllText((Join-Path $Build '06-apres.md'), $texte6.Substring($m6), $utf8)
  $fichiers = $fichiers[0..($i6 - 1)] + 'build/06-avant.md' + 'etat-modules.md' + 'build/06-apres.md' + $fichiers[($i6 + 1)..($fichiers.Count - 1)]
}
# La table des routes (produite par routes-api.mjs) clôt l'annexe E, dernière section de A-annexes.md
$fichiers += 'routes-api.md'
$racineDocker = ($Racine -replace '\\', '/')
Executer 'pandoc' {
  docker run --rm -v "${racineDocker}:/repo" -w /repo/docs/cahier-des-charges $ImagePandoc `
    -f markdown+pipe_tables+yaml_metadata_block -t latex -s -o build/cahier-des-charges.tex `
    --lua-filter=gabarit/cdc.lua --template=gabarit/cdc.latex -B build/couverture.tex `
    --top-level-division=chapter -N --toc --toc-depth=2 `
    -V fontsize=10pt -V lang=french `
    @fichiers
}

# 6. LaTeX -> PDF (trois passes : table des matières, renvois, puis les pages que les listes des
#    figures et des tableaux ajoutent avant la table, qui décalent ses numéros)
$passes = 1..3
foreach ($p in $passes) {
  Executer "xelatex, passe $p" {
    & $Xelatex -interaction=nonstopmode -halt-on-error -output-directory=build --enable-installer build/cahier-des-charges.tex | Out-Null
  }
}
$Pdf = Join-Path $Build "cahier-des-charges-V$Version.pdf"
Copy-Item (Join-Path $Build 'cahier-des-charges.pdf') $Pdf -Force
$taille = [math]::Round((Get-Item $Pdf).Length / 1KB)
Write-Host "PDF produit : $Pdf ($taille Ko)"
