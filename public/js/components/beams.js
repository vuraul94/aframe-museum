/**
 * Museum lamps for the Realistic Museum: the visible fixture of each spotlight
 * and its shaft of light (light-beam), and four-corner lighting for each exhibit
 * (exhibit-lighting).
 *
 *   <a-entity light-beam="from: 0 7.3 -3.6; to: 0 2.1 -5.8; angle: 15"></a-entity>
 *
 * - Lamp (lamp: true): a rod from the ceiling to `from` and a bronze can aimed
 *   at `to`, with a glowing lens. A few cheap meshes, no light.
 * - Beam: a "fake volumetric" cone drawn with additive blending, fading at its
 *   edges (where the surface turns away from the camera) and to zero at its far end
 *   (no hard circle where it stops).
 *   One transparent draw call, single-sided to keep overdraw low. It continues
 *   past `to` until it reaches the floor (y = 0 of the entity).
 * Use the same angle as the spotlight it accompanies.
 */
const beamMaterial = (color, opacity) => new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
  vertexShader: `
    varying float vV; varying vec3 vN; varying vec3 vView;
    void main() {
      vV = uv.y;                                     // 1 at the fixture, 0 at the floor
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uColor; uniform float uOpacity;
    varying float vV; varying vec3 vN; varying vec3 vView;
    void main() {
      float facing = pow(abs(dot(vN, vView)), 1.4); // soft edges
      // Fade to zero along the shaft, so it dissolves instead of ending in a hard circle
      float along = smoothstep(0.0, 0.75, vV);
      float a = facing * along * uOpacity;
      gl_FragColor = vec4(uColor, a);               // additive blending multiplies by alpha
    }`,
  transparent: true,
  depthWrite: false,
  side: THREE.FrontSide,
  blending: THREE.AdditiveBlending,
  toneMapped: false
});

// Shared lamp parts (every lamp reuses them)
const LAMP = {
  rod: new THREE.CylinderGeometry(0.018, 0.018, 1, 8).translate(0, 0.5, 0),          // grows up from y=0
  can: new THREE.CylinderGeometry(0.15, 0.115, 0.42, 24, 1, true).rotateX(-Math.PI / 2), // axis along -Z
  back: new THREE.CircleGeometry(0.115, 24),
  lens: new THREE.CircleGeometry(0.135, 24),
  bronze: new THREE.MeshStandardMaterial({ color: '#3b2e22', metalness: 0.75, roughness: 0.38, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ color: '#fff4de', toneMapped: false })
};

AFRAME.registerComponent('light-beam', {
  schema: {
    from: { type: 'vec3', default: { x: 0, y: 7, z: 0 } },
    to: { type: 'vec3', default: { x: 0, y: 0, z: 0 } },
    angle: { default: 20 },          // half angle in degrees, like a spotlight's
    color: { default: '#ffe6c2' },
    opacity: { default: 0.1 },
    lamp: { default: true },         // draw the fixture
    rod: { default: true },          // hang it from the ceiling (false: a floor or plinth spot)
    ceiling: { default: 7.6 }        // where the lamp's rod is attached
  },

  update() {
    this.remove();
    const { from, to, angle, color, opacity, lamp, rod: hasRod, ceiling } = this.data;
    const start = new THREE.Vector3(from.x, from.y, from.z);
    const target = new THREE.Vector3(to.x, to.y, to.z);
    const dir = target.clone().sub(start).normalize();
    this.group = new THREE.Group();

    // Beam, continued down to the floor
    const length = dir.y < -0.05 ? start.y / -dir.y : start.distanceTo(target);
    const radius = Math.tan(THREE.MathUtils.degToRad(angle)) * length;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(radius, length, 48, 1, true).translate(0, -length / 2, 0), beamMaterial(color, opacity));
    beam.position.copy(start);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    beam.renderOrder = 10;
    beam.raycast = () => {};         // decoration: never intercepts clicks
    this.group.add(beam);
    this.beam = beam;

    // Lamp: rod from the ceiling + can aimed at the target + glowing lens
    if (lamp) {
      if (hasRod && ceiling > start.y + 0.02) {
        const rod = new THREE.Mesh(LAMP.rod, LAMP.bronze);
        rod.position.copy(start);
        rod.scale.y = ceiling - start.y;
        this.group.add(rod);
      }
      const head = new THREE.Group();
      head.position.copy(start);
      head.lookAt(start.clone().add(dir));   // local -Z… lookAt points +Z: flip below
      head.rotateY(Math.PI);
      const can = new THREE.Mesh(LAMP.can, LAMP.bronze);
      can.position.z = -0.21;
      const back = new THREE.Mesh(LAMP.back, LAMP.bronze);
      back.rotation.y = Math.PI;
      const lens = new THREE.Mesh(LAMP.lens, LAMP.glow);
      lens.position.z = -0.4;
      lens.rotation.y = Math.PI;
      head.add(can, back, lens);
      head.traverse(o => { o.raycast = () => {}; });
      this.group.add(head);
    }
    this.el.setObject3D('beam', this.group);
  },

  remove() {
    if (!this.group) return;
    this.el.removeObject3D('beam');
    this.beam.geometry.dispose();
    this.beam.material.dispose();
    this.group = null;
  }
});

/* ───────────── Exhibit lighting ───────────── */

