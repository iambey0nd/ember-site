import * as THREE from 'three';

// Full-page overlay: rising embers + slow smoke. Heat (0..1) drives density, speed, size and colour.
export function createScene(canvas, { lite = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const U = {
    uTime: { value: 0 }, uHeat: { value: 1 }, uPx: { value: renderer.getPixelRatio() },
    uSpan: { value: new THREE.Vector2(9, 6.4) }, uWind: { value: 0 },
    uC1: { value: new THREE.Color(1, 0.36, 0.12) }, uC2: { value: new THREE.Color(1, 0.7, 0.28) },
    uBoost: { value: 0 },
  };

  /* ---- embers ---- */
  const N = lite ? 300 : 900;
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 4), dens = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = Math.random() * 2 - 1; pos[i * 3 + 1] = 0; pos[i * 3 + 2] = -6 + Math.random() * 10;
    rnd.set([Math.random(), Math.random(), Math.random() * 6.28, 0.5 + Math.random()], i * 4);
    dens[i] = Math.random();
  }
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  eg.setAttribute('aR', new THREE.BufferAttribute(rnd, 4));
  eg.setAttribute('aD', new THREE.BufferAttribute(dens, 1));
  const emberMat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uTime,uHeat,uPx,uWind,uBoost; uniform vec2 uSpan;
      attribute vec4 aR; attribute float aD;
      varying float vA; varying float vHot;
      void main(){
        float speed = (0.05 + aR.y*0.07) * (0.55 + uHeat*1.5 + uBoost);
        float life = fract(aR.x + uTime*speed);
        vec3 p = position;
        p.x *= uSpan.x;
        p.y = (-1.1 + life*2.2) * uSpan.y;
        p.x += sin(uTime*0.55 + aR.z + life*7.0) * (0.4 + aR.y*0.9) + uWind*life*3.0;
        float density = 0.1 + uHeat*0.5;
        float on = step(aD, density);
        vA = on * smoothstep(0.0,0.12,life) * (1.0 - smoothstep(0.55,1.0,life));
        vHot = clamp(uHeat*0.7 + aR.y*0.5 - life*0.4, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_PointSize = aR.w * uPx * (1.0 + uHeat*1.1) * (34.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uC1,uC2; varying float vA; varying float vHot;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float a = smoothstep(0.5,0.0,d); a = a*a*1.5;
        if (a*vA < 0.01) discard;
        gl_FragColor = vec4(mix(uC1,uC2,vHot), min(1.0, a*vA));
      }`,
  });
  scene.add(new THREE.Points(eg, emberMat));

  /* ---- smoke ---- */
  const SN = lite ? 6 : 16;
  const sp = new Float32Array(SN * 3), sr = new Float32Array(SN * 4);
  for (let i = 0; i < SN; i++) {
    sp[i * 3] = Math.random() * 2 - 1; sp[i * 3 + 2] = -5 + Math.random() * 6;
    sr.set([Math.random(), Math.random(), Math.random() * 6.28, 0.6 + Math.random() * 0.8], i * 4);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('aR', new THREE.BufferAttribute(sr, 4));
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); return t;
  })();
  const smokeMat = new THREE.ShaderMaterial({
    uniforms: { ...U, uTex: { value: tex } }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uTime,uHeat,uPx,uWind; uniform vec2 uSpan; attribute vec4 aR; varying float vA;
      void main(){
        float life = fract(aR.x + uTime*(0.012 + aR.y*0.016));
        vec3 p = position; p.x *= uSpan.x; p.y = (-1.2 + life*2.4) * uSpan.y;
        p.x += sin(uTime*0.2 + aR.z)*1.4 + uWind*life*2.0;
        vA = smoothstep(0.0,0.2,life)*(1.0-smoothstep(0.6,1.0,life)) * (0.4 + uHeat*0.6);
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = aR.w * uPx * 520.0 * (10.0 / -mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex; varying float vA;
      void main(){ float a = texture2D(uTex, gl_PointCoord).a; gl_FragColor = vec4(0.78,0.72,0.66, a*vA*0.07); }`,
  });
  scene.add(new THREE.Points(sg, smokeMat));

  /* ---- state ---- */
  let heatT = 1, heatV = 1, wind = 0, boost = 0, tint = null, run = true, raf = 0, last = performance.now(), px = 0, py = 0;
  const tc1 = new THREE.Color(), tc2 = new THREE.Color();
  tc1.copy(U.uC1.value); tc2.copy(U.uC2.value);

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const vh = 2 * 10 * Math.tan((55 * Math.PI) / 360);
    U.uSpan.value.set((vh * camera.aspect) * 0.62, vh * 0.58);
  }
  resize(); addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = performance.now(); loop(last); } });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    U.uTime.value += dt;
    heatV += (heatT - heatV) * Math.min(1, dt * 3);
    U.uHeat.value = heatV;
    boost *= Math.pow(0.02, dt); U.uBoost.value = boost;
    wind *= Math.pow(0.05, dt); U.uWind.value = wind;
    if (tint) { U.uC1.value.lerp(tc1, Math.min(1, dt * 4)); U.uC2.value.lerp(tc2, Math.min(1, dt * 4)); }
    camera.position.x += (px * 1.2 - camera.position.x) * Math.min(1, dt * 2);
    camera.position.y += (-py * 0.8 - camera.position.y) * Math.min(1, dt * 2);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop(now) { if (!run) return; frame(now); raf = requestAnimationFrame(loop); }

  return {
    start() { cancelAnimationFrame(raf); last = performance.now(); loop(last); },
    still() { U.uTime.value = 3.2; frame(performance.now() + 16); },
    setHeat(v) { heatT = v; boost = 1.6; },
    setTint(t) { tint = t; tc1.setRGB(t[0], t[1], t[2]); tc2.setRGB(t[3], t[4], t[5]); boost = 2.2; },
    scrollKick(v) { wind = Math.max(-1.5, Math.min(1.5, wind + v)); },
  };
}
