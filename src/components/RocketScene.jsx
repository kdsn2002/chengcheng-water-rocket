import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function RocketScene({ mode = "home", rocket, flight, night = false }) {
  const host = useRef(null);
  const drag = useRef({ down: false, x: 0, y: 0 });
  const rocketRef = useRef(rocket);
  const flightRef = useRef(flight);
  rocketRef.current = rocket;
  flightRef.current = flight;
  const partSignature = (rocket?.parts || []).map(p => p.type).join("|");

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(night ? 0x071326 : 0x8bc9ed);
    scene.fog = new THREE.Fog(scene.background, 24, 90);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 180);
    camera.position.set(10, 8, 16);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xd9efff, 0x536d3d, night ? 0.45 : 1.25));
    const sun = new THREE.DirectionalLight(night ? 0x9abaff : 0xfff1d2, night ? 0.7 : 2.2);
    sun.position.set(-8, 16, 9); sun.castShadow = true; scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: night ? 0x142c28 : 0x5b9a4c, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.08; ground.receiveShadow = true; scene.add(ground);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.3, 48), new THREE.MeshStandardMaterial({ color: 0x687887, metalness: 0.3, roughness: 0.7 }));
    pad.position.set(0, 0.08, 0); pad.receiveShadow = true; scene.add(pad);

    const rocketGroup = new THREE.Group(); scene.add(rocketGroup);
    const bottleCount = Math.max(1, rocketRef.current?.parts?.filter(p => p.type.startsWith("bottle")).length || 1);
    const bottleMat = new THREE.MeshStandardMaterial({ color: 0x8ed8dc, transparent: true, opacity: 0.88, roughness: 0.22, metalness: 0.08 });
    for (let i = 0; i < bottleCount; i++) {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.15, 24), bottleMat);
      body.position.y = 1.25 + i * 1.95; body.castShadow = true; rocketGroup.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.45, 20), bottleMat);
      neck.position.y = 2.55 + i * 1.95; rocketGroup.add(neck);
    }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.49, 1.05, 24), new THREE.MeshStandardMaterial({ color: 0xe34d3e, roughness: 0.4 }));
    nose.position.y = bottleCount * 1.95 + 1.55; nose.castShadow = true; rocketGroup.add(nose);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.55, 20), new THREE.MeshStandardMaterial({ color: 0xc4cbd0, metalness: 0.7, roughness: 0.25 }));
    nozzle.position.y = 0.12; rocketGroup.add(nozzle);
    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.65), new THREE.MeshStandardMaterial({ color: 0xe34d3e }));
      fin.position.set(i === 0 ? 0.38 : i === 1 ? -0.38 : 0, 0.55, i === 2 ? 0.42 : -0.42);
      fin.rotation.z = i === 0 ? -0.45 : i === 1 ? 0.45 : 0; rocketGroup.add(fin);
    }

    const stand = new THREE.Group();
    const standMat = new THREE.MeshStandardMaterial({ color: 0x414f5e, metalness: 0.55 });
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), standMat);
      leg.position.set(Math.cos(i * 2.09) * 0.9, 1.15, Math.sin(i * 2.09) * 0.9);
      leg.rotation.z = (leg.position.x > 0 ? -1 : 1) * 0.18; stand.add(leg);
    }
    scene.add(stand);

    for (let i = 0; i < 15; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x76513a }));
      trunk.position.y = 0.7; tree.add(trunk);
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + Math.random() * 0.45, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x347d4a : 0x4c9656 }));
      crown.position.y = 1.8; crown.castShadow = true; tree.add(crown);
      const angle = i / 15 * Math.PI * 2; const radius = 9 + Math.random() * 13;
      tree.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius); scene.add(tree);
    }

    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    for (let i = 0; i < 8; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.65 + Math.random() * 0.35, 12, 10), cloudMat);
        puff.position.set(j * 0.72, Math.random() * 0.35, 0); cloud.add(puff);
      }
      cloud.position.set(-17 + i * 5, 8 + Math.random() * 5, -12 - Math.random() * 12); scene.add(cloud);
    }
    const earth = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 24), new THREE.MeshStandardMaterial({ color: 0x236caa, roughness: 0.8 }));
    earth.position.set(18, 8, -28); scene.add(earth);
    const land = new THREE.Mesh(new THREE.SphereGeometry(3.43, 18, 12), new THREE.MeshStandardMaterial({ color: 0x4c9a67, wireframe: true, transparent: true, opacity: 0.5 }));
    land.position.copy(earth.position); scene.add(land);

    const waterGeo = new THREE.BufferGeometry();
    const waterPositions = new Float32Array(180 * 3);
    waterGeo.setAttribute("position", new THREE.BufferAttribute(waterPositions, 3));
    const water = new THREE.Points(waterGeo, new THREE.PointsMaterial({ color: 0x9beaff, size: 0.16, transparent: true, opacity: 0.85 }));
    scene.add(water);

    const resize = () => {
      const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize); observer.observe(root); resize();
    const pointerDown = e => { drag.current = { down: true, x: e.clientX, y: e.clientY }; };
    const pointerMove = e => {
      if (!drag.current.down) return;
      rocketGroup.rotation.y += (e.clientX - drag.current.x) * 0.008;
      rocketGroup.rotation.x += (e.clientY - drag.current.y) * 0.004;
      drag.current.x = e.clientX; drag.current.y = e.clientY;
    };
    const pointerUp = () => { drag.current.down = false; };
    const wheel = e => { camera.position.multiplyScalar(e.deltaY > 0 ? 1.06 : 0.94); };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove); window.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("wheel", wheel, { passive: true });
    const clock = new THREE.Clock();
    let frame;
    const animate = () => {
      const t = clock.getElapsedTime();
      const currentFlight = flightRef.current;
      if (mode === "home") rocketGroup.rotation.y = Math.sin(t * 0.22) * 0.12;
      if (mode === "launch") {
        rocketGroup.position.y = Math.min(13, Math.max(0, (currentFlight?.altitude || 0) * 0.025));
        rocketGroup.rotation.z = -(currentFlight?.pitch || 0) * Math.PI / 180;
        const p = waterGeo.attributes.position.array;
        for (let i = 0; i < 180; i++) {
          p[i * 3] = (Math.random() - 0.5) * (currentFlight?.active ? 1.2 : 0.25);
          p[i * 3 + 1] = Math.random() * (currentFlight?.active ? 2.2 : 0.15) - 1.5 + rocketGroup.position.y;
          p[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
        }
        waterGeo.attributes.position.needsUpdate = true;
        water.visible = !!currentFlight?.active;
      } else water.visible = false;
      earth.rotation.y = t * 0.035;
      camera.lookAt(0, mode === "launch" ? 3 + rocketGroup.position.y * 0.35 : 2.6, 0);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointermove", pointerMove); window.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("wheel", wheel);
      scene.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose()); });
      renderer.dispose(); root.removeChild(renderer.domElement);
    };
  }, [mode, night, partSignature]);
  return <div className="three-host" ref={host} />;
}
