// Garimpo: vuelo sobre la selva
import { $, $$, quieto, entre, suave, recorrido, ritmo, bucle, cargaImagen, di } from "../../lib/util.js";
import { pantallaGL } from "../../lib/pantalla-gl.js";
import { CLAROS } from "./claros.js";
import { M } from "./medios.js";

/* Tres métodos sobre la misma foto */
const MET = [
  [di("Umbral de luz", "Light threshold"), "1000-umbral", di("Separar por luz llenó la selva de puntos: las copas de los árboles también brillan. Imagen recreada para esta página.", "Splitting by light filled the forest with dots: treetops shine too. Image recreated for this page.")],
  ["Color", "1000-hsv", di("Descartar el verde encontró la mina, con bordes sucios y partes de más.", "Removing green found the mine, with rough edges and extra bits.")],
  ["U-Net", "1000-rayosx", di("La red neuronal dio el contorno más limpio.", "The neural network gave the cleanest outline.")]
], pr = $(".prueba");
$(".metodos", pr).innerHTML = MET.map((m, i) => `<button type="button" data-i="${i}">${m[0]}</button>`).join("");
const metodo = i => { $("img", pr).src = M[MET[i][1]]; $("img", pr).alt = di("Resultado con ", "Result with ") + MET[i][0]; $("p", pr).textContent = MET[i][2]; $$("button", pr).forEach((b, j) => b.setAttribute("aria-pressed", i == j)); };
$$("button", pr).forEach(b => b.onclick = () => metodo(+b.dataset.i)); metodo(0);

