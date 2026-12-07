/**
 * Station 8 · Realistic Museum / Museo Real: "real" as in a realistic simulation, not royalty
 * (gallery of art and natural history).
 *
 * Components:
 *  - royal-museum-hall : procedural classical museum architecture (inlaid marble
 *                        floor, crimson runner, wainscoting, Venetian burgundy
 *                        walls, engaged fluted pilasters, apse niche, coffered
 *                        skylight, brass stanchions with velvet ropes, benches).
 *                        Heavy repeated parts use InstancedMesh and the hall is
 *                        cached so re-entering the room is instant.
 *  - museum-painting   : ornate 3D gilded frame + brass picture light + clickable
 *                        canvas artwork.
 *  - museum-plaque     : clickable brass/obsidian museum plaque (wall or lectern)
 *                        that opens a detailed curatorial modal (2D on desktop,
 *                        3D popup fallback in VR/AR).
 */
import { ROYAL_CATALOG_ORDER, ROYAL_UI, getRoyalItem } from '../content/royal-catalog.js';
import { getLang, setLang } from '../core/i18n.js';
import { FONT_UI } from '../config.js';
import { makeCanvasTexture, roundRectPath } from '../lib/canvas.js';
import { MuseumLog, houseLightsOn } from '../core/feedback.js';

/* ───────────────────── Cached PBR Texture Loader ───────────────────── */
const TEX_LOADER = new THREE.TextureLoader();
const TEX_CACHE = {};

function loadPbrTex(file, repeatX, repeatY, srgb = true) {
  const key = `${file}:${repeatX}:${repeatY}:${srgb}`;
  if (!TEX_CACHE[key]) {
    const tex = TEX_LOADER.load(`assets/textures/${file}`);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    TEX_CACHE[key] = tex;
  }
  return TEX_CACHE[key];
}

function pbrMat(prefix, { rx = 1, ry = 1, color = '#ffffff', roughness = 0.8, metalness = 0.04, normalScale = 0.9, diffFile, norFile, roughFile } = {}) {
  const opts = {
    color,
    roughness,
    metalness,
    map: loadPbrTex(diffFile || `${prefix}_diff.jpg`, rx, ry, true)
  };
  const nf = norFile !== undefined ? norFile : `${prefix}_nor.jpg`;
  if (nf) {
    opts.normalMap = loadPbrTex(nf, rx, ry, false);
    opts.normalScale = new THREE.Vector2(normalScale, normalScale);
  }
  const rf = roughFile !== undefined ? roughFile : `${prefix}_rough.jpg`;
  if (rf) {
    opts.roughnessMap = loadPbrTex(rf, rx, ry, false);
  }
  return new THREE.MeshStandardMaterial(opts);
}

/* ───────────────────── InstancedMesh Helper ───────────────────── */
function makeInstanced(geometry, material, matrices, { cast = false, receive = true } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

const mat4At = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  return m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
};

/* ───────────────────── 1. MUSEUM HALL ───────────────────── */
let HALL_CACHE = null;
let HALL_SIGN = null;

function paintHallSign(lang = getLang()) {
  if (!HALL_SIGN) return;
  const ui = ROYAL_UI[lang] || ROYAL_UI.en;
  const sc = HALL_SIGN.canvas.getContext('2d');
  sc.clearRect(0, 0, 1024, 192);
  sc.fillStyle = '#241a18';
  sc.fillRect(0, 0, 1024, 192);
  sc.strokeStyle = '#d4af37';
  sc.lineWidth = 8;
  sc.strokeRect(10, 10, 1004, 172);
  sc.strokeStyle = 'rgba(212,175,55,0.45)';
  sc.lineWidth = 2;
  sc.strokeRect(20, 20, 984, 152);
  sc.fillStyle = '#f3d98b';
  sc.textAlign = 'center';
  sc.font = `700 54px Georgia, "Times New Roman", serif`;
  sc.fillText(ui.hallTitle, 512, 92);
  sc.fillStyle = '#d8ccb8';
  sc.font = `500 28px ${FONT_UI}`;
  sc.fillText(ui.hallSubtitle, 512, 142);
  HALL_SIGN.texture.needsUpdate = true;
}

window.addEventListener('museum-lang-changed', e => paintHallSign(e.detail.lang));

