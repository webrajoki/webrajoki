// ============================================================
// 3d-scene.js — Three.js Background + Hero 3D Object
// ============================================================
const init3DScene = () => {

  // ============================================================
  // 1. BACKGROUND SCENE — Particles + Glowing Grid
  // ============================================================
  const bgContainer = document.getElementById('canvas-container');
  if (bgContainer) {
    const bgScene = new THREE.Scene();
    bgScene.fog = new THREE.FogExp2(0x080810, 0.0015);

    const bgCamera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    bgCamera.position.set(0, 12, 45);
    bgCamera.rotation.x = -0.22;

    const bgRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    bgRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    bgContainer.appendChild(bgRenderer.domElement);

    // ---- WAVE PARTICLES ----
    const particleCount = 3500;
    const waveGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(particleCount * 3);
    const colArr = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x6366f1); // Indigo
    const color2 = new THREE.Color(0xec4899); // Pink
    const color3 = new THREE.Color(0x22d3ee); // Cyan

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      posArr[i3]     = (Math.random() - 0.5) * 180;
      posArr[i3 + 1] = (Math.random() - 0.5) * 25;
      posArr[i3 + 2] = (Math.random() - 0.5) * 180;

      const t = Math.random();
      let col;
      if (t < 0.5) col = color1.clone().lerp(color2, t * 2);
      else         col = color2.clone().lerp(color3, (t - 0.5) * 2);

      colArr[i3]     = col.r;
      colArr[i3 + 1] = col.g;
      colArr[i3 + 2] = col.b;
    }

    waveGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    waveGeo.setAttribute('color',    new THREE.BufferAttribute(colArr, 3));

    const waveMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const waveMesh = new THREE.Points(waveGeo, waveMat);
    bgScene.add(waveMesh);

    // ---- GLOWING GRID ----
    const gridGroup = new THREE.Group();
    const gridColor1 = new THREE.Color(0x6366f1);
    const gridColor2 = new THREE.Color(0xec4899);
    const gridSize = 160;
    const gridDivisions = 20;
    const step = gridSize / gridDivisions;

    const lineMaterial = (color) => new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i <= gridDivisions; i++) {
      const x = -gridSize / 2 + i * step;
      const t = i / gridDivisions;
      const col = gridColor1.clone().lerp(gridColor2, t);

      // Lines along Z
      const zGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, -20, -gridSize / 2),
        new THREE.Vector3(x, -20,  gridSize / 2),
      ]);
      gridGroup.add(new THREE.Line(zGeo, lineMaterial(col)));

      // Lines along X
      const z = -gridSize / 2 + i * step;
      const xGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-gridSize / 2, -20, z),
        new THREE.Vector3( gridSize / 2, -20, z),
      ]);
      gridGroup.add(new THREE.Line(xGeo, lineMaterial(gridColor2.clone().lerp(gridColor1, t))));
    }

    bgScene.add(gridGroup);

    // Mouse + Scroll
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX - window.innerWidth  / 2) * 0.03;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.03;
    });

    let scrollY = 0;
    window.addEventListener('scroll', () => { scrollY = window.scrollY; });

    const bgClock = new THREE.Clock();

    const animateBg = () => {
      const t = bgClock.getElapsedTime();

      // Wave animation
      const pos = waveMesh.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const idx = i * 3;
        const x = pos[idx];
        const z = pos[idx + 2];
        pos[idx + 1] =
          Math.sin(t * 0.4 + x * 0.04) * 4 +
          Math.cos(t * 0.25 + z * 0.04) * 4 - 12;
      }
      waveMesh.geometry.attributes.position.needsUpdate = true;

      // Very slow grid pulse
      gridGroup.children.forEach((line, i) => {
        line.material.opacity = 0.1 + 0.08 * Math.sin(t * 0.5 + i * 0.3);
      });

      // Camera float
      bgCamera.position.x += (mouseX - bgCamera.position.x) * 0.04;
      bgCamera.position.y = 12 - scrollY * 0.015 + mouseY * 0.4;
      bgCamera.lookAt(0, -8, 0);

      bgRenderer.render(bgScene, bgCamera);
      requestAnimationFrame(animateBg);
    };
    animateBg();

    window.addEventListener('resize', () => {
      bgCamera.aspect = window.innerWidth / window.innerHeight;
      bgCamera.updateProjectionMatrix();
      bgRenderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ============================================================
  // 2. HERO 3D OBJECT — Abstract Tech Sphere
  // ============================================================
  const charContainer = document.getElementById('hero-character-container');
  if (charContainer) {
    const charScene = new THREE.Scene();

    const charCamera = new THREE.PerspectiveCamera(
      40,                                                   // narrower FOV = less distortion
      charContainer.clientWidth / charContainer.clientHeight,
      0.1,
      100
    );
    charCamera.position.z = 16;                           // pulled back so outer ring (r=4) fits fully

    const charRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    charRenderer.setSize(charContainer.clientWidth, charContainer.clientHeight);
    charRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // Make sure the canvas itself does not clip
    charRenderer.domElement.style.overflow = 'visible';
    charContainer.appendChild(charRenderer.domElement);

    const characterGroup = new THREE.Group();

    // ----- CORE ICOSAHEDRON -----
    const coreGeo = new THREE.IcosahedronGeometry(2, 1);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x0f0f20,
      emissive: 0x1a1a3e,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.92,
      shininess: 100,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);

    // Wireframe overlay
    const edgesGeo = new THREE.EdgesGeometry(coreGeo);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.9,
    });
    const coreWire = new THREE.LineSegments(edgesGeo, edgesMat);
    coreMesh.add(coreWire);
    characterGroup.add(coreMesh);

    // ----- OUTER RING 1 -----
    const ring1Geo = new THREE.TorusGeometry(3.4, 0.04, 8, 80);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.5;
    characterGroup.add(ring1);

    // ----- OUTER RING 2 -----
    const ring2Geo = new THREE.TorusGeometry(4.0, 0.03, 8, 80);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.4,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.z = Math.PI / 6;
    characterGroup.add(ring2);

    // ----- ORBITING PARTICLES -----
    const orbitGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const orbitMatIndigo = new THREE.MeshPhysicalMaterial({
      color: 0x6366f1, emissive: 0x6366f1,
      emissiveIntensity: 1.5, roughness: 0.1, metalness: 0.5,
    });
    const orbitMatPink = new THREE.MeshPhysicalMaterial({
      color: 0xec4899, emissive: 0xec4899,
      emissiveIntensity: 1.5, roughness: 0.1, metalness: 0.5,
    });
    const orbitMatCyan = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee, emissive: 0x22d3ee,
      emissiveIntensity: 1.5, roughness: 0.1, metalness: 0.5,
    });

    const orbitMats = [orbitMatIndigo, orbitMatPink, orbitMatCyan];
    const orbitParticles = [];
    const NUM_ORBIT = 16;

    for (let i = 0; i < NUM_ORBIT; i++) {
      const mat = orbitMats[i % orbitMats.length];
      const mesh = new THREE.Mesh(orbitGeo, mat);

      const phi   = Math.acos(-1 + (2 * i) / NUM_ORBIT);
      const theta = Math.sqrt(NUM_ORBIT * Math.PI) * phi;
      const r = 3.4 + Math.random() * 1.5;

      mesh.position.setFromSphericalCoords(r, phi, theta);
      orbitParticles.push({
        mesh,
        orbitRadius: r,
        phi,
        theta: theta + Math.random() * 0.5,
        speed: 0.004 + Math.random() * 0.006,
        axisX: (Math.random() - 0.5),
        axisY: (Math.random() - 0.5),
      });
      characterGroup.add(mesh);
    }

    // ----- SMALL FLOATING CUBES -----
    const smallCubeGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    const cubes = [];
    const NUM_CUBES = 6;
    for (let i = 0; i < NUM_CUBES; i++) {
      const mat = new THREE.MeshPhongMaterial({
        color: i % 2 === 0 ? 0x6366f1 : 0xec4899,
        emissive: i % 2 === 0 ? 0x6366f1 : 0xec4899,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(smallCubeGeo, mat);
      const angle = (i / NUM_CUBES) * Math.PI * 2;
      const radius = 5 + Math.random();
      mesh.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 3,
        Math.sin(angle) * radius
      );
      cubes.push({
        mesh,
        angle,
        radius,
        speed: 0.003 + Math.random() * 0.003,
        ry: (Math.random() - 0.5) * 0.04,
      });
      characterGroup.add(mesh);
    }

    charScene.add(characterGroup);

    // Lights
    charScene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const pointLightA = new THREE.PointLight(0x6366f1, 3, 20);
    pointLightA.position.set(5, 5, 5);
    charScene.add(pointLightA);
    const pointLightB = new THREE.PointLight(0xec4899, 2, 20);
    pointLightB.position.set(-5, -3, 5);
    charScene.add(pointLightB);
    const pointLightC = new THREE.PointLight(0x22d3ee, 1.5, 15);
    pointLightC.position.set(0, -5, -5);
    charScene.add(pointLightC);

    // Mouse interaction
    let targetRotX = 0, targetRotY = 0;

    charContainer.addEventListener('mousemove', (e) => {
      const rect = charContainer.getBoundingClientRect();
      targetRotY = ((e.clientX - rect.left) / rect.width  - 0.5) * 0.8;
      targetRotX = ((e.clientY - rect.top)  / rect.height - 0.5) * 0.5;
    });

    charContainer.addEventListener('mouseleave', () => {
      targetRotX = 0;
      targetRotY = 0;
    });

    const charClock = new THREE.Clock();

    const animateChar = () => {
      const t = charClock.getElapsedTime();

      // Core floating + rotation
      characterGroup.position.y = Math.sin(t * 1.2) * 0.4;
      coreMesh.rotation.x += 0.004;
      coreMesh.rotation.y += 0.007;

      // Rings
      ring1.rotation.z += 0.006;
      ring2.rotation.x += 0.004;
      ring2.rotation.y -= 0.005;

      // Orbiting particles
      orbitParticles.forEach((p) => {
        p.theta += p.speed;
        p.mesh.position.setFromSphericalCoords(
          p.orbitRadius,
          p.phi + Math.sin(t * 0.4) * 0.3,
          p.theta
        );
        p.mesh.rotation.x += 0.02;
        p.mesh.rotation.y += 0.01;
      });

      // Floating cubes
      cubes.forEach((c) => {
        c.angle += c.speed;
        c.mesh.position.x = Math.cos(c.angle) * c.radius;
        c.mesh.position.z = Math.sin(c.angle) * c.radius;
        c.mesh.position.y += Math.sin(t * 0.7 + c.angle) * 0.005;
        c.mesh.rotation.y += c.ry;
        c.mesh.rotation.x += c.ry * 0.5;
      });

      // Pulsing point lights
      pointLightA.intensity = 2.5 + Math.sin(t * 2) * 0.5;
      pointLightB.intensity = 1.8 + Math.cos(t * 1.5) * 0.4;

      // Smooth mouse follow
      characterGroup.rotation.y += (targetRotY - characterGroup.rotation.y) * 0.05;
      characterGroup.rotation.x += (targetRotX - characterGroup.rotation.x) * 0.05;

      charRenderer.render(charScene, charCamera);
      requestAnimationFrame(animateChar);
    };
    animateChar();

    window.addEventListener('resize', () => {
      if (charContainer.clientWidth > 0 && charContainer.clientHeight > 0) {
        charCamera.aspect = charContainer.clientWidth / charContainer.clientHeight;
        charCamera.updateProjectionMatrix();
        charRenderer.setSize(charContainer.clientWidth, charContainer.clientHeight);
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', init3DScene);
