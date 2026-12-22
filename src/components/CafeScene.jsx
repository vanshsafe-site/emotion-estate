import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * First-person 3D Cafe Scene with Kevin sitting across a compact bistro table.
 * Responsive camera & table proportions ensure the table never looks too long on phones.
 */
export default function CafeScene({ alive = false, breathing = false, className = "" }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ alive, breathing });
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    stateRef.current = { alive, breathing };
  }, [alive, breathing]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x16110e);
    scene.fog = new THREE.FogExp2(0x16110e, 0.085);

    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 30);

    const updateSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      const isPhone = aspect < 0.85;

      // Responsive FOV and first-person seating distance so the table stays compact on phones
      camera.fov = isPhone ? 54 : 44;
      camera.aspect = aspect;
      camera.position.set(0, isPhone ? 1.24 : 1.18, isPhone ? 1.32 : 1.44);
      camera.lookAt(0, isPhone ? 0.92 : 0.94, -0.85);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    // --- Lighting (Warm Cafe Ambience) ---
    const ambient = new THREE.AmbientLight(0xffe4c4, 0.55);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xffd6a5, 0x2b1d16, 0.5);
    scene.add(hemi);

    const pendantLight = new THREE.PointLight(0xffb36b, 3.2, 8, 1.6);
    pendantLight.position.set(0, 2.35, 0.05);
    pendantLight.castShadow = true;
    pendantLight.shadow.mapSize.set(1024, 1024);
    pendantLight.shadow.bias = -0.002;
    scene.add(pendantLight);

    const candleLight = new THREE.PointLight(0xff9e44, 1.4, 3.2, 1.8);
    candleLight.position.set(-0.26, 0.92, 0.02);
    scene.add(candleLight);

    const windowLight = new THREE.DirectionalLight(0x8ecae6, 0.45);
    windowLight.position.set(-3, 2.2, -2.5);
    scene.add(windowLight);

    // --- Materials ---
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.55, metalness: 0.08 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.7, metalness: 0.05 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x261912, roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x2e1f18, roughness: 0.9 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.3, metalness: 0.75 });
    const ceramicCream = new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.25 });
    const ceramicSage = new THREE.MeshStandardMaterial({ color: 0x84a98c, roughness: 0.3 });
    const coffeeMat = new THREE.MeshStandardMaterial({ color: 0x2b170e, roughness: 0.15 });

    // --- Room: Floor & Back Wall (wide enough for any aspect ratio) ---
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), wallMat);
    backWall.position.set(0, 5, -3.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Warm Cafe Window on Back-Left Wall
    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 0.1), darkWoodMat);
    windowFrame.position.set(-1.6, 1.65, -3.15);
    scene.add(windowFrame);

    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.98, 1.38),
      new THREE.MeshBasicMaterial({ color: 0x1d2d44 })
    );
    windowGlass.position.set(-1.6, 1.65, -3.09);
    scene.add(windowGlass);

    // Soft city/evening bokeh lights outside the window
    const bokehColors = [0xffb703, 0xfb8500, 0x8ecae6, 0xffd166];
    for (let i = 0; i < 10; i++) {
      const b = new THREE.Mesh(
        new THREE.CircleGeometry(0.035 + (i % 3) * 0.02, 16),
        new THREE.MeshBasicMaterial({
          color: bokehColors[i % bokehColors.length],
          transparent: true,
          opacity: 0.55,
        })
      );
      b.position.set(-2.35 + (i * 0.16), 1.15 + ((i * 37) % 10) * 0.09, -3.08);
      scene.add(b);
    }

    // --- Compact Bistro Table (never too long on phone) ---
    const tableGroup = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.66, 0.055, 48), woodMat);
    tableTop.scale.set(1.12, 1, 0.82); // Compact oval bistro table
    tableTop.position.y = 0.75;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.015, 12, 48), brassMat);
    tableRim.rotation.x = Math.PI / 2;
    tableRim.scale.set(1.12, 0.82, 1);
    tableRim.position.y = 0.75;
    tableGroup.add(tableRim);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 20), darkWoodMat);
    pedestal.position.y = 0.38;
    pedestal.castShadow = true;
    tableGroup.add(pedestal);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.04, 24), darkWoodMat);
    base.position.y = 0.02;
    base.receiveShadow = true;
    tableGroup.add(base);
    scene.add(tableGroup);

    // --- Table Props: Two Mugs, Candle, Succulent ---
    const createMug = (mat, x, z) => {
      const g = new THREE.Group();
      const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.008, 24), darkWoodMat);
      coaster.position.y = 0.004;
      g.add(coaster);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 24), mat);
      cup.position.y = 0.052;
      cup.castShadow = true;
      g.add(cup);

      const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.041, 20), coffeeMat);
      coffee.rotation.x = -Math.PI / 2;
      coffee.position.y = 0.093;
      g.add(coffee);

      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 10, 20, Math.PI), mat);
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.045, 0.052, 0);
      g.add(handle);

      g.position.set(x, 0.778, z);
      return g;
    };

    // User's foreground mug (bottom-right of first-person view) & Kevin's mug
    scene.add(createMug(ceramicCream, 0.28, 0.26));
    scene.add(createMug(ceramicSage, -0.22, -0.24));

    // Warm table candle
    const candleHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.07, 20), brassMat);
    candleHolder.position.set(-0.26, 0.81, 0.02);
    candleHolder.castShadow = true;
    scene.add(candleHolder);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffc300 })
    );
    flame.scale.set(0.8, 1.5, 0.8);
    flame.position.set(-0.26, 0.865, 0.02);
    scene.add(flame);

    // Small succulent plant
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.036, 0.07, 18),
      new THREE.MeshStandardMaterial({ color: 0xc97a57, roughness: 0.75 })
    );
    pot.position.set(0.24, 0.813, -0.06);
    pot.castShadow = true;
    scene.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x52796f, roughness: 0.55 });
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), leafMat);
      const a = (i / 6) * Math.PI * 2;
      leaf.scale.set(1.2, 0.7, 0.8);
      leaf.position.set(0.24 + Math.cos(a) * 0.024, 0.855, -0.06 + Math.sin(a) * 0.024);
      scene.add(leaf);
    }

    // --- Steam Particles ---
    const steamParticles = [];
    const steamGeo = new THREE.SphereGeometry(0.012, 8, 8);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 });
      const p = new THREE.Mesh(steamGeo, mat);
      const isUser = i < 6;
      p.userData = {
        baseX: isUser ? 0.28 : -0.22,
        baseZ: isUser ? 0.26 : -0.24,
        offset: (i % 6) * 0.65,
      };
      scene.add(p);
      steamParticles.push(p);
    }

    // --- Kevin (Seated Across the Table) ---
    const kevinGroup = new THREE.Group();
    kevinGroup.position.set(0, 0, -0.96);

    // Cozy Cafe Chair behind Kevin
    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.55, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x4a3123, roughness: 0.7 })
    );
    chairBack.position.set(0, 0.82, -0.22);
    chairBack.castShadow = true;
    kevinGroup.add(chairBack);

    // Kevin's Torso (Warm Sage/Amber Sweater)
    const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x457b9d, roughness: 0.75 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.26, 12, 24), sweaterMat);
    torso.position.set(0, 0.78, 0);
    torso.castShadow = true;
    kevinGroup.add(torso);

    // Kevin's Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.13, 0.02);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4d3b8, roughness: 0.55 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 28, 28), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // Soft Hair
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x2b1d16, roughness: 0.8 });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.y = 0.02;
    hair.rotation.x = -0.2;
    headGroup.add(hair);

    // Warm Glowing Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d1a18 });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), eyeMat);
    leftEye.position.set(-0.052, 0.015, 0.14);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), eyeMat);
    rightEye.position.set(0.052, 0.015, 0.14);
    headGroup.add(leftEye, rightEye);

    // Gentle Smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.005, 8, 16, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x8d5b4c })
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.032, 0.142);
    headGroup.add(smile);

    kevinGroup.add(headGroup);
    scene.add(kevinGroup);

    // --- Animation Loop ---
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { alive: isAlive, breathing: isBreathing } = stateRef.current;

      // Subtle breathing & attentive head motion for Kevin
      const breathSpeed = isBreathing ? 1.2 : 1.8;
      const breathAmp = isBreathing ? 0.025 : 0.012;
      torso.scale.y = 1 + Math.sin(t * breathSpeed) * breathAmp;
      headGroup.position.y = 1.13 + Math.sin(t * breathSpeed) * (breathAmp * 0.5);
      headGroup.rotation.y = Math.sin(t * 0.6) * (isAlive ? 0.09 : 0.04);
      headGroup.rotation.z = Math.sin(t * 0.45) * 0.03;

      // Gentle eye blink every ~4 seconds
      const blink = Math.sin(t * 1.5) > 0.985 ? 0.15 : 1;
      leftEye.scale.y = blink;
      rightEye.scale.y = blink;

      // Candle flicker
      candleLight.intensity = 1.35 + Math.sin(t * 7.3) * 0.12 + Math.cos(t * 11.1) * 0.08;
      flame.scale.y = 1.45 + Math.sin(t * 9.5) * 0.18;

      // Rising coffee steam
      for (const p of steamParticles) {
        const cycle = (t * 0.35 + p.userData.offset) % 1;
        p.position.set(
          p.userData.baseX + Math.sin(t * 1.5 + p.userData.offset) * 0.012,
          0.88 + cycle * 0.22,
          p.userData.baseZ + Math.cos(t * 1.2 + p.userData.offset) * 0.01
        );
        p.material.opacity = (1 - cycle) * 0.16;
        p.scale.setScalar(0.7 + cycle * 1.1);
      }

      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    window.addEventListener("resize", updateSize);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className={`cafe-scene cafe-scene-fallback ${className}`} aria-hidden="true">
        <div className="cafe-fallback-glow" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`cafe-scene ${className}`}
      role="img"
      aria-label="Cozy 3D cafe with Kevin sitting across the table"
    />
  );
}
