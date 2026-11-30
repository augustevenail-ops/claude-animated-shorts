import { hook3d } from "./hook3d";
const q = new URLSearchParams(location.search);
const cv = document.getElementById("c") as HTMLCanvasElement;
(globalThis as any).HULLDBG = !!q.get("hulldbg");
try { hook3d(cv, q); (window as any).done = "ok"; } catch (e) { (window as any).done = "err: " + (e as Error).stack; }
