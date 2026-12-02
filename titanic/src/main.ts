import { hook3d } from "./hook3d";
import { stillLux, stillClimb, stillHolo } from "./stills";
const q = new URLSearchParams(location.search);
const cv = document.getElementById("c") as HTMLCanvasElement;
(globalThis as any).HULLDBG = !!q.get("hulldbg");
try { const st = q.get("still"); if (st === "lux") stillLux(cv); else if (st === "climb") stillClimb(cv); else if (st === "holo") stillHolo(cv); else hook3d(cv, q); (window as any).done = "ok"; } catch (e) { (window as any).done = "err: " + (e as Error).stack; }
