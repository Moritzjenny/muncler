// Kleider und Zubehör der Ortsgäste. Einmal je Figur gebaut und wie die übrigen
// Figurenteile in figuren.js zwischengespeichert. Alle Masse in Metern.

const gold = 0xf7b631, weiss = 0xfff3db, leder = 0x79442d, schwarz = 0x292335;
const seiten = [-1, 1];
const ei = (b, f, x, y, z, rx, ry, rz, stufe = 1) =>
  b.bei(x, y, z, () => b.mit(f).mass(rx, ry, rz).kugel(1, stufe, 0));

function blume(b, f, x, y, z, r) {
  for (let i = 0; i < 5; i++) {
    const w = i * 2 * Math.PI / 5;
    ei(b, f, x + r * Math.sin(w), y + r * Math.cos(w), z, r * 0.83, r * 0.83, r * 0.73, 0);
  }
  ei(b, gold, x, y, z + r * 0.65, r * 0.73, r * 0.73, r * 0.54);
}
function feder(b, f) {
  b.bei(-0.165, 0.12, 0.119, () => {
    b.drehZ(0.72);
    ei(b, f, 0, 0.10, 0, 0.065, 0.149, 0.034);
    b.mit(gold).rohr([[0, -0.03, 0.024], [0, 0.17, 0.03]], [0.009, 0.003], 5);
  });
}
function glas(b, f) {
  b.bei(0, 0.089, 0.214, () => {
    b.drehX(-0.28);
    b.mit(f).kasten(-0.202, -0.065, -0.037, 0.202, 0.074, 0.03, 0.028);
    for (const k of seiten) {
      ei(b, 0x193450, k * 0.088, 0, 0.019, 0.099, 0.061, 0.031);
      ei(b, 0x91d9ee, k * 0.088 - 0.02, 0.016, 0.048, 0.042, 0.014, 0.004, 0);
    }
  });
}

// Der Hut hat seinen eigenen Drehpunkt über der Stirn.
export function hut(art, farbe, band = weiss, schmuck) {
  return b => {
    if (art === 'kappe' || art === 'schirm' || art === 'bauhelm') {
      ei(b, art === 'schirm' ? schwarz : farbe, 0, 0.006, 0.166, 0.225, 0.023, 0.181);
    }
    if (art === 'kappe') {
      b.mit(farbe).dreh([[0.238, -0.015], [0.234, 0.069], [0.171, 0.145], [0, 0.177]], 16, { boden: true });
      b.mit(band).dreh([[0.244, -0.011], [0.241, 0.07], [0.178, 0.146], [0, 0.179]], 6, { start: Math.PI * 1.5 - 0.76, bogen: 1.52 });
      ei(b, farbe, 0, 0.179, 0, 0.028, 0.019, 0.028);
    } else if (art === 'schirm') {
      b.mit(farbe).dreh([[0.227, -0.01], [0.228, 0.06], [0.273, 0.142], [0.256, 0.179], [0, 0.201]], 16, { boden: true });
      b.mit(band).dreh([[0.231, 0.029], [0.231, 0.05]], 16);
      if (schmuck === 'post') {
        b.mit(gold).rohr([[0.063, 0.142, 0.27], [0, 0.09, 0.258], [-0.038, 0.097, 0.258], [-0.05, 0.13, 0.269], [-0.025, 0.15, 0.27], [0.014, 0.108, 0.26]], [0.024, 0.009, 0.009, 0.009, 0.009, 0.009], 6);
      } else ei(b, band, 0, 0.119, 0.26, 0.044, 0.047, 0.015);
    } else if (art === 'bauhelm' || art === 'ski') {
      b.mit(farbe).dreh([[0.258, -0.018], [0.263, 0.017], [0.241, 0.039], [0.22, 0.117], [0.149, 0.189], [0, 0.218]], 16, { boden: true });
      if (art === 'bauhelm') {
        for (const x of [-0.085, 0, 0.085]) ei(b, farbe, x, 0.112, 0, 0.032, 0.118 - Math.abs(x) * 0.27, 0.166);
      } else {
        for (const k of seiten) ei(b, farbe, k * 0.251, -0.091, 0, 0.059, 0.121, 0.115);
        b.mit(schwarz).dreh([[0.245, 0.04], [0.231, 0.098]], 16);
        glas(b, band);
      }
    } else if (art === 'wolle') {
      b.mit(farbe).dreh([[0.24, 0], [0.246, 0.07], [0.211, 0.155], [0.124, 0.213], [0, 0.227]], 16, { boden: true });
      b.mit(band).dreh([[0.244, -0.019], [0.26, -0.006], [0.256, 0.047], [0.245, 0.058]], 16);
      for (let i = -3; i <= 3; i++) b.in(() => {
        b.drehY(i * 0.41); ei(b, band, 0, 0.103, 0.234, 0.023, 0.035, 0.012, 0);
      });
      if (schmuck === 'bommel') ei(b, band, 0, 0.24, 0, 0.082, 0.081, 0.082);
    } else {
      const breit = art === 'sonne' ? 0.359 : art === 'glocke' ? 0.262 : 0.302;
      const hoch = art === 'zylinder' ? 0.255 : 0.174;
      b.drehZ(art === 'sonne' ? 0.13 : -0.055);
      b.mit(farbe).dreh([[breit, -0.007], [breit, 0.015], [0.219, 0.033], [0.212, 0.093], [0.18, hoch], [0, hoch + 0.017]], 16, { boden: true });
      b.mit(band).dreh([[0.222, 0.034], [0.216, 0.092]], 16);
    }
    if (schmuck === 'feder') feder(b, weiss);
    if (schmuck === 'rose' || schmuck === 'blume') blume(b, schmuck === 'rose' ? 0xf87e89 : weiss, -0.128, 0.078, 0.183, 0.043);
  };
}

