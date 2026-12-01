# The Last Ember

Your expedition is stranded in a frozen mountain pass. Gather food and fuel, build a windbreak, and repair the emergency beacon on Relay Ridge. Keep the fire alive and survive five nights until rescue.

## Play locally

Open `game/index.html` in desktop Chrome. The game runs entirely from the files in `game/`.

To play through a local server, run this from the project directory and open [The Last Ember on localhost](http://127.0.0.1:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory game
```

| Control | Action |
| --- | --- |
| Enter | Begin the expedition or try again |
| A / D or ← / → | Move |
| E | Gather, tend the fire, or repair the beacon nearby |
| Q | Eat one ration |
| F or Space | Spend one wood on a flare to repel wolves |
| R | Swing your ice axe at a nearby wolf |
| B | Open the camp kit for building, insulation, and rest |
| Esc | Pause or close the current panel |
| H or ? | Open the field guide |
| Left click | Walk to a spot, approach and interact with supplies, or use on-screen controls |

The camp kit shows how many materials you carry and how many each upgrade requires. The camera moves closer during crafting, gathering, and wolf encounters. Chrome's reduced-motion preference disables the zoom and action particles.

## Gameplay captures

- [Raising the windbreak with the camp kit open](screenshots/01-last-light-camp.jpg)
- [Daylight salvage at the broken sled](screenshots/02-broken-sled.jpg)
- [A flare stops a wolf lunge at night](screenshots/03-wolf-at-the-tree-line.jpg)
- [The repaired beacon on Relay Ridge](screenshots/04-relay-ridge.jpg)

## Build the local competition package

With Node.js 22.18 or newer, write the game, browser captures and dossier to a fresh output directory.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The game uses Canvas 2D with original procedural artwork and Web Audio with original synthesised sound. The code, art and audio are released under the [MIT License](LICENSE).