AFRAME.registerComponent('royal-museum-hall', {
  init() {
    if (!HALL_CACHE) HALL_CACHE = this.buildHall();
    else {
      Object.values(TEX_CACHE).forEach(t => { t.needsUpdate = true; });
      paintHallSign();
    }
    this.el.setObject3D('hall', HALL_CACHE);

    // A dark hall: dim the flat global scene lights and the environment reflections
    // (they light everything evenly) while inside the Realistic Museum, so the skylight
    // cone and each exhibit's own spotlight do the lighting.
    // The B key (house-lights event) turns the hall's lights fully on to look around.
    this.syncGlobalLights = e => {
      const idx = e?.detail?.index ?? this.el.sceneEl.systems.museum?.current;
      const inRoyal = idx === 7 && !this.el.sceneEl.is('ar-mode');
      const dark = inRoyal && !houseLightsOn();
      const hemi = document.getElementById('globalHemiLight');
      const amb = document.getElementById('globalAmbientLight');
      hemi?.setAttribute('animation__royaldim', {
        property: 'light.intensity', to: dark ? 0.05 : 1.2, dur: 600, easing: 'easeInOutQuad'
      }, true);
      amb?.setAttribute('animation__royaldim', {
        property: 'light.intensity', to: dark ? 0.006 : 0.3, dur: 600, easing: 'easeInOutQuad'
      }, true);
      this.envTarget = dark ? 0.15 : 1;
      // The other rooms' lights are ~200 m away and light nothing here, but every light is
      // evaluated in every pixel: switch them off while in this room (back on when leaving).
      if (this.corridorHidden !== inRoyal) {
        this.corridorHidden = inRoyal;
        this.el.sceneEl.querySelectorAll('[light]').forEach(el => {
          if (el.closest('#st7') || el.id === 'globalHemiLight' || el.id === 'globalAmbientLight') return;
          el.object3D.visible = !inRoyal;
        });
      }
    };
    this.envTarget = 1;
    this.el.sceneEl.addEventListener('station-changed', this.syncGlobalLights);
    this.el.sceneEl.addEventListener('house-lights', this.syncGlobalLights);
    this.syncGlobalLights();
  },

  /** Environment reflections fade together with the global lights */
  tick(t, dt) {
    const scene = this.el.sceneEl.object3D;
    const current = scene.environmentIntensity ?? 1;
    if (Math.abs(current - this.envTarget) < 0.005) { scene.environmentIntensity = this.envTarget; return; }
    scene.environmentIntensity = current + (this.envTarget - current) * Math.min(1, dt / 220);
  },

  remove() {
    this.el.sceneEl.removeEventListener('station-changed', this.syncGlobalLights);
    this.el.sceneEl.removeEventListener('house-lights', this.syncGlobalLights);
    document.getElementById('globalHemiLight')?.setAttribute('light', 'intensity', 1.2);
    document.getElementById('globalAmbientLight')?.setAttribute('light', 'intensity', 0.3);
    this.el.sceneEl.object3D.environmentIntensity = 1;
    if (this.corridorHidden) this.el.sceneEl.querySelectorAll('[light]').forEach(el => { if (!el.closest('#st7')) el.object3D.visible = true; });
    this.el.removeObject3D('hall');
  },

  buildHall() {
    const g = new THREE.Group();
    const W = 20, D = 20, H = 7.6;
    const hw = W / 2, hd = D / 2;

    // Realistic Poly Haven CC0 + ornate Baroque PBR materials (Diffuse + Normal + Roughness)
    // Darker tint and less sheen: the floor stays in the dim hall instead of glowing under the skylight
    const floorMat = pbrMat('floor', { rx: 5, ry: 5, color: '#8f877c', roughness: 0.82, metalness: 0.04, normalScale: 0.9 });
    const wallMat = pbrMat('royal_damask', { rx: 6, ry: 2, color: '#ffffff', roughness: 0.9, metalness: 0.08, normalScale: 1.15 });
    const apseWallMat = pbrMat('royal_damask', { rx: 1.6, ry: 1.8, color: '#6b3a40', roughness: 0.92, metalness: 0.06, normalScale: 1.05 });
    const dadoMat = pbrMat('marble', { rx: 6, ry: 0.55, color: '#ede3d1', roughness: 0.64, metalness: 0.04, normalScale: 0.85 });
    const stoneMat = pbrMat('marble', { rx: 1.5, ry: 1.5, color: '#f0e7d6', roughness: 0.6, metalness: 0.04, normalScale: 0.85 });
    const columnMat = pbrMat('column', { rx: 1, ry: 1, color: '#f2eadc', roughness: 0.56, metalness: 0.04, normalScale: 1.45, roughFile: 'marble_rough.jpg' });
    const trimMat = pbrMat('plaster', { rx: 4, ry: 0.5, color: '#e6dcc8', roughness: 0.68, metalness: 0.03, normalScale: 0.65 });
    const ceilingMat = pbrMat('plaster', { rx: 4, ry: 4, color: '#dfd4c0', roughness: 0.86, metalness: 0.02, normalScale: 0.95 });
    const cofferRecessMat = pbrMat('ceiling_coffer', { rx: 1, ry: 1, color: '#ffffff', roughness: 0.7, metalness: 0.14, normalScale: 1.35, roughFile: 'plaster_rough.jpg' });
    // Tinted down: the velvet runner sits right under the skylight cone and must not glow in the dim hall
    const runnerMat = pbrMat('velvet', { rx: 1, ry: 4.5, color: '#6f625c', roughness: 0.97, metalness: 0.02, normalScale: 0.75, diffFile: 'royal_runner_diff.jpg' });
    const velvetMat = pbrMat('velvet', { rx: 4, ry: 1, color: '#8c172a', roughness: 0.92, metalness: 0.0, normalScale: 0.8 });
    const darkMarbleMat = pbrMat('marble', { rx: 2, ry: 1, color: '#2b2522', roughness: 0.36, metalness: 0.14, normalScale: 0.65 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.52, metalness: 0.06 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#452017', roughness: 0.44, metalness: 0.05 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.26, metalness: 0.88 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: '#2d251e', roughness: 0.4, metalness: 0.76 });
    const skylightMat = new THREE.MeshBasicMaterial({ color: '#fff3db', toneMapped: false });

    const addBox = (w, h, d, x, y, z, mat, { cast = false, receive = true } = {}) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = receive;
      g.add(m);
      return m;
    };

    // --- Checkered Marble Floor + Velvet Carpet Runner ---
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    const runner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 13.4), runnerMat);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.008, 1.4);
    runner.receiveShadow = true;
    g.add(runner);

    // --- Four Gallery Walls (dark marble baseboard + ashlar stone wainscoting + Venetian plaster + cornice) ---
    const dadoH = 1.35;
    const upperH = H - dadoH - 0.85;
    const upperY = dadoH + upperH / 2;
    const corniceY = H - 0.425;

    // Left (-X) & Right (+X) walls
    for (const s of [-1, 1]) {
      const x = s * hw;
      addBox(0.24, 0.22, D, x - s * 0.06, 0.11, 0, darkMarbleMat);
      addBox(0.2, dadoH - 0.22, D, x - s * 0.04, 0.22 + (dadoH - 0.22) / 2, 0, dadoMat);
      addBox(0.3, 0.1, D, x - s * 0.09, dadoH + 0.05, 0, trimMat);
      addBox(0.18, upperH, D, x, upperY, 0, wallMat);
      addBox(0.34, 0.85, D, x - s * 0.11, corniceY, 0, trimMat);
      addBox(0.38, 0.07, D, x - s * 0.13, H - 0.85, 0, brassMat);
    }

    // North (-Z, behind Venus) & South (+Z, entrance wall)
    for (const s of [-1, 1]) {
      const z = s * hd;
      addBox(W, 0.22, 0.24, 0, 0.11, z - s * 0.06, darkMarbleMat);
      addBox(W, dadoH - 0.22, 0.2, 0, 0.22 + (dadoH - 0.22) / 2, z - s * 0.04, dadoMat);
      addBox(W, 0.1, 0.3, 0, dadoH + 0.05, z - s * 0.09, trimMat);
      addBox(W, upperH, 0.18, 0, upperY, z, wallMat);
      addBox(W, 0.85, 0.34, 0, corniceY, z - s * 0.11, trimMat);
      addBox(W, 0.07, 0.38, 0, H - 0.85, z - s * 0.13, brassMat);
    }

    // --- Grand Coffered Plaster Ceiling + Central Luminous Skylight ---
    const skyW = 9.4, skyD = 11.4;
    const sideW = (W - skyW) / 2;
    const endD = (D - skyD) / 2;
    addBox(sideW, 0.28, D, -(skyW + sideW) / 2, H - 0.14, 0, ceilingMat, { receive: false });
    addBox(sideW, 0.28, D, (skyW + sideW) / 2, H - 0.14, 0, ceilingMat, { receive: false });
    addBox(skyW, 0.28, endD, 0, H - 0.14, -(skyD + endD) / 2, ceilingMat, { receive: false });
    addBox(skyW, 0.28, endD, 0, H - 0.14, (skyD + endD) / 2, ceilingMat, { receive: false });

    // 3D Coffered Ceiling Beams & Gilded Trim Panels around the skylight perimeter (InstancedMesh)
    const cofferCenters = [];
    for (const cx of [-7.35, 7.35]) {
      for (const cz of [-7.4, -3.7, 0, 3.7, 7.4]) cofferCenters.push([cx, cz, 3.6, 2.8]);
    }
    for (const cz of [-7.85, 7.85]) {
      for (const cx of [-3.1, 0, 3.1]) cofferCenters.push([cx, cz, 2.5, 2.8]);
    }
    const cofferFrameMats = cofferCenters.map(([x, z, w, d]) => mat4At(x, H - 0.285, z, 0, 0, 0, w + 0.22, 1, d + 0.22));
    const cofferPanelMats = cofferCenters.map(([x, z, w, d]) => mat4At(x, H - 0.30, z, 0, 0, 0, w, 1, d));
    g.add(makeInstanced(new THREE.BoxGeometry(1, 0.04, 1), brassMat, cofferFrameMats, { cast: false, receive: false }));
    g.add(makeInstanced(new THREE.BoxGeometry(1, 0.05, 1), cofferRecessMat, cofferPanelMats, { cast: false, receive: false }));

    // Glowing frosted-glass museum skylight recessed above the ceiling curb
    const skyGlass = new THREE.Mesh(new THREE.PlaneGeometry(skyW, skyD), skylightMat);
    skyGlass.rotation.x = Math.PI / 2;
    skyGlass.position.set(0, H + 0.28, 0);
    g.add(skyGlass);

    // Stepped plaster & gold skylight curb + bronze architectural mullions (3x4 bay grid)
    addBox(skyW + 0.36, 0.52, 0.2, 0, H + 0.04, -skyD / 2, trimMat, { receive: false });
    addBox(skyW + 0.36, 0.52, 0.2, 0, H + 0.04, skyD / 2, trimMat, { receive: false });
    addBox(0.2, 0.52, skyD, -skyW / 2, H + 0.04, 0, trimMat, { receive: false });
    addBox(0.2, 0.52, skyD, skyW / 2, H + 0.04, 0, trimMat, { receive: false });
    addBox(skyW + 0.44, 0.06, 0.26, 0, H - 0.24, -skyD / 2, brassMat, { receive: false });
    addBox(skyW + 0.44, 0.06, 0.26, 0, H - 0.24, skyD / 2, brassMat, { receive: false });
    addBox(0.26, 0.06, skyD + 0.44, -skyW / 2, H - 0.24, 0, brassMat, { receive: false });
    addBox(0.26, 0.06, skyD + 0.44, skyW / 2, H - 0.24, 0, brassMat, { receive: false });

    for (const x of [-skyW / 6, skyW / 6]) {
      addBox(0.12, 0.16, skyD, x, H + 0.18, 0, bronzeMat, { receive: false });
    }
    for (const z of [-skyD / 4, 0, skyD / 4]) {
      addBox(skyW, 0.16, 0.12, 0, H + 0.18, z, bronzeMat, { receive: false });
    }

    // --- Classical Fluted Marble Columns (InstancedMesh: fluted shafts, stepped bases, torus rings, capitals) ---
    const colPositions = [
      // Left wall engaged pilasters framing paintings at z = -4.2 and z = +2.2
      [-9.58, -7.4], [-9.58, -1.0], [-9.58, 5.4],
      // Right wall engaged pilasters
      [9.58, -7.4], [9.58, -1.0], [9.58, 5.4],
      // North wall pilasters flanking the Venus de Milo apse
      [-4.2, -9.58], [4.2, -9.58],
      // Freestanding grand rotunda columns framing Venus & the entrance
      [-2.75, -8.35], [2.75, -8.35],
      [-2.6, 8.9], [2.6, 8.9]
    ];
    const shaftH = H - 1.6;
    const shaftY = 0.62 + shaftH / 2;
    g.add(makeInstanced(new THREE.CylinderGeometry(0.27, 0.32, shaftH, 24), columnMat,
      colPositions.map(([x, z]) => mat4At(x, shaftY, z)), { cast: false, receive: true }));
    // Dark marble sub-plinth + travertine base block + molded torus base collar
    g.add(makeInstanced(new THREE.BoxGeometry(0.92, 0.16, 0.92), darkMarbleMat,
      colPositions.map(([x, z]) => mat4At(x, 0.08, z)), { cast: false, receive: true }));
    g.add(makeInstanced(new THREE.BoxGeometry(0.82, 0.42, 0.82), stoneMat,
      colPositions.map(([x, z]) => mat4At(x, 0.37, z)), { cast: false, receive: true }));
    g.add(makeInstanced(new THREE.CylinderGeometry(0.35, 0.38, 0.1, 20), trimMat,
      colPositions.map(([x, z]) => mat4At(x, 0.62, z)), { cast: false, receive: true }));
    // Gilded neck ring + flared echinus + square abacus capital
    g.add(makeInstanced(new THREE.CylinderGeometry(0.33, 0.29, 0.09, 20), brassMat,
      colPositions.map(([x, z]) => mat4At(x, 0.62 + shaftH - 0.04, z)), { cast: false, receive: false }));
    g.add(makeInstanced(new THREE.CylinderGeometry(0.42, 0.29, 0.22, 20), trimMat,
      colPositions.map(([x, z]) => mat4At(x, 0.62 + shaftH + 0.1, z)), { cast: false, receive: false }));
    g.add(makeInstanced(new THREE.BoxGeometry(0.92, 0.16, 0.92), stoneMat,
      colPositions.map(([x, z]) => mat4At(x, 0.62 + shaftH + 0.27, z)), { cast: false, receive: false }));

    // --- Grand Apse Niche & Header Cartouche on North Wall (behind Venus de Milo) ---
    addBox(4.8, 5.2, 0.35, 0, 2.6, -9.68, apseWallMat);
    addBox(5.2, 0.24, 0.45, 0, 5.3, -9.6, stoneMat);
    addBox(5.0, 0.08, 0.48, 0, 5.15, -9.58, brassMat);

    // Engraved marble & gold gallery sign above the Venus apse (redraws live on language switch)
    const signC = document.createElement('canvas');
    signC.width = 1024; signC.height = 192;
    const signTex = makeCanvasTexture(signC);
    HALL_SIGN = { canvas: signC, texture: signTex };
    paintHallSign();
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 0.86),
      new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false })
    );
    signMesh.position.set(0, 6.02, -9.65);
    g.add(signMesh);

    // --- Grand Double Mahogany Entrance Doors on South Wall (z = +9.85) ---
    addBox(3.7, 4.7, 0.28, 0, 2.35, 9.76, trimMat);
    addBox(3.2, 4.35, 0.32, 0, 2.18, 9.72, woodMat);
    addBox(0.08, 4.35, 0.36, 0, 2.18, 9.69, bronzeMat);
    // Brass door handles
    addBox(0.06, 0.55, 0.08, -0.22, 1.3, 9.5, brassMat);
    addBox(0.06, 0.55, 0.08, 0.22, 1.3, 9.5, brassMat);
    // Pediment over entrance
    addBox(4.1, 0.22, 0.42, 0, 4.82, 9.72, trimMat);
    addBox(3.9, 0.06, 0.45, 0, 4.68, 9.7, brassMat);

    // --- Pedestals for 3D Masterpieces ---
    // 1. Venus de Milo stepped Carrara & dark marble plinth at (0, 0, -5.8)
    addBox(2.2, 0.16, 2.2, 0, 0.08, -5.8, darkMarbleMat, { receive: true });
    addBox(1.5, 0.92, 1.5, 0, 0.16 + 0.46, -5.8, stoneMat, { cast: true, receive: true });
    addBox(1.62, 0.07, 1.62, 0, 1.115, -5.8, darkMarbleMat, { receive: true });
    addBox(1.56, 0.035, 1.56, 0, 1.06, -5.8, brassMat);

    // 2. Woolly Mammoth Skeleton natural-history slate platform at (-4.5, 0, -1.6)
    const mammothPlatform = new THREE.Group();
    mammothPlatform.position.set(-4.5, 0, -1.6);
    mammothPlatform.rotation.y = THREE.MathUtils.degToRad(52);
    const mpBase = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.34, 5.15), darkMarbleMat);
    mpBase.position.y = 0.17;
    mpBase.receiveShadow = true;
    mammothPlatform.add(mpBase);
    const mpTrim = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.04, 5.22), brassMat);
    mpTrim.position.y = 0.34;
    mammothPlatform.add(mpTrim);
    const mpTop = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.05, 5.02), stoneMat);
    mpTop.position.y = 0.38;
    mpTop.receiveShadow = true;
    mammothPlatform.add(mpTop);
    g.add(mammothPlatform);

    // 3. Horse Statue ornate plinth at (+4.8, 0, -1.5)
    addBox(1.9, 0.14, 1.5, 4.8, 0.07, -1.5, darkMarbleMat, { receive: true });
    addBox(1.45, 0.86, 1.15, 4.8, 0.14 + 0.43, -1.5, stoneMat, { cast: true, receive: true });
    addBox(1.55, 0.06, 1.25, 4.8, 1.03, -1.5, darkMarbleMat, { receive: true });
    addBox(1.5, 0.03, 1.2, 4.8, 0.99, -1.5, brassMat);

    // 4. Bronze Lion museum display plinth at (+4.8, 0, +3.4)
    addBox(1.55, 0.12, 1.3, 4.8, 0.06, 3.4, darkMarbleMat, { receive: true });
    addBox(1.22, 0.88, 1.02, 4.8, 0.12 + 0.44, 3.4, stoneMat, { cast: true, receive: true });
    addBox(1.32, 0.05, 1.12, 4.8, 1.025, 3.4, darkMarbleMat, { receive: true });
    addBox(1.28, 0.025, 1.08, 4.8, 0.99, 3.4, brassMat);

    // --- Brass Stanchions & Velvet Ropes around Venus de Milo (InstancedMesh) ---
    const stanchionPts = [
      [-1.55, -4.25], [1.55, -4.25],
      [1.55, -7.35], [-1.55, -7.35],
      [-1.55, -5.8], [1.55, -5.8]
    ];
    g.add(makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 10), brassMat,
      stanchionPts.map(([x, z]) => mat4At(x, 0.44, z))));
    g.add(makeInstanced(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 14), brassMat,
      stanchionPts.map(([x, z]) => mat4At(x, 0.025, z))));
    g.add(makeInstanced(new THREE.SphereGeometry(0.05, 10, 8), brassMat,
      stanchionPts.map(([x, z]) => mat4At(x, 0.9, z))));

    // Catenary velvet ropes connecting the stanchions around Venus
    const ropePairs = [
      [[-1.55, -4.25], [1.55, -4.25]],
      [[1.55, -4.25], [1.55, -5.8]],
      [[1.55, -5.8], [1.55, -7.35]],
      [[1.55, -7.35], [-1.55, -7.35]],
      [[-1.55, -7.35], [-1.55, -5.8]],
      [[-1.55, -5.8], [-1.55, -4.25]]
    ];
    for (const [[x1, z1], [x2, z2]] of ropePairs) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, 0.82, z1),
        new THREE.Vector3((x1 + x2) / 2, 0.62, (z1 + z2) / 2),
        new THREE.Vector3(x2, 0.82, z2)
      );
      const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.022, 6, false), velvetMat);
      g.add(rope);
    }

    // --- Two Classic Museum Gallery Benches (flanking the south promenade, clear of entry sightlines) ---
    for (const bx of [-2.8, 2.8]) {
      const bz = 6.1;
      addBox(0.68, 0.14, 2.1, bx, 0.46, bz, leatherMat, { cast: true, receive: true });
      addBox(0.72, 0.05, 2.14, bx, 0.37, bz, woodMat);
      for (const lx of [-0.24, 0.24]) for (const lz of [-0.84, 0.84]) {
        addBox(0.07, 0.36, 0.07, bx + lx, 0.18, bz + lz, woodMat);
      }
    }

    return g;
  }
});

