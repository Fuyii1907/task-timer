@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1

echo.
echo  =========================================
echo   TASK TIMER  v1.0  -  INSTALLATION
echo  =========================================
echo.

set "INSTALL_DIR=%LOCALAPPDATA%\TaskTimer"
set "EXE_PATH=%INSTALL_DIR%\Task Timer.exe"
set "DESKTOP=%USERPROFILE%\Desktop"
set "SHORTCUT=%DESKTOP%\Task Timer.lnk"

echo  Zielverzeichnis: %INSTALL_DIR%
echo.

:: Create install directory
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

:: Copy all app files (excluding this installer)
echo  Kopiere Dateien...
xcopy /E /I /Y "%~dp0" "%INSTALL_DIR%" >nul 2>&1

:: Create desktop shortcut via PowerShell
echo  Erstelle Desktop-Verknuepfung...
powershell -NoProfile -Command ^
  "$ws = New-Object -ComObject WScript.Shell;" ^
  "$s = $ws.CreateShortcut('%SHORTCUT%');" ^
  "$s.TargetPath = '%EXE_PATH%';" ^
  "$s.WorkingDirectory = '%INSTALL_DIR%';" ^
  "$s.Description = 'Task Timer - Sci-Fi Kanban Timer';" ^
  "$s.Save()" >nul 2>&1

echo.
echo  =========================================
echo   Installation abgeschlossen!
echo   Desktop-Verknuepfung wurde erstellt.
echo  =========================================
echo.
echo  Starte die App ueber: Task Timer (Desktop)
echo.
pause
