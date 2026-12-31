// Los objetos de música, modelados con geometría real. Cada función devuelve un grupo de unas 2,6 unidades.
import * as T from "three";
import { di } from "../../lib/util.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .5, metalness: 0, ...o });
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const grupo = (...h) => { const g = new T.Group(); g.add(...h.flat()); return g; };
const perfil = (p, n = 128) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n);
const acostado = g => g.rotateX(Math.PI / 2); // el eje del torno queda mirando al frente
function lienzo(w, h, pinta, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; pinta(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 16; if (color) t.colorSpace = T.SRGBColorSpace; return t;
}
const LETRA = "'Helvetica Neue','Inter Tight Variable',Arial,sans-serif";

export function vinilo(fondo, tinta, lado) {
  // surcos: relieve calculado por radio, con separaciones más lisas entre canciones
  const surcos = lienzo(4, 2048, (x, w, h) => {
    const im = x.createImageData(w, h), cortes = [.2, .37, .58, .79]; let v = 7;
    for (let y = 0; y < h; y++) {
      v = v * 16807 % 2147483647; const q = y / h, liso = q < .035 || q > .955 || cortes.some(c => Math.abs(q - c) < .006);
      const n = liso ? 0 : Math.sin(y * Math.PI / 4) * (.55 + .45 * (v / 2147483647));
      for (let i = 0; i < w; i++) im.data.set([128, 128 + n * 70, 255, 255], (y * w + i) * 4);
    }
    x.putImageData(im, 0, 0);
  }, false);
  surcos.wrapS = T.RepeatWrapping;
  const cara = z => {
    const g = new T.RingGeometry(.46, 1.31, 192, 1), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); u.setXY(i, (i % 193) / 192 * 8, (r - .46) / .85); }
    // tangente en el sentido del surco: el reflejo sale como abanico, igual que en un disco real
    const tg = []; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); tg.push(-p.getY(i) / r, p.getX(i) / r, 0, -1); }
    g.setAttribute("tangent", new T.Float32BufferAttribute(tg, 4));
    if (z < 0) g.rotateY(Math.PI); return g.translate(0, 0, z);
  };
  const negro = mat("#0a0a0c", { roughness: .3, normalMap: surcos, normalScale: new T.Vector2(.5, .5), anisotropy: .85, clearcoat: .35, clearcoatRoughness: .25 });
  const etiqueta = lienzo(1024, 1024, (x, w) => {
    x.fillStyle = fondo; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.strokeStyle = x.fillStyle = tinta; x.textAlign = "center";
    x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 474, 0, TAU); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 150, 0, TAU); x.stroke();
    x.font = `600 168px ${LETRA}`; x.letterSpacing = "-9px"; x.fillText("Feelsong", 0, -212); x.letterSpacing = "0px";
    x.font = `500 54px ${LETRA}`; x.fillText(lado, -300, 18); x.fillText("33⅓", 300, 18); x.font = `500 46px ${LETRA}`; x.fillText(di("Triste, neutral, alegre", "Sad, neutral, happy"), 0, 260); x.fillText(di("Estéreo", "Stereo"), 0, 326);
  });
  const papel = mat("#ffffff", { map: etiqueta, roughness: .72 });
  const disco = z => { const g = new T.RingGeometry(.036, .452, 128, 1); if (z < 0) g.rotateY(Math.PI); return g.translate(0, 0, z); };
  const canto = acostado(perfil([[.034, -.02], [.44, -.02], [.455, -.013], [1.31, -.013], [1.335, -.02], [1.35, -.008], [1.35, .008], [1.335, .02], [1.31, .013], [.455, .013], [.44, .02], [.034, .02], [.034, -.02]], 192));
  return grupo(malla(canto, mat("#08080a", { roughness: .28, clearcoat: .5 })), malla(cara(.0145), negro), malla(cara(-.0145), negro), malla(disco(.0215), papel), malla(disco(-.0215), papel));
}

