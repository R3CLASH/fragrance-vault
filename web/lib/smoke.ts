'use client';

// Liquid gold smoke (domain-warped noise) drifting behind the engraved rings of a vault door.
// The pointer parts the smoke; the rings turn slowly like a combination dial.
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float o; uniform vec2 rc; uniform vec2 hc;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0., a = .5; mat2 R = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 5; i++) { v += a * n(p); p = R * p * 2.02; a *= .5; } return v; }
void main() {
  float u = min(r.y, r.x * 1.6); // portrait phones: size the rings by width so they still frame the headline
  vec2 uv = (gl_FragCoord.xy - .5 * r) / u;
  vec2 mo = (m - .5) * r / u;
  float d = length(uv - mo);
  vec2 p = uv + (uv - mo) * .22 * exp(-d * d * 7.);
  float T = t * .035;
  vec2 q = vec2(fbm(p * 1.5 + T), fbm(p * 1.5 + vec2(5.2, 1.3) - T));
  vec2 w = vec2(fbm(p * 1.5 + 3. * q + vec2(1.7, 9.2) + T * 1.4), fbm(p * 1.5 + 3. * q + vec2(8.3, 2.8) - T));
  float f = fbm(p * 1.5 + 3. * w);
  vec3 c = mix(vec3(.018, .014, .009), vec3(.36, .22, .06), clamp(f * f * 1.7, 0., 1.));
  c = mix(c, vec3(.98, .84, .45), clamp(pow(length(w), 3.) * .55 * f, 0., 1.));
  vec2 ru = uv - (rc - .5) * r / u;
  float rr = length(ru), a = atan(ru.y, ru.x) / 6.2832;
  float ring = 0.;
  for (int i = 0; i < 5; i++) {
    float fi = float(i), R = .3 + fi * .14, wd = .0016 + .0007 * fi;
    float k = smoothstep(wd * 2., 0., abs(rr - R));
    float sp = (mod(fi, 2.) < .5 ? 1. : -1.) * t * .012 / (1. + fi);
    float dash = fi == 1. ? step(.55, fract((a + sp) * 60.)) : fi == 3. ? step(.25, fract((a + sp) * 12.)) : 1.;
    ring += k * dash * (.5 - fi * .07);
  }
  c += vec3(.83, .69, .22) * ring * (.45 + f);
  c *= mix(.5, 1., smoothstep(.05, .55, length((uv - (hc - .5) * r / u) * vec2(.75, 1.25))));
  c *= 1. - .6 * smoothstep(.45, 1.25, length(uv * vec2(.8, 1.)));
  gl_FragColor = vec4(c * o, 1.);
}`;

/** Start the smoke on a canvas. `rings` places the dial rings and `hush` the darker pool behind the copy, both as fractions of the canvas (x from the left, y from the top). */
export function smoke(cv: HTMLCanvasElement, still: boolean, at: { rings: [number, number]; hush: [number, number] }) {
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), m: gl.getUniformLocation(pr, 'm'), o: gl.getUniformLocation(pr, 'o'), rc: gl.getUniformLocation(pr, 'rc'), hc: gl.getUniformLocation(pr, 'hc') };

  const S = { on: true, seen: true, mx: 0.5, my: 0.5, sx: 0.5, sy: 0.5, raf: 0, t0: performance.now() };
  const draw = (now: number) => {
    // the shader is the expensive part: render under 1x and let the browser upscale soft smoke
    const k = Math.min(window.devicePixelRatio || 1, 1) * (cv.clientWidth > 1200 ? 0.6 : 0.75);
    const w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    S.sx += (S.mx - S.sx) * 0.05; S.sy += (S.my - S.sy) * 0.05;
    const t = (now - S.t0) / 1000;
    gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, still ? 40 : t + 40); gl.uniform2f(U.m, S.sx, 1 - S.sy);
    gl.uniform1f(U.o, still ? 1 : Math.min(1, t / 1.6));
    gl.uniform2f(U.rc, at.rings[0], 1 - at.rings[1]); gl.uniform2f(U.hc, at.hush[0], 1 - at.hush[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now: number) => {
    if (!S.on) return;
    if (S.seen && !document.hidden) draw(now);
    S.raf = requestAnimationFrame(loop);
  };
  if (still) { draw(performance.now()); window.addEventListener('resize', () => draw(performance.now())); }
  else S.raf = requestAnimationFrame(loop);
  return S;
}
