// Turns one brand colour into a readable set for light and dark.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return hex(x.map((v, i) => v + (y[i] - v) * t)); };
/** Moves a colour toward white or black until it can be read on the ground. */
function readable(colour, ground, toward, min) {
  for (let t = 0; t <= 1; t += 0.02) { const c = mix(colour, toward, t); if (contrast(c, ground) >= min) return c; }
  return toward;
}
export function theme(brand) {
  const one = (g) => {
    const v = { ground: mix(g.ground, brand, g.tint), surface: mix(g.surface, brand, g.tint * 1.6), line: mix(g.line, brand, 0.1), field: g.field, ink: mix(g.ink, brand, 0.06), warn: g.warn, band: g.band };
    v.soft = readable(mix(g.soft, brand, 0.12), v.surface, g.ink, 5);
    v.accent = readable(brand, v.surface, g.ink, 4.6);
    v.button = readable(brand, v.surface, g.ink, 3.2);
    v.onButton = contrast('#ffffff', v.button) >= 4.5 ? '#ffffff' : '#101312';
    if (contrast(v.onButton, v.button) < 4.5) v.button = readable(v.button, v.onButton, v.onButton === '#ffffff' ? '#000000' : '#ffffff', 4.5);
    v.edge = readable(mix(g.line, brand, 0.2), v.field, g.ink, 3.1);
    return v;
  };
  // The film stands on the client's own colour, dark enough for white text.
  let band = brand;
  for (let t = 0; contrast('#ffffff', band) < 7.5; t += 0.02) band = mix(brand, '#0b0d0c', t);
  const deep = mix(band, '#0b0d0c', 0.45);
  return {
    light: one({ ground: '#ffffff', surface: '#f3f4f4', line: '#d9dcdb', field: '#ffffff', ink: '#141716', soft: '#5a605e', warn: '#a3260f', tint: 0.02, band }),
    dark: one({ ground: '#101312', surface: '#1b1f1e', line: '#343a38', field: '#101312', ink: '#f1f3f2', soft: '#a7aeab', warn: '#ff9b85', tint: 0.04, band: deep }),
  };
}
export const cssVars = (t) => Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(';');
