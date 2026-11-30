# « 24 heures avant » — épisode 1 : le Titanic

Monde 3D construit entièrement en code (three.js), sans logiciel 3D externe ni IA générative.
Le style reprend les planches de `references/`.

- `src/hook3d.ts` : le plan d'accroche, nuit du 15 avril 1912 vers 2 h 15. Il contient la mer en facettes avec un vrai reflet planaire, l'écume et les étincelles, le ciel avec la voie lactée et les étoiles, les icebergs en facettes, le canot et les personnages.
- `src/ship.ts` : le Titanic procédural. Coque peinte, ponts éclairés, quatre cheminées, bossoirs vides (tous les canots en bois sont déjà partis à cette heure-là), rambardes, gouvernail et hélices.
- `src/charlib.js` : les personnages dessinés dans le style des références, posés comme cartes dans la scène.
- Image finale : contours encrés, flou de profondeur, halos (bloom), étalonnage. Le code vient de `templates/bridge/`.

## Rendu
```
npm install
bash build.sh
node shot.mjs "t=0" out/hook.png          # image fixe (t = secondes du travelling)
node frames.mjs 0 120                     # 120 images du travelling (30 i/s) dans frames/
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p out/hook_travelling.mp4
```
