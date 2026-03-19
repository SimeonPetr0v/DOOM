# Infernal Breach

A legal DOOM-inspired browser shooter built with plain HTML, CSS, and JavaScript.

## Features

- Raycast pseudo-3D renderer
- Original placeholder graphics
- Original generated sound effects and looping music
- Enemy AI with idle, chase, and attack states
- Pickups for ammo, medkits, armor, and a keycard
- Exit gate that unlocks after all enemies are defeated
- HUD, minimap, damage flash, and weapon muzzle flash
- Multi-file structure ready for Visual Studio Code

## Folder Structure

```text
Doom/
├── assets/
│   ├── images/
│   └── sounds/
├── css/
│   └── style.css
├── js/
│   ├── enemy.js
│   ├── fsm.js
│   ├── main.js
│   └── player.js
├── .gitattributes
├── .gitignore
├── index.html
├── LICENSE
└── README.md
```

## How to Run

Because browsers often block module imports and audio when opened directly with `file://`, use a local server.

### Option 1: VS Code Live Server
1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

### Option 2: Python
From the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`

## Controls

- `W A S D` or arrow keys: move
- Mouse: look around
- Left click or `Space`: shoot
- `E`: interact
- `R`: restart
- `Esc`: pause

## Notes

This is not an exact copy of DOOM. It is an original school-project-friendly template inspired by fast retro shooters.
