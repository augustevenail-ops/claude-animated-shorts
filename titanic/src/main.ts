import { hook3d } from "./hook3d";
import { stillLux, stillClimb } from "./stills";
import { SHOTS } from "./w3/shots";
(async () => {
const q = new URLSearchParams(location.search);
const cv = document.getElementById("c") as HTMLCanvasElement;
(globalThis as any).HULLDBG = !!q.get("hulldbg");
const st = q.get("still"), w = q.get("w");
try { if (w) await SHOTS[w](cv, q); else if (st === "lux") await stillLux(cv); else if (st === "climb") stillClimb(cv); else hook3d(cv, q); (window as any).done = "ok"; } catch (e) { (window as any).done = "err: " + (e as Error).stack; }
})();
