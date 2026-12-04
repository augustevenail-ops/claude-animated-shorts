// Shot list for Prison Break S1 part 1, keyed to the voice-over word timings (TIMING, END from timing.json)
const WORDS = TIMING.flatMap((s) => s.words);
const nrm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
let CUR = 0;
function at(phrase, off = -0.06) { const ws = phrase.split(/\s+/).map(nrm);
  for (let i = CUR; i < WORDS.length; i++) if (ws.every((w, k) => WORDS[i + k] && nrm(WORDS[i + k][0]) === w)) { CUR = i + 1; return Math.max(0, WORDS[i][1] + off); }
  throw new Error("anchor not found: " + phrase); }
function peek(phrase) { const c = CUR; const t = at(phrase, 0); CUR = c; return t; } // time of a word inside the current shot (doesn't move the cursor)
CAST.goon1 = { hair: "buzz", hairCol: "#2a2420", build: 1.22, muscle: 0.6, mouth: "grim", brow: 0.7, browW: 9, faceW: 84, jaw: 0.85, stubble: 0.3, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "60311" };
CAST.goon2 = { hair: "shaved", beard: "goatee", hairCol: "#2a201a", skin: "#d9b48e", build: 1.15, mouth: "grim", brow: 0.6, faceW: 82, jaw: 0.8, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "55102" };
CAST.inmate = { hair: "short", hairCol: "#5a4030", mouth: "calm", brow: 0.3, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "70254" };
const SUIT = { outfit: "suit", jacket: "#2a3242", tie: "#20242e", pants: "#262d3b", sleeve: "long", tattoo: 0 };
const BARE = { outfit: "bare", sleeve: "none", tattoo: 1 };
const RED = { bg: "#a8322b", fg: "#fff", bd: "#1a1a1a" }, GREEN = { bg: "#2f7a3a", fg: "#fff", bd: "#1a1a1a" };
const plate = (txt, t0, lt, y = 250) => tag(txt, 540, y, t0, lt, { size: 82, rot: -2 });
const sil = (svg, a = 1) => `<g style="filter:brightness(0)" opacity="${a}">${svg}</g>`;
const Z = (u, a, b) => lerp(a, b, sm(u)); // eased camera zoom
const SH = [];
function shot(phrase, tr, mk) { const t0 = SH.length ? at(phrase) : 0; const o = mk(t0); SH.push({ t0, tr, ...o }); }
const ev = (phrase, t0) => peek(phrase) - t0;
// ======================= P1: hook =======================
shot("Un", null, (t0) => ({ draw: (lt, u) => cam(BG.blueprint(lt, u * 1.4), Z(u, 1.0, 1.12), 540, 960) }));
shot("sur tout", "zoom", (t0) => ({ draw: (lt, u) => cam(BG.tattoo() + P_("michael", 540, 2420, 2.0, lt, "idle", BARE) + arrow(900, 640, 700, 900, 0.5, lt), Z(u, 1.35, 1.08), 540, 1000 - u * 120) }));
shot("Puis il a", "push", (t0) => { const g = ev("braqué", t0); return { glitch: [[g, g + 0.22]], draw: (lt, u) => cam(BG.bank() + P_("teller", 900, 1640, 1.0, lt, "up", {}, -1) + P_("michael", 250, 1700, 1.15, lt, "gun", SUIT), Z(u, 1.05, 1.16), 520, 980) }; });
shot("pour qu'on", "flash", (t0) => { const e = ev("enferme", t0); return { draw: (lt, u) => { const by = -2200 + 2200 * eout((lt - e + 0.1) / 0.25);
  return cam(BG.cell() + P_("michael", 540, 1700, 1.2, lt, "idle", { mouth: "smirk" }) + `<g transform="translate(0,${F(by)})">${bars(-20, 1100)}</g>` + tag("EXPRÈS !", 540, 300, e + 0.35, lt, { size: 90, ...RED, rot: 4 }), Z(u, 1.0, 1.1), 540, 960); } }; });
// ======================= P2: title =======================
shot("C'est Michael", "push", (t0) => ({ draw: (lt, u) => { const x = lerp(-200, 540, eout(lt / 0.9));
  return cam(BG.cell() + P_("michael", x, 1700, 1.2, lt, lt < 0.9 ? "walk" : "idle") + plate("MICHAEL SCOFIELD", 0.4, lt), Z(u, 1.0, 1.08), 540, 960); } }));