/* ───────────────────── 1b. MUSEUM DOOR (room 6 ⇄ Realistic Museum) ───────────────────── */
/**
 * The museum's grand mahogany double door, plus a clickable title sign that
 * takes you through it: in room 6 it opens the Realistic Museum, and the
 * museum's own door brings you back, standing in front of the other door.
 *
 *   <a-entity museum-door="target: 7; arrive: 0 0 -191.8; arriveYaw: 0" position="6.99 0 0" rotation="0 90 0">
 *
 * The door's front faces local -Z. build: false only adds the sign and a click
 * area (the museum hall already draws its door). arrive is a world position
 * (the rig), arriveYaw the direction you face on arrival (degrees).
 */
function paintDoorSign(canvas, title, subtitle, hover) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  roundRectPath(ctx, 6, 6, W - 12, H - 12, 18);
  ctx.fillStyle = hover ? '#2a201a' : '#1c1613'; ctx.fill();
  ctx.lineWidth = hover ? 10 : 7; ctx.strokeStyle = hover ? '#f3d98b' : '#c9a24a'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = hover ? '#fff1c6' : '#f3d98b';
  ctx.font = `700 ${Math.round(H * 0.34)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(title, W / 2, H * 0.43, W - 70);
  ctx.fillStyle = '#d8c395';
  ctx.font = `500 ${Math.round(H * 0.15)}px ${FONT_UI}`;
  ctx.fillText(subtitle, W / 2, H * 0.78, W - 70);
}

AFRAME.registerComponent('museum-door', {
  schema: {
    target: { type: 'int' },                       // station the door leads to
    arrive: { type: 'vec3' },                      // where you land there (world, rig position)
    arriveYaw: { default: 0 },                     // which way you face on arrival (degrees)
    build: { default: true },                      // draw the door (false: the hall already has one)
    scale: { default: 1 },                         // door size (the sign keeps its size)
    signY: { default: 5.05 },                      // height of the title sign
    titleEn: { default: '' }, titleEs: { default: '' },   // empty: the museum's own name
    subEn: { default: 'Click to enter' }, subEs: { default: 'Clic para entrar' }
  },

  init() {
    const { build, scale, signY } = this.data;
    const g = new THREE.Group();
    if (build) {
      const trimMat = pbrMat('plaster', { rx: 4, ry: 0.5, color: '#e6dcc8', roughness: 0.68, metalness: 0.03, normalScale: 0.65 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.52, metalness: 0.06 });
      const bronzeMat = new THREE.MeshStandardMaterial({ color: '#6b4a2b', roughness: 0.4, metalness: 0.8 });
      const brassMat = new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.26, metalness: 0.88 });
      const door = new THREE.Group();
      const box = (w, h, d, x, y, z, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z); m.receiveShadow = true; door.add(m);
      };
      // Same pieces as the hall's south door (royal-museum-hall), front toward -Z
      box(3.7, 4.7, 0.28, 0, 2.35, 0, trimMat);            // stone frame
      box(3.2, 4.35, 0.32, 0, 2.18, -0.04, woodMat);       // mahogany leaves
      box(0.08, 4.35, 0.36, 0, 2.18, -0.07, bronzeMat);    // bronze meeting strip
      box(0.06, 0.55, 0.08, -0.22, 1.3, -0.26, brassMat);  // handles
      box(0.06, 0.55, 0.08, 0.22, 1.3, -0.26, brassMat);
      box(4.1, 0.22, 0.42, 0, 4.82, -0.04, trimMat);       // pediment
      box(3.9, 0.06, 0.45, 0, 4.68, -0.06, brassMat);
      door.scale.setScalar(scale);
      g.add(door);
    }

    // Clickable title sign above the door
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024; this.canvas.height = 256;
    this.texture = makeCanvasTexture(this.canvas);
    this.sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6),
      new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, toneMapped: false }));
    this.sign.rotation.y = Math.PI;                      // face -Z, like the door
    this.sign.position.set(0, signY, -0.3);
    g.add(this.sign);
    this.el.setObject3D('mesh', g);

    // Click areas: the sign (and the door leaves)
    const hit = (w, h, y, z) => {
      const e = document.createElement('a-entity');
      e.setAttribute('geometry', { primitive: 'plane', width: w, height: h });
      e.setAttribute('material', { visible: false });
      e.setAttribute('rotation', '0 180 0');
      e.setAttribute('position', `0 ${y} ${z}`);
      e.classList.add('clickable');
      this.el.appendChild(e);
      return e;
    };
    this.hits = [hit(2.4, 0.6, signY, -0.32), hit(3.2 * scale, 4.35 * scale, 2.18 * scale, -0.3 * scale)];
    this.hover = false;
    this.onEnter = () => { this.hover = true; this.paint(); };
    this.onLeave = () => { this.hover = false; this.paint(); };
    this.onClick = e => this.go(e);
    this.hits.forEach(h => {
      h.addEventListener('mouseenter', this.onEnter);
      h.addEventListener('mouseleave', this.onLeave);
      h.addEventListener('click', this.onClick);
    });
    this.onLang = () => this.paint();
    window.addEventListener('museum-lang-changed', this.onLang);
    this.paint();
  },

  paint() {
    const es = getLang() === 'es';
    const d = this.data;
    const title = (es ? d.titleEs : d.titleEn) || (ROYAL_UI[es ? 'es' : 'en'] || ROYAL_UI.en).hallTitle;
    paintDoorSign(this.canvas, title, es ? d.subEs : d.subEn, this.hover);
    this.texture.needsUpdate = true;
  },

  go(e) {
    const { target, arrive, arriveYaw } = this.data;
    MuseumLog.add('click', `museum door → room ${target + 1}`, e);
    this.el.sceneEl.systems.museum.goTo(target, true, { position: { x: arrive.x, z: arrive.z }, yaw: arriveYaw });
  },

  remove() {
    window.removeEventListener('museum-lang-changed', this.onLang);
    this.el.removeObject3D('mesh');
    this.texture.dispose();
  }
});

/* ───────────────────── 2. GILDED PAINTING COMPONENT ───────────────────── */
const PAINTING_LOADER = new THREE.TextureLoader();

/** Light pool of a picture lamp: brightest just under the lamp, fading down and sideways */
let WASH_TEX = null;
function lampWashTexture() {
  if (WASH_TEX) return WASH_TEX;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 0, 8, 128, 40, 250);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  WASH_TEX = new THREE.CanvasTexture(c);
  WASH_TEX.colorSpace = THREE.SRGBColorSpace;
  return WASH_TEX;
}

AFRAME.registerComponent('museum-painting', {
  schema: {
    id: { type: 'string' },
    width: { default: 1.4 },
    height: { default: 1.8 },
    // Light from the brass picture lamp, faked (no real light: each light costs in every
    // pixel of the room): the canvas glows as if lit, plus a warm wash on the wall below
    // the lamp. 0 turns it off.
    lit: { default: 0.75 }
  },

  init() {
    const item = getRoyalItem(this.data.id, getLang());
    const { width: W, height: H } = this.data;
    const g = new THREE.Group();

    const goldMat = new THREE.MeshStandardMaterial({ color: '#cfa442', roughness: 0.32, metalness: 0.82 });
    const innerGoldMat = new THREE.MeshStandardMaterial({ color: '#9c7726', roughness: 0.45, metalness: 0.72 });
    const matBoard = new THREE.MeshStandardMaterial({ color: '#efe7d6', roughness: 0.92, metalness: 0.0 });
    const brassLamp = new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.26, metalness: 0.88 });

    // Outer ornate gilded frame (4 bars)
    const fw = 0.13, fd = 0.095;
    const addBar = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
    };
    const ow = W + fw * 2 + 0.08, oh = H + fw * 2 + 0.08;
    addBar(ow, fw, fd, 0, (oh - fw) / 2, fd / 2, goldMat);
    addBar(ow, fw, fd, 0, -(oh - fw) / 2, fd / 2, goldMat);
    addBar(fw, oh - fw * 2, fd, -(ow - fw) / 2, 0, fd / 2, goldMat);
    addBar(fw, oh - fw * 2, fd, (ow - fw) / 2, 0, fd / 2, goldMat);

    // Inner stepped bevel molding
    const iw = W + 0.08, ih = H + 0.08, ib = 0.035;
    addBar(iw + ib * 2, ib, 0.055, 0, (ih + ib) / 2, 0.035, innerGoldMat);
    addBar(iw + ib * 2, ib, 0.055, 0, -(ih + ib) / 2, 0.035, innerGoldMat);
    addBar(ib, ih, 0.055, -(iw + ib) / 2, 0, 0.035, innerGoldMat);
    addBar(ib, ih, 0.055, (iw + ib) / 2, 0, 0.035, innerGoldMat);

    // Linen mat backing
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), matBoard);
    backing.position.set(0, 0, 0.015);
    g.add(backing);

    // Artwork canvas plane
    const canvasMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0.02 });
    if (item?.image) {
      PAINTING_LOADER.load(item.image, tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        canvasMat.map = tex;
        if (this.data.lit > 0) {
          canvasMat.emissiveMap = tex;
          canvasMat.emissive.set('#fff1dc');
          canvasMat.emissiveIntensity = this.data.lit;
        }
        canvasMat.needsUpdate = true;
      });
    }
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), canvasMat);
    artMesh.position.set(0, 0, 0.024);
    g.add(artMesh);

    // Overhead museum brass picture-light bar (decorative + subtle warm glow strip)
    const lampY = oh / 2 + 0.16;
    const lampBarW = Math.min(W * 0.62, 0.95);
    addBar(0.04, 0.04, 0.28, -lampBarW * 0.35, lampY, 0.14, brassLamp);
    addBar(0.04, 0.04, 0.28, lampBarW * 0.35, lampY, 0.14, brassLamp);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, lampBarW, 10), brassLamp);
    hood.rotation.z = Math.PI / 2;
    hood.position.set(0, lampY, 0.28);
    g.add(hood);
    const bulbStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(lampBarW - 0.04, 0.03),
      new THREE.MeshBasicMaterial({ color: '#fff3d1', toneMapped: false })
    );
    bulbStrip.rotation.x = Math.PI / 2;
    bulbStrip.position.set(0, lampY - 0.03, 0.28);
    g.add(bulbStrip);

    // Warm wash of the picture lamp on the frame and wall (additive gradient, no light)
    if (this.data.lit > 0) {
      const washH = oh + 0.5, washW = ow + 0.7;
      const wash = new THREE.Mesh(new THREE.PlaneGeometry(washW, washH), new THREE.MeshBasicMaterial({
        map: lampWashTexture(), color: '#ffdcae', transparent: true, opacity: 0.55 * this.data.lit,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
      }));
      wash.position.set(0, (oh - washH) / 2 + 0.22, 0.004);
      wash.raycast = () => {};
      g.add(wash);
    }

    this.goldMat = goldMat;
    this.el.setObject3D('mesh', g);
    this.el.classList.add('clickable');
    this.el.addEventListener('mouseenter', () => { goldMat.emissive.set('#443308'); });
    this.el.addEventListener('mouseleave', () => { goldMat.emissive.set('#000000'); });
    this.el.addEventListener('click', e => {
      const cur = getRoyalItem(this.data.id, getLang());
      openMuseumModal(this.data.id, this.el);
      MuseumLog.add('click', `painting: ${cur?.title || this.data.id}`, e);
    });
  }
});

/* ───────────────────── 3. INTERACTIVE MUSEUM PLAQUE ───────────────────── */
AFRAME.registerComponent('museum-plaque', {
  schema: {
    id: { type: 'string' },
    width: { default: 0.62 },
    lectern: { default: false }   // true: floor-standing angled brass/walnut lectern
  },

  init() {
    if (!getRoyalItem(this.data.id, getLang())) return;
    this.hover = false;

    const W = this.data.width;
    const H = W * 0.64;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 768;
    this.canvas.height = Math.round(768 * (H / W));
    this.texture = makeCanvasTexture(this.canvas);
    this.draw();

    const g = new THREE.Group();
    const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa442', roughness: 0.3, metalness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#3b2417', roughness: 0.55, metalness: 0.06 });

    const plaqueHolder = new THREE.Group();
    // Brass backing plate
    const plate = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, H + 0.04, 0.022), brassMat);
    plate.position.z = 0.011;
    plaqueHolder.add(plate);
    // Plaque face canvas
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false })
    );
    face.position.z = 0.024;
    plaqueHolder.add(face);

    if (this.data.lectern) {
      // Sleek floor-standing museum lectern (pedestal post + angled reading head)
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 16), brassMat);
      base.position.y = 0.02;
      g.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.92, 12), woodMat);
      post.position.y = 0.48;
      g.add(post);
      plaqueHolder.position.set(0, 0.96, 0.02);
      plaqueHolder.rotation.x = THREE.MathUtils.degToRad(-32);
    }
    g.add(plaqueHolder);
    this.plaqueHolder = plaqueHolder;

    this.onLang = () => this.draw();
    window.addEventListener('museum-lang-changed', this.onLang);

    this.el.setObject3D('mesh', g);
    this.el.classList.add('clickable');
    this.el.addEventListener('mouseenter', () => {
      this.hover = true;
      this.plaqueHolder.scale.setScalar(1.05);
      this.draw();
    });
    this.el.addEventListener('mouseleave', () => {
      this.hover = false;
      this.plaqueHolder.scale.setScalar(1);
      this.draw();
    });
    this.el.addEventListener('click', e => {
      const cur = getRoyalItem(this.data.id, getLang());
      openMuseumModal(this.data.id, this.el);
      MuseumLog.add('click', `plaque: ${cur?.title || this.data.id}`, e);
    });
  },

  draw() {
    const lang = getLang();
    const item = getRoyalItem(this.data.id, lang);
    const ui = ROYAL_UI[lang] || ROYAL_UI.en;
    if (!item) return;
    const c = this.canvas, ctx = c.getContext('2d'), w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    // Rich obsidian museum plaque background + double gold border
    ctx.fillStyle = this.hover ? '#1f1b18' : '#141210';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = this.hover ? '#f6d878' : '#c9a042';
    ctx.lineWidth = this.hover ? 8 : 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(201, 160, 66, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    // Corner brass rivets
    ctx.fillStyle = '#d4af37';
    for (const [rx, ry] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Category kicker
    ctx.fillStyle = item.badgeColor || '#d4af37';
    ctx.font = `700 24px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText(item.kind.toUpperCase(), 48, 74, w - 96);

    // Artwork title
    ctx.fillStyle = '#faf5ea';
    ctx.font = `700 46px Georgia, "Times New Roman", serif`;
    ctx.fillText(item.title, 48, 134, w - 96);

    // Author & year
    ctx.fillStyle = '#dfbe74';
    ctx.font = `italic 600 28px Georgia, "Times New Roman", serif`;
    ctx.fillText(`${item.author} · ${item.year}`, 48, 180, w - 96);

    // Thin divider
    ctx.fillStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.fillRect(48, 206, w - 96, 2);

    // Short 2-line plaque caption (word-wrapped)
    ctx.fillStyle = '#d7cfc0';
    ctx.font = `400 27px ${FONT_UI}`;
    const words = item.plaqueNote.split(' ');
    let line = '', y = 252;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 96 && line) {
        ctx.fillText(line, 48, y);
        line = word;
        y += 38;
      } else line = test;
    }
    if (line) ctx.fillText(line, 48, y);

    // Bottom interactive CTA pill
    const pillY = h - 92;
    roundRectPath(ctx, 48, pillY, w - 96, 56, 28);
    ctx.fillStyle = this.hover ? '#d4af37' : 'rgba(212, 175, 55, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = this.hover ? '#14110e' : '#f3d98b';
    ctx.font = `700 25px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(ui.plaqueCta, w / 2, pillY + 37);

    this.texture.needsUpdate = true;
  },

  remove() {
    window.removeEventListener('museum-lang-changed', this.onLang);
    this.texture?.dispose();
  }
});

/** Lightweight click target for high-poly 3D exhibits (avoids raycasting 30k-tri meshes) */
AFRAME.registerComponent('royal-hotspot', {
  schema: { id: { type: 'string' } },
  init() {
    this.el.classList.add('clickable');
    this.el.addEventListener('click', e => {
      const cur = getRoyalItem(this.data.id, getLang());
      openMuseumModal(this.data.id, this.el);
      MuseumLog.add('click', `exhibit: ${cur?.title || this.data.id}`, e);
    });
  }
});

/* ───────────────────── 4. ROYAL MUSEUM DETAIL MODAL ───────────────────── */
let modalEl = null;
let currentModalId = null;

export function isMuseumModalOpen() {
  return !!(modalEl && modalEl.classList.contains('open'));
}

function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.id = 'museumModal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.innerHTML = `
    <div class="mm-backdrop"></div>
    <div class="mm-card">
      <div class="mm-topbar">
        <div class="mm-lang" role="group" aria-label="Language">
          <button type="button" data-lang="en">EN</button>
          <button type="button" data-lang="es">ES</button>
        </div>
        <button class="mm-close" type="button" aria-label="Close">✕</button>
      </div>
      <div class="mm-grid">
        <div class="mm-visual">
          <img class="mm-img" alt="">
          <div class="mm-3d-emblem">
            <span class="mm-emblem-icon">🏛</span>
            <span class="mm-emblem-label"></span>
            <span class="mm-emblem-sub"></span>
          </div>
          <div class="mm-license"></div>
        </div>
        <div class="mm-body">
          <span class="mm-badge"></span>
          <h2 class="mm-title"></h2>
          <p class="mm-subtitle"></p>
          <dl class="mm-meta">
            <div><dt class="mm-dt-author"></dt><dd class="mm-author"></dd></div>
            <div><dt class="mm-dt-year"></dt><dd class="mm-year"></dd></div>
            <div><dt class="mm-dt-medium"></dt><dd class="mm-medium"></dd></div>
            <div><dt class="mm-dt-dims"></dt><dd class="mm-dims"></dd></div>
            <div class="mm-meta-wide"><dt class="mm-dt-loc"></dt><dd class="mm-loc"></dd></div>
          </dl>
          <div class="mm-desc"></div>
          <div class="mm-fact">
            <strong class="mm-fact-label"></strong>
            <p class="mm-fact-text"></p>
          </div>
          <div class="mm-footer">
            <button class="mm-nav mm-prev" data-dir="-1" type="button"></button>
            <span class="mm-counter"></span>
            <button class="mm-nav mm-next" data-dir="1" type="button"></button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modalEl);

  modalEl.querySelector('.mm-backdrop').addEventListener('click', closeMuseumModal);
  modalEl.querySelector('.mm-close').addEventListener('click', closeMuseumModal);
  modalEl.querySelectorAll('.mm-nav').forEach(btn =>
    btn.addEventListener('click', () => stepMuseumModal(+btn.dataset.dir)));
  modalEl.querySelectorAll('.mm-lang button').forEach(btn =>
    btn.addEventListener('click', () => setLang(btn.dataset.lang)));

  window.addEventListener('museum-lang-changed', () => {
    if (isMuseumModalOpen() && currentModalId) renderModalContent(currentModalId);
  });

  window.addEventListener('keydown', e => {
    if (!isMuseumModalOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMuseumModal(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepMuseumModal(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepMuseumModal(-1); }
    else if (e.key.toLowerCase() === 'l' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      setLang(getLang() === 'en' ? 'es' : 'en');
    }
  });
  return modalEl;
}

function stepMuseumModal(dir) {
  const idx = ROYAL_CATALOG_ORDER.indexOf(currentModalId);
  if (idx < 0) return;
  const next = (idx + dir + ROYAL_CATALOG_ORDER.length) % ROYAL_CATALOG_ORDER.length;
  openMuseumModal(ROYAL_CATALOG_ORDER[next]);
}

function renderModalContent(id) {
  const lang = getLang();
  const item = getRoyalItem(id, lang);
  const ui = ROYAL_UI[lang] || ROYAL_UI.en;
  if (!item || !modalEl) return;

  const m = modalEl;
  const idx = ROYAL_CATALOG_ORDER.indexOf(id);

  m.querySelector('.mm-close').setAttribute('aria-label', ui.close);
  m.querySelectorAll('.mm-lang button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));

  m.querySelector('.mm-emblem-label').textContent = ui.emblemLabel;
  m.querySelector('.mm-emblem-sub').textContent = ui.emblemSub;
  m.querySelector('.mm-dt-author').textContent = ui.metaAuthor;
  m.querySelector('.mm-dt-year').textContent = ui.metaYear;
  m.querySelector('.mm-dt-medium').textContent = ui.metaMedium;
  m.querySelector('.mm-dt-dims').textContent = ui.metaDims;
  m.querySelector('.mm-dt-loc').textContent = ui.metaLoc;
  m.querySelector('.mm-fact-label').textContent = ui.curatorNote;
  m.querySelector('.mm-prev').textContent = ui.prev;
  m.querySelector('.mm-next').textContent = ui.next;

  m.querySelector('.mm-badge').textContent = item.kind;
  m.querySelector('.mm-badge').style.setProperty('--badge', item.badgeColor || '#d4af37');
  m.querySelector('.mm-title').textContent = item.title;
  m.querySelector('.mm-subtitle').textContent = item.subtitle;
  m.querySelector('.mm-author').textContent = item.author;
  m.querySelector('.mm-year').textContent = item.year;
  m.querySelector('.mm-medium').textContent = item.medium;
  m.querySelector('.mm-dims').textContent = item.dimensions;
  m.querySelector('.mm-loc').textContent = item.location;
  m.querySelector('.mm-fact-text').textContent = item.fact;
  m.querySelector('.mm-license').textContent = item.license;
  m.querySelector('.mm-counter').textContent = `${idx + 1} / ${ROYAL_CATALOG_ORDER.length}`;

  const desc = m.querySelector('.mm-desc');
  desc.innerHTML = '';
  for (const para of item.description) {
    const p = document.createElement('p');
    p.textContent = para;
    desc.appendChild(p);
  }

  const img = m.querySelector('.mm-img');
  const emblem = m.querySelector('.mm-3d-emblem');
  if (item.image) {
    img.src = item.image;
    img.alt = item.title;
    img.style.display = 'block';
    emblem.style.display = 'none';
  } else {
    img.removeAttribute('src');
    img.style.display = 'none';
    emblem.style.display = 'flex';
  }
}

export function closeMuseumModal() {
  if (!modalEl) return;
  modalEl.classList.remove('open');
  currentModalId = null;
  document.getElementById('camera')?.setAttribute('wasd-controls', 'enabled', true);
}

export function openMuseumModal(id, sourceEl) {
  const item = getRoyalItem(id, getLang());
  if (!item) return;

  // In VR/AR mode DOM overlays aren't visible in the headset: show a 3D banner
  const scene = sourceEl?.sceneEl || document.querySelector('a-scene');
  if (scene && (scene.is('vr-mode') || scene.is('ar-mode'))) {
    const label = document.getElementById('royalVrPopup');
    if (label) {
      label.setAttribute('canvas-label', {
        text: `${item.title} (${item.year}) — ${item.author}`,
        width: 3.4,
        color: '#f5dfa0',
        size: 46
      });
      label.object3D.visible = true;
    }
    return;
  }

  ensureModal();
  currentModalId = id;
  renderModalContent(id);
  modalEl.classList.add('open');
  document.getElementById('camera')?.setAttribute('wasd-controls', 'enabled', false);
}
