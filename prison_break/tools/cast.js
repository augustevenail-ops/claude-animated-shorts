// The cast of Prison Break part 1, as character() option sets (likeness = hair, face shape, build, skin, wardrobe)
const INMATE = { shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260" };
const CAST = {
  michael: { hair: "buzz", hairCol: "#4a3a30", hairOp: 0.75, hairline: 66, faceW: 74, faceH: 98, jaw: 0.58, iris: "#5a9ad0", brow: 0.3, browW: 6.5, browFlat: 1, mouth: "calm", build: 0.95, jawline: 1, cheek: 1, seed: 7, ...INMATE, number: "94941", sleeve: "rolled", tattoo: 1 },
  lincoln: { hair: "shaved", hairCol: "#5a4a3e", faceW: 86, faceH: 94, jaw: 0.88, muscle: 1, build: 1.18, iris: "#6a8aa6", brow: 0.65, browW: 10, heavyBrow: 1, mouth: "grim", stubble: 0.4, skin: "#e9c9a6", jawline: 1, nose: 1.1, ...INMATE, number: "71312", sleeve: "rolled" },
  sucre: { hair: "buzz", hairCol: "#120e0c", hairline: 54, skin: "#c08a5e", faceW: 80, faceH: 94, jaw: 0.66, beard: "chin", iris: "#4a2e1a", brow: 0.05, browW: 8, mouth: "smile", ...INMATE, number: "45602" },
  abruzzi: { hair: "back", hairCol: "#3b322c", beard: "full", beardCol: "#4d453f", faceW: 84, faceH: 96, jaw: 0.72, iris: "#5a4632", brow: 0.75, browW: 10, heavyBrow: 1, mouth: "grim", build: 1.12, skin: "#e6c6a2", nose: 1.15, ...INMATE, number: "28832" },
  tbag: { hair: "part", hairCol: "#3a2a1c", faceW: 72, faceH: 100, jaw: 0.45, beard: "mustache", iris: "#7a6a3a", eyes: "squint", brow: -0.35, mouth: "leer", gaunt: 1, build: 0.88, skin: "#ead0b0", ...INMATE, number: "31092" },
  sara: { female: 1, hair: "long", hairLen: 120, hairCol: "#7a3e26", faceW: 74, faceH: 92, jaw: 0.5, iris: "#5a7a4a", brow: 0, browW: 6, mouth: "lips", outfit: "labcoat", inner: "#7fa7b8", pants: "#4a6a7a", shoes: "#3a3a3e", build: 0.9 },
  bellick: { hair: "short", hairCol: "#2a2420", beard: "mustache", faceW: 86, jaw: 0.8, brow: 0.5, mouth: "grim", outfit: "uniform", shirt: "#3b4a63", pants: "#2b3446", hat: "cap", build: 1.25 },
  cop: { hair: "short", hairCol: "#2a2420", brow: 0.3, mouth: "grim", outfit: "uniform", shirt: "#22345a", pants: "#1d2a44", hat: "cap", hatCol: "#1a2742" },
  steadman: { hair: "short", hairCol: "#8a8a8a", iris: "#4a5a6a", brow: 0.1, mouth: "calm", outfit: "suit", jacket: "#4a4f58", tie: "#7a2222", pants: "#3e434b" },
  judge: { hair: "short", hairCol: "#b8b8b8", brow: 0.4, mouth: "grim", outfit: "coat", coat: "#1c1c22", inner: "#f0eee8", pants: "#1c1c22" },
  teller: { female: 1, hair: "long", hairCol: "#c9a35a", iris: "#4a7aa0", mouth: "open", eyes: "wide", outfit: "coat", coat: "#7a3a4a", inner: "#f2efe8", pants: "#3a3440", build: 0.9, faceW: 74, jaw: 0.5 },
  artist: { hair: "shaved", beard: "full", hairCol: "#2a201a", brow: 0.3, mouth: "calm", outfit: "tee", shirt: "#26262a", pants: "#2a2a30" },
};
