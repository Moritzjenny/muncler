// Musik Eintracht. +z zeigt zum Publikum. Hände und Blasinstrument bewegen sich gemeinsam.
import { Group } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { bauen } from '../../stoffe.js';

const GOLD = stoff(0xf5ac33, { art: 'glanz' }), RAND = stoff(0xffdf82), INNEN = stoff(0x9e4619),
  SILBER = stoff(0xe7ebec, { art: 'glanz' }), SCHWARZ = stoff(0x251d29), ROT = stoff(0xcf3241),
  GRUEN = stoff(0x10725f), TUCH = stoff(0xfff1cd), BLAU = stoff(0x222943), HELL = stoff(0xffffff);
const P2 = Math.PI / 2;
const ei = (b, s, x, y, z, u, v = u, w = u, n = 1) => b.mit(s).bei(x, y, z, () => {
  b.mass(u, v, w); b.kugel(1, n, 0);
});

function trichter(b, r, lack = GOLD) {
  b.mass(r, r, r);
  b.mit(lack).dreh([[0.21, 0], [0.28, 0.55], [0.44, 0.97], [0.72, 1.22], [1, 1.31]], 20);
  b.mit(RAND).dreh([[1,1.29],[1.04,1.35],[1,1.39],[0.91,1.36]], 20);
  b.mit(INNEN).dreh([[0.91,1.36],[0.59,1.21],[0.3,0.92]], 20);
  b.mit(SCHWARZ).dreh([[0.3,0.92],[0,0.92]], 20);
}
function blaeser(b, i, arm) {
  if (i === 0) {
    arm(-1, [-0.15, -0.18, 0.35]); arm(1, [0.145, -0.04, 0.39]);
    b.mit(GOLD).rohr([[0,0.19,0.25],[0,0.19,0.34],[-0.12,0.13,0.36],[-0.19,0.04,0.36],[-0.19,-0.31,0.36],
      [-0.14,-0.4,0.36],[0,-0.44,0.36],[0.15,-0.4,0.36],[0.21,-0.29,0.36],[0.21,0.09,0.36]], 0.043, 10);
    b.bei(0.21, 0.07, 0.36, () => { b.drehZ(-0.32); b.drehX(0.38); trichter(b, 0.211); });
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.076;
      b.mit(GOLD).rohr([[x-0.035,0.025,0.39],[x-0.035,-0.25,0.39],[x,-0.31,0.39],[x+0.035,-0.25,0.39],[x+0.035,0.025,0.39]],0.021,7);
      b.mit(SILBER).bei(x, -0.13, 0.41, () => b.dose(0.027, 0.21, 8));
      ei(b, TUCH, x, 0.08, 0.41, 0.033, 0.012, 0.033);
    }
  } else if (i === 1) {
    arm(-1, [-0.05, 0.11, 0.405]); arm(1, [0.06, 0.155, 0.493]);
    b.mit(GOLD).rohr([[0,0.19,0.24],[0,0.19,0.565],[0,0.15,0.6],[0,0.067,0.56],[0,0.067,0.35],[0,0.12,0.32],[0,0.155,0.36],[0,0.155,0.605]], 0.019, 8);
    b.bei(0, 0.155, 0.585, () => { b.drehX(P2); trichter(b, 0.114); });
    for (let j = 0; j < 3; j++) {
      const z = 0.39 + j * 0.056;
      b.mit(SILBER).bei(0, 0.055, z, () => b.dose(0.019, 0.19, 7));
      ei(b, RAND, 0, 0.245, z, 0.026, 0.01, 0.026);
    }
  } else {
    arm(-1, [-0.052, 0.036, 0.386]); arm(1, [0.046, -0.102, 0.503]);
    b.bei(0, 0.19, 0.258, () => {
      b.drehX(P2 + 0.88); b.mit(SCHWARZ).dose(0.034, 0.551, 12);
      for (const h of [0.07, 0.14, 0.29, 0.48, 0.54]) b.mit(SILBER).bei(0, h, 0, () => b.dose(0.038, 0.014, 10));
      for (let j = 0; j < 6; j++) ei(b, SILBER, 0.023, 0.18 + j * 0.051, -0.029, 0.017);
      b.bei(0, 0.542, 0, () => { b.mass(1, 1.22, 1); trichter(b, 0.084, SCHWARZ); });
    });
  }
}

function trommel(b) {
  b.bei(0, 0.61, 0.43, () => {
    b.mit(GOLD).rohr([[0,0.24,0],[0,0.36,0]],0.012,6);
    b.dreh([[0.135,0.34],[0.045,0.36],[0.02,0.38],[0,0.38]],16,{boden:true});
    b.drehZ(-P2); b.schieb(0,-0.19,0); b.mit(ROT).dose(0.255,0.38,22);
    for (const h of [0,0.36]) b.bei(0,h,0,() => {
      b.mit(GOLD).dose(0.27,0.02,22); b.mit(TUCH).bei(0,-0.006,0,()=>b.dose(0.238,0.032,22));
    });
    const seil = Array.from({length: 19}, (_, j) => [0.262 * Math.cos(j*Math.PI/9), j%2 ? 0.36 : 0.02, 0.262 * Math.sin(j*Math.PI/9)]);
    b.mit(RAND).rohr(seil, 0.009, 5);
  });
}

