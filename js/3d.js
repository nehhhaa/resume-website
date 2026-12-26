import * as THREE from 'three';

const canvas = document.querySelector('#universe');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070914, 0.035);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x070914, 0);

scene.add(new THREE.AmbientLight(0x9c9aff, 1.3));
const keyLight = new THREE.PointLight(0x72e6ed, 32, 30);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);
const violetLight = new THREE.PointLight(0x895bff, 28, 25);
violetLight.position.set(-4, -2, 2);
scene.add(violetLight);

const core = new THREE.Group();
scene.add(core);
const coreGeo = new THREE.IcosahedronGeometry(1.35, 1);
const coreMat = new THREE.MeshStandardMaterial({ color: 0x9b83ff, metalness: 0.82, roughness: 0.2, flatShading: true, emissive: 0x28145f, emissiveIntensity: 0.55 });
const crystal = new THREE.Mesh(coreGeo, coreMat);
core.add(crystal);

const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.52, 1), new THREE.MeshBasicMaterial({ color: 0x8cecf0, wireframe: true, transparent: true, opacity: 0.28 }));
core.add(wire);

const ringMat = new THREE.MeshBasicMaterial({ color: 0x9a87f7, transparent: true, opacity: 0.55 });
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.009, 8, 180), ringMat);
ring1.rotation.x = 1.05; ring1.rotation.y = 0.3; core.add(ring1);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: 0x68e1e8, transparent: true, opacity: 0.45 }));
ring2.rotation.x = 0.35; ring2.rotation.y = 1.1; core.add(ring2);

const satellites = [];
const palette = [0x72e6ed, 0xb29aff, 0xeeeaff, 0x7c8fff];
for (let i = 0; i < 12; i++) {
  const geo = i % 3 === 0 ? new THREE.OctahedronGeometry(0.12 + Math.random() * 0.12) : new THREE.BoxGeometry(0.12, 0.12, 0.12);
  const mat = new THREE.MeshStandardMaterial({ color: palette[i % palette.length], metalness: 0.65, roughness: 0.25, emissive: palette[i % palette.length], emissiveIntensity: 0.18 });
  const mesh = new THREE.Mesh(geo, mat);
  const angle = i / 12 * Math.PI * 2;
  mesh.position.set(Math.cos(angle) * (2.7 + Math.random() * 1.2), Math.sin(angle) * (1.5 + Math.random() * 1.2), (Math.random() - 0.5) * 2.5);
  scene.add(mesh);
  satellites.push({ mesh, angle, speed: 0.12 + Math.random() * 0.2, radius: Math.hypot(mesh.position.x, mesh.position.y), phase: Math.random() * 6 });
}

const starPositions = [];
for (let i = 0; i < 950; i++) starPositions.push((Math.random() - 0.5) * 38, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 18 - 3);
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xb5b9ff, size: 0.018, transparent: true, opacity: 0.8 }));
scene.add(stars);

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', e => {
  pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  pointer.x += (pointer.tx - pointer.x) * 0.035;
  pointer.y += (pointer.ty - pointer.y) * 0.035;
  core.rotation.y = t * 0.13 + pointer.x * 0.16;
  core.rotation.x = Math.sin(t * 0.18) * 0.15 + pointer.y * 0.12;
  crystal.rotation.y = t * 0.08;
  wire.rotation.x = -t * 0.07;
  ring1.rotation.z = t * 0.12;
  ring2.rotation.z = -t * 0.09;
  satellites.forEach(s => {
    s.angle += s.speed * 0.002;
    s.mesh.position.x = Math.cos(s.angle + t * s.speed) * s.radius;
    s.mesh.position.y = Math.sin(s.angle + t * s.speed) * s.radius * 0.55;
    s.mesh.rotation.x += 0.004;
    s.mesh.rotation.y += 0.006;
  });
  stars.rotation.y = t * 0.006;
  camera.position.x += (pointer.x * 0.38 - camera.position.x) * 0.025;
  camera.position.y += (-pointer.y * 0.25 - camera.position.y) * 0.025;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