shot("Prison Break", "tear", (t0) => { const s = ev("saison", t0); return { draw: (lt, u) => cam(BG.foxriver(lt, 1), Z(u, 1.0, 1.1), 540, 900) + stamp("PRISON BREAK", 540, 420, 0.05, lt, { size: 120, col: "#f2c230", bg: "#141414", rot: -4 }) + tag("SAISON 1 · PARTIE 1", 540, 640, s, lt, { size: 64, ...RED, rot: 2 }) }; });
// ======================= P3: Lincoln =======================
shot("Son frère", "push", (t0) => { const l = ev("Lincoln", t0); return { draw: (lt, u) => cam(BG.deathrow() + P_("lincoln", 540, 2560, 2.05, lt, "idle") + bars(40, 1060, -100, 2100, 150), Z(u, 1.0, 1.08), 540, 900) + tag("SON FRÈRE", 540, 300, 0.1, lt, { size: 70, ...RED, rot: 3 }) + plate("LINCOLN BURROWS", l, lt, 440) }; });
shot("couloir", "cut", (t0) => { const m = ev("mort", t0); return { glitch: [[m, m + 0.25]], flashAt: [m], draw: (lt, u) => cam(BG.deathrow() + P_("lincoln", 540, 1700, 1.2, lt, "head") + bars(40, 1060, -100, 2100, 150), Z(u, 1.15, 1.0), 540, 900) }; });
shot("On l'accuse", "zoom", (t0) => { const v = ev("vice-président", t0);
  return { draw: (lt, u) => { const inner = `<rect x="100" y="460" width="880" height="640" fill="#c9d6dd"/><rect x="100" y="460" width="880" height="640" fill="url(#stone)" opacity=".25"/>${P_("steadman", 540, 2200, 1.6, lt, "idle")}<rect x="100" y="970" width="880" height="130" fill="#b8322a"/><text x="540" y="1056" text-anchor="middle" font-family="LL" font-size="70" fill="#fff">MEURTRE</text>`;
    return cam(BG.tv(lt, inner), Z(u, 1.0, 1.2), 540, 780) + tag("FRÈRE DU VICE-PRÉSIDENT", 540, 1480, v, lt, { size: 62 }); } }; });
shot("Tous ses", "push", (t0) => { const a = [0.25, ev("ont", t0), ev("échoué", t0)]; return { draw: (lt, u) => cam(`<rect x="-300" y="-300" width="1680" height="2520" fill="#5a4a3e"/><rect x="-300" y="-300" width="1680" height="2520" fill="url(#wood)" opacity=".5"/>` + [[300, 760, -8], [760, 820, 6], [540, 1180, -2]].map(([x, y, r], i) => lt >= a[i] - 0.15 ? PROP.doc(x, y, 0.9, r) + stamp("REJETÉ", x, y, a[i], lt, { size: 84, rot: r - 10 }) : "").join(""), Z(u, 1.0, 1.08), 540, 960) }; });
shot("Mais Michael", "pushup", (t0) => { const i = ev("innocent", t0); return { draw: (lt, u) => cam(BG.meet() + P_("michael", 230, 1700, 1.05, lt, "point", SUIT) + P_("lincoln", 850, 1700, 1.12, lt, "idle", {}, -1) + stamp("INNOCENT", 760, 560, i, lt, { size: 96, col: "#2f7a3a", rot: -6 }), Z(u, 1.0, 1.08), 540, 960) }; });
// ======================= P4: the plan =======================
shot("Alors", "tear", (t0) => ({ draw: (lt, u) => cam(BG.apartment(0) + P_("michael", 540, 1700, 1.2, lt, "fist", SUIT), Z(u, 1.0, 1.15), 540, 860) }));
shot("Michael est", "push", (t0) => { const g = ev("ingénieur", t0); return { draw: (lt, u) => cam(BG.blueprint(lt, 1) + P_("michael", 540, 2560, 2.0, lt, "hold", SUIT) + `<g transform="translate(540,${1200 - 4 * Math.sin(lt * 2)}) rotate(-8)"><rect x="-230" y="-34" width="460" height="68" rx="30" fill="#dfe9f4" stroke="#24211f" stroke-width="7"/><ellipse cx="-230" cy="0" rx="18" ry="34" fill="#b8cde2" stroke="#24211f" stroke-width="6"/></g>`, Z(u, 1.0, 1.08), 540, 900) + tag("INGÉNIEUR EN STRUCTURE", 540, 300, g, lt, { size: 66 }) }; });
shot("Et dans", "zoom", (t0) => { const g = ev("géométriques", t0), c = ev("cachent", t0);
  return { draw: (lt, u) => { const k = sm((lt - c) / 0.5); let s = cam(BG.tattoo() + P_("michael", 540, 2420, 2.0, lt, "idle", BARE), Z(u, 2.1, 1.7), 540, 1000);
    s += drawCircle(380, 980, 130, g, lt, 0.5, "#f2c230") + drawCircle(700, 1260, 110, g + 0.25, lt, 0.5, "#f2c230");
    if (k > 0) s += `<g opacity="${F(k)}"><rect x="-10" y="-10" width="1100" height="1940" fill="#1f4f86" opacity=".55"/>${BG.blueprint(lt, 1).replace(/<rect[^>]*url\(#grid\)[^>]*\/>/, "")}</g>`;
    return s; } }; });
