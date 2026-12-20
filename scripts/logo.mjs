// Zeichnet web/logo.svg und web/ente.svg neu (nur nötig, wenn sich das Logo ändern soll).
import { writeFileSync } from 'node:fs';
import { schriftPfad } from '../raum/schrift.js';
const W = new URL('../web/', import.meta.url);

const ente = `<g fill="url(#g)"><path d="M30 47C20 58 21 77 36 85C53 93 77 89 85 73C88 66 91 58 93 49C85 55 77 57 69 55C60 53 54 51 48 44Z"/><circle cx="37" cy="37" r="14.5"/><path d="M25 34L8 41C7 45 10 47 14 47L27 45Z" fill="#e8932b"/><path d="M47 64C53 57 67 59 79 61C75 74 60 79 49 73Z" fill="#fbe39a"/><circle cx="32" cy="34" r="2.3" fill="#2a1608"/></g>
<g fill="#fff6df"><circle cx="27" cy="14" r="7.5"/><circle cx="38" cy="9.5" r="9"/><circle cx="49" cy="13" r="7.5"/><path d="M24 15L51 13L49 25L27 27Z"/></g><path d="M26.5 24L49.5 22L50 28L27.5 30Z" fill="#c9242c"/>`;
const blatt = (x, y, w, g = 1) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${8 * g}" ry="${3.6 * g}" transform="rotate(${w.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
let lorbeer = ''; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = (0.12 + i * 0.2) * Math.PI * 0.62, r = 62, x = 50 + s * Math.sin(a + 0.35) * r, y = 52 + Math.cos(a + 0.35) * r * 0.86; lorbeer += blatt(x + s * 4, y - 2, s * (60 - i * 22) - 30 * s, 1 - i * 0.06) + blatt(x - s * 5, y - 5, s * (20 - i * 22) + 60 * s, 0.85 - i * 0.05); }
const verlauf = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#f3c24c"/><stop offset="1" stop-color="#cf8a22"/></linearGradient>`;
const stern = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(w) * q).toFixed(1) + ' ' + (y + Math.sin(w) * q).toFixed(1); } return d + 'Z'; };
const a = schriftPfad('MUNCLER CUISINE', 78, 0.035), B = Math.ceil(a.breite) + 24, M = B / 2;
let sterne = ''; for (let i = 0; i < 5; i++) sterne += stern(M - 72 + i * 36, 236, 14);
const linie = (x0, x1) => `<path d="M${x0} 236H${x1}" stroke="#d9a136" stroke-width="2.5"/>`;
writeFileSync(new URL('logo.svg', W), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} 256" role="img" aria-label="Muncler Cuisine"><defs>${verlauf}<linearGradient id="t" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="4"><stop offset="0" stop-color="#ffedb0"/><stop offset=".55" stop-color="#f2bd45"/><stop offset="1" stop-color="#c67f1d"/></linearGradient></defs>
<g transform="translate(${M - 60} 2) scale(1.2)"><g fill="url(#g)">${lorbeer}</g>${ente}</g>
<g transform="translate(12 200)"><path d="${a.d}" fill="#1b0d05" opacity=".55" transform="translate(0 4)"/><path d="${a.d}" fill="url(#t)"/></g>
<path d="${sterne}" fill="#f5c542"/>${linie(40, M - 104)}${linie(M + 104, B - 40)}</svg>\n`);
writeFileSync(new URL('ente.svg', W), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${verlauf}</defs><rect width="100" height="100" rx="22" fill="#12301f"/><g transform="translate(9 11) scale(.82)">${ente}</g></svg>\n`);
console.log('Logo', B, 'breit');
