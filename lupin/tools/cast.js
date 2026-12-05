// Lupin part 1: our own puppet designs (original look; only story traits kept: Assane is much taller than everyone)
const TALL = 1.17; // Assane's height factor
const SECU = { outfit: "uniform", shirt: "#2b2f38", pants: "#22252c", hat: "cap", hatCol: "#1b1d22" };
const CAST = {
  assane: { hair: "buzz", hairCol: "#120d0b", hairOp: 0.95, hairline: 60, skin: "#6e4630", faceW: 80, faceH: 100, jaw: 0.62, iris: "#3a2418", brow: 0.15, browW: 8, mouth: "calm", beard: "chin", beardCol: "#1a1210", stubble: 0.7, stubCol: "#3a2418", build: 1.0, cheek: 0, nose: 1.1, outfit: "uniform", shirt: "#55708a", pants: "#3e5266" },
  teen: { hair: "short", hairCol: "#120d0b", skin: "#6e4630", faceW: 76, faceH: 92, jaw: 0.5, iris: "#3a2418", brow: 0, mouth: "calm", outfit: "tee", shirt: "#d8a23a", pants: "#2f3b55", build: 0.85 },
  babakar: { hair: "short", hairCol: "#1a1412", skin: "#5c3a26", faceW: 82, faceH: 96, jaw: 0.7, iris: "#3a2418", brow: 0.1, mouth: "smile", beard: "mustache", beardCol: "#1a1412", outfit: "suit", jacket: "#2e3440", tie: "#1c1f26", pants: "#2a303b", hat: "cap", hatCol: "#20242c" },
  hubert: { hair: "back", hairCol: "#b9b4ac", glasses: "thin", glassCol: "#3a3430", faceW: 80, jaw: 0.7, iris: "#5a6a7a", brow: 0.55, mouth: "grim", outfit: "suit", jacket: "#2a2a30", tie: "#7a1f2a", pants: "#26262c", build: 1.05, skin: "#efd2b6" },
  anne: { female: 1, hair: "long", hairLen: 70, hairCol: "#d8bb84", faceW: 74, faceH: 92, jaw: 0.5, iris: "#5a7a9a", brow: 0, mouth: "lips", outfit: "coat", coat: "#e8e1d4", inner: "#c9b28a", pants: "#3a3440", build: 0.9 },
  vincent: { hair: "shaved", hairCol: "#2a201a", beard: "goatee", faceW: 84, jaw: 0.8, brow: 0.7, mouth: "grim", build: 1.12, skin: "#e2bc96", ...SECU },
  thug2: { hair: "buzz", hairCol: "#2a201a", faceW: 80, jaw: 0.75, brow: 0.5, mouth: "grim", skin: "#c99a6e", ...SECU },
  thug3: { hair: "short", hairCol: "#5a3a22", stubble: 0.5, faceW: 78, jaw: 0.6, brow: 0.4, mouth: "grim", skin: "#f0d0b0", build: 0.95, ...SECU },
  benjamin: { hair: "short", hairCol: "#7a5232", faceW: 76, faceH: 96, jaw: 0.55, iris: "#4a6a3a", brow: 0.1, mouth: "smile", stubble: 0.3, outfit: "coat", coat: "#8a5a36", inner: "#e8dcc0", pants: "#4a4034", skin: "#f2d4b6" },
  guedira: { hair: "short", hairCol: "#16110e", beard: "chin", beardCol: "#16110e", skin: "#b98660", faceW: 78, jaw: 0.6, iris: "#3a2a1a", brow: 0.35, mouth: "calm", outfit: "coat", coat: "#3a4656", inner: "#d8d8d2", pants: "#2c3440" },
  raoul: { hair: "short", hairCol: "#120d0b", skin: "#8a5a3c", faceW: 80, faceH: 88, jaw: 0.4, iris: "#3a2418", mouth: "smile", outfit: "tee", shirt: "#3a8ad0", pants: "#2f3b55", build: 0.8 },
  auctioneer: { hair: "slick", hairCol: "#8a8a8a", faceW: 74, jaw: 0.55, brow: 0.2, mouth: "open", outfit: "suit", jacket: "#202024", tie: "#c9a640", pants: "#202024" },
  rival: { hair: "part", hairCol: "#d9c08a", faceW: 76, jaw: 0.6, brow: 0.3, mouth: "smirk", outfit: "suit", jacket: "#3a3f4a", tie: "#2f6a4a", pants: "#30343e", skin: "#f2d6bc" },
  cop: { hair: "short", hairCol: "#2a2420", brow: 0.3, mouth: "grim", outfit: "uniform", shirt: "#22345a", pants: "#1d2a44", hat: "cap", hatCol: "#1a2742" },
  judge: { hair: "short", hairCol: "#b8b8b8", brow: 0.4, mouth: "grim", outfit: "coat", coat: "#1c1c22", inner: "#f0eee8", pants: "#1c1c22" },
};
const CLEAN = {}; // Assane's default: museum cleaner overalls
const SUITA = { outfit: "suit", jacket: "#1b2233", tie: "#8a2230", pants: "#1b2233" };
const STREET = { outfit: "coat", coat: "#5a6a4a", inner: "#2a2a2e", pants: "#2a2d36" };
// Assane helper: always taller than the others
const A_ = (x, y, sc, t, pose = "idle", o = {}, flip = 1) => P_("assane", x, y, sc * TALL, t, pose, o, flip);