export function microfono() {
  const cromo = mat("#d9dbe0", { metalness: 1, roughness: .2 }), cuerpo = mat("#17181c", { metalness: .55, roughness: .42, clearcoat: .3, clearcoatRoughness: .4 });
  const mango = perfil([[0, -1.42], [.15, -1.42], [.17, -1.4], [.172, -1.3], [.176, -1.28], [.2, -.6], [.245, -.02], [.27, .12], [.27, .14], [.255, .16], [0, .16]]);
  const base = perfil([[.12, -1.47], [.158, -1.47], [.165, -1.45], [.165, -1.415], [.12, -1.415]]);
  const cuello = perfil([[.25, .15], [.29, .16], [.33, .2], [.36, .26], [.36, .3], [.25, .3]]);
  // rejilla: alambres reales cruzados en diagonal sobre la esfera
  const R = .53, centro = .74, hilos = [];
  for (const s of [1, -1]) for (let i = 0; i < 44; i++) {
    const pts = []; for (let j = 0; j <= 40; j++) { const f = .1 + j / 40 * 2.32, a = i / 44 * TAU + s * j / 40 * 1.9, r = R + s * .004 * Math.cos(j * Math.PI); pts.push(new T.Vector3(Math.sin(f) * Math.cos(a) * r, Math.cos(f) * r * 1.02, Math.sin(f) * Math.sin(a) * r)); }
    hilos.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .0075, 5));
  }
  const rejilla = malla(mergeGeometries(hilos), mat("#c9ccd2", { metalness: 1, roughness: .3 }), 0, centro, 0);
  const espuma = malla(new T.SphereGeometry(R - .025, 64, 48), mat("#0c0c0f", { roughness: 1 }), 0, centro, 0);
  const banda = malla(new T.CylinderGeometry(R + .022, R + .022, .075, 128, 1), cromo, 0, centro - .02, 0);
  const filo = y => malla(new T.TorusGeometry(R + .018, .012, 12, 128).rotateX(Math.PI / 2), cromo, 0, centro + y, 0);
  const placa = malla(new RoundedBoxGeometry(.13, .3, .05, 6, .022), mat("#26282e", { metalness: .6, roughness: .35 }), 0, -.36, .205);
  const boton = malla(new RoundedBoxGeometry(.075, .11, .05, 6, .018), cromo, 0, -.32, .232);
  placa.rotation.x = boton.rotation.x = -.06;
  return grupo(malla(mango, cuerpo), malla(base, cromo), malla(cuello, cromo), rejilla, espuma, banda, filo(.02), filo(-.06), placa, boton);
}