export function stacheln(b, f) {
  ei(b, f, 0, 0.232, -0.063, 0.274, 0.221, 0.222);
  for (let i = -2; i <= 2; i++) b.bei(i * 0.092, 0.367 - i*i*0.019, 0.048, () => {
    b.drehZ(0.32 - i * 0.33);
    b.mit(f).dreh([[0.078, -0.019], [0.097, 0.065], [0.04, 0.169], [0, 0.214]], 7, { boden: true });
  });
}
export function zopf(b, f) {
  ei(b, f, 0, 0.163, -0.065, 0.272, 0.198, 0.215);
  for (let i = 0; i < 4; i++) ei(b, f, 0.208 + i*0.014, 0.176 - i*0.078, -0.09 + i*0.05, 0.082-i*0.009, 0.083, 0.084);
  ei(b, 0xce2f35, 0.249, -0.09, 0.072, 0.052, 0.024, 0.05);
}
export function kranz(b) {
  for (let i = -3; i <= 3; i++) b.in(() => {
    b.drehY(i * 0.386);
    blume(b, i % 2 ? weiss : 0xff8796, 0, 0.405 - Math.abs(i)*0.02, 0.206, 0.034);
  });
  b.bei(0, 0.29, -0.195, () => {
    b.mass(1, 1, 0.48);
    b.mit(0xfff5eb).dreh([[0.334, -0.386], [0.291, -0.075], [0.174, 0.124], [0.102, 0.178]], 14, { welle: 0.16, boden: true, deckel: true });
  });
}

// Bänder und Westen folgen derselben Rundung wie der Bauch.
const rumpf = [[0.24, -0.053], [0.299, 0.018], [0.315, 0.151], [0.291, 0.289], [0.211, 0.411], [0.123, 0.481]];
function streifen(b, f, profil, winkel = 0, breite = 2 * Math.PI) {
  b.mit(f).dreh(profil, Math.max(3, Math.ceil(16 * breite / (2 * Math.PI))), { start: 1.5*Math.PI + winkel - breite/2, bogen: breite });
}
function knoepfe(b, abstand, rock) {
  for (const x of abstand ? [-abstand, abstand] : [0]) {
    for (const [y, z] of [[0.087, 0.309], [0.188, 0.31], [0.294, 0.288]]) {
      if (!rock || y > 0.112) ei(b, gold, x, y, z - x*x*1.63, 0.021, 0.021, 0.017, 0);
    }
  }
}

