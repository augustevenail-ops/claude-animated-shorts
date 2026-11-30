# « 24 heures avant » — épisode 1 : le Titanic

Monde 3D construit entièrement en code (three.js), sans logiciel 3D externe ni IA générative.
Le style reprend les planches de `references/`.

- `src/hook3d.ts` : le plan d'accroche, nuit du 15 avril 1912 vers 2 h 15. C'est un travelling drone de 5 s en spirale descendante : il part de derrière la poupe (230 m d'altitude, à 1,5 km) et tourne jusqu'au travers bâbord (58 m, à 430 m). Le navire continue de s'enfoncer pendant le plan, et l'écume bouillonne le long de la ligne de flottaison (les jets d'eau sont désactivés ; `jets=1` les remet). La nuit est sans lune, comme en 1912 ; ajouter `moon=1` à l'URL fait apparaître une lune. La scène contient la mer en facettes avec un reflet planaire et des traînées de lumière, l'écume et les étincelles, le ciel avec la voie lactée, les cirrus et les étoiles, un champ de glace dense (icebergs, growlers, plaques de banquise), des canots plus loin, des naufragés et des débris, et le canot des personnages.
- `src/ship.ts` : le Titanic procédural. Il comprend la coque noire (carène presque noire la nuit, hublots avec halo), des ponts en lattes de teck, les ponts éclairés et les lampes de pont, les verrières des grands escaliers, et quatre cheminées crème à sommet noir avec leurs haubans et leurs tuyaux de vapeur. On y trouve aussi le gréement et l'antenne entre les mâts, les bossoirs vides (tous les canots en bois sont déjà partis à cette heure-là), les rambardes, le nom à la poupe, le gouvernail et les hélices. Il est éclairé de l'intérieur par des lumières chaudes : halos des fenêtres et des lampes, cheminées éclairées par en dessous, glace proche réchauffée. Les lumières passées sous l'eau s'éteignent ; `src/shade.ts` ajoute ces lumières ponctuelles à l'éclairage deux tons.
- `src/charlib.js` : les personnages dessinés dans le style des références, posés comme cartes dans la scène.
- Image finale : contours encrés, flou de profondeur, halos (bloom), étalonnage. Le code vient de `templates/bridge/`.

## Boîte à outils commune à tous les plans
- `src/finish.ts` : finition cinéma, dernière passe. Elle donne des ombres froides et des lumières chaudes, un vignettage, une aberration chromatique sur les bords et un grain animé. Deux préréglages existent : `FINISH_NIGHT` et `FINISH_DAY`. `compose()` l'applique par défaut.
- `src/common.ts` : bloom plus large pour que les lumières pratiques rayonnent dans l'air. Le préréglage `rim` donne un liseré froid sur les silhouettes.
- `src/shade.ts` : le shader deux tons gère le liseré froid. Il gère aussi les lumières ponctuelles et une lueur de zone (`setAreaGlow`) : une grande source chaude, comme un navire, un feu ou une ville, qui réchauffe le décor alentour.
- Encre : les contours s'affinent et s'effacent avec la distance (perspective atmosphérique).
- Mer : les reflets froids s'atténuent et les lumières chaudes restent.
- Glace : bord turquoise immergé autour de chaque bloc.

## Rendu
```
npm install
bash build.sh
node shot.mjs "t=0" out/hook.png          # image fixe (t = secondes du travelling)
node frames.mjs 0 150                     # 150 images du travelling drone (5 s à 30 i/s) dans frames/
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p out/hook_drone.mp4
```
