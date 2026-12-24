/* Project and Built by Jaycee */
import * as THREE from 'three';

// The picture that sits inside the gift. Swap the file to change the surprise.
const GIFT_IMAGE = './assets/gift.png';

const body = document.body;
const canvas = document.getElementById('scene');
const startBtn = document.getElementById('start');
const againBtn = document.getElementById('again');

/* ------------------------------------------------------------------ */
/* renderer, scene, camera                                             */
/* ------------------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();

const FOV = 40;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
const camTarget = new THREE.Vector3(0, 1.3, 0);
let camDist = 10;

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // keep the opened picture inside the frame on tall phone screens
  const halfWidthNeeded = 2.4;
  camDist = Math.max(10, halfWidthNeeded / (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect));
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a3660, 1.15));

const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
sun.position.set(4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -6;
sun.shadow.camera.right = 6;
sun.shadow.camera.top = 8;
sun.shadow.camera.bottom = -6;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 40;
sun.shadow.bias = -0.0006;
sun.shadow.radius = 4;
scene.add(sun);

const rim = new THREE.DirectionalLight(0x7fa8ff, 0.9);
rim.position.set(-5, 4, -6);
scene.add(rim);

/* ------------------------------------------------------------------ */
/* small canvas textures                                               */
/* ------------------------------------------------------------------ */

function canvasTexture(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function radialTexture(stops) {
  return canvasTexture(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

const paperTexture = canvasTexture(256, (ctx, s) => {
  ctx.fillStyle = '#c9161d';
  ctx.fillRect(0, 0, s, s);
  // scattered snow dots and little stars
  const cell = s / 4;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = i * cell + cell / 2;
      const y = j * cell + cell / 2;
      if ((i + j) % 2 === 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * 13, y - Math.sin(a) * 13);
          ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
});

/* ------------------------------------------------------------------ */
/* snowy ground                                                        */
/* ------------------------------------------------------------------ */

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(9, 64),
  new THREE.MeshStandardMaterial({
    map: radialTexture([[0, 'rgba(255,255,255,0.95)'], [0.45, 'rgba(225,236,255,0.6)'], [1, 'rgba(200,220,255,0)']]),
    transparent: true,
    depthWrite: false,
    roughness: 1,
  })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
ground.renderOrder = -1;
scene.add(ground);

/* ------------------------------------------------------------------ */
/* the gift                                                            */
/* ------------------------------------------------------------------ */

const BOX = 2;      // width and depth
const BOX_H = 1.6;  // wall height
const WALL = 0.06;
const REST_ROTATION = 0.5;
const DROP_HEIGHT = 13;

const paperMat = new THREE.MeshStandardMaterial({ map: paperTexture, roughness: 0.55 });
const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xffcb45, roughness: 0.38, emissive: 0x4a3000 });

const gift = new THREE.Group();
gift.visible = false;
scene.add(gift);

function addBox(parent, mat, w, h, d, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// open-topped box: a floor and four walls, so the inside is real once the lid is off
const half = BOX / 2 - WALL / 2;
addBox(gift, paperMat, BOX, WALL, BOX, 0, WALL / 2, 0);
addBox(gift, paperMat, BOX, BOX_H, WALL, 0, BOX_H / 2, half);
addBox(gift, paperMat, BOX, BOX_H, WALL, 0, BOX_H / 2, -half);
addBox(gift, paperMat, WALL, BOX_H, BOX - WALL * 2, half, BOX_H / 2, 0);
addBox(gift, paperMat, WALL, BOX_H, BOX - WALL * 2, -half, BOX_H / 2, 0);

// ribbon bands on the outside of each wall
const band = 0.4;
const out = BOX / 2 + 0.011;
addBox(gift, ribbonMat, band, BOX_H, 0.02, 0, BOX_H / 2, out);
addBox(gift, ribbonMat, band, BOX_H, 0.02, 0, BOX_H / 2, -out);
addBox(gift, ribbonMat, 0.02, BOX_H, band, out, BOX_H / 2, 0);
addBox(gift, ribbonMat, 0.02, BOX_H, band, -out, BOX_H / 2, 0);

// lid with crossed ribbon and a bow
const lid = new THREE.Group();
lid.position.y = BOX_H;
gift.add(lid);

// lid sides are plain so the pattern is not stretched over the short faces
const lidSideMat = new THREE.MeshStandardMaterial({ color: 0xb31219, roughness: 0.55 });
addBox(lid, [lidSideMat, lidSideMat, paperMat, paperMat, lidSideMat, lidSideMat], BOX + 0.16, 0.4, BOX + 0.16, 0, 0.1, 0);
addBox(lid, ribbonMat, band, 0.42, BOX + 0.2, 0, 0.1, 0);
addBox(lid, ribbonMat, BOX + 0.2, 0.42, band, 0, 0.1, 0);

// bow: four flat ribbon loops fanned out around a knot
function bowLoop(angleY, side) {
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 10, 36), ribbonMat);
  loop.rotation.x = Math.PI / 2;      // lay the ring flat
  loop.scale.set(1.35, 0.6, 4.6);     // long loop, ribbon-wide band
  loop.position.x = side * 0.37;
  loop.castShadow = true;
  const tilt = new THREE.Group();
  tilt.position.y = 0.47;
  tilt.rotation.z = side * 0.4;       // outer end lifts up
  tilt.add(loop);
  const pivot = new THREE.Group();
  pivot.rotation.y = angleY;
  pivot.add(tilt);
  lid.add(pivot);
}
bowLoop(Math.PI / 4, 1);
bowLoop(Math.PI / 4, -1);
bowLoop(-Math.PI / 4, 1);
bowLoop(-Math.PI / 4, -1);