shot("Fox River", "flash", (t0) => { const x = ev("exécuté", t0); return { glitch: [[x, x + 0.25]], flashAt: [x], draw: (lt, u) => cam(BG.foxriver(lt, 1), Z(u, 1.0, 1.12), 540, 1000) + plate("FOX RIVER", 0.15, lt) }; });
// ======================= P5: the robbery =======================
shot("Le lendemain", "push", (t0) => ({ draw: (lt, u) => { const x = lerp(820, 300, sm(lt / 1.6));
  return cam(BG.apartment(1) + P_("michael", x, 1700, 1.15, lt, "walk", SUIT) + `<g transform="translate(${F(x)},${F(1700 - 650 * 1.15)})"><rect x="-90" y="-60" width="180" height="120" fill="#c49a62" stroke="#24211f" stroke-width="6"/><path d="M-90,-60 l20,-28 h140 l20,28" fill="#d6ae76" stroke="#24211f" stroke-width="6"/></g>`, Z(u, 1.0, 1.06), 540, 960) + tag("LE LENDEMAIN", 540, 260, 0.1, lt, { size: 70, rot: -3 }); } }));
shot("Il jette", "push", (t0) => { const r = ev("rivière", t0), d = 0.35; return { draw: (lt, u) => { const k = cl((lt - d) / Math.max(0.4, r - d + 0.1)), dx = lerp(560, 760, k), dy = lerp(830, 1150, k) - 380 * Math.sin(Math.PI * k);
  let s = BG.river(lt) + `<rect x="-200" y="1040" width="560" height="60" fill="#3a3632" stroke="#24211f" stroke-width="6"/>` + P_("michael", 220, 1060, 0.95, lt, lt < d ? "hold" : "throw", SUIT);
  if (k < 1) s += PROP.disk(dx, dy, 0.55, lt * 400); else { const q = lt - r - 0.1; for (let i = 0; i < 3; i++) s += `<ellipse cx="760" cy="1150" rx="${F(40 + q * 300 + i * 40)}" ry="${F(10 + q * 70 + i * 10)}" fill="none" stroke="#cfe3f5" stroke-width="5" opacity="${F(Math.max(0, 0.8 - q))}"/>`; s += `<path d="M740,1150 l-20,-${F(80 * Math.max(0, 1 - q * 2))} M760,1150 l0,-${F(110 * Math.max(0, 1 - q * 2))} M780,1150 l20,-${F(80 * Math.max(0, 1 - q * 2))}" stroke="#cfe3f5" stroke-width="10" stroke-linecap="round"/>`; }
  return cam(s, Z(u, 1.0, 1.1), 540, 1000); } }; });
shot("Puis il braque", "flash", (t0) => { const b = ev("banque", t0); return { glitch: [[b, b + 0.2]], draw: (lt, u) => cam(BG.bank() + P_("michael", 380, 2560, 2.0, lt, "gun", SUIT), Z(u, 1.0, 1.1), 540, 900) }; });
shot("Quand la", "push", (t0) => ({ draw: (lt, u) => { const cx = lerp(1900, 700, eout(lt / 0.8));
  return cam(BG.bankOut(lt) + P_("michael", 300, 1560, 0.95, lt, "idle", SUIT) + (lt < 0.8 ? `<g opacity=".8">${speedLines(lt, 16, "#ffffff")}</g>` : "") + PROP.car(cx, 1760, 1.15, lt), Z(u, 1.0, 1.08), 540, 1100); } }));
