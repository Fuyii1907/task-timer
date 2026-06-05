# =========================================
#  Task Timer - Release Build Script
#  Bypasses electron-builder (kein winCodeSign / kein Code-Signing erforderlich)
# =========================================

$ErrorActionPreference = "Stop"
$pkg     = Get-Content "package.json" | ConvertFrom-Json
$Version = $pkg.version
$outDir  = "release\win-unpacked"
$zipPath = "release\TaskTimer-v$Version-win64.zip"

Write-Host ""
Write-Host "  Task Timer  v$Version  -  Release Build" -ForegroundColor Cyan
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host ""

# -- 1. Clean -------------------------------------------------------
Write-Host "  [1/4] Bereinige alte Artefakte..." -ForegroundColor Yellow
if (Test-Path "dist")   { Remove-Item "dist"   -Recurse -Force }
if (Test-Path $outDir)  { Remove-Item $outDir  -Recurse -Force }
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
New-Item -ItemType Directory -Force -Path "release"  | Out-Null
New-Item -ItemType Directory -Force -Path $outDir    | Out-Null

# -- 2. Vite renderer build -----------------------------------------
Write-Host "  [2/4] Baue Renderer (Vite)..." -ForegroundColor Yellow
npm run build:renderer
if (-not $?) {
    Write-Host "  FEHLER: Renderer-Build fehlgeschlagen." -ForegroundColor Red; exit 1
}

# -- 3. Paket manuell zusammenstellen -------------------------------
Write-Host "  [3/4] Erstelle App-Paket (ohne electron-builder)..." -ForegroundColor Yellow

$electronSrc = "node_modules\electron\dist"
if (-not (Test-Path $electronSrc)) {
    Write-Host "  FEHLER: Electron-Binaries nicht gefunden. Bitte 'npm install' ausfuehren." -ForegroundColor Red
    exit 1
}

# Electron-Laufzeit kopieren
Copy-Item "$electronSrc\*" $outDir -Recurse -Force

# electron.exe umbenennen
$electronExe = Join-Path $outDir "electron.exe"
if (Test-Path $electronExe) {
    Rename-Item $electronExe "Task Timer.exe" -Force
}

# App-Dateien in resources/app/ ablegen
$appDir = "$outDir\resources\app"
New-Item -ItemType Directory -Force -Path $appDir | Out-Null

Copy-Item "dist"       (Join-Path $appDir "dist")    -Recurse -Force
Copy-Item "main.js"    $appDir -Force
Copy-Item "preload.js" $appDir -Force

# Minimales package.json fuer Electron (name + version + main)
@"
{
  "name": "$($pkg.name)",
  "version": "$($pkg.version)",
  "main": "main.js"
}
"@ | Set-Content (Join-Path $appDir "package.json") -Encoding utf8

# Installations-Skript mit einpacken
Copy-Item "install.bat" $outDir -Force

# -- 4. ZIP erstellen -----------------------------------------------
Write-Host "  [4/4] Erstelle ZIP-Archiv..." -ForegroundColor Yellow
Compress-Archive -Path "$outDir\*" -DestinationPath $zipPath

$sizeMB = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)

Write-Host ""
Write-Host "  ========================================" -ForegroundColor Green
Write-Host "  Fertig!" -ForegroundColor Green
Write-Host "  $((Resolve-Path $zipPath).Path)" -ForegroundColor White
Write-Host "  Groesse: $sizeMB MB" -ForegroundColor Gray
Write-Host "  ========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Weitergabe: ZIP entpacken -> install.bat ausfuehren" -ForegroundColor Cyan
Write-Host ""