export function audifonos() {
  const crema = mat("#ece3d2", { roughness: .38, clearcoat: .55, clearcoatRoughness: .22 }), cuero = mat("#1b1a1d", { roughness: .62, sheen: .4, sheenRoughness: .5 }), metal = mat("#cfd2d8", { metalness: 1, roughness: .22 });
  // diadema: una cinta gruesa que sigue un arco
  const arco = (r, ancho, alto, a0, a1) => {
    const f = new T.Shape(), w = ancho / 2, h = alto / 2, q = Math.min(w, h) * .98; f.moveTo(-h + q, -w); f.lineTo(h - q, -w); f.quadraticCurveTo(h, -w, h, -w + q); f.lineTo(h, w - q); f.quadraticCurveTo(h, w, h - q, w); f.lineTo(-h + q, w); f.quadraticCurveTo(-h, w, -h, w - q); f.lineTo(-h, -w + q); f.quadraticCurveTo(-h, -w, -h + q, -w);
    const pts = []; for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * 1.06, 0)); }
    return new T.ExtrudeGeometry(f, { steps: 120, curveSegments: 12, extrudePath: new T.CatmullRomCurve3(pts) });
  };
  const y0 = .1, cinta = malla(arco(1.03, .3, .06, .1, Math.PI - .1), crema, 0, y0, 0), acolchado = malla(arco(.965, .26, .085, .62, Math.PI - .62), cuero, 0, y0, 0);
  const lado = s => {
    const copa = perfil([[0, -.05], [.425, -.05], [.44, -.02], [.44, .04], [.42, .11], [.36, .165], [.27, .192], [.2, .2], [0, .2]]), aro = new T.TorusGeometry(.285, .014, 16, 128).rotateX(Math.PI / 2).translate(0, .19, 0);
    const tapa = perfil([[.262, .18], [.262, .2], [.25, .208], [.1, .214], [0, .215]]), cojin = new T.TorusGeometry(.31, .115, 32, 128).rotateX(Math.PI / 2).scale(1, 1.05, 1).translate(0, -.14, 0), tela = new T.CylinderGeometry(.3, .3, .02, 64).translate(0, -.1, 0);
    const g = grupo(malla(copa, crema), malla(aro, metal), malla(tapa, crema), malla(cojin, cuero), malla(tela, mat("#0d0d10", { roughness: 1 })));
    g.rotation.z = -s * Math.PI / 2; g.scale.y = 1; g.position.set(s * 1.0, -.36, 0); g.children.forEach(m => m.scale.z = 1.16);
    // horquilla que abraza la copa
    const pts = []; for (let i = 0; i <= 32; i++) { const a = Math.PI * i / 32; pts.push(new T.Vector3(s * 1.03, -.36 + Math.sin(a) * .5, Math.cos(a) * .56)); }
    const horquilla = malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, .026, 16), metal), barra = malla(new RoundedBoxGeometry(.045, .34, .13, 6, .02), metal, s * 1.025, .22, 0);
    return [g, horquilla, barra, ...[1, -1].map(z => malla(new T.SphereGeometry(.042, 24, 16), metal, s * 1.03, -.36, z * .55))];
  };
  const g = grupo(cinta, acolchado, lado(1), lado(-1)); g.position.y = -.2; return grupo(g);
}