/**
 * Lights an exhibit without real lights. Each piece gets its own "studio"
 * environment map: a dark room with light panels placed where its light comes
 * from, turned into image-based lighting with PMREMGenerator. The model is
 * then lit from those directions, with soft highlights on marble, bronze or
 * feathers, at the cost of one texture lookup it already does. (Real lights
 * would cost in every pixel of the room: 20 corner spots would mean ~8 FPS.)
 *
 * mode
 *   corners  – four floor spots at the plinth corners, aimed at the piece
 *   ceiling  – one lamp hanging straight above the piece
 *   platform – no lamps: the piece is lit from below, by a glowing plinth top
 *              (draw that glow in the markup, e.g. an emissive box)
 *
 *   <a-entity exhibit-lighting="model: #venusDeMilo; center: 0 2.0 -5.8; size: 2.2 2.2"></a-entity>
 */
const STUDIO_ENVS = {};
const STUDIO_PANELS = {
  // [x, y, z, size, brightness]
  corners: [[4.2, -1.6, 4.2, 2.6, 5.5], [4.2, -1.6, -4.2, 2.6, 5.5], [-4.2, -1.6, 4.2, 2.6, 5.5], [-4.2, -1.6, -4.2, 2.6, 5.5], [0, 6, 0, 4, 1.2]],
  ceiling: [[0, 6, 0, 3.4, 9], [3, -3, 3, 3, 0.6], [-3, -3, -3, 3, 0.6]],
  platform: [[0, -5.5, 0, 5, 8], [4, 1.5, 2, 3, 1.4], [-4, 1.5, -2, 3, 1.4], [0, 1, 4.5, 3, 0.8]]
};
function studioEnvironment(renderer, mode, keyDir = null) {
  const key = keyDir ? `${mode}:${keyDir.map(n => n.toFixed(2)).join(',')}` : mode;
  if (STUDIO_ENVS[key]) return STUDIO_ENVS[key];
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16),
    new THREE.MeshBasicMaterial({ color: '#0f0b09', side: THREE.BackSide })));
  let panels = STUDIO_PANELS[mode];
  if (keyDir) {
    // Move the main panel to the lamp's direction (e.g. above and slightly in front)
    const d = new THREE.Vector3(...keyDir).normalize().multiplyScalar(6);
    panels = [[d.x, d.y, d.z, panels[0][3], panels[0][4]], ...panels.slice(1)];
  }
  for (const [x, y, z, size, k] of panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4e8').multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  STUDIO_ENVS[key] = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  return STUDIO_ENVS[key];
}

AFRAME.registerComponent('exhibit-lighting', {
  schema: {
    model: { type: 'string' },                     // selector of the exhibit's gltf-model entity
    mode: { default: 'corners', oneOf: ['corners', 'ceiling', 'platform'] },
    center: { type: 'vec3' },                       // point the lamps aim at
    size: { type: 'vec2', default: { x: 1.5, y: 1.5 } }, // plinth footprint (width, depth)
    rotation: { default: 0 },                       // plinth rotation around Y (degrees)
    margin: { default: 0.25 },                      // corner spots this far out from the plinth corners
    lampHeight: { default: 6.7 },                   // ceiling mode: height of the hanging lamp
    lampOffset: { type: 'vec2', default: { x: 0, y: 0 } }, // ceiling mode: lamp moved (x, z) from straight above
    intensity: { default: 1.15 },                   // envMapIntensity of the studio light
    angle: { default: 16 },
    opacity: { default: 0.2 }
  },

  init() {
    const { mode, center, size, rotation, margin, angle, opacity, lampHeight, lampOffset } = this.data;
    const lamp = (from, extra = {}) => {
      const e = document.createElement('a-entity');
      e.setAttribute('light-beam', { from, to: `${center.x} ${center.y} ${center.z}`, angle, opacity, ...extra });
      this.el.appendChild(e);
    };
    if (mode === 'corners') {
      const rot = THREE.MathUtils.degToRad(rotation);
      const hx = size.x / 2 + margin, hz = size.y / 2 + margin;
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const lx = sx * hx, lz = sz * hz;
        const x = center.x + lx * Math.cos(rot) + lz * Math.sin(rot);
        const z = center.z - lx * Math.sin(rot) + lz * Math.cos(rot);
        lamp(`${x} 0.14 ${z}`, { rod: false });
      }
    } else if (mode === 'ceiling') {
      lamp(`${center.x + lampOffset.x} ${lampHeight} ${center.z + lampOffset.y}`);
    }
    this.onLoaded = () => this.apply();
    this.modelEl = this.data.model && document.querySelector(this.data.model);
    this.modelEl?.addEventListener('model-loaded', this.onLoaded);
    this.apply();
  },

  apply() {
    const mesh = this.modelEl?.getObject3D('mesh');
    const renderer = this.el.sceneEl.renderer;
    if (!mesh || !renderer) return;
    const { mode, lampOffset, lampHeight, center } = this.data;
    // Ceiling mode: the key light comes from where the lamp hangs
    const keyDir = mode === 'ceiling' ? [lampOffset.x, lampHeight - center.y, lampOffset.y] : null;
    const envMap = studioEnvironment(renderer, mode, keyDir);
    mesh.traverse(o => {
      for (const m of [].concat(o.material || [])) {
        if (!m.isMeshStandardMaterial) continue;
        m.envMap = envMap;
        m.envMapIntensity = this.data.intensity;
        m.needsUpdate = true;
      }
    });
  },

  remove() {
    this.modelEl?.removeEventListener('model-loaded', this.onLoaded);
  }
});
