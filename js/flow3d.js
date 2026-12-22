// AI automation, told in 3D: one customer message (the amber block of the logo) travels a line of light through
// five stops — phone, lighthouse (the AI), the client's data, the finished work, the reply — while the page scrolls.
// The path runs left→right in English and right→left in Arabic, so it always moves in reading direction.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { t, LANG } from './i18n.js';

const INK = 0x1c1a17, AMBER = 0xDD9933, PAPER = '#F2ECDF', INKS = '#141414', AMBERS = '#DD9933', DUST = '#8C877C';
const GAP = 4.4, STOPS = 5, Z = [0, -1, .5, -.8, .2];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const back = v => { v = clamp(v) - 1; return v * v * (2.4 * v + 1.4) + 1; };
const F = LANG === 'ar' ? 'Cairo, "Segoe UI", sans-serif' : '"Big Shoulders Display", Impact, sans-serif';

/* ---------------- printed faces (canvas textures) ---------------- */
function face(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.direction = LANG === 'ar' ? 'rtl' : 'ltr';
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
const start = (w, pad) => (LANG === 'ar' ? w - pad : pad);
const end = (w, pad) => (LANG === 'ar' ? pad : w - pad);
function text(g, s, x, y, size, color = INKS, weight = 900, align = 'start') { g.font = `${weight} ${size}px ${F}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); }
function rr(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
function bar(g, W, pad, y, len, color, h = 14) { const x = LANG === 'ar' ? W - pad - len : pad; g.fillStyle = color; g.fillRect(x, y, len, h); }
function check(g, x, y, s, color, lw = 10) { g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .36, y + s * .34); g.lineTo(x + s, y - s * .4); g.stroke(); }
function halftone(g, x, y, w, h, color) { // dots that shrink across the area — the brand's print texture
  g.fillStyle = color;
  for (let j = 0; j < h; j += 14) for (let i = 0; i < w; i += 14) { const r = 5.4 * (1 - i / w) * (1 - j / h * .5); if (r > .5) { g.beginPath(); g.arc(x + i + (j / 14 % 2) * 7, y + j, r, 0, 7); g.fill(); } }
}

const screenIn = () => face(512, 960, (g, w, h) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  halftone(g, 0, 700, 420, 260, 'rgba(20,20,20,.16)');
  g.fillStyle = INKS; g.fillRect(0, 0, w, 260);
  text(g, '11:42', w / 2, 170, 150, PAPER, 900, 'center');
  text(g, t('PM', 'مساءً'), w / 2, 228, 40, AMBERS, 800, 'center');
  rr(g, 40, 330, w - 80, 250, 26, AMBERS);
  text(g, t('Is there a free', 'هل يوجد موعد'), start(w, 76), 420, 58);
  text(g, t('slot tomorrow?', 'متاح غدًا؟'), start(w, 76), 496, 58);
  text(g, t('New customer', 'عميل جديد'), start(w, 76), 552, 30, INKS, 700);
});
const screenOut = () => face(512, 960, (g, w, h) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  halftone(g, 0, 700, 420, 260, 'rgba(20,20,20,.16)');
  g.fillStyle = INKS; g.fillRect(0, 0, w, 90);
  rr(g, 40, 140, w - 80, 170, 26, '#DDD4C1');
  text(g, t('Is there a free', 'هل يوجد موعد'), start(w, 72), 212, 44, DUST, 800);
  text(g, t('slot tomorrow?', 'متاح غدًا؟'), start(w, 72), 270, 44, DUST, 800);
  rr(g, 40, 350, w - 80, 290, 26, AMBERS);
  text(g, t('You are booked.', 'تم تأكيد حجزك.'), start(w, 72), 436, 54);
  text(g, t('Tomorrow, 5:00 pm', 'غدًا، 5:00 مساءً'), start(w, 72), 508, 44, INKS, 800);
  const x = LANG === 'ar' ? 84 : w - 150;
  check(g, x, 590, 34, INKS, 7); check(g, x + 24, 590, 34, INKS, 7);
});
const sheet = () => face(640, 420, (g, w, h) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  g.fillStyle = INKS; g.fillRect(0, 0, w, 84);
  text(g, t('Tomorrow', 'مواعيد الغد'), start(w, 32), 60, 46, PAPER);
  const rows = [['3:00', 0], ['4:00', 0], ['5:00', 1], ['6:00', 0]];
  rows.forEach(([hr, free], i) => {
    const y = 98 + i * 79;
    if (free) { g.fillStyle = AMBERS; g.fillRect(14, y, w - 28, 70); }
    text(g, hr, start(w, 36), y + 50, 44, INKS, 900);
    text(g, free ? t('Free', 'متاح') : t('Booked', 'محجوز'), end(w, 36), y + 50, 40, free ? INKS : DUST, 800, 'end');
  });
});
const invoice = () => face(512, 680, (g, w, h) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  halftone(g, 0, 470, 360, 210, 'rgba(20,20,20,.14)');
  text(g, t('Invoice', 'فاتورة'), start(w, 44), 104, 76);
  g.fillStyle = AMBERS; g.fillRect(LANG === 'ar' ? 44 : w - 134, 40, 90, 60);
  [330, 260, 300, 190].forEach((l, i) => { bar(g, w, 44, 170 + i * 58, l, '#cfc6b3'); });
  g.fillStyle = INKS; g.fillRect(44, 420, w - 88, 6);
  bar(g, w, 44, 456, 230, INKS, 34);
});
const calendar = () => face(480, 480, (g, w, h) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  g.fillStyle = AMBERS; g.fillRect(0, 0, w, 96);
  text(g, t('Appointments', 'المواعيد'), w / 2, 68, 52, INKS, 900, 'center');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const on = j === 1 && i === (LANG === 'ar' ? 1 : 3); g.fillStyle = on ? INKS : '#DDD4C1'; g.fillRect(26 + i * 88, 122 + j * 86, 74, 72); if (on) check(g, 26 + i * 88 + 18, 122 + j * 86 + 38, 38, AMBERS, 9); }
});
const teamNote = () => face(480, 240, (g, w, h) => {
  g.fillStyle = INKS; g.fillRect(0, 0, w, h);
  g.fillStyle = AMBERS; g.fillRect(LANG === 'ar' ? w - 18 : 0, 0, 18, h);
  text(g, t('For your team', 'إلى فريقك'), start(w, 48), 94, 54, PAPER);
  text(g, t('1 case to decide', 'حالة تحتاج قرارًا'), start(w, 48), 166, 42, AMBERS, 800);
});

/* ---------------- floor: a halftone field that lights up around the message ---------------- */
const floorVert = 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }';
const floorFrag = /* glsl */`
  varying vec2 vP; uniform vec2 uHot; uniform vec2 uCam; uniform float uAll;
  void main(){
    vec2 g = vP / .3; g.x += mod(floor(g.y), 2.) * .5;
    float d = length(fract(g) - .5);
    float hot = exp(-dot(vP - uHot, vP - uHot) * .16);
    float r = .05 + .06 * uAll + hot * .3;
    float aa = fwidth(d) * 1.2;
    float a = smoothstep(r + aa, r - aa, d);
    float fade = 1. - smoothstep(7., 17. + uAll * 14., length(vP - uCam));
    gl_FragColor = vec4(mix(vec3(.55, .53, .49), vec3(.867, .6, .2), clamp(hot * 1.6, 0., 1.)), a * fade * (.26 + hot * .7));
  }`;

const beamFrag = /* glsl */`
  varying vec3 vPos; uniform float uOn;
  void main(){ float k = clamp(vPos.x / 5., 0., 1.); gl_FragColor = vec4(1., .74, .36, pow(1. - k, 1.8) * .42 * uOn); }`;

export function initFlow(canvas) {
  const dir = LANG === 'ar' ? -1 : 1;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 720 ? 1.75 : 2));
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 120);
  scene.add(new THREE.AmbientLight(0xffffff, .35));
  const key = new THREE.DirectionalLight(0xfff0d8, 1.0); key.position.set(-3 * dir, 6, 7); scene.add(key);
  const hot = new THREE.PointLight(0xffb45a, 4, 7, 1.6); scene.add(hot);

  const inkM = new THREE.MeshPhysicalMaterial({ color: INK, metalness: .4, roughness: .38, clearcoat: 1, clearcoatRoughness: .25, envMapIntensity: .8 });
  const amberM = new THREE.MeshPhysicalMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: .16, roughness: .45, envMapIntensity: .5, clearcoat: 1 });
  const paperM = new THREE.MeshStandardMaterial({ color: 0xF2ECDF, roughness: .85, envMapIntensity: .35 });
  const printM = map => new THREE.MeshStandardMaterial({ map, roughness: .8, envMapIntensity: .3, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .16 });
  const block = (w, h, d, m, r = .05) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
  /** A thick card with a printed front. */
  const card = (w, h, map, m = paperM, d = .1, inset = 0) => {
    const o = new THREE.Group(); o.add(block(w, h, d, m, Math.min(.05, d / 2)));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - inset * 2, h - inset * 2), printM(map)); p.position.z = d / 2 + .003; o.add(p);
    return o;
  };

  /* ---- the five stops ---- */
  const stops = Z.map((z, i) => {
    const o = new THREE.Group(); o.position.set(dir * i * GAP, 0, z);
    const plinth = block(2.5, .22, 1.5, inkM, .06); plinth.position.y = .11;
    const edge = block(2.5, .05, .06, amberM, .02); edge.position.set(0, .12, .76); o.add(plinth, edge);
    const body = new THREE.Group(); body.position.y = .22; o.add(body);
    scene.add(o);
    return { o, body, parts: [] };
  });
  /** Part of a stop that pops in when the message arrives. */
  const part = (i, m, x, y, z, ry = 0, rz = 0, delay = 0) => { m.position.set(x * dir, y, z); m.rotation.set(0, ry * dir, rz * dir); stops[i].body.add(m); stops[i].parts.push({ m, y, delay }); return m; };

  part(0, card(1.16, 2.1, screenIn(), inkM, .16, .06), 0, 1.08, 0, .16, -.03);

  // the AI is the lighthouse of the brand: ink tower, amber lamp, a beam that reads the message
  const tower = new THREE.Group();
  [[.62, .5, .62], [.52, .46, .52], [.43, .42, .43], [.35, .38, .35]].reduce((y, [r0, h], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0 * .88, r0, h, 40), i % 2 ? paperM : inkM); m.position.y = y + h / 2; tower.add(m); return y + h;
  }, 0);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .08, 40), inkM); deck.position.y = 1.8; tower.add(deck);
  const lamp = block(.42, .42, .42, new THREE.MeshPhysicalMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: .4, roughness: .45, envMapIntensity: .4 }), .04); lamp.position.y = 2.06; tower.add(lamp);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.42, .34, 40), inkM); roof.position.y = 2.46; tower.add(roof);
  const beams = new THREE.Group(); beams.position.y = 2.06; tower.add(beams);
  const beamU = { uOn: { value: 0 } };
  const beamGeo = new THREE.CylinderGeometry(.06, .85, 5, 40, 1, true).rotateZ(Math.PI / 2).translate(2.5, 0, 0);
  const beamMat = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: beamFrag, uniforms: beamU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  [0, Math.PI].forEach(a => { const b = new THREE.Mesh(beamGeo, beamMat); b.rotation.y = a; beams.add(b); });
  part(1, tower, 0, 0, 0);

  // your data: a cabinet of drawers with today's sheet standing on it
  const drawers = [0, 1, 2].map(k => {
    const d = new THREE.Group(); d.add(block(1.9, .3, 1.0, k === 1 ? paperM : inkM, .04));
    const pull = block(.4, .06, .06, amberM, .02); pull.position.z = .52; d.add(pull);
    return part(2, d, 0, .16 + k * .33, -.05, 0, 0, k * .1);
  });
  part(2, card(1.56, 1.02, sheet(), paperM, .08), 0, 1.6, .1, -.08, .02, .32);

  part(3, card(1.02, 1.36, invoice(), paperM, .05), -.62, .74, .12, .22, .04);
  part(3, card(1.08, 1.08, calendar(), paperM, .08), .58, .98, -.12, -.2, -.04, .2);
  const stamp = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .09, 40).rotateX(Math.PI / 2), amberM);
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(.34, .34), new THREE.MeshBasicMaterial({ transparent: true, map: face(128, 128, g => check(g, 30, 66, 68, INKS, 18)) })); tick.position.z = .05;
  stamp.add(disc, tick); part(3, stamp, -.2, 1.42, .34, 0, 0, .42);

  part(4, card(1.16, 2.1, screenOut(), inkM, .16, .06), -.42, 1.08, 0, .16, .02);
  part(4, card(1.24, .62, teamNote(), amberM, .08, .03), .78, 1.5, .2, -.22, .05, .4);

  /* ---- the line of light ---- */
  const pts = [-1, 0, 1, 2, 3, 4, 5].map(i => new THREE.Vector3(dir * i * GAP, .3, (Z[i] ?? 0) + 1.25));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5);
  curve.getUtoTmapping = u => u; // same parameter for the tube, the message and the stops
  const at = idx => curve.getPoint(clamp((idx + 1) / 6));
  const SEG = 360, RAD = 8;
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, .035, RAD), new THREE.MeshStandardMaterial({ color: 0x4a443b, roughness: .7 })));
  const litGeo = new THREE.TubeGeometry(curve, SEG, .05, RAD);
  scene.add(new THREE.Mesh(litGeo, new THREE.MeshBasicMaterial({ color: 0xF4B45A })));

  // small signals keep running along the finished part of the line
  const RUN = 16, runners = new THREE.InstancedMesh(new THREE.BoxGeometry(.11, .11, .11), new THREE.MeshBasicMaterial({ color: 0xFFE2B0 }), RUN);
  runners.frustumCulled = false; scene.add(runners);

  const msg = block(.42, .29, .3, amberM.clone(), .03); msg.material.emissiveIntensity = .4; scene.add(msg);
  const glowTex = face(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,215,140,.9)'); r.addColorStop(.3, 'rgba(221,153,51,.4)'); r.addColorStop(1, 'rgba(221,153,51,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.setScalar(1.9); scene.add(glow);

  const floorU = { uHot: { value: new THREE.Vector2() }, uCam: { value: new THREE.Vector2() }, uAll: { value: 0 } };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(110, 80).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: floorVert, fragmentShader: floorFrag, uniforms: floorU, transparent: true, depthWrite: false }));
  floor.position.x = dir * 8; scene.add(floor);

  /* ---- layout: the captions own one side (desktop) or the bottom (phones), the scene gets the rest ---- */
  let narrow = false;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    narrow = w <= 1024;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow ? camera.setViewOffset(w, h, 0, h * .17, w, h) : camera.setViewOffset(w, h, -dir * w * .17, 0, w, h);
    camera.updateProjectionMatrix();
  }
  layout();
  const ro = new ResizeObserver(() => { layout(); if (!running) draw(0); }); ro.observe(canvas);

  const state = { target: 0, p: 0, mx: 0, my: 0, tx: 0, ty: 0 };
  const onMove = e => { state.tx = e.clientX / innerWidth - .5; state.ty = e.clientY / innerHeight - .5; };
  addEventListener('pointermove', onMove, { passive: true });

  const look = new THREE.Vector3(), eye = new THREE.Vector3(), farLook = new THREE.Vector3(), farEye = new THREE.Vector3(), M = new THREE.Matrix4();
  function draw(time) {
    state.mx += (state.tx - state.mx) * .05; state.my += (state.ty - state.my) * .05;
    // scroll: five equal stops (first half travels, second half stays), then the camera pulls back to the whole line
    const P = state.p * (STOPS + 1), i = Math.min(STOPS - 1, Math.floor(P)), f = P >= STOPS ? 1 : P - i;
    const idx = i - 1 + smooth(f / .5) + (P >= STOPS ? smooth(P - STOPS) * .8 : 0), all = smooth((P - STOPS + .1) / .7);

    const pos = at(idx);
    msg.position.copy(pos); msg.position.y += .24 + Math.sin(time * 2.2) * .03;
    msg.rotation.set(Math.sin(time * 1.3) * .12, time * .5, -dir * idx * Math.PI / 2 * .5);
    glow.position.copy(msg.position); glow.material.opacity = .75 + Math.sin(time * 4) * .12;
    hot.position.copy(msg.position); hot.position.y += .9; hot.position.z += .5;
    litGeo.setDrawRange(0, Math.floor(clamp((idx + 1) / 6) * SEG) * RAD * 6);
    for (let k = 0; k < RUN; k++) {
      const u = ((k / RUN + time * .035) % 1) * 6 - 1, on = u < idx - .06, q = at(u), s = on ? .6 + .4 * Math.sin(k * 9.1) ** 2 : 0;
      M.makeRotationY(time + k).scale(new THREE.Vector3(s, s, s)).setPosition(q.x, q.y + .02, q.z); runners.setMatrixAt(k, M);
    }
    runners.instanceMatrix.needsUpdate = true;

    stops.forEach((s, n) => {
      const near = idx - n + (n ? .42 : .9);
      s.parts.forEach(({ m, y, delay }) => {
        const v = clamp((near - delay * .5) / .42), k = Math.max(.0001, v <= 0 ? 0 : back(v));
        m.visible = v > 0; m.scale.setScalar(k); m.position.y = y * Math.min(1, k) + (n ? Math.sin(time * 1.1 + n) * .012 : 0);
      });
    });
    const reading = smooth((idx - .75) / .3);
    beamU.uOn.value = reading; beams.rotation.y = time * .9; lamp.material.emissiveIntensity = .25 + reading * (.35 + Math.sin(time * 5) * .1);
    const pull = smooth((idx - 1.8) / .35) * (1 - smooth((idx - 2.5) / .5) * .4); drawers[1].position.z = -.05 + pull * .42;

    // camera: beside the current stop, then high above the end of the line
    const c = clamp(idx, 0, STOPS - 1), a = Math.floor(c), z = Z[a] + ((Z[a + 1] ?? Z[a]) - Z[a]) * (c - a), x = dir * c * GAP;
    const dist = narrow ? (camera.aspect < .75 ? 11.8 : 8.6) : 7.6;
    look.set(x, 1.12, z + .2); eye.set(x + dir * 1.5 + state.mx * .9, 2.5 - state.my * .5, z + dist);
    farLook.set(dir * (narrow ? 9.6 : 11.6), narrow ? .2 : .7, 0);
    narrow ? farEye.set(dir * (camera.aspect < .75 ? 40 : 33), 16, camera.aspect < .75 ? 11 : 17) : farEye.set(dir * 27 + state.mx * 1.5, 12 - state.my, 25);
    look.lerp(farLook, all); eye.lerp(farEye, all);
    camera.position.copy(eye); camera.lookAt(look);
    floorU.uHot.value.set(pos.x, pos.z); floorU.uCam.value.set(look.x, look.z); floorU.uAll.value = all;
    renderer.render(scene, camera);
  }

  let raf = 0, running = false, last = 0, clock = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    state.p += (state.target - state.p) * (1 - Math.exp(-dt * 9));
    draw(clock);
  };
  return {
    setProgress(v) { state.target = v; },
    /** One still picture of the finished line (reduced motion). */
    still() { state.p = state.target = 1; draw(1.2); },
    play(on) { if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); },
  };
}