const knot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), ribbonMat);
knot.position.y = 0.47;
knot.castShadow = true;
lid.add(knot);

// warm light and glow that pour out of the box when it opens
const innerLight = new THREE.PointLight(0xffd27a, 0, 14, 2);
innerLight.position.set(0, 1.1, 0);
gift.add(innerLight);

const glow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: radialTexture([[0, 'rgba(255,236,170,1)'], [0.35, 'rgba(255,196,90,0.5)'], [1, 'rgba(255,170,60,0)']]),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0,
  })
);
glow.position.set(0, BOX_H, 0);
glow.scale.setScalar(5.5);
gift.add(glow);

/* ------------------------------------------------------------------ */
/* the picture inside                                                  */
/* ------------------------------------------------------------------ */

const PHOTO_MAX = 3.2;   // longest side, world units
const PHOTO_BORDER = 0.12;
const PHOTO_REST = new THREE.Vector3(0, 3.55, 0.7);

const photo = new THREE.Group();
photo.visible = false;
scene.add(photo);

const photoFrame = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 0.06),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, emissive: 0x6a6a6a })
);
photoFrame.castShadow = true;
photo.add(photoFrame);

const photoImage = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
photoImage.position.z = 0.032;
photo.add(photoImage);

function sizePhoto(aspect) {
  const w = aspect >= 1 ? PHOTO_MAX : PHOTO_MAX * aspect;
  const h = aspect >= 1 ? PHOTO_MAX / aspect : PHOTO_MAX;
  photoImage.scale.set(w, h, 1);
  photoFrame.scale.set(w + PHOTO_BORDER * 2, h + PHOTO_BORDER * 2, 1);
}
sizePhoto(1);

new THREE.TextureLoader().load(GIFT_IMAGE, (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  photoImage.material.map = tex;
  photoImage.material.needsUpdate = true;
  sizePhoto(tex.image.width / tex.image.height);
});

/* ------------------------------------------------------------------ */
/* confetti                                                            */
/* ------------------------------------------------------------------ */

const CONFETTI = 200;
const confetti = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(0.17, 0.1),
  new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
  CONFETTI
);
confetti.frustumCulled = false;
confetti.visible = false;
scene.add(confetti);

const confettiColors = [0xff4d4d, 0xffd24d, 0x4dd17a, 0x5aa9ff, 0xffffff, 0xff8ad1];
const bits = Array.from({ length: CONFETTI }, (_, i) => {
  confetti.setColorAt(i, new THREE.Color(confettiColors[i % confettiColors.length]));
  return { pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Euler(), spin: new THREE.Vector3() };
});
const dummy = new THREE.Object3D();

function burstConfetti() {
  for (const b of bits) {
    b.pos.set((Math.random() - 0.5) * 1.2, BOX_H, (Math.random() - 0.5) * 1.2);
    const a = Math.random() * Math.PI * 2;
    const r = 1 + Math.random() * 4.2;
    b.vel.set(Math.cos(a) * r, 7 + Math.random() * 8, Math.sin(a) * r);
    b.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    b.spin.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
  }
  confetti.visible = true;
}