shot("il ne", "cut", (t0) => { const a = ev("attend", t0); return { draw: (lt, u) => cam(BG.bankOut(lt) + P_("michael", 540, 2560, 2.0, lt, "idle", { ...SUIT, mouth: "calm" }), Z(u, 1.0, 1.25), 540, 800) + tag("IL ATTEND.", 540, 300, a, lt, { size: 76, rot: -3 }) }; });
shot("Et il se rend", "cut", (t0) => ({ draw: (lt, u) => cam(BG.bankOut(lt) + P_("cop", 120, 1720, 1.05, lt, "gun") + P_("cop", 960, 1720, 1.05, lt, "gun", { mouth: "open" }, -1) + P_("michael", 540, 1640, 1.1, lt, "up", SUIT), Z(u, 1.0, 1.08), 540, 1000) }));
// ======================= P6-P7: trial and verdict =======================
shot("Au procès", "tear", (t0) => { const d = ev("défendre", t0); return { draw: (lt, u) => cam(BG.court() + P_("judge", 540, 1500, 0.85, lt, "idle") + `<rect x="140" y="1000" width="800" height="500" fill="#5a3a26" stroke="#24211f" stroke-width="8"/><rect x="120" y="970" width="840" height="50" fill="#7a5236" stroke="#24211f" stroke-width="8"/>` + P_("michael", 700, 2600, 1.7, lt, "idle", SUIT, -1), Z(u, 1.0, 1.08), 540, 1000) + tag("AUCUNE DÉFENSE", 540, 280, d, lt, { size: 70, ...RED, rot: -3 }) }; });
shot("Il demande", "push", (t0) => { const f = ev("Fox", t0); return { draw: (lt, u) => { let s = cam(BG.court() + P_("michael", 380, 2560, 2.0, lt, "talk", SUIT), Z(u, 1.0, 1.08), 540, 900);
  if (lt > f - 0.2) { const k = back((lt - f + 0.2) / 0.3); s += `<g transform="translate(760,420) scale(${F(k)}) translate(-760,-420)">${PROP.bubble(500, 230, 520, 330, `<g transform="translate(520,250) scale(.48)">${BG.foxriver(lt, 0).replace(/<rect x="-300" y="-300"[^>]*\/>/, "")}</g>`, -1)}</g>`; s += tag("FOX RIVER", 780, 220, f, lt, { size: 60 }); }
  return s; } }; });
shot("Verdict", "flash", (t0) => { const c = ev("cinq", t0); return { flashAt: [c], draw: (lt, u) => { const r = lt < c ? lerp(0, -40, sm(lt / Math.max(0.1, c))) : lerp(-40, 10, eout((lt - c) / 0.08));
  return cam(BG.court() + P_("judge", 540, 2500, 1.8, lt, "idle") + PROP.gavel(760, 1420, 1.2, r) + burst(640, 1460, 160, c, lt), Z(u, 1.0, 1.06), 540, 960) + stamp("5 ANS", 540, 380, c, lt, { size: 150, rot: -8 }); } }; });
shot("À Fox", "push", (t0) => ({ draw: (lt, u) => { const x = lerp(-150, 540, eout(lt / 1.2));
  return cam(BG.foxriver(lt, 0) + P_("michael", x, 1700, 1.0, lt, lt < 1.2 ? "walk" : "idle", { mouth: "calm" }) + P_("cop", x - 260, 1700, 1.0, lt, lt < 1.2 ? "walk" : "idle"), Z(u, 1.0, 1.08), 540, 1000); } }));
shot("Exactement", "zoom", (t0) => ({ draw: (lt, u) => cam(`<rect x="-300" y="-300" width="1680" height="2520" fill="#f2c230"/>${rays(lt, "#fff3c0")}` + P_("michael", 540, 3650, 3.2, lt, "idle", { mouth: "smirk", look: 0.3 }), Z(u, 1.0, 1.1), 540, 900) }));
// ======================= P8: Sucre =======================
shot("Dans sa", "tear", (t0) => { const s = ev("Sucre", t0), c = ev("codétenu", t0); return { draw: (lt, u) => { const x = lerp(1250, 790, eout((lt - s + 0.6) / 0.7));
  return cam(BG.cell() + P_("michael", 290, 1700, 1.1, lt, "idle") + P_("sucre", x, 1700, 1.1, lt, x > 800 ? "walk" : "idle", {}, -1), Z(u, 1.0, 1.06), 540, 960) + plate("SUCRE", s, lt) + tag("CODÉTENU", 540, 430, c, lt, { size: 60, ...RED, rot: 3 }); } }; });