export function kleidung(b, g) {
  const f = g.jacke, rand = g.besatz || weiss;
  b.mit(f).dreh(rumpf, 16, { boden: true, deckel: true });
  if (g.rock) b.mit(g.rock).dreh([[0.34, -0.192], [0.321, 0.023], [0.336, 0.112]], 16, { boden: true, welle: 0.014, deckel: true });
  if (g.weste) {
    const profil = rumpf.slice(1, 5).map(([r, y]) => [r + 0.013, y]);
    for (const k of seiten) streifen(b, g.weste, profil, k * 0.87, 1.31);
  }
  if (g.traeger || g.rucksack) {
    for (const k of seiten) streifen(b, g.traeger || leder, [[0.327, 0.067], [0.336, 0.15], [0.313, 0.29], [0.234, 0.41], [0.181, 0.446]], k*0.567, 0.176);
  }
  if (g.kittel) {
    streifen(b, rand, [[0.324, 0.044], [0.329, 0.077]]);
    if (!g.weste) b.mit(rand).kasten(-0.165, 0.172, 0.262, -0.046, 0.26, 0.316);
    if (g.stifte) for (let i = 0; i < 3; i++) b.mit([gold, 0xd73131, 0x34475f][i]).rohr([[-0.14+i*0.031, 0.255, 0.289], [-0.14+i*0.031, 0.335, 0.266]], 0.011, 5);
  }
  if (g.sport) {
    streifen(b, rand, [[0.318, 0.19], [0.307, 0.25]]);
    streifen(b, g.sport, [[0.307, 0.25], [0.299, 0.29], [0.268, 0.339]]);
  }
  if (g.reissverschluss) streifen(b, weiss, [[0.315, 0.041], [0.33, 0.15], [0.31, 0.289], [0.225, 0.41]], 0, 0.068);
  if (g.knopf) knoepfe(b, g.knopf === 'doppelt' ? 0.073 : 0, g.rock);
  if (g.krawatte) b.mit(g.krawatte).rohr([[0, 0.42, 0.209], [0, 0.35, 0.272], [0, 0.22, 0.321], [0, 0.193, 0.321]], [0.033, 0.023, 0.04, 0.005], 5);
  if (g.schal) {
    b.mit(g.schal).dreh([[0.212, 0.38], [0.244, 0.397], [0.227, 0.444], [0.172, 0.467]], 16, { deckel: true });
    b.rohr([[0.063, 0.422, 0.211], [0.096, 0.335, 0.26], [0.136, 0.235, 0.279]], [0.045, 0.039, 0.033], 6);
  }
  if (g.kapuze) {
    ei(b, f, 0, 0.382, -0.171, 0.26, 0.14, 0.159);
    for (const k of seiten) b.mit(weiss).rohr([[k*0.074, 0.424, 0.194], [k*0.07, 0.31, 0.287], [k*0.067, 0.253, 0.302]], 0.009, 5);
  }
  if (g.kopfhoerer) {
    b.mit(schwarz).rohr([[-0.142, 0.374, 0.174], [-0.19, 0.433, 0], [0, 0.431, -0.156], [0.19, 0.433, 0], [0.142, 0.374, 0.174]], 0.032, 7);
    for (const k of seiten) {
      ei(b, schwarz, k*0.139, 0.372, 0.199, 0.074, 0.081, 0.058);
      ei(b, 0xbac0cb, k*0.139, 0.372, 0.236, 0.054, 0.058, 0.03);
    }
  }
  if (g.tasche) {
    b.mit(g.tasche).rohr([[-0.162, 0.419, 0.134], [-0.08, 0.34, 0.266], [0, 0.25, 0.311], [0.174, 0.176, 0.269], [0.261, 0.152, 0.158]], 0.019, 5);
    b.bei(0.23, 0.069, 0.195, () => {
      b.drehY(0.73).mit(g.tasche).kasten(-0.122, -0.098, -0.043, 0.122, 0.097, 0.051, 0.025);
      b.kasten(-0.124, 0.003, 0.038, 0.124, 0.098, 0.069);
      b.mit(gold).kasten(-0.022, -0.016, 0.058, 0.022, 0.022, 0.081);
    });
  }
}