function updateConfetti(dt) {
  if (!confetti.visible) return;
  let alive = 0;
  const drag = Math.exp(-1.3 * dt);
  bits.forEach((b, i) => {
    b.vel.y -= 13 * dt;
    b.vel.x *= drag;
    b.vel.z *= drag;
    if (b.vel.y < -2.4) b.vel.y = -2.4; // flutter down instead of dropping like stones
    b.pos.addScaledVector(b.vel, dt);
    b.rot.x += b.spin.x * dt;
    b.rot.y += b.spin.y * dt;
    b.rot.z += b.spin.z * dt;
    const visible = b.pos.y > -1.5;
    if (visible) alive++;
    dummy.position.copy(b.pos);
    dummy.rotation.copy(b.rot);
    dummy.scale.setScalar(visible ? 1 : 0);
    dummy.updateMatrix();
    confetti.setMatrixAt(i, dummy.matrix);
  });
  confetti.instanceMatrix.needsUpdate = true;
  if (!alive) confetti.visible = false;
}

/* ------------------------------------------------------------------ */
/* falling snow                                                        */
/* ------------------------------------------------------------------ */

const SNOW = 800;
const snowPos = new Float32Array(SNOW * 3);
const snowData = [];
for (let i = 0; i < SNOW; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 34;
  snowPos[i * 3 + 1] = Math.random() * 18 - 1;
  snowPos[i * 3 + 2] = Math.random() * 20 - 15;
  snowData.push({ speed: 0.6 + Math.random() * 1.3, phase: Math.random() * Math.PI * 2 });
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    map: radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]),
    size: 0.17,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  })
);
snow.frustumCulled = false;
scene.add(snow);

function updateSnow(dt, time) {
  for (let i = 0; i < SNOW; i++) {
    const d = snowData[i];
    snowPos[i * 3] += Math.sin(time * 0.8 + d.phase) * 0.35 * dt;
    snowPos[i * 3 + 1] -= d.speed * dt;
    if (snowPos[i * 3 + 1] < -1) snowPos[i * 3 + 1] = 17;
  }
  snowGeo.attributes.position.needsUpdate = true;
}

/* ------------------------------------------------------------------ */
/* tiny tween helper                                                   */
/* ------------------------------------------------------------------ */

const tweens = [];
const ease = {
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
};

function tween({ dur, delay = 0, update, done }) {
  tweens.push({ t: -delay, dur, update, done });
}

function runTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    if (tw.t < 0) continue;
    const p = Math.min(tw.t / tw.dur, 1);
    tw.update(p);
    if (p >= 1) {
      tweens.splice(i, 1);
      if (tw.done) tw.done();
    }
  }
}

/* ------------------------------------------------------------------ */
/* flow: intro -> dropping -> idle -> opening -> open                  */
/* ------------------------------------------------------------------ */

let state = 'intro';
let vy = 0;          // fall speed
let squash = 0;      // squash-and-stretch spring
let squashV = 0;
let idleTime = 0;
let hovered = false;
let hoverScale = 1;

function startDrop() {
  tweens.length = 0;
  body.classList.add('started');
  body.classList.remove('landed', 'opened');

  lid.visible = true;
  lid.position.set(0, BOX_H, 0);
  lid.rotation.set(0, 0, 0);
  glow.material.opacity = 0;
  innerLight.intensity = 0;
  photo.visible = false;
  confetti.visible = false;

  const fromY = camTarget.y;
  tween({ dur: 0.8, update: (p) => { camTarget.y = THREE.MathUtils.lerp(fromY, 1.3, ease.inOut(p)); } });

  gift.visible = true;
  gift.position.set(0, DROP_HEIGHT, 0);
  vy = 0;
  squash = 0;
  squashV = 0;
  state = 'dropping';
}

function updateDrop(dt) {
  vy -= 38 * dt;
  gift.position.y += vy * dt;
  if (gift.position.y <= 0) {
    gift.position.y = 0;
    const impact = Math.abs(vy);
    squashV += Math.min(impact, 24) * 0.12;
    if (impact < 2.2) {
      vy = 0;
      state = 'idle';
      idleTime = 0;
      body.classList.add('landed');
    } else {
      vy = impact * 0.36;
    }
  }
  // tumble on the way down, square up as it settles
  const k = gift.position.y / DROP_HEIGHT;
  gift.rotation.y = REST_ROTATION + k * Math.PI * 1.5;
  gift.rotation.z = k * 0.45;
}