shot("Sucre lui", "push", (t0) => { const p = ev("profil", t0); return { draw: (lt, u) => { let s = cam(BG.cell() + P_("sucre", 540, 2560, 2.0, lt, "shrug"), Z(u, 1.0, 1.08), 540, 900);
  if (lt > p - 0.15) { const k = back((lt - p + 0.15) / 0.3); s += `<g transform="translate(540,330) scale(${F(k)}) translate(-540,-330)">${PROP.bubble(250, 230, 520, 140, `<text x="540" y="345" text-anchor="middle" font-family="LL" font-size="80" fill="#24211f">PROFIL BAS</text>`, 1)}</g>`; }
  return s; } }; });
shot("Mais Michael n'est", "cut", (t0) => ({ draw: (lt, u) => cam(BG.cell() + P_("michael", 540, 3650, 3.2, lt, "idle", { look: 0 }), Z(u, 1.0, 1.2), 540, 820) + `<rect width="1080" height="1920" fill="url(#vgn)" opacity=".5"/>` }));
// ======================= P9-P10: Abruzzi =======================
shot("Il a besoin", "push", (t0) => { const j = ev("John", t0); return { draw: (lt, u) => { const k = sm((lt - j) / 0.4), fig = P_("abruzzi", 540, 1720, 1.2, lt, "idle");
  return cam(BG.workshop() + tint("#000", 0.55 * (1 - k)) + `<g opacity="${F(1 - k)}">${sil(fig)}</g><g opacity="${F(k)}">${fig}</g>`, Z(u, 1.08, 1.0), 540, 960) + plate("JOHN ABRUZZI", j + 0.1, lt) + (lt < j ? qmarks(540, 520, 0.2, lt) : ""); } }; });
shot("Un parrain", "cut", (t0) => ({ draw: (lt, u) => cam(BG.workshop() + P_("goon1", 230, 2300, 1.6, lt, "idle") + P_("goon2", 850, 2300, 1.6, lt, "idle", {}, -1) + P_("abruzzi", 540, 2560, 2.0, lt, "idle"), Z(u, 1.0, 1.08), 540, 900) + tag("PARRAIN DE LA MAFIA", 540, 300, 0.15, lt, { size: 70, ...RED, rot: -3 }) }));
shot("qui contrôle", "push", (t0) => { const a = ev("ateliers", t0); return { draw: (lt, u) => cam(BG.workshop() + P_("inmate", 200, 1640, 0.9, lt, "hold") + P_("goon2", 880, 1640, 0.9, lt, "hold", {}, -1) + P_("abruzzi", 540, 1720, 1.05, lt, "point") + arrow(840, 520, 700, 290, a, lt), Z(u, 1.12, 1.0), 540, 900) }; });
shot("Pour l'approcher", "zoom", (t0) => { const o = ev("origami", t0); return { draw: (lt, u) => { const k = back((lt - 0.1) / 0.4);
  return cam(BG.workshop() + `<rect x="-300" y="1100" width="1680" height="1000" fill="#6b4a32" stroke="#24211f" stroke-width="8"/><rect x="-300" y="1100" width="1680" height="1000" fill="url(#wood)" opacity=".5"/>` + PROP.crane(540, 1060, 2.4 * Math.max(0, k), Math.sin(lt * 2) * 4) + drawCircle(540, 1020, 330, o, lt, 0.5, "#f2c230"), Z(u, 1.0, 1.1), 540, 1000); } }; });