export function casete() {
  const f = new T.Shape(), w = 1.25, h = .8, r = .09; f.moveTo(-w + r, -h); f.lineTo(w - r, -h); f.quadraticCurveTo(w, -h, w, -h + r); f.lineTo(w, h - r); f.quadraticCurveTo(w, h, w - r, h); f.lineTo(-w + r, h); f.quadraticCurveTo(-w, h, -w, h - r); f.lineTo(-w, -h + r); f.quadraticCurveTo(-w, -h, -w + r, -h);
  const eje = [-.45, .45], y = .08; for (const x of eje) f.holes.push(new T.Path().absarc(x, y, .155, 0, TAU, true));
  for (const [x, yy, rr] of [[-.62, -.64, .05], [.62, -.64, .05], [-.28, -.66, .035], [.28, -.66, .035]]) f.holes.push(new T.Path().absarc(x, yy, rr, 0, TAU, true));
  const caja = new T.ExtrudeGeometry(f, { depth: .2, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 6, curveSegments: 48 }).translate(0, 0, -.1);
  const naranja = mat("#f47a1c", { roughness: .34, clearcoat: .4, clearcoatRoughness: .25 }), blanco = mat("#f4efe4", { roughness: .4 }), cromo = mat("#c8cbd0", { metalness: 1, roughness: .28 });
  const papel = lienzo(2048, 1024, (x, W, H) => {
    x.fillStyle = "#f6efdf"; x.fillRect(0, 0, W, H); x.fillStyle = "#15253f"; x.fillRect(0, 0, W, 250); x.fillStyle = "#f6efdf"; x.font = `600 150px ${LETRA}`; x.letterSpacing = "-6px"; x.fillText("Feelsong", 70, 178); x.letterSpacing = "0px"; x.font = `500 76px ${LETRA}`; x.textAlign = "right"; x.fillText(di("Lado A, 60 min", "Side A, 60 min"), W - 70, 158);
    ["#1F4E8C", "#92A6C4", "#FF9500", "#FF3D7A"].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, H - 184 + i * 46, W, 46); });
  });
  const e = new T.Shape(), a = 1.1, t = .56, b = -.44, q = .06; e.moveTo(-a + q, b); e.lineTo(a - q, b); e.quadraticCurveTo(a, b, a, b + q); e.lineTo(a, t - q); e.quadraticCurveTo(a, t, a - q, t); e.lineTo(-a + q, t); e.quadraticCurveTo(-a, t, -a, t - q); e.lineTo(-a, b + q); e.quadraticCurveTo(-a, b, -a + q, b);
  const v = new T.Path(); v.absarc(.5, y, .22, -Math.PI / 2, Math.PI / 2, false); v.absarc(-.5, y, .22, Math.PI / 2, Math.PI * 1.5, false); e.holes.push(v);
  const cara = s => {
    const ge = new T.ShapeGeometry(e, 48), p = ge.attributes.position, u = ge.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + a) / (2 * a), (p.getY(i) - b) / (t - b));
    if (s < 0) ge.rotateY(Math.PI); return malla(ge, mat("#ffffff", { map: papel, roughness: .7 }), 0, 0, s * .1245);
  };
  // ventana y cinta enrollada
  const vent = new T.Shape(); vent.absarc(.26, y, .13, -Math.PI / 2, Math.PI / 2, false); vent.absarc(-.26, y, .13, Math.PI / 2, Math.PI * 1.5, false);
  const vidrio = s => malla(new T.ShapeGeometry(vent, 32).scale(.62, 1, 1), mat("#1a120e", { roughness: .08, clearcoat: 1 }), 0, 0, s * .1235);
  const carretes = eje.map(x => { const dientes = Array.from({ length: 6 }, (_, i) => new RoundedBoxGeometry(.028, .062, .2, 3, .008).translate(0, .098, 0).rotateZ(i / 6 * TAU)); const c = grupo(malla(acostado(perfil([[.118, -.1], [.148, -.1], [.148, .1], [.118, .1], [.118, -.1]], 64)), blanco), malla(mergeGeometries(dientes), blanco)); c.position.set(x, y, 0); c.name = "carrete"; return c; });
  const tornillo = ([x, yy, s]) => { const c = new T.CylinderGeometry(.042, .042, .02, 32).rotateX(Math.PI / 2), l = new T.BoxGeometry(.056, .011, .006); return grupo(malla(c, cromo, x, yy, s * .122), malla(l, mat("#333"), x, yy, s * .133), malla(l.clone().rotateZ(Math.PI / 2), mat("#333"), x, yy, s * .133)); };
  const tornillos = [1, -1].flatMap(s => [[-1.14, .69, s], [1.14, .69, s], [-1.14, -.69, s], [1.14, -.69, s], [0, -.56, s]].map(tornillo));
  const tr = new T.Shape([[-.86, -.8], [.86, -.8], [.78, -.5], [-.78, -.5]].map(([x, yy]) => new T.Vector2(x, yy))); for (const x of [-.62, .62]) tr.holes.push(new T.Path().absarc(x, -.64, .05, 0, TAU, true));
  const refuerzo = malla(new T.ExtrudeGeometry(tr, { depth: .27, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 4 }).translate(0, 0, -.135), naranja);
  return grupo(malla(caja, naranja), refuerzo, cara(1), cara(-1), vidrio(1), vidrio(-1), carretes, tornillos.slice(0, 4), tornillos.slice(5, 9));
}

export function nota() {
  const oro = mat("#ffc02e", { metalness: 1, roughness: .2, clearcoat: .6, clearcoatRoughness: .1 }), g = [];
  for (const s of [-1, 1]) {
    const c = malla(new T.SphereGeometry(1, 96, 64), oro, s * .83 - .28, -.8 + s * .11, 0); c.scale.set(.37, .26, .21); c.rotation.z = .42; g.push(c);
    g.push(malla(new T.CapsuleGeometry(.05, 1.62, 16, 32), oro, s * .83, .02 + s * .11, 0));
  }
  const f = new T.Shape([[-.83, .73], [.83, .94], [.83, 1.14], [-.83, .93]].map(([x, y]) => new T.Vector2(x, y)));
  g.push(malla(new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 16 }).translate(0, 0, -.03), oro));
  return grupo(g);
}