/* Escena */
const sec = $(".vuelo"), c = $("canvas", sec), esc = $(".esc", sec), h1 = $("h1", sec), baja = $(".baja", sec), guia = $(".guia", sec), claros = $(".claros", sec), bots = $$(".claros button", sec);
const den = $(".dentro", sec), zona = $(".zona", den), rango = $("input", den), mango = $(".mango", den);
const cur = { x: 0, y: 0, sx: 0, sy: 0 };
let dentro = -1, nube = 0, nubeMeta = 0, franja = 1, linea = 0, lineaMeta = 0, tapando = false, gl = null, hayFoto = 0;
const mover = e => { cur.x = e.clientX / innerWidth * 2 - 1; cur.y = e.clientY / innerHeight * 2 - 1; };
addEventListener("pointermove", mover);
const vacio = document.createElement("canvas"); vacio.width = vacio.height = 4;
let selva;
const medir = ritmo(k => gl?.escala(k));
const foto = n => cargaImagen(M[n]);
// Primero llega la selva liviana. Después se cambia por la que pide la pantalla: 2560 px, o 3840 px si es grande o retina.
const pide = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) * (innerWidth < 820 ? .5 : 1);
const nitida = pide > 2300 ? "selva-3840" : pide > 1300 ? "selva-2560" : "";
foto("selva-1600").catch(() => foto("selva-1600-respaldo")).then(async s => {
  selva = s;
  gl = pantallaGL(c, FRAG_VUELO, 1);
  // las fotos de las minas esperan a la selva, para no quitarle velocidad
  $$("[data-src]", claros).forEach(i => i.src = i.dataset.src);
  sec.classList.add("pronta");
  if (!gl) { esc.style.background = `url(${s.src}) center/cover`; return; }
  gl.textura("F", 0, s); gl.textura("M", 1, vacio);
  if (!nitida || navigator.connection?.saveData) return;
  const g = await foto(nitida).catch(() => null); if (!g) return; await g.decode?.().catch(() => {}); selva = g;
  if (dentro < 0 && !tapando) gl.textura("F", 0, g);
});
const espera = ms => new Promise(k => setTimeout(k, quieto ? 0 : ms));
async function cruza(i) { // las nubes tapan, cambia la foto, las nubes se abren
  if (tapando) return; tapando = true;
  sec.classList.add("cruza"); 
  const [f, m] = await Promise.all([i < 0 ? selva : foto(CLAROS[i].n), i < 0 ? vacio : foto(CLAROS[i].n + "-mina"), espera(520)]);
  gl?.textura("F", 0, f); gl?.textura("M", 1, m); hayFoto = i < 0 ? 0 : 1;
  if (!gl) esc.style.background = `url(${f.src}) center/cover`;
  dentro = i; linea = lineaMeta = 0; rango.value = 0; den.hidden = i < 0; claros.hidden = i >= 0;
  if (i >= 0) { $("p b", den).textContent = di(CLAROS[i].mina, CLAROS[i].mina.replace(",", ".").replace(/\s/, "")); $("p", den).classList.remove("on"); espera(500).then(() => { lineaMeta = .5; rango.value = 500; $("p", den).classList.add("on"); rango.focus({ preventScroll: true }); }); }
  else bots[ultimo].focus({ preventScroll: true });
  sec.classList.remove("cruza"); tapando = false;
}
let ultimo = 0;
bots.forEach((b, i) => b.onclick = () => { ultimo = i; cruza(i); });
$(".sale", den).onclick = () => cruza(-1);
$(".otra", den).onclick = () => cruza(ultimo = (dentro + 1) % CLAROS.length);
rango.oninput = () => lineaMeta = rango.value / 1000;
// Se arrastra desde cualquier punto de la foto. Safari en iPhone solo mueve un control "range" si se toca su botón exacto, y aquí es invisible.
let agarre = null;
const lleva = e => { rango.value = Math.min(1, Math.max(0, agarre.valor + (e.clientX - agarre.x) / zona.clientWidth)) * 1000; lineaMeta = linea = rango.value / 1000; };
const salta = e => { rango.value = e.clientX / zona.clientWidth * 1000; lineaMeta = rango.value / 1000; };
zona.onpointerdown = e => { if (e.button) return; zona.setPointerCapture(e.pointerId); agarre = { x: e.clientX, valor: rango.value / 1000, movio: false }; if (e.pointerType === "mouse") { salta(e); agarre.valor = lineaMeta; } };
zona.onpointermove = e => { if (!agarre || !agarre.movio && Math.abs(e.clientX - agarre.x) < 4) return; agarre.movio = true; lleva(e); };
zona.onpointerup = e => { if (agarre && !agarre.movio) salta(e); agarre = null; rango.focus({ preventScroll: true }); };
zona.onpointercancel = () => agarre = null;
bucle(sec, t => {
  const P = recorrido(sec); medir(t);
  document.body.classList.toggle("en-escena", scrollY < sec.offsetHeight - 80);
  const bajada = suave(.02, .42, P);
  nubeMeta = tapando ? 0 : dentro >= 0 ? 1 : bajada; nube += (nubeMeta - nube) * (quieto ? 1 : tapando ? .13 : .08);
  franja += ((tapando ? 0 : 1) - franja) * (quieto ? 1 : .12);
  linea += (lineaMeta - linea) * (quieto ? 1 : .14);
  cur.sx += ((quieto ? 0 : cur.x) - cur.sx) * .06; cur.sy += ((quieto ? 0 : cur.y) - cur.sy) * .06;
  if (gl) { gl.u("K", cur.sx, cur.sy); gl.u("P", nube); gl.u("Z", dentro >= 0 ? 0 : P); gl.u("L", linea); gl.u("H", hayFoto); gl.u("B", franja); gl.u("T", quieto ? 0 : t); gl.pinta(); }
  if (!sec.classList.contains("pronta")) return;
  h1.style.opacity = baja.style.opacity = dentro >= 0 || tapando ? 0 : 1 - suave(.08, .3, P); h1.style.scale = 1 + P * 2.4;
  const ver = suave(.28, .52, P); claros.style.opacity = ver; claros.style.pointerEvents = ver > .6 && !tapando ? "auto" : "none"; claros.inert = ver < .6;
  guia.style.opacity = dentro >= 0 || tapando ? 0 : suave(.45, .6, P);
  bots.forEach((b, i) => { const z = CLAROS[i].z, k = (P - .5) * z; b.style.transform = `translate(-50%,-50%) translate(${-cur.sx * 16 * z}px,${-cur.sy * 12 * z + (.5 - P) * 90 * z}px) scale(${.82 + k * .62 + .1})`; });
  mango.style.left = linea * 100 + "%";
});