shot("Le message", "push", (t0) => ({ draw: (lt, u) => cam(BG.workshop() + P_("michael", 310, 2560, 1.9, lt, "talk", { look: 0.6 }) + P_("abruzzi", 800, 2560, 1.9, lt, "idle", { look: 0.6 }, -1) + PROP.crane(800, 1260, 0.8, 8), Z(u, 1.0, 1.06), 540, 900) }));
shot("Fibonacci", "flash", (t0) => { const w = ev("témoin", t0); return { draw: (lt, u) => cam(`<rect x="-300" y="-300" width="1680" height="2520" fill="#2a2e3a"/>${rays(lt, "#3a4256")}` + PROP.card(540, 900, "FIBONACCI", 1.6 * Math.max(0, back(lt / 0.3)), -4), Z(u, 1.0, 1.08), 540, 960) + tag("TÉMOIN", 540, 1480, w, lt, { size: 84, ...RED, rot: 4 }) }; });
shot("derrière", "cut", (t0) => ({ draw: (lt, u) => { const by = -2200 + 2200 * eout(lt / 0.3);
  return cam(BG.cell() + P_("abruzzi", 540, 2560, 2.0, lt, "idle", { brow: 1 }) + `<g transform="translate(0,${F(by)})">${bars(40, 1060, -100, 2100, 150)}</g>`, Z(u, 1.0, 1.08), 540, 900); } }));
// ======================= P11: Sara =======================
shot("Ensuite", "tear", (t0) => ({ draw: (lt, u) => { const x = lerp(-150, 330, eout(lt / 1.1));
  return cam(BG.infirmary() + P_("sara", 780, 1700, 1.12, lt, "idle", {}, -1) + P_("michael", x, 1700, 1.12, lt, lt < 1.1 ? "walk" : "idle"), Z(u, 1.0, 1.06), 540, 960) + tag("INFIRMERIE", 540, 250, 0.2, lt, { size: 70, rot: -3 }); } }));
shot("docteur", "push", (t0) => ({ draw: (lt, u) => cam(BG.infirmary() + P_("sara", 540, 2560, 2.0, lt, "talk", {}, -1), Z(u, 1.0, 1.08), 540, 900) + plate("DR SARA TANCREDI", 0.15, lt) }));
shot("diabétique", "zoom", (t0) => { const f = 0.55; return { draw: (lt, u) => cam(BG.infirmary() + PROP.syringe(540, 1000, 2.2 * Math.max(0, back(lt / 0.3)), -20), Z(u, 1.0, 1.08), 540, 960) + tag("DIABÉTIQUE", 540, 1560, 0.05, lt, { size: 90, rot: -2 }) + stamp("FAUX", 760, 1490, f, lt, { size: 100, rot: 12 }) }; });
shot("Comme ça", "push", (t0) => ({ draw: (lt, u) => cam(BG.infirmary() + PROP.calendar(540, 960, Math.floor(cl(lt / 1.6) * 15), 1.8), Z(u, 1.0, 1.08), 540, 960) }));
// ======================= P12: Lincoln =======================
shot("Et enfin", "tear", (t0) => ({ draw: (lt, u) => cam(BG.meet() + P_("michael", 300, 1700, 1.12, lt, "idle") + P_("lincoln", 790, 1700, 1.12, lt, "idle", {}, -1), Z(u, 1.0, 1.1), 540, 960) }));
shot("Il lui annonce", "push", (t0) => { const e = ev("évader", t0); return { draw: (lt, u) => cam(BG.meet() + P_("michael", 540, 2560, 2.0, lt, "point"), Z(u, 1.0, 1.08), 540, 900) + stamp("ÉVASION", 540, 300, e, lt, { size: 110, rot: -6 }) }; });
shot("Lincoln lui", "push", (t0) => { const p = ev("plans", t0); return { draw: (lt, u) => cam(BG.meet() + P_("lincoln", 540, 2560, 2.0, lt, "shrug", {}, -1), Z(u, 1.0, 1.08), 540, 900) + qmarks(540, 330, p, lt) }; });
shot("Mieux", "flash", (t0) => { const s = ev("sur", t0); return { flashAt: [s], draw: (lt, u) => cam(`<rect x="-300" y="-300" width="1680" height="2520" fill="#1f4f86"/>${rays(lt, "#5f8fc6")}` + P_("michael", 540, 2480, 1.9, lt, lt < s ? "idle" : "reveal", BARE, 1), Z(u, 1.0, 1.08), 540, 960) + (lt > s ? tag("LE PLAN EST SUR LUI", 540, 300, s + 0.1, lt, { size: 66 }) : "") }; });
// ======================= P13: complications =======================
shot("Mais tout", "cut", (t0) => ({ glitch: [[0, 0.3]], draw: (lt, u) => cam(BG.cell() + P_("michael", 540, 2560, 2.0, lt, "head") + tint("#8a1a1a", 0.35), Z(u, 1.0, 1.1), 540, 900) }));
shot("Pour s'évader", "push", (t0) => { const b = ev("boulon", t0); return { draw: (lt, u) => { const k = sm((lt - b) / 0.4);
  return cam(BG.yard(lt) + BG.bench(540, 1500, k) + drawCircle(783, 1360, 70, b, lt, 0.4, "#f2c230") + (lt > b ? PROP.bolt(300, 760, back((lt - b) / 0.3) * 1.4, -20) : ""), Z(u, 1.0, 1.0 + 0.6 * k), lerp(540, 760, k), lerp(960, 1300, k)); } }; });