export function zierde(b, g) {
  if (g.schuerze) {
    streifen(b, weiss, [[0.35, -0.164], [0.328, 0], [0.274, 0.171], [0.276, 0.2]], 0, 1.85);
    streifen(b, weiss, [[0.274, 0.156], [0.274, 0.201]]);
  }
  if (g.rose) blume(b, g.rose, 0.128, 0.322, g.kleid ? 0.199 : 0.248, 0.032);
  if (g.kamera) {
    b.mit(schwarz).rohr([[-0.138, 0.426, 0.16], [-0.07, 0.264, 0.305], [0.07, 0.264, 0.305], [0.138, 0.426, 0.16]], 0.012, 5);
    b.kasten(-0.119, 0.142, 0.282, 0.119, 0.28, 0.354);
    b.mit(0xc9bfa7).kasten(-0.119, 0.247, 0.303, 0.119, 0.28, 0.358);
    b.bei(0, 0.21, 0.347, () => {
      b.drehX(Math.PI/2).mit(schwarz).dose(0.07, 0.042);
      b.mit(0xbac0cb).schieb(0, 0.041, 0).dose(0.063, 0.018, 12, 0.004);
      b.mit(0x183952).schieb(0, 0.015, 0).dose(0.05, 0.01, 12, 0.003);
    });
  }
}

// Voluminöse Ausrüstung wird beim Hinsetzen und beim Herumwerfen abgenommen.
// figur.hand bleibt für Spielgegenstände frei.
export function gepaeck(b, g) {
  if (g.rucksack) {
    b.mit(g.rucksack).kasten(-0.213, 0.013, -0.438, 0.213, 0.407, -0.214, 0.052);
    b.mit(leder).kasten(-0.171, 0.044, -0.477, 0.171, 0.226, -0.415, 0.021);
    for (const k of seiten) b.mit(gold).kasten(k*0.098-0.017, 0.199, -0.489, k*0.098+0.017, 0.257, -0.467);
    if (g.matte) b.bei(-0.258, 0.412, -0.306, () => {
      b.drehZ(-Math.PI/2).mit(g.matte).dose(0.085, 0.516);
      for (const y of [0.108, 0.386]) b.bei(0, y, 0, () => b.mit(leder).zylinder(0.09, 0.09, 0.035));
    });
  }
  if (g.tuba) b.bei(-0.246, 0.142, 0.273, () => {
    b.drehZ(0.29).mit(gold);
    b.rohr([[-0.088, 0.34, 0], [-0.088, 0, 0], [-0.063, -0.067, 0], [0.022, -0.089, 0], [0.092, -0.046, 0], [0.092, 0.146, 0], [0.065, 0.176, 0], [0.024, 0.181, 0]], 0.031, 8);
    b.bei(-0.088, 0.21, 0, () => {
      b.drehX(0.52).dreh([[0.036, 0], [0.048, 0.154], [0.084, 0.216], [0.145, 0.26], [0.144, 0.277], [0.129, 0.274], [0.069, 0.221], [0.03, 0.159], [0, 0.153]], 14);
      b.schieb(0, 0.246, 0).mit(0xb86814).zylinder(0.10, 0.111, 0.004, 14);
    });
    for (let i = 0; i < 3; i++) b.bei(i*0.041-0.046, 0, 0.033, () => {
      b.zylinder(0.014, 0.014, 0.204, 6); ei(b, weiss, 0, 0.205, 0, 0.02, 0.012, 0.02, 0);
    });
  });
}

export function aermel(b, g) {
  if (g.sport || g.karo || g.uniform) {
    const f = g.karo || g.besatz || gold;
    for (const y of [-0.211, -0.123]) b.bei(0, y, 0, () => b.mit(f).zylinder(0.089, 0.091, 0.03, 10));
    if (g.karo) for (const z of [-0.048, 0.026]) b.mit(g.karo).rohr([[0.075, -0.228, z], [0.084, -0.065, z], [0.081, 0.018, z]], 0.01, 4);
    if (g.uniform) ei(b, gold, 0, 0.047, 0, 0.103, 0.043, 0.103);
  }
}
export function hose(b, g) {
  if (g.taschen || g.stifte) {
    b.mit(g.hose).kasten(0.051, -0.153, -0.066, 0.113, -0.051, 0.066);
    if (g.stifte) for (const z of [-0.024, 0.02]) b.mit(gold).rohr([[0.096, -0.075, z], [0.1, 0.012, z]], 0.011, 5);
  }
  if (g.ski) {
    b.schieb(0, -0.21, 0).mit(schwarz).zylinder(0.103, 0.103, 0.113, 10);
    for (const y of [0.016, 0.072]) b.bei(0, y, 0, () => b.mit(weiss).zylinder(0.107, 0.107, 0.022, 10));
  }
}
