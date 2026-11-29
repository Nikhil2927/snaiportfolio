(() => {
  const DATA = window.PORTFOLIO_DATA;
  const WORLD_RADIUS = 135;
  const SHRINE_TRIGGER_DIST = 11.5;
  const SHRINE_LEAVE_DIST = 18.5;
  const DEFAULT_ALTITUDE = 9.5;

  const canvas = document.getElementById("sky-canvas");
  const shrineLabelsContainer = document.getElementById("shrine-labels");
  const welcomeOverlay = document.getElementById("welcome-overlay");
  const startFlightBtn = document.getElementById("start-flight-btn");
  const openFullFromWelcomeBtn = document.getElementById("open-full-from-welcome");
  const fullViewBtn = document.getElementById("full-view-btn");
  const closeFullViewBtn = document.getElementById("close-full-view");
  const fullViewOverlay = document.getElementById("full-portfolio-view");
  const fullViewContent = document.getElementById("full-view-sections");
  const sfxToggleBtn = document.getElementById("sfx-toggle");

  const hudNav = document.getElementById("hud-shrines");
  const visitedCountEl = document.getElementById("visited-count");
  const radarCanvas = document.getElementById("radar-canvas");
  const radarCtx = radarCanvas.getContext("2d");
  const promptBanner = document.getElementById("nearby-prompt");
  const promptText = document.getElementById("nearby-prompt-text");

  const modal = document.getElementById("section-modal");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalBackSkyBtn = document.getElementById("modal-back-sky");
  const modalPrevBtn = document.getElementById("modal-prev");
  const modalNextBtn = document.getElementById("modal-next");
  const modalNum = document.getElementById("modal-num");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalBody = document.getElementById("modal-body");

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let sfxEnabled = true;
  let audioCtx = null;
  let gameStarted = false;
  let activeModalId = null;
  let fullViewOpen = false;

  const visitedShrines = new Set();
  const keys = new Set();
  const touchDir = { x: 0, y: 0, boost: false };

  // 3D Flight State
  const player = {
    pos: new THREE.Vector3(0, DEFAULT_ALTITUDE, 14),
    vel: new THREE.Vector3(0, 0, -1),
    yaw: Math.PI, // facing -Z toward the central shrines
    pitch: 0,
    bank: 0,
    speed: 32,
    boostSpeed: 56,
    autopilotShrine: null,
    lockedShrineId: null
  };

  // Orbit Camera State
  const camState = {
    yaw: 0,
    pitch: 0.28,
    distance: 28,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    lookTarget: new THREE.Vector3(0, DEFAULT_ALTITUDE, 14)
  };

  // ---------- Procedural Realistic Textures ----------
  function createScaleTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#0b7a4b";
    g.fillRect(0, 0, 256, 256);

    const rows = 12;
    const cols = 12;
    const w = 256 / cols;
    const h = 256 / rows;
    for (let r = -1; r <= rows; r++) {
      for (let col = -1; col <= cols; col++) {
        const cx = col * w + (r % 2 === 0 ? 0 : w * 0.5);
        const cy = r * h;
        const grad = g.createRadialGradient(cx, cy - h * 0.15, 2, cx, cy, w * 0.72);
        grad.addColorStop(0, "#1dd188");
        grad.addColorStop(0.6, "#0d8a55");
        grad.addColorStop(1, "#05472b");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(cx, cy - h * 0.6);
        g.lineTo(cx + w * 0.52, cy);
        g.lineTo(cx, cy + h * 0.6);
        g.lineTo(cx - w * 0.52, cy);
        g.closePath();
        g.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createStoneTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#6e7a78";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const s = 1 + (i % 4);
      g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.12)";
      g.fillRect(x, y, s, s);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createGrassTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#1f8f5b";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) {
      const x = (i * 59) % 256;
      const y = (i * 101) % 256;
      g.fillStyle = i % 3 === 0 ? "rgba(110,231,183,0.18)" : "rgba(6,78,59,0.2)";
      g.fillRect(x, y, 2, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function createCloudSpriteTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const puffs = [
      [128, 132, 92, 0.72],
      [86, 140, 62, 0.55],
      [170, 140, 62, 0.55],
      [112, 102, 58, 0.55],
      [150, 108, 52, 0.48]
    ];
    for (const [px, py, r, a] of puffs) {
      const grad = g.createRadialGradient(px, py - r * 0.18, r * 0.1, px, py, r);
      grad.addColorStop(0, `rgba(255,255,255,${a})`);
      grad.addColorStop(0.55, `rgba(241,250,248,${a * 0.55})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  // ---------- Three.js Scene Setup ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewW, viewH);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xcfece6, 0.003);

  const camera = new THREE.PerspectiveCamera(56, viewW / viewH, 0.5, 1600);

  // Realistic Atmospheric Sky Dome (Rayleigh + Solar Corona Shader)
  const sunDir = new THREE.Vector3(0.55, 0.42, -0.72).normalize();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDir }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, -0.25, 1.0);
        vec3 zenith = vec3(0.11, 0.45, 0.72);
        vec3 midSky = vec3(0.45, 0.78, 0.88);
        vec3 horizon = vec3(0.84, 0.95, 0.92);
        vec3 abyss = vec3(0.62, 0.82, 0.81);

        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.35, h));
        col = mix(col, zenith, smoothstep(0.28, 0.92, h));
        if (h < 0.0) {
          col = mix(horizon, abyss, smoothstep(0.0, -0.25, h));
        }

        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.93, 0.76) * pow(sunAmt, 14.0) * 0.42;
        col += vec3(1.0, 0.98, 0.90) * smoothstep(0.9965, 0.9994, sunAmt) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(950, 32, 24), skyMat));

  // Realistic Sky Lighting
  const hemiLight = new THREE.HemisphereLight(0xeef9ff, 0x2f6f5e, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5dc, 1.45);
  sunLight.position.copy(sunDir).multiplyScalar(140);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 360;
  const dShadow = 135;
  sunLight.shadow.camera.left = -dShadow;
  sunLight.shadow.camera.right = dShadow;
  sunLight.shadow.camera.top = dShadow;
  sunLight.shadow.camera.bottom = -dShadow;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x5eead4, 0.42);
  rimLight.position.set(-80, -30, 90);
  scene.add(rimLight);

  // Shared Procedural Materials
  const scaleTex = createScaleTexture();
  const stoneTex = createStoneTexture();
  const grassTex = createGrassTexture();
  const cloudTex = createCloudSpriteTexture();

  const emeraldScaleMat = new THREE.MeshStandardMaterial({
    map: scaleTex,
    bumpMap: scaleTex,
    bumpScale: 0.15,
    color: 0x10b981,
    roughness: 0.34,
    metalness: 0.22
  });

  const darkArmorMat = new THREE.MeshStandardMaterial({
    color: 0x0f1f1c,
    roughness: 0.48,
    metalness: 0.32
  });

  const goldRingMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.48,
    roughness: 0.22,
    metalness: 0.72
  });

  const crimsonTrimMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.22,
    roughness: 0.38,
    metalness: 0.18
  });

  // ---------- 3D Cloud Sea & Distant Sky Pillar Spires ----------
  const cloudSprites = [];
  for (let i = 0; i < 65; i++) {
    const mat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: i % 3 === 0 ? 0xf8fffd : 0xffffff,
      transparent: true,
      opacity: 0.65 + (i % 4) * 0.08,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    const angle = (i * 2.39996) % (Math.PI * 2);
    const dist = 35 + ((i * 37) % 210);
    const layerY = i < 42 ? -22 - (i % 5) * 4.5 : 18 + (i % 4) * 5.5;
    sp.position.set(Math.cos(angle) * dist, layerY, Math.sin(angle) * dist);
    const scale = 28 + (i % 6) * 10;
    sp.scale.set(scale * 1.65, scale * 0.85, 1);
    scene.add(sp);
    cloudSprites.push({ sprite: sp, speed: 1.2 + (i % 5) * 0.45 });
  }

  // Distant Sky Pillar silhouettes emerging from the lower cloud deck
  const distantStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.25,
    color: 0x748582,
    roughness: 0.88,
    flatShading: true
  });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const r = 165 + (i % 3) * 35;
    const h = 42 + (i % 4) * 18;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 11, h, 7), distantStoneMat);
    spire.position.set(Math.cos(a) * r, -16 + h * 0.32, Math.sin(a) * r);
    scene.add(spire);
  }

  // ---------- Sculpted 3D Rayquaza & Realistic 3D Rider ----------
  const SEG_COUNT = 18;
  const SEG_STEP = 1.65;
  const rayquazaSegments = [];
  const trailHistory = [];
  const TRAIL_MAX = 240;

  for (let i = 0; i < TRAIL_MAX; i++) {
    trailHistory.push(new THREE.Vector3(player.pos.x, player.pos.y, player.pos.z + i * 0.35));
  }

  function makeWingBlade(length, width) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, -width * 0.55);
    shape.lineTo(length * 0.72, -width * 1.15);
    shape.lineTo(-0.35, -width * 0.32);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04
    });
    const wingGroup = new THREE.Group();
    const blade = new THREE.Mesh(geo, emeraldScaleMat);
    blade.castShadow = true;
    wingGroup.add(blade);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(length * 0.86, 0.12, 0.2), crimsonTrimMat);
    trim.position.set(length * 0.48, -width * 0.65, 0.07);
    trim.rotation.z = -0.34;
    wingGroup.add(trim);
    return wingGroup;
  }

  // Segment 0: Detailed Rayquaza Dragon Head
  const headGroup = new THREE.Group();
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.18, 20, 16), emeraldScaleMat);
  cranium.scale.set(1.05, 0.86, 1.45);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const upperSnout = new THREE.Mesh(new THREE.ConeGeometry(0.92, 2.35, 8), emeraldScaleMat);
  upperSnout.rotation.x = -Math.PI / 2;
  upperSnout.scale.set(1.05, 1, 0.62);
  upperSnout.position.set(0, 0.14, -1.55);
  upperSnout.castShadow = true;
  headGroup.add(upperSnout);

  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.28, -0.35);
  const lowerJaw = new THREE.Mesh(new THREE.ConeGeometry(0.74, 1.95, 7), emeraldScaleMat);
  lowerJaw.rotation.x = -Math.PI / 2;
  lowerJaw.scale.set(1, 1, 0.44);
  lowerJaw.position.set(0, -0.06, -1.05);
  jawGroup.add(lowerJaw);

  const jawCrimson = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 1.3), crimsonTrimMat);
  jawCrimson.position.set(0, 0.06, -0.8);
  jawGroup.add(jawCrimson);
  headGroup.add(jawGroup);

  // Forehead Golden Crest
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldRingMat);
  crest.scale.set(0.65, 0.4, 1.5);
  crest.position.set(0, 0.72, -0.9);
  headGroup.add(crest);

  // Twin Upper Swept Head Horns + Cheek Horns
  for (const side of [-1, 1]) {
    const mainHorn = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.9, 8), emeraldScaleMat);
    mainHorn.position.set(side * 0.78, 0.72, 1.35);
    mainHorn.rotation.x = 1.25;
    mainHorn.rotation.z = side * -0.28;
    mainHorn.castShadow = true;
    headGroup.add(mainHorn);

    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 8), goldRingMat);
    hornTip.position.set(side * 1.15, 1.12, 2.55);
    hornTip.rotation.x = 1.25;
    hornTip.rotation.z = side * -0.28;
    headGroup.add(hornTip);

    const cheekHorn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.45, 7), emeraldScaleMat);
    cheekHorn.position.set(side * 0.96, -0.15, 0.8);
    cheekHorn.rotation.x = 1.48;
    cheekHorn.rotation.z = side * -0.35;
    headGroup.add(cheekHorn);

    // Glowing Golden Dragon Eyes
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.95,
      roughness: 0.15
    });
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), eyeMat);
    eye.scale.set(0.65, 0.72, 1.35);
    eye.position.set(side * 0.76, 0.3, -1.05);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.08), darkArmorMat);
    pupil.position.set(side * 0.87, 0.3, -1.12);
    headGroup.add(pupil);
  }

  scene.add(headGroup);
  rayquazaSegments.push(headGroup);

  // Body Segments 1..17
  const wingRefs = [];
  for (let i = 1; i < SEG_COUNT; i++) {
    const t = i / (SEG_COUNT - 1);
    const r = 1.18 * (1 - t * 0.64) + 0.24;
    const segGroup = new THREE.Group();

    const body = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), emeraldScaleMat);
    body.scale.set(1, 0.92, 1.45);
    body.castShadow = true;
    body.receiveShadow = true;
    segGroup.add(body);

    // Dark obsidian ventral plate
    const belly = new THREE.Mesh(new THREE.BoxGeometry(r * 1.05, r * 0.4, r * 1.75), darkArmorMat);
    belly.position.set(0, -r * 0.65, 0);
    segGroup.add(belly);

    // Glowing gold orbital ring markings on alternating segments
    if (i % 2 === 0 && i < SEG_COUNT - 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.085, 8, 22), goldRingMat);
      ring.scale.set(1, 0.92, 1);
      segGroup.add(ring);
    }

    // Dorsal spine fin
    if (i < SEG_COUNT - 1) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 0.95, 5), emeraldScaleMat);
      spine.position.set(0, r * 0.98, 0.15);
      spine.rotation.x = 0.45;
      segGroup.add(spine);
    }

    // Swept aerodynamic 3D wing-fins at shoulders (3) and mid-body (8)
    if (i === 3 || i === 8) {
      const wLen = i === 3 ? 4.4 : 3.0;
      const wWid = i === 3 ? 2.1 : 1.45;
      for (const side of [-1, 1]) {
        const w = makeWingBlade(wLen, wWid);
        w.position.set(side * (r * 0.82), 0.15, 0);
        w.rotation.x = Math.PI / 2;
        w.rotation.y = side === 1 ? -0.15 : Math.PI + 0.15;
        w.scale.y = side === 1 ? 1 : -1;
        segGroup.add(w);
        wingRefs.push({ mesh: w, side, baseRotX: Math.PI / 2 });
      }
    }

    // Forked tail rudder on final segment
    if (i === SEG_COUNT - 1) {
      for (const side of [-1, 1]) {
        const tailFin = makeWingBlade(2.7, 1.25);
        tailFin.position.set(side * 0.2, 0, 0.4);
        tailFin.rotation.x = Math.PI / 2;
        tailFin.rotation.y = side === 1 ? -0.35 : Math.PI + 0.35;
        tailFin.scale.y = side === 1 ? 1 : -1;
        segGroup.add(tailFin);
      }
    }

    scene.add(segGroup);
    rayquazaSegments.push(segGroup);
  }

  // ---------- Realistic 3D Man (Trainer) Mounted on Segment 3 ----------
  const riderGroup = new THREE.Group();
  riderGroup.position.set(0, 1.05, 0.05);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b6c, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x162235, roughness: 0.55, metalness: 0.12 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.18,
    roughness: 0.5,
    side: THREE.DoubleSide
  });

  // Saddle harness
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.35), darkArmorMat);
  saddle.position.set(0, -0.05, 0);
  riderGroup.add(saddle);

  // Pelvis & Torso leaning realistically forward
  const riderBody = new THREE.Group();
  riderBody.rotation.x = -0.34;
  riderGroup.add(riderBody);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.42, 12), pantsMat);
  pelvis.position.set(0, 0.22, 0);
  riderBody.add(pelvis);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 1.02, 14), jacketMat);
  torso.position.set(0, 0.9, 0);
  torso.castShadow = true;
  riderBody.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.76), emeraldScaleMat);
  chestStripe.position.set(0, 0.9, -0.02);
  riderBody.add(chestStripe);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.26, 10), skinMat);
  neck.position.set(0, 1.5, -0.02);
  riderBody.add(neck);

  const riderHead = new THREE.Group();
  riderHead.position.set(0, 1.78, -0.05);
  riderHead.rotation.x = 0.24; // looking ahead toward horizon
  riderBody.add(riderHead);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), skinMat);
  skull.scale.set(0.94, 1.06, 1);
  skull.castShadow = true;
  riderHead.add(skull);

  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairTop.position.set(0, 0.04, 0.02);
  riderHead.add(hairTop);

  const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.09, 16), emeraldScaleMat);
  headband.position.set(0, 0.08, 0);
  riderHead.add(headband);

  // Arms gripping forward onto Rayquaza's neck crest
  for (const side of [-1, 1]) {
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.62, 10), jacketMat);
    upperArm.position.set(side * 0.46, 1.15, -0.24);
    upperArm.rotation.x = -0.95;
    upperArm.rotation.z = side * 0.16;
    riderBody.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 10), jacketMat);
    forearm.position.set(side * 0.42, 0.88, -0.68);
    forearm.rotation.x = -1.25;
    riderBody.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skinMat);
    hand.position.set(side * 0.38, 0.72, -0.94);
    riderBody.add(hand);

    // Legs gripping Rayquaza's flanks
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.66, 10), pantsMat);
    thigh.position.set(side * 0.42, 0.04, -0.22);
    thigh.rotation.x = -0.78;
    thigh.rotation.z = side * 0.48;
    riderGroup.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.64, 10), pantsMat);
    shin.position.set(side * 0.62, -0.34, -0.28);
    shin.rotation.x = 0.32;
    riderGroup.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.34), shoeMat);
    shoe.position.set(side * 0.64, -0.64, -0.36);
    riderGroup.add(shoe);
  }

  // Dynamic 3D fluttering scarf segments behind neck
  const scarfLinks = [];
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(new THREE.BoxGeometry(0.24 - i * 0.02, 0.05, 0.42), scarfMat);
    link.position.set(0, 1.38 - i * 0.03, 0.3 + i * 0.38);
    riderBody.add(link);
    scarfLinks.push(link);
  }

  rayquazaSegments[3].add(riderGroup);

  // ---------- 6 Realistic 3D Floating Sky Island Shrines ----------
  const shrineMeshes = [];
  const shrineInteractiveTargets = [];
  const shrineTagEls = new Map();

  DATA.shrines.forEach((shrine) => {
    const group = new THREE.Group();
    group.position.set(shrine.pos3d.x, shrine.pos3d.y, shrine.pos3d.z);
    group.userData.shrineId = shrine.id;

    // Tapered craggy underside basalt cliff
    const rockGeo = new THREE.ConeGeometry(8.6, 15.5, 9, 3);
    const posAttr = rockGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      if (vy < 6.5) {
        const noise = Math.sin(vx * 1.3 + shrine.pos3d.x) * 0.75 + Math.cos(vz * 1.1) * 0.65;
        posAttr.setX(i, vx + noise * 0.45);
        posAttr.setZ(i, vz + noise * 0.45);
      }
    }
    rockGeo.computeVertexNormals();
    const rock = new THREE.Mesh(rockGeo, distantStoneMat);
    rock.rotation.x = Math.PI;
    rock.position.y = -7.8;
    rock.castShadow = true;
    rock.receiveShadow = true;
    rock.userData.shrineId = shrine.id;
    group.add(rock);
    shrineInteractiveTargets.push(rock);

    // Lush emerald grass terrace top
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.82
    });
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.2, 1.1, 18), grassMat);
    terrace.position.y = -0.35;
    terrace.receiveShadow = true;
    terrace.castShadow = true;
    terrace.userData.shrineId = shrine.id;
    group.add(terrace);
    shrineInteractiveTargets.push(terrace);

    // Ancient stone dais
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.8, 0.7, 16), distantStoneMat);
    dais.position.y = 0.5;
    dais.receiveShadow = true;
    dais.castShadow = true;
    group.add(dais);

    // 4 Sky Pillar stone columns
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 4.4, 8), distantStoneMat);
      col.position.set(Math.cos(a) * 4.7, 2.7, Math.sin(a) * 4.7);
      col.castShadow = true;
      group.add(col);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.38, 1.1), distantStoneMat);
      cap.position.set(Math.cos(a) * 4.7, 4.95, Math.sin(a) * 4.7);
      group.add(cap);
    }

    // Accent glowing ring portal & rising sky beacon
    const accentColor = new THREE.Color(shrine.accent);
    const ringMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.4
    });
    const portalRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.18, 12, 36), ringMat);
    portalRing.position.y = 4.2;
    group.add(portalRing);

    const innerOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: accentColor,
        emissiveIntensity: 1.1,
        roughness: 0.1
      })
    );
    innerOrb.position.y = 4.2;
    group.add(innerOrb);

    const beamMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.6, 46, 16, 1, true), beamMat);
    beam.position.y = 23;
    group.add(beam);

    scene.add(group);
    shrineMeshes.push({ shrine, group, portalRing, innerOrb, beam, ringMat });

    // Projected HTML waypoint pill
    const tag = document.createElement("button");
    tag.type = "button";
    tag.className = "shrine-tag";
    tag.innerHTML = `<span>${shrine.icon} ${shrine.num} · ${shrine.label}</span><span class="tag-dist"></span>`;
    tag.addEventListener("click", () => flyToShrine(shrine.id));
    shrineLabelsContainer.appendChild(tag);
    shrineTagEls.set(shrine.id, tag);
  });

  // ---------- 3D Atmospheric Wind Streaks ----------
  const streakCount = 48;
  const streakMeshes = [];
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35
  });
  for (let i = 0; i < streakCount; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 3.2), streakMat);
    m.position.set((Math.random() - 0.5) * 90, 2 + Math.random() * 24, (Math.random() - 0.5) * 90);
    scene.add(m);
    streakMeshes.push(m);
  }

  // ---------- Audio & Helpers ----------
  function playChime(freqStart = 520, freqEnd = 820) {
    if (!sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.18);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (_) {
      // Optional audio
    }
  }

  window.copyPhone = function (el) {
    const num = DATA.profile.phone;
    const status = el.querySelector("#copy-status");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(() => {
        if (status) status.textContent = "Copied!";
        setTimeout(() => {
          if (status) status.textContent = "Copy";
        }, 1600);
      });
    } else if (status) {
      status.textContent = num;
    }
  };

  function buildHudNav() {
    hudNav.innerHTML = DATA.shrines
      .map(
        (s) => `
      <button type="button" class="hud-pill" data-shrine="${s.id}" title="Fly Rayquaza to ${s.label}">
        <span class="pill-num">${s.num}</span>
        <span class="pill-label">${s.label}</span>
        <span class="pill-check" aria-hidden="true">✓</span>
      </button>
    `
      )
      .join("");

    hudNav.querySelectorAll(".hud-pill").forEach((btn) => {
      btn.addEventListener("click", () => flyToShrine(btn.getAttribute("data-shrine")));
    });
  }

  function buildFullPortfolioView() {
    fullViewContent.innerHTML = DATA.shrines
      .map(
        (s) => `
      <section class="full-section" id="full-${s.id}">
        <div class="full-section-head">
          <span class="full-section-badge">${s.num} · ${s.shrineName}</span>
          <h2>${s.icon} ${s.label}</h2>
          <p class="full-section-sub">${s.subtitle}</p>
        </div>
        <div class="full-section-body">
          ${window.renderSectionContent(s.id)}
        </div>
      </section>
    `
      )
      .join("");
  }

  function updateHudProgress() {
    visitedCountEl.textContent = `${visitedShrines.size} / ${DATA.shrines.length}`;
    hudNav.querySelectorAll(".hud-pill").forEach((btn) => {
      const id = btn.getAttribute("data-shrine");
      btn.classList.toggle("is-visited", visitedShrines.has(id));
      btn.classList.toggle("is-active", activeModalId === id);
    });
    shrineTagEls.forEach((tag, id) => {
      tag.classList.toggle("is-visited", visitedShrines.has(id));
    });
  }

  function openShrineModal(shrine) {
    activeModalId = shrine.id;
    visitedShrines.add(shrine.id);
    player.lockedShrineId = shrine.id;
    player.autopilotShrine = null;

    modalNum.textContent = `${shrine.num} · ${shrine.shrineName}`;
    modalTitle.textContent = `${shrine.icon} ${shrine.label}`;
    modalSubtitle.textContent = shrine.subtitle;
    modalBody.innerHTML = window.renderSectionContent(shrine.id);
    modalBody.scrollTop = 0;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    updateHudProgress();
    playChime(540, 860);
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    activeModalId = null;
    updateHudProgress();
  }

  function stepModal(delta) {
    if (!activeModalId) return;
    const idx = DATA.shrines.findIndex((s) => s.id === activeModalId);
    if (idx === -1) return;
    const nextShrine = DATA.shrines[(idx + delta + DATA.shrines.length) % DATA.shrines.length];
    player.pos.set(nextShrine.pos3d.x, nextShrine.pos3d.y + 4, nextShrine.pos3d.z + 6);
    openShrineModal(nextShrine);
  }

  function flyToShrine(shrineId) {
    const shrine = DATA.shrines.find((s) => s.id === shrineId);
    if (!shrine) return;
    if (!gameStarted) startGame();
    if (fullViewOpen) toggleFullView(false);
    closeModal();
    player.lockedShrineId = null;
    player.autopilotShrine = shrine;
    playChime(440, 640);
  }

  function toggleFullView(forceState) {
    fullViewOpen = typeof forceState === "boolean" ? forceState : !fullViewOpen;
    fullViewOverlay.classList.toggle("is-open", fullViewOpen);
    fullViewOverlay.setAttribute("aria-hidden", String(!fullViewOpen));
    fullViewBtn.classList.toggle("is-active", fullViewOpen);
    if (fullViewOpen) {
      closeModal();
      DATA.shrines.forEach((s) => visitedShrines.add(s.id));
      updateHudProgress();
    }
  }

  function startGame() {
    gameStarted = true;
    welcomeOverlay.classList.add("is-hidden");
    playChime(480, 760);
  }

  // ---------- Input Handlers ----------
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.key === "Escape") {
      if (activeModalId) closeModal();
      else if (fullViewOpen) toggleFullView(false);
      return;
    }

    if (activeModalId) {
      if (e.key === "ArrowRight") stepModal(1);
      if (e.key === "ArrowLeft") stepModal(-1);
      return;
    }

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
    keys.add(e.key.toLowerCase());

    if ((e.key.toLowerCase() === "e" || e.key === "Enter") && gameStarted && !fullViewOpen) {
      const nearby = getClosestShrine(SHRINE_TRIGGER_DIST + 6);
      if (nearby) openShrineModal(nearby);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  canvas.addEventListener("pointerdown", (e) => {
    camState.dragging = true;
    camState.dragMoved = false;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!camState.dragging) return;
    const dx = e.clientX - camState.lastX;
    const dy = e.clientY - camState.lastY;
    if (Math.hypot(dx, dy) > 4) camState.dragMoved = true;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
    camState.yaw -= dx * 0.0055;
    camState.pitch = Math.max(-0.18, Math.min(1.05, camState.pitch + dy * 0.0045));
  });

  window.addEventListener("pointerup", (e) => {
    if (!camState.dragging) return;
    const wasClick = !camState.dragMoved;
    camState.dragging = false;
    if (wasClick && gameStarted && !activeModalId && !fullViewOpen) {
      pointerNdc.x = (e.clientX / viewW) * 2 - 1;
      pointerNdc.y = -(e.clientY / viewH) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(shrineInteractiveTargets, false);
      if (hits.length > 0 && hits[0].object.userData.shrineId) {
        flyToShrine(hits[0].object.userData.shrineId);
      }
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      camState.distance = Math.max(17, Math.min(48, camState.distance + e.deltaY * 0.02));
    },
    { passive: true }
  );

  // Mobile Touch D-Pad
  document.querySelectorAll("[data-dir]").forEach((btn) => {
    const dir = btn.getAttribute("data-dir");
    const setDir = (active) => {
      if (!active) {
        touchDir.x = 0;
        touchDir.y = 0;
        return;
      }
      touchDir.x = dir === "left" ? -1 : dir === "right" ? 1 : 0;
      touchDir.y = dir === "up" ? -1 : dir === "down" ? 1 : 0;
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      setDir(true);
    });
    btn.addEventListener("pointerup", () => setDir(false));
    btn.addEventListener("pointercancel", () => setDir(false));
    btn.addEventListener("pointerleave", () => setDir(false));
  });

  const boostBtn = document.getElementById("touch-boost");
  if (boostBtn) {
    boostBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      touchDir.boost = true;
    });
    boostBtn.addEventListener("pointerup", () => (touchDir.boost = false));
    boostBtn.addEventListener("pointercancel", () => (touchDir.boost = false));
  }

  startFlightBtn.addEventListener("click", startGame);
  openFullFromWelcomeBtn.addEventListener("click", () => {
    startGame();
    toggleFullView(true);
  });
  fullViewBtn.addEventListener("click", () => {
    if (!gameStarted) startGame();
    toggleFullView();
  });
  closeFullViewBtn.addEventListener("click", () => toggleFullView(false));
  modalCloseBtn.addEventListener("click", closeModal);
  modalBackSkyBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  modalPrevBtn.addEventListener("click", () => stepModal(-1));
  modalNextBtn.addEventListener("click", () => stepModal(1));
  sfxToggleBtn.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    sfxToggleBtn.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
    sfxToggleBtn.classList.toggle("is-muted", !sfxEnabled);
  });

  function getClosestShrine(maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const s of DATA.shrines) {
      const dx = player.pos.x - s.pos3d.x;
      const dy = player.pos.y - (s.pos3d.y + 4);
      const dz = player.pos.z - s.pos3d.z;
      const d = Math.hypot(dx, dy, dz);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  // ---------- 3D Simulation & Animation Loop ----------
  const tempVec = new THREE.Vector3();
  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const moveDir = new THREE.Vector3();

  function update(dt, time) {
    // Cloud drift
    for (const c of cloudSprites) {
      c.sprite.position.x += c.speed * dt;
      if (c.sprite.position.x > 240) c.sprite.position.x = -240;
    }

    // Animate 3D Sky Shrines
    for (const item of shrineMeshes) {
      item.group.position.y = item.shrine.pos3d.y + Math.sin(time * 1.4 + item.shrine.pos3d.x) * 0.45;
      item.portalRing.rotation.y = time * 1.1;
      item.portalRing.rotation.x = Math.sin(time * 0.9) * 0.28;
      item.innerOrb.rotation.y = -time * 1.6;
      item.innerOrb.position.y = 4.2 + Math.sin(time * 2.2) * 0.35;
    }

    let boosting = false;
    let currentSpeed = 0;

    if (!gameStarted) {
      // Smooth idle showcase orbit before user clicks Take Flight
      const a = time * 0.48;
      player.pos.set(Math.sin(a) * 18, DEFAULT_ALTITUDE + Math.sin(time * 1.2) * 1.6, Math.cos(a) * 18);
      player.yaw = a + Math.PI / 2;
      player.bank = -0.22;
      player.pitch = 0.06 * Math.cos(time * 1.2);
      currentSpeed = 16;
    } else if (!activeModalId && !fullViewOpen) {
      // Camera-relative planar controls
      let ix = touchDir.x;
      let iy = -touchDir.y; // forward is +iy
      let alt = 0;
      if (keys.has("w") || keys.has("arrowup")) iy += 1;
      if (keys.has("s") || keys.has("arrowdown")) iy -= 1;
      if (keys.has("a") || keys.has("arrowleft")) ix -= 1;
      if (keys.has("d") || keys.has("arrowright")) ix += 1;
      if (keys.has("r") || keys.has("q")) alt += 1;
      if (keys.has("f") || keys.has("c")) alt -= 1;

      boosting = keys.has("shift") || keys.has(" ") || touchDir.boost || Boolean(player.autopilotShrine);
      const maxSpd = boosting ? player.boostSpeed : player.speed;

      if (ix !== 0 || iy !== 0 || alt !== 0) {
        player.autopilotShrine = null;
        forwardVec.set(-Math.sin(camState.yaw), 0, -Math.cos(camState.yaw)).normalize();
        rightVec.set(Math.cos(camState.yaw), 0, -Math.sin(camState.yaw)).normalize();
        moveDir.set(0, 0, 0).addScaledVector(forwardVec, iy).addScaledVector(rightVec, ix);
        if (moveDir.lengthSq() > 0.001) moveDir.normalize();
        moveDir.y = alt * 0.65;
        if (moveDir.lengthSq() > 0.001) moveDir.normalize();

        player.vel.lerp(moveDir.multiplyScalar(maxSpd), Math.min(1, dt * 6));
      } else if (player.autopilotShrine) {
        const target = tempVec.set(
          player.autopilotShrine.pos3d.x,
          player.autopilotShrine.pos3d.y + 4.2,
          player.autopilotShrine.pos3d.z
        );
        const toTarget = target.sub(player.pos);
        const dist = toTarget.length();
        if (dist < SHRINE_TRIGGER_DIST - 2.5) {
          const arrived = player.autopilotShrine;
          player.autopilotShrine = null;
          player.vel.multiplyScalar(0.25);
          openShrineModal(arrived);
        } else {
          toTarget.normalize().multiplyScalar(Math.min(maxSpd, dist * 2.4 + 14));
          player.vel.lerp(toTarget, Math.min(1, dt * 6.5));
        }
      } else {
        // Gentle coasting glide + soft return toward shrine flight altitude
        player.vel.multiplyScalar(Math.pow(0.08, dt));
        player.pos.y += (DEFAULT_ALTITUDE - player.pos.y) * Math.min(1, dt * 0.35);
      }

      player.pos.addScaledVector(player.vel, dt);
      const horizDist = Math.hypot(player.pos.x, player.pos.z);
      if (horizDist > WORLD_RADIUS) {
        const s = WORLD_RADIUS / horizDist;
        player.pos.x *= s;
        player.pos.z *= s;
      }
      player.pos.y = Math.max(-2, Math.min(34, player.pos.y));

      currentSpeed = player.vel.length();
      if (currentSpeed > 2.2) {
        const targetYaw = Math.atan2(-player.vel.x, -player.vel.z);
        let diff = targetYaw - player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.yaw += diff * Math.min(1, dt * 8.5);
        player.bank += (Math.max(-0.55, Math.min(0.55, -diff * 1.1)) - player.bank) * Math.min(1, dt * 8);
        const targetPitch = Math.max(-0.45, Math.min(0.45, player.vel.y / Math.max(12, currentSpeed)));
        player.pitch += (targetPitch - player.pitch) * Math.min(1, dt * 7);
      } else {
        player.bank *= Math.pow(0.05, dt);
        player.pitch *= Math.pow(0.05, dt);
      }

      // Shrine proximity check
      if (player.lockedShrineId) {
        const locked = DATA.shrines.find((s) => s.id === player.lockedShrineId);
        if (locked) {
          const ld = Math.hypot(
            player.pos.x - locked.pos3d.x,
            player.pos.y - (locked.pos3d.y + 4),
            player.pos.z - locked.pos3d.z
          );
          if (ld > SHRINE_LEAVE_DIST) player.lockedShrineId = null;
        }
      }

      const insideShrine = getClosestShrine(SHRINE_TRIGGER_DIST);
      if (insideShrine && player.lockedShrineId !== insideShrine.id) {
        openShrineModal(insideShrine);
      }

      const nearShrine = getClosestShrine(SHRINE_TRIGGER_DIST + 7);
      if (nearShrine) {
        promptBanner.classList.add("is-visible");
        promptText.textContent = `Near ${nearShrine.label} — Press E or Enter to open`;
      } else {
        promptBanner.classList.remove("is-visible");
      }
    }

    // Record trail & articulate Rayquaza's 3D spine
    const headPos = trailHistory[0];
    if (headPos.distanceTo(player.pos) > 0.22) {
      trailHistory.unshift(player.pos.clone());
      if (trailHistory.length > TRAIL_MAX) trailHistory.pop();
    } else {
      trailHistory[0].copy(player.pos);
    }

    // Place segment 0 (head)
    const hoverOffset = Math.sin(time * 3.4) * 0.25;
    headGroup.position.set(player.pos.x, player.pos.y + hoverOffset, player.pos.z);
    headGroup.rotation.order = "YXZ";
    headGroup.rotation.y = player.yaw;
    headGroup.rotation.x = player.pitch;
    headGroup.rotation.z = player.bank;

    // Subtle jaw animation on boost
    jawGroup.rotation.x = boosting ? 0.22 + Math.sin(time * 12) * 0.08 : 0.04 + Math.sin(time * 2.6) * 0.03;

    // Place body segments along trail with serpentine wave
    let prevPos = headGroup.position;
    for (let i = 1; i < SEG_COUNT; i++) {
      const seg = rayquazaSegments[i];
      const dir = tempVec.copy(seg.position).sub(prevPos);
      if (dir.lengthSq() < 0.0001) dir.set(Math.sin(player.yaw), 0, Math.cos(player.yaw));
      dir.normalize();

      const targetPos = prevPos.clone().addScaledVector(dir, SEG_STEP);
      // Serpentine horizontal/vertical wave perpendicular to motion
      const waveAmp = (0.12 + i * 0.015) * (boosting ? 1.35 : 0.9);
      const wave = Math.sin(time * (boosting ? 8.5 : 5.2) - i * 0.52) * waveAmp;
      targetPos.x += Math.cos(player.yaw) * wave * 0.28;
      targetPos.z -= Math.sin(player.yaw) * wave * 0.28;
      targetPos.y += Math.cos(time * 4.2 - i * 0.48) * 0.05;

      seg.position.copy(targetPos);
      seg.lookAt(prevPos);
      seg.rotation.z += player.bank * (1 - i / SEG_COUNT) * 0.4;
      prevPos = seg.position;
    }

    // Wing-fin subtle aerodynamic flex + Rider Scarf wind ripple
    for (const w of wingRefs) {
      w.mesh.rotation.x = w.baseRotX + Math.sin(time * (boosting ? 11 : 5) + w.side) * 0.12;
    }
    for (let i = 0; i < scarfLinks.length; i++) {
      const s = scarfLinks[i];
      const spdFactor = Math.min(1.5, currentSpeed / 25 + 0.3);
      s.position.x = Math.sin(time * (9 + spdFactor * 4) - i * 0.7) * (0.06 + i * 0.045);
      s.position.y = 1.38 - i * 0.04 + Math.cos(time * 10 - i * 0.8) * (0.04 + i * 0.025);
    }

    // Wind streaks moving past Rayquaza
    for (const m of streakMeshes) {
      m.position.z += (12 + currentSpeed * 0.9) * dt;
      if (m.position.distanceTo(player.pos) > 58) {
        m.position.set(
          player.pos.x + (Math.random() - 0.5) * 70,
          player.pos.y + (Math.random() - 0.5) * 26,
          player.pos.z + (Math.random() - 0.5) * 70
        );
      }
      m.visible = currentSpeed > 8;
    }

    // Update Sun shadow center around player
    sunLight.position.copy(player.pos).addScaledVector(sunDir, 120);
    sunLight.target.position.copy(player.pos);
    sunLight.target.updateMatrixWorld();

    // Update Chase Camera smoothly
    const desiredFov = boosting ? 63 : 56;
    if (Math.abs(camera.fov - desiredFov) > 0.05) {
      camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 6);
      camera.updateProjectionMatrix();
    }

    camState.lookTarget.lerp(
      tempVec.set(player.pos.x, player.pos.y + 1.5, player.pos.z),
      Math.min(1, dt * 9)
    );
    const camX = camState.lookTarget.x + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    const camY = camState.lookTarget.y + Math.sin(camState.pitch) * camState.distance;
    const camZ = camState.lookTarget.z + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(camState.lookTarget);

    updateProjectedLabels();
    drawRadar();
  }

  function updateProjectedLabels() {
    const proj = new THREE.Vector3();
    for (const item of shrineMeshes) {
      const tag = shrineTagEls.get(item.shrine.id);
      if (!tag) continue;
      proj.copy(item.group.position);
      proj.y += 8.6;
      proj.project(camera);

      if (proj.z > 1 || proj.z < -1) {
        tag.classList.add("is-hidden");
        continue;
      }
      tag.classList.remove("is-hidden");
      const sx = (proj.x * 0.5 + 0.5) * viewW;
      const sy = (-proj.y * 0.5 + 0.5) * viewH;
      tag.style.left = `${Math.max(70, Math.min(viewW - 70, sx))}px`;
      tag.style.top = `${Math.max(84, Math.min(viewH - 42, sy))}px`;

      const dist = Math.round(player.pos.distanceTo(item.group.position));
      const distSpan = tag.querySelector(".tag-dist");
      if (distSpan) distSpan.textContent = `${dist}m`;
    }
  }

  function drawRadar() {
    const rw = radarCanvas.width;
    const rh = radarCanvas.height;
    radarCtx.clearRect(0, 0, rw, rh);
    radarCtx.fillStyle = "rgba(240, 253, 249, 0.92)";
    radarCtx.fillRect(0, 0, rw, rh);

    const cx = rw / 2;
    const cy = rh / 2;
    const scale = 0.58;

    // Outer boundary ring
    radarCtx.strokeStyle = "rgba(5, 150, 105, 0.22)";
    radarCtx.lineWidth = 1;
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, WORLD_RADIUS * scale * 0.55, 0, Math.PI * 2);
    radarCtx.stroke();

    for (const s of DATA.shrines) {
      const rx = cx + s.pos3d.x * scale * 0.68;
      const ry = cy + s.pos3d.z * scale * 0.44;
      radarCtx.fillStyle = visitedShrines.has(s.id) ? "#10b981" : s.accent;
      radarCtx.beginPath();
      radarCtx.arc(rx, ry, 4.2, 0, Math.PI * 2);
      radarCtx.fill();
    }

    const px = cx + player.pos.x * scale * 0.68;
    const py = cy + player.pos.z * scale * 0.44;
    radarCtx.fillStyle = "#0f172a";
    radarCtx.beginPath();
    radarCtx.arc(px, py, 4.5, 0, Math.PI * 2);
    radarCtx.fill();
    radarCtx.strokeStyle = "#fbbf24";
    radarCtx.lineWidth = 1.6;
    radarCtx.stroke();
  }

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    renderer.setSize(viewW, viewH);
  }

  let lastTs = performance.now();
  function animate(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt, ts / 1000);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  buildHudNav();
  buildFullPortfolioView();
  updateHudProgress();
  requestAnimationFrame(animate);
})();