shot("Et ce banc", "tear", (t0) => { const tb = ev("T-Bag", t0); return { draw: (lt, u) => { const fig = P_("tbag", 540, 1640, 1.15, lt, "idle");
  return cam(BG.yard(lt) + `<g transform="translate(540,1640) scale(1.5) translate(-540,-1640) translate(60,0)">${sil(P_("tbag", 540, 1640, 1.15, lt, "idle", { arms: { L: [[-180, -870], [-260, -980]], R: [[180, -870], [260, -980]] } }), 0.35 * sm((lt - tb) / 0.5))}</g>` + BG.bench(540, 1720, 0) + fig, Z(u, 1.0, 1.08), 540, 960) + plate("T-BAG", tb, lt) + ""; } }; });
shot("un des", "cut", (t0) => { const d = ev("dangereux", t0); return { flashAt: [d], draw: (lt, u) => cam(BG.yard(lt) + P_("tbag", 540, 2560, 2.0, lt, "idle") + tint("#8a1a1a", 0.3 * sm((lt - d) / 0.3)), Z(u, 1.0, 1.15), 540, 850) + plate("T-BAG", 0, lt) + tag("DANGER", 540, 430, d, lt, { size: 76, ...RED, rot: 4 }) }; });
// ======================= P14: abduction =======================
shot("Pire", "flash", (t0) => { const e = ev("l'enlèvent", t0); return { glitch: [[e, e + 0.25]], flashAt: [e], draw: (lt, u) => cam(BG.dark(lt) + sil(P_("goon1", 170, 1720, 1.15, lt, "idle"), 0.9) + sil(P_("goon2", 910, 1720, 1.15, lt, "idle", {}, -1), 0.9) + P_("michael", 540, 1680, 1.1, lt, "tied", { brow: -0.2 }), Z(u, 1.0, 1.12), 540, 1000) }; });
shot("Ils veulent", "push", (t0) => { const f = ev("Fibonacci", t0); return { draw: (lt, u) => cam(BG.dark(lt) + P_("abruzzi", 540, 2560, 2.0, lt, "point", { brow: 1 }) + (lt > f ? PROP.card(860, 700, "FIBONACCI", 0.7 * back((lt - f) / 0.3), 8) : ""), Z(u, 1.0, 1.1), 540, 900) }; });
shot("Et ils sont", "cut", (t0) => { const p = ev("parler", t0); return { glitch: [[p, p + 0.2]], draw: (lt, u) => cam(BG.dark(lt) + P_("michael", 540, 3650, 3.2, lt, "idle", { brow: -0.3 }) + `<path d="M690,560 q10,30 0,50 q-14,-20 0,-50 Z" fill="#bfe3f5" stroke="#24211f" stroke-width="4"/>` + tint("#a01a1a", 0.25 + 0.15 * Math.sin(lt * 6)), Z(u, 1.0, 1.15), 540, 820) }; });
// ======================= P15: cliffhanger + outro =======================
shot("Michael va-t-il", "zoom", (t0) => ({ draw: (lt, u) => cam(`<rect x="-300" y="-300" width="1680" height="2520" fill="#2a2e3a"/>${rays(lt, "#353a48")}` + P_("michael", 540, 2560, 2.0, lt, "head"), Z(u, 1.0, 1.08), 540, 900) + qmarks(540, 300, 0.2, lt) }));
shot("Et comment", "tear", (t0) => ({ draw: (lt, u) => cam(BG.foxriver(lt * 1.6, 1) + [180, 800].map((x) => `<ellipse cx="${x + 60}" cy="590" rx="${F(26 + 6 * Math.sin(lt * 5))}" ry="14" fill="#fff" stroke="#24211f" stroke-width="4"/><circle cx="${x + 60 + 8 * Math.sin(lt * 2)}" cy="590" r="8" fill="#24211f"/>`).join(""), Z(u, 1.0, 1.15), 540, 900) }));
shot("Nous le", "iris", (t0) => ({ draw: (lt, u) => { const h = lt - 1.1, clk = h > 0.5 && h < 0.75;
  let s = BG.end() + P_("michael", 330, 1560, 0.85, lt, "idle") + P_("lincoln", 760, 1560, 0.85, lt, "idle", {}, -1) + stamp("PARTIE 2", 540, 360, 0.1, lt, { size: 140, col: "#f2c230", bg: "#141414", rot: -5 });
  s += `<g transform="translate(540,1720) scale(${F((h > 0 ? back(h / 0.3) : 0) * (clk ? 0.92 : 1))})"><rect x="-300" y="-80" width="600" height="160" rx="80" fill="${h > 0.62 ? "#5a5a5a" : "#e0302a"}" stroke="#24211f" stroke-width="8"/><text x="0" y="28" text-anchor="middle" font-family="LL" font-size="80" fill="#fff">${h > 0.62 ? "ABONNÉ ✓" : "ABONNE-TOI"}</text></g>`;
  if (h > 0.1) { const hx = lerp(900, 640, sm((h - 0.1) / 0.4)), hy = lerp(1950, 1760, sm((h - 0.1) / 0.4)); s += `<g transform="translate(${F(hx)},${F(hy)}) scale(${clk ? 0.9 : 1})"><path d="M0,0 v-90 a22,22 0 0 1 44,0 v70 h20 a20,20 0 0 1 36,6 h10 a20,20 0 0 1 36,10 v80 q0,60 -60,60 h-60 q-50,0 -70,-60 l-30,-60 a22,22 0 0 1 40,-20 z" fill="#f2f0ea" stroke="#24211f" stroke-width="7" stroke-linejoin="round"/></g>`; }
  return s; } }));
