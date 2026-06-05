# Task Timer

Ein kompakter Sci-Fi Kanban-Timer für den Desktop. Aufgaben verwalten, Zeiten tracken und fokussiert bleiben — direkt am Bildschirmrand angedockt.

## Features

- **Kanban-Board** in drei Spalten: *To Do → Aktiv → Fertig*
- **Mehrere Timer gleichzeitig** — jede Aufgabe hat einen eigenen Countdown
- **Fälligkeitsdatum** pro Aufgabe, automatische Sortierung und Überfälligkeits-Markierung
- **Sci-Fi Ästhetik** — dunkles Design, lila Akzente, eckige Clip-Path-Karten, Scan-Line-Overlay
- **Dock-Funktion** — `▶▌` schnappt das Fenster an den rechten Bildschirmrand
- **Pin-Funktion** — 🔒 hält das Fenster immer im Vordergrund (ideal neben Browser/Editor)
- **Fenstergröße frei einstellbar** — Mindestgröße 220×300px
- **Lokale Datenspeicherung** — `tasks.json`, kein Backend, keine Cloud
- **Timer-Aktionen bei Ablauf** — +5 Min, +15 Min oder Aufgabe abschließen

## Screenshots

> _Hier können Screenshots eingefügt werden_

## Tech Stack

| Schicht | Technologie |
|---|---|
| Desktop-Fenster | [Electron](https://www.electronjs.org/) 31 |
| UI Framework | [React](https://react.dev/) 18 |
| Build Tool | [Vite](https://vitejs.dev/) 5 |
| Datenhaltung | JSON-Datei via Node.js `fs` |
| IPC | Electron `contextBridge` / `ipcMain` |
| Styling | Vanilla CSS (Monospace, Clip-Path, CSS-Variablen) |

## Voraussetzungen

- [Node.js](https://nodejs.org/) 18 oder neuer
- Windows 10/11 (x64)

## Installation (Entwicklung)

```bash
# Repository klonen
git clone https://github.com/DEIN-USERNAME/task-timer.git
cd task-timer

# Abhängigkeiten installieren
npm install

# App im Entwicklungsmodus starten (Vite + Electron)
npm run dev
```

> **Hinweis:** `npm run dev` startet Vite auf Port 5175 und öffnet danach automatisch das Electron-Fenster.

## Build & Distribution

### Voraussetzungen für den Build

- Electron muss im `node_modules` vorhanden sein (nach `npm install` der Fall)
- PowerShell 5.1+ (auf Windows standardmäßig vorhanden)

### Release-Paket erstellen

```powershell
# Build-Skript ausführen
powershell -ExecutionPolicy Bypass -File build-release.ps1
```

Das Skript führt folgende Schritte aus:
1. Renderer mit Vite bauen (`dist/`)
2. Electron-App paketieren (`release/win-unpacked/`)
3. `install.bat` in das Paket kopieren
4. ZIP-Archiv erstellen: `release/TaskTimer-v1.0.0-win64.zip`

### Installieren auf einem anderen Rechner

1. `TaskTimer-v1.0.0-win64.zip` entpacken
2. `install.bat` ausführen
3. App über die Desktop-Verknüpfung starten

Alternativ: `Task Timer.exe` direkt aus dem entpackten Ordner starten.

## Projektstruktur

```
task-timer/
├── main.js              # Electron Hauptprozess (Fenster, IPC, Datei-I/O)
├── preload.js           # contextBridge — verbindet Renderer mit Main
├── index.html           # Einstiegspunkt für Vite
├── vite.config.js       # Vite-Konfiguration (Port 5175)
├── package.json         # Abhängigkeiten + Build-Konfiguration
├── build-release.ps1    # Build-Skript für Windows-Distribution
├── install.bat          # Installations-Skript (wird ins Release-Paket kopiert)
├── src/
│   ├── main.jsx         # React-Einstiegspunkt
│   ├── App.jsx          # Hauptkomponente (State, Timer-Logik, Layout)
│   ├── api.js           # IPC-Wrapper (window.taskAPI)
│   ├── index.css        # Design-System (Sci-Fi, CSS-Variablen)
│   └── components/
│       ├── TaskCard.jsx      # Aufgabenkarte mit Timer und Aktionen
│       └── AddTaskModal.jsx  # Modal zum Erstellen neuer Aufgaben
└── tasks.json           # Lokale Datendatei (wird automatisch erstellt, nicht im Repo)
```

## Datenformat

Aufgaben werden in `tasks.json` gespeichert:

```json
{
  "tasks": [
    {
      "id": "uuid-v4",
      "title": "Aufgabenname",
      "description": "Optionale Beschreibung",
      "duration": 1500,
      "timeLeft": 1500,
      "dueDate": "2026-06-10",
      "status": "todo",
      "timerRunning": false,
      "createdAt": "2026-06-05T20:00:00.000Z"
    }
  ]
}
```

**Status-Werte:** `todo` · `running` · `paused` · `expired` · `done`

## Verwendung

| Aktion | Beschreibung |
|---|---|
| **+ AUFGABE** | Neue Aufgabe mit Titel, Beschreibung, Datum und Zeitlimit anlegen |
| **▶ START** | Timer starten — Ansicht wechselt automatisch zu *Aktiv* |
| **⏸ PAUSE** | Timer pausieren |
| **✓** | Aufgabe als erledigt markieren (nur in *Aktiv*) |
| **✕** | Aufgabe löschen |
| **◄ ►** | Zwischen den Spalten navigieren |
| **▶▌** | Fenster an den rechten Bildschirmrand andocken |
| **🔒** | Fenster immer im Vordergrund fixieren |

## Lizenz

MIT — frei verwendbar und veränderbar.

---

*Entwickelt mit Electron + React + Vite*