const FRAG_VUELO = `
in vec2 v;out vec4 C;uniform sampler2D F,M;uniform vec2 R,K;uniform float P,Z,L,T,H,B;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  float asp=R.x/R.y,ia=16./9.;vec2 q=v*.5;q=asp>ia?vec2(q.x,q.y*ia/asp):vec2(q.x*asp/ia,q.y);
  float z=mix(mix(.98,.7,Z),mix(.98,.9,P),H);
  vec2 uv=vec2(.5)+vec2(q.x,-q.y)*z;uv.x+=H*(L-.5)*max(0.,1.-min(1.,asp/ia)*z);uv+=K*vec2(.006,-.006); // en celular, la foto se corre con el control
  float alt=dot(textureLod(F,uv,4.).rgb,vec3(.33));uv+=K*vec2(-.012,.012)*alt;uv=clamp(uv,.002,.998);
  vec3 col=texture(F,uv).rgb;col=mix(col*vec3(.86,1.06,.86)*.9,col,H);float lum=dot(col,vec3(.3,.59,.11));
  float sombra=smoothstep(.45,.75,fbm(uv*3.+vec2(T*.02,0)));col*=mix(1.05,.62,sombra*.7);
  float x=v.x*.5+.5,rev=step(x,L)*step(.001,L),a=texture(M,uv).a,b=textureLod(M,uv,2.5).a,borde=smoothstep(.12,.5,b)*(1.-smoothstep(.5,.88,b));
  vec3 bosque=vec3(lum)*vec3(.16,.42,.34),mina=mix(vec3(.55,.12,.0),vec3(1.,.72,.25),smoothstep(.1,.95,lum))*.96;
  float halo=textureLod(M,uv,6.).a;
  vec3 marcado=mix(bosque+vec3(.5,.16,.02)*halo*.35,mina,smoothstep(.4,.6,a))+vec3(1.,.8,.45)*borde*.75;
  col=mix(col,marcado,rev);
  float d=abs(x-L)*R.x;col+=step(.001,L)*(vec3(1.,.93,.8)*smoothstep(2.6,1.,d)+vec3(1.,.6,.2)*exp(-d/38.)*.38);
  col*=1.-.28*dot(v,v);
  vec2 cp=vec2(v.x*asp,v.y);float n1=fbm(cp*mix(1.5,.35,P)+vec2(T*.03,4.)),n2=fbm(cp*mix(2.6,.8,P)+vec2(-T*.02,9.)-K*.05);
  float nube=smoothstep(mix(.28,.95,P),mix(.72,1.25,P),n1*.75+n2*.45);
  nube=max(nube,(1.-smoothstep(0.,.9,P))*.18);
  // las nubes se juntan detrás del título y dejan ver la selva oscura donde van el encabezado y la frase
  float y=v.y+(n2-.5)*.3,centro=smoothstep(.86,.5,y)*smoothstep(-.62,-.3,y);
  nube=mix(nube,max(nube,(1.-smoothstep(0.,.7,P))*smoothstep(.62,.1,abs(v.y-.04))*.72)*centro,B);
  col=mix(col,mix(vec3(.5,.62,.62),vec3(.93,.96,.93),n2*1.3),clamp(nube,0.,.94));
  col*=1.-.62*smoothstep(.62,1.,v.y)-.6*smoothstep(-.42,-.95,v.y);
  C=vec4(col,1);}`;
