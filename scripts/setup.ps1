# One-time setup on a new Windows PC for the MLBB video lite.
# Run from the repo root:  powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

function Test-Tool($name) { return [bool](Get-Command $name -ErrorAction SilentlyContinue) }
function Install-Pkg($id) {
  Write-Host "Installing $id with winget..."
  winget install --id $id -e --accept-source-agreements --accept-package-agreements | Out-Host
}

if (-not (Test-Tool node))   { Install-Pkg "OpenJS.NodeJS.LTS" }
if (-not (Test-Tool git))    { Install-Pkg "Git.Git" }
if (-not (Test-Tool ffmpeg)) { Install-Pkg "Gyan.FFmpeg" }
# pick up PATH changes from fresh installs
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
foreach ($t in "node", "ffmpeg", "ffprobe") { if (-not (Test-Tool $t)) { Write-Warning "$t still not found - restart the terminal and run this script again." } }

Write-Host "Installing npm packages..."
npm.cmd install | Out-Host

# media folders (git-ignored)
foreach ($d in "Assets", "Script", "Voiceover", "Bg Music", "Sfx", "sfx-used", "Reference") {
  New-Item -ItemType Directory -Force "public\$d" | Out-Null
}

# SFX + music are NOT in git. Make silent placeholders so renders work until real
# files are added (public\sfx-used\*.wav and public\Bg Music\BACKGROUND MUSIC.mp3).
$sfx = "whoosh-short", "whoosh-mid", "whoosh-long", "whoosh-soft", "pop-1", "pop-2", "pop-3", "pop-4"
$missing = @()
foreach ($s in $sfx) {
  $f = "public\sfx-used\$s.wav"
  if (-not (Test-Path $f)) { ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=stereo -t 0.5 $f; $missing += $f }
}
$music = "public\Bg Music\BACKGROUND MUSIC.mp3"
if (-not (Test-Path $music)) { ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=stereo -t 30 -c:a libmp3lame $music; $missing += $music }
if ($missing.Count) {
  Write-Warning "Created SILENT placeholders (replace them with your own SFX and music):"
  $missing | ForEach-Object { Write-Host "  $_" }
}

Write-Host "Type-checking..."
npm.cmd run typecheck | Out-Host
Write-Host "Setup finished. Next: put the voice-over / script / assets in public\ and build your video (docs/GUIDE.md)."
