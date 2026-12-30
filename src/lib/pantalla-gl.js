const VERT = "#version 300 es\nin vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a,0,1);}";
// Programa WebGL que cubre todo el lienzo. Devuelve null si el navegador no puede.
export function pantallaGL(c, frag, escala = 1) {
  const g = c.getContext("webgl2", { antialias: false });
  if (!g) return null;
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;" + frag]]) {
    const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h);
    if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(h));
    g.attachShader(p, h);
  }
  g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(p, "a"), 2, g.FLOAT, false, 0, 0);
  const loc = {}, donde = n => loc[n] ??= g.getUniformLocation(p, n);
  const texs = {};
  let escalaViva = 1;
  return {
    g, escala(k) { escalaViva = k; },
    u(n, ...v) { g["uniform" + v.length + "f"](donde(n), ...v); },
    // sube una imagen o lienzo a la unidad i con el nombre n
    textura(n, i, im, mip = true) {
      g.activeTexture(g.TEXTURE0 + i);
      const nueva = !texs[n]; texs[n] ??= g.createTexture();
      g.bindTexture(g.TEXTURE_2D, texs[n]);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
      if (mip) g.generateMipmap(g.TEXTURE_2D);
      if (nueva) {
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
        for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE);
        g.uniform1i(donde(n), i);
      }
    },
    pinta() {
      const d = Math.min(devicePixelRatio || 1, 2) * escala * escalaViva, w = c.clientWidth * d | 0, h = c.clientHeight * d | 0;
      if (c.width != w || c.height != h) { c.width = w; c.height = h; }
      g.viewport(0, 0, w, h); this.u("R", w, h); g.drawArrays(4, 0, 3);
    },
    cierra() { g.getExtension("WEBGL_lose_context")?.loseContext(); }
  };
}