function updateIdle(dt) {
  // every couple of seconds the gift gives a little shake to ask for a tap
  idleTime += dt;
  const cycle = idleTime % 2.6;
  const p = cycle / 0.6;
  if (idleTime > 1 && p < 1) {
    gift.rotation.z = Math.sin(p * Math.PI * 6) * 0.06 * (1 - p);
    gift.position.y = Math.abs(Math.sin(p * Math.PI * 2)) * 0.12 * (1 - p);
  } else {
    gift.rotation.z = 0;
    gift.position.y = 0;
  }
}

function openGift() {
  if (state !== 'idle') return;
  state = 'opening';
  hovered = false;
  canvas.style.cursor = '';
  body.classList.remove('landed');
  gift.rotation.z = 0;
  gift.position.y = 0;
  squashV += 2.4;

  // lid pops off and spins away
  tween({
    dur: 1.0,
    delay: 0.12,
    update: (p) => {
      const e = ease.outQuad(p);
      lid.position.set(e * 2.5, BOX_H + e * 16, e * -1.5);
      lid.rotation.set(p * 4.5, 0, p * 1.6);
    },
    done: () => { lid.visible = false; },
  });

  // light spills out
  tween({
    dur: 0.5,
    delay: 0.12,
    update: (p) => {
      glow.material.opacity = p * 0.9;
      innerLight.intensity = p * 16;
    },
    done: () => {
      tween({ dur: 1.6, update: (p) => { glow.material.opacity = 0.9 - p * 0.4; } });
    },
  });

  // the picture rises out of the box, spinning up to face the camera
  tween({
    dur: 1.5,
    delay: 0.3,
    update: (p) => {
      photo.visible = true;
      const e = ease.outCubic(p);
      photo.position.set(0, THREE.MathUtils.lerp(0.9, PHOTO_REST.y, ease.outBack(p)), PHOTO_REST.z * e);
      photo.scale.setScalar(THREE.MathUtils.lerp(0.15, 1, e));
      photo.rotation.set(0, (1 - e) * -Math.PI * 2, 0);
    },
    done: () => {
      state = 'open';
      idleTime = 0;
      body.classList.add('opened');
    },
  });

  tween({ dur: 0.01, delay: 0.3, update: () => {}, done: burstConfetti });

  tween({ dur: 1.5, delay: 0.2, update: (p) => { camTarget.y = THREE.MathUtils.lerp(1.3, 2.62, ease.inOut(p)); } });
}

function updateOpen(dt) {
  idleTime += dt;
  photo.position.y = PHOTO_REST.y + Math.sin(idleTime * 1.4) * 0.08;
  photo.rotation.y = Math.sin(idleTime * 0.8) * 0.14;
  photo.rotation.x = Math.sin(idleTime * 1.1) * 0.03;
}

/* ------------------------------------------------------------------ */
/* input                                                               */
/* ------------------------------------------------------------------ */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function pointerHitsGift(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(gift, true).some((hit) => hit.object.isMesh);
}

startBtn.addEventListener('click', () => {
  if (state !== 'intro') return;
  startBtn.disabled = true;
  startDrop();
});

againBtn.addEventListener('click', () => {
  if (state === 'open') startDrop();
});

canvas.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return;
  hovered = state === 'idle' && pointerHitsGift(event);
  canvas.style.cursor = hovered ? 'pointer' : '';
});

canvas.addEventListener('click', (event) => {
  if (state === 'idle' && pointerHitsGift(event)) openGift();
});

window.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLButtonElement) return;
  if (state === 'idle' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    openGift();
  }
});

/* ------------------------------------------------------------------ */
/* frame loop                                                          */
/* ------------------------------------------------------------------ */

let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const time = now / 1000;

  runTweens(dt);
  if (state === 'dropping') updateDrop(dt);
  else if (state === 'idle') updateIdle(dt);
  else if (state === 'open') updateOpen(dt);

  // squash-and-stretch spring, plus a small swell on hover
  squashV += (-260 * squash - 14 * squashV) * dt;
  squash += squashV * dt;
  hoverScale += ((hovered ? 1.06 : 1) - hoverScale) * Math.min(1, dt * 12);
  gift.scale.set(hoverScale * (1 + squash * 0.6), hoverScale * (1 - squash), hoverScale * (1 + squash * 0.6));

  updateConfetti(dt);
  updateSnow(dt, time);

  camera.position.set(0, camTarget.y + camDist * 0.18, camDist);
  camera.lookAt(camTarget);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

console.info('Project and Built by Jaycee');