export function musikant(i) {
  const g = new Group(), haut = stoff([0xf3bb8e, 0xa86241, 0xffc8a3, 0xd9956c][i]),
    haar = stoff([0x63311d,0x251923,0xa53b1c,0xe7d5bf][i]), jacke = i === 3 ? ROT : GRUEN;
  const teil = (fn, y = 0) => {
    const m = bauen(fn, true, true); m.position.y = y; g.add(m); return m;
  };
  teil((b) => {
    for (const s of [-1,1]) {
      b.mit(BLAU).bei(s*0.117, 0.04, 0, () => b.dose(0.094, 0.43, 10));
      ei(b, SCHWARZ, s*0.117, 0.074, 0.037, 0.11, 0.084, 0.157);
    }
    b.mit(jacke).dreh([[0.224,0.32],[0.279,0.415],[0.293,0.58],[0.268,0.785],[0.21,0.88],[0.11,0.93],[0,0.93]],20,{boden:true});
    b.mit(BLAU).dreh([[0.281,0.405],[0.288,0.465]],20);
    b.mit(GOLD).kasten(-0.046,0.405,0.28,0.046,0.465,0.298,0.006);
    for (const s of [-1,1]) {
      ei(b, GOLD, s*0.245, 0.845, 0, 0.106, 0.048, 0.103);
      for (let j=0;j<3;j++) ei(b, RAND, s*0.09, 0.535+j*0.107, 0.28-j*j*0.006, 0.021);
      ei(b, i===3 ? GRUEN : ROT, s*0.056, 0.874, 0.222, 0.068,0.051,0.044);
      ei(b, haut, s*0.258, 1.09, 0, 0.059,0.078,0.055);
      ei(b, haar, s*0.228, 1.156, 0, 0.078,0.095,0.105);
      if (i===2) for (let j=0;j<3;j++) ei(b, haar,s*0.253,1.055-j*0.086,-0.065,0.075-j*0.009);
    }
    ei(b, haut, 0, 1.124, 0, 0.278,0.268,0.257,2);
    ei(b, stoff(i===1 ? 0x91462c : 0xe9835e), 0, 1.103, 0.244, 0.071,0.059,0.066);
    for (const s of [-1,1]) {
      b.mit(haar).rohr([[s*0.042,1.221,0.231],[s*0.091,1.244,0.213],[s*0.147,1.229,0.188]],[0.012,0.022,0.008],6);
      if (i===0 || i===3) b.mit(haar).rohr([[0,1.066,0.239],[s*0.076,1.042,0.247],[s*0.15,1.04,0.221],[s*0.191,1.084,0.18]],[0.027,0.046,0.03,0.004],8);
      if (i===1) b.mit(SCHWARZ).rohr(Array.from({length:17},(_,k)=>[s*0.092+Math.sin(k*Math.PI/8)*0.083,1.161+Math.cos(k*Math.PI/8)*0.083,0.258]),0.01,6);
    }
    if (i===1) b.mit(SCHWARZ).rohr([[-0.017,1.172,0.258],[0.017,1.172,0.258]],0.011,6);
    b.bei(0, 1.278, 0, () => {
      b.drehZ([0.04,-0.05,-0.112,0.075][i]);
      b.mit(BLAU).dreh([[0.303,0],[0.314,0.024],[0.232,0.041],[0.215,0.166],[0.17,0.201],[0,0.208]],20,{boden:true});
      b.mit(ROT).dreh([[0.234,0.043],[0.227,0.107]],20); b.mit(GOLD).dreh([[0.228,0.1],[0.226,0.12]],20);
      ei(b, RAND, 0, 0.082, 0.226, 0.046,0.048,0.018);
      b.mit(i%2 ? TUCH : ROT).rohr([[0.17,0.1,0.106],[0.256,0.234,0.075],[0.277,0.326,0.037],[0.252,0.395,0]],[0.007,0.057,0.044,0.004],7);
    });
    if (i===3) trommel(b);
  });
  const augen = teil((b) => {
    for (const s of [-1,1]) {
      ei(b, SCHWARZ,s*0.09,0,0.236,0.033,0.05,0.024);
      ei(b, HELL,s*0.09-0.008,0.019,0.258,0.011);
    }
  },1.161);
  const backen = teil((b) => {
    for (const s of [-1,1]) ei(b, haut, s*0.152,0,0.151,0.084,0.072,0.076);
  },1.055);
  const arme = [];
  for (const seite of i===3 ? [-1,1] : [0]) arme.push(teil((b) => {
    const arm = (s, hand) => {
      const ellenbogen = [s*0.321,-0.151,0.16], bund = hand.map((a,k)=>a*0.74+ellenbogen[k]*0.26);
      b.mit(jacke).rohr([[s*0.225,0,0],ellenbogen,bund,hand],[0.097,0.086,0.069,0.052],9);
      ei(b, GOLD,...bund,0.073); ei(b, haut,...hand,0.079);
    };
    if (i!==3) blaeser(b,i,arm);
    else {
      arm(seite,[seite*0.375,-0.144,0.314]);
      b.mit(RAND).rohr([[seite*0.39,-0.13,0.29],[seite*0.261,-0.26,0.49]],0.016,7);
      ei(b,TUCH,seite*0.261,-0.26,0.49,0.061);
    }
  },0.84));
  g.userData = { augen, backen, arme };
  return g;
}
