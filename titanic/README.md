# « 24 heures avant » — épisode 1 : le Titanic

Monde 3D construit entièrement en code (three.js), sans logiciel 3D externe ni IA générative.
Le style reprend les planches de `references/`.

- `src/hook3d.ts` : le plan d'accroche, nuit du 15 avril 1912 vers 2 h 15. C'est un travelling drone de 5 s : il arrive haut (175 m, à 1,4 km) et descend sur le navire (75 m, à 470 m). La scène contient la mer en facettes avec un reflet planaire et des traînées de lumière, l'écume et les étincelles, le ciel avec la voie lactée, les cirrus et les étoiles, un champ d'icebergs tout autour, des canots plus loin, des naufragés et des débris, et le canot des personnages.
- `src/ship.ts` : le Titanic procédural. Il comprend la coque peinte (hublots avec halo), des ponts en lattes de teck, les ponts éclairés et les lampes de pont, les verrières des grands escaliers, et quatre cheminées avec leurs haubans et leurs tuyaux de vapeur. On y trouve aussi le gréement et l'antenne entre les mâts, les bossoirs vides (tous les canots en bois sont déjà partis à cette heure-là), les rambardes, le nom à la poupe, le gouvernail et les hélices.
- `src/charlib.js` : les personnages dessinés dans le style des références, posés comme cartes dans la scène.
- Image finale : contours encrés, flou de profondeur, halos (bloom), étalonnage. Le code vient de `templates/bridge/`.

## Rendu
```
npm install
bash build.sh
node shot.mjs "t=0" out/hook.png          # image fixe (t = secondes du travelling)
node frames.mjs 0 150                     # 150 images du travelling drone (5 s à 30 i/s) dans frames/
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p out/hook_drone.mp4
```
