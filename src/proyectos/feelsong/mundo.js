// El recorrido 3D de Feelsong: seis objetos y las ondas que vienen hacia el visitante.
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { vinilo, microfono, audifonos, casete, nota } from "./objetos.js";
import { quieto, entre, suave, di } from "../../lib/util.js";

const FILAS = 22, COL = 400, HIST = 40;
export function creaMundo(c) {
  let r; try { r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(60.93, 1, .1, 60);
  const pm = new T.PMREMGenerator(r); escena.environment = pm.fromScene(new RoomEnvironment(), .02).texture; escena.environmentIntensity = .5; pm.dispose();
  // luz principal con sombra, que viaja con la cámara, y dos de color que siguen la emoción
  const luz = new T.DirectionalLight("#fff3e6", 2.6); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.bias = -.0004; luz.shadow.normalBias = .012; luz.shadow.radius = 3;
  Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 26 });
  const colA = new T.PointLight("#fff", 90, 22, 1.7), colB = new T.PointLight("#fff", 90, 22, 1.7);
  escena.add(luz, luz.target, colA, colB);

  const LUGAR = [[-4.4, -.8, -.5], [3.1, -.1, -1.6], [-2.5, -.7, -8], [2.9, 1.1, -10.5], [-2.9, 1, -17], [3.2, -.4, -19]], ALZA = [-3.2, 4.6, -2.5, 0, 0, 0];
  const objs = [vinilo("#e8501f", "#fff1dc", di("Lado A", "Side A")), microfono(), audifonos(), casete(), nota(), vinilo("#2f7fd6", "#eef6ff", di("Lado B", "Side B"))].map((o, i) => {
    const mats = new Set(); o.traverse(m => m.material && mats.add(m.material)); for (const m of mats) { m.transparent = true; for (const k of ["map", "normalMap"]) if (m[k]) r.initTexture(m[k]); } escena.add(o); o.rotation.order = "YXZ";
    return { o, i, mats: [...mats], carretes: o.children.filter(k => k.name == "carrete") };
  });

  // ondas: cintas de grosor constante en pantalla, con brillo suave alrededor
  const pos = [], ind = []; for (let f = 0; f < FILAS; f++) for (let j = 0; j <= COL; j++) { const b = pos.length / 3; pos.push(j / COL * 2 - 1, f, -1, j / COL * 2 - 1, f, 1); if (j < COL) ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
  const datos = new Float32Array(32 * HIST).fill(.015), tex = new T.DataTexture(datos, 32, HIST, T.RedFormat, T.FloatType);
  const u = { N: { value: tex }, Q: { value: 0 }, S: { value: new T.Vector2() }, O: { value: new T.Color() }, R: { value: new T.Vector2() }, F: { value: 0 }, D: { value: 1 } };
  const ondas = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
    vertexShader: `uniform sampler2D N;uniform float Q,D;uniform vec2 S,R;varying float l,b,k;
      float niv(float x,int f){float n=0.;x=sqrt(x*x+.0012)-.0346;for(int j=-2;j<3;j++){float p=clamp(x*31.+float(j)*.9,0.,31.);int i=int(p);n+=mix(texelFetch(N,ivec2(i,f),0).r,texelFetch(N,ivec2(min(i+1,31),f),0).r,fract(p))*.2;}return n*1.35;}
      vec4 pto(float x){int f=int(position.y);float n=niv(x,f);return projectionMatrix*viewMatrix*vec4(x*S.x*1.12,-2.15+n*S.y*(1.15-.35*k)*(1.-x*x),-37.5+(position.y+Q)*.44,1.);}
      void main(){k=position.y/${FILAS}.;b=abs(position.x);l=position.z;vec4 p=pto(position.x),o=pto(position.x-.004),q=pto(position.x+.004);
        vec2 d=normalize((q.xy/q.w-o.xy/o.w)*R+vec2(1e-6,0.));p.xy+=vec2(-d.y,d.x)*l*9.*D/R*2.*p.w;gl_Position=p;}`,
    fragmentShader: `uniform vec3 O;uniform float F;varying float l,b,k;
      void main(){float d=abs(l)*9.,n=smoothstep(1.7,.6,d)+.2*exp(-d*.42)*(1.-abs(l));vec3 c=O*n*(1.-k*.75)*(1.-smoothstep(.75,1.,b))*F;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`
  }));
  ondas.frustumCulled = false; escena.add(ondas);

  let ult = 0, W = 0, H = 0, escala = 1, antes = 0;
  const color = (o, k) => o.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace);
  return {
    lista: r.compileAsync(escena, cam).catch(() => {}),
    escala(k) { escala = k; W = 0; },
    // P: avance de 0 a 1; n: niveles de la canción; col: colores de la emoción; mirada: cursor
    pinta(t, P, n, col, brillo, mirada) {
      const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2) * escala; if (!w) return;
      if (w != W || h != H) { W = w; H = h; r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); u.R.value.set(w * d, h * d); u.D.value = d; }
      const asp = w / h, est = Math.min(1, .32 + asp * .5), z = T.MathUtils.lerp(6, -27, P), dt = Math.min(.05, t - antes); antes = t;
      cam.position.set(mirada.x * .5, .25 - mirada.y * .25, z); cam.rotation.set(0, -mirada.x * .03, 0);
      luz.position.set(cam.position.x - 5, 7, z + 4); luz.target.position.set(0, 0, z - 5);
      colA.position.set(6, -1.5, z - 7); colB.position.set(-6, 3, z - 9); color(colA.color, col.manchas[1]); color(colB.color, col.manchas[3]);
      for (const { o, i, mats, carretes } of objs) {
        const [x, y, zz] = LUGAR[i], s = quieto ? 1 : t, a = s * .35 + i * 1.7, ni = suave(17, 10, z - zz);
        o.visible = ni > .004 && z - zz > -2; if (!o.visible) continue;
        o.position.set(x * est, y + (1 - est) * ALZA[i] + .16 * Math.sin(s * .7 + i * 2), zz);
        if (i == 0 || i == 5) { o.rotation.set(-.32, (i ? -1 : 1) * .62 + .25 * Math.sin(a), 0); o.children.forEach(m => m.rotation.z = -s * .9); }
        else if (i == 1) o.rotation.set(.3 + .16 * Math.sin(a), .35 * Math.sin(a * .7), -.42);
        else o.rotation.set(.12, (i == 2 ? -.55 : .42) + .5 * Math.sin(a * .8), .18 * Math.cos(a));
        carretes.forEach(k => k.rotation.z -= dt * 1.4);
        for (const m of mats) m.opacity = ni;
      }
      const F = suave(.45, .9, P) * brillo; ondas.visible = F > 0;
      const cada = .085; if (t - ult > cada) { datos.copyWithin(32, 0, 32 * (HIST - 1)); datos.set(n, 0); tex.needsUpdate = true; ult = t - ult > 1 ? t : ult + cada; }
      const sw = Math.min(9.6, 7.2 * asp); u.S.value.set(sw, sw * .5625); u.Q.value = entre((t - ult) / cada); u.F.value = F; u.O.value.setRGB(...col.onda.map(k => k / 255));
      r.render(escena, cam);
    }
  };
}
