# Midnight Siege

A tower defense in a dark wood. Eight roads, ten towers, twelve kinds of trouble and a boss who comes at midnight. Keep the lanterns lit: towers can't hit what they can't see.

Play it at https://midnight-siege.vercel.app. The game used to be called Emberline and lived at emberline-xi.vercel.app; `public/move.js` sends old links on and brings saved progress across, so keep that domain on the Vercel project while the script is here.

About the game: https://austinmadeit.com/projects/midnight-siege

## Run it

```bash
npm install
npm run dev     # http://localhost:8080
npm test        # rules, roads, saves and a steady player on every road
npm run balance # how tight each road is for a good, a hard-mode and a careless player
npm run build   # static site in dist/
```

## How it's put together

- `src/sim/` is the whole game with no graphics in it: roads, towers, foes, light, waves. It runs the same way every time for a given seed, so it can be tested and played by a script.
- `src/render/` draws it with Three.js. Every tree, tower and creature is modelled in code (`sculpt.js`, `flora.js`, `structures.js`, `foes.js`); there are no image or model files. `light.js` paints every flame into one small map that all surfaces read, so a hundred lights cost the same as one.
- `src/audio/` plays all music and sound from code.
- `src/ui/` is everything on top of the picture.
- `src/save.js` keeps progress on the player's device, and brings Emberline saves along the first time.
- `src/title.js` holds the name.

There is no server, no account and no database. The code of the older version is in the git history before December 2026.

Fonts: Grenze Gotisch and Alegreya Sans, both under the SIL Open Font License.