// timing of every shot
for (let i = 0; i < SH.length; i++) SH[i].t1 = i + 1 < SH.length ? SH[i + 1].t0 : END;
const SHOTS = SH;
// ---------------- subtitles: 2-3 words, pop-in, keywords in yellow, danger words in red ----------------
const YEL = new Set(["michael", "scofield", "lincoln", "burrows", "sucre", "abruzzi", "john", "fibonacci", "sara", "tancredi", "tbag", "fox", "river", "prison", "break", "plan", "plans", "tatouer", "tatouages", "banque", "ingenieur", "origami", "boulon", "diabetique", "cinq", "ans", "1", "2", "innocent", "vicepresident", "mafia", "parrain", "infirmerie", "evader", "corps"]);
const REDW = new Set(["mort", "tue", "execute", "echoue", "enferme", "dangereux", "lenlevent", "craquer", "complique", "pire", "braque", "police", "parler"]);
const GROUPS = []; { let g = [];
  for (const w of WORDS) { g.push(w); const txt = g.map((x) => x[0]).join(" "); if (g.length >= 3 || /[.,:?!…]$/.test(w[0]) || txt.length > 13) { GROUPS.push(g); g = []; } }
  if (g.length) GROUPS.push(g); }
function SUBS(t) { const i = GROUPS.findIndex((g, k) => t >= g[0][1] - 0.05 && (k + 1 >= GROUPS.length ? t < g[g.length - 1][2] + 0.6 : t < GROUPS[k + 1][0][1] - 0.05)); if (i < 0) return "";
  const g = GROUPS[i], k = back((t - g[0][1] + 0.05) / 0.16), y = 1250;
  const words = g.map((w) => { const n = nrm(w[0]), col = REDW.has(n) ? "#ff4a3a" : YEL.has(n) ? "#ffd23a" : "#ffffff"; return `<tspan fill="${col}">${w[0].replace(/[.,:…]$/, "").toUpperCase().replace(/&/g, "&amp;")}</tspan>`; }).join(" ");
  const chars = g.map((w) => w[0]).join(" ").length, fs = Math.min(96, Math.floor(960 / (chars * 0.56)));
  return `<g transform="translate(540,${y}) scale(${F(k)})"><text x="0" y="0" text-anchor="middle" font-family="LL" font-size="${fs}" stroke="#141414" stroke-width="22" stroke-linejoin="round" fill="#141414" transform="translate(0,8)">${words.replace(/fill="[^"]+"/g, 'fill="#141414"')}</text><text x="0" y="0" text-anchor="middle" font-family="LL" font-size="${fs}" stroke="#141414" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${words}</text></g>`; }
