import { hook3d } from "./hook3d";
import { stillLux, stillClimb } from "./stills";
(async () => {
const q = new URLSearchParams(location.search);
const cv = document.getElementById("c") as HTMLCanvasElement;
(globalThis as any).HULLDBG = !!q.get("hulldbg");
const st = q.get("still");
try { if (st === "lux") await stillLux(cv); else if (st === "climb") stillClimb(cv); else hook3d(cv, q); (window as any).done = "ok"; } catch (e) { (window as any).done = "err: " + (e as Error).stack; }
})();
