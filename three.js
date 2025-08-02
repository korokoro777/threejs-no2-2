import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.appendChild(renderer.domElement);
//オフスクリーンレンダリング
const rtWidth = 1000;
const rtHeight = 1000;
const renderTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight);
const rtCamera = new THREE.PerspectiveCamera(75, rtWidth / rtHeight, 0.1, 5);
rtCamera.position.z = 2; 
const rtScene = new THREE.Scene();
rtScene.background = new THREE.Color('white');
const rtGeometry = createStarGeometry();
const rtMaterial = new THREE.MeshNormalMaterial();
const star = new THREE.Mesh(rtGeometry, rtMaterial);
rtScene.add(star)

//camera
const cameraPole = new THREE.Object3D();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0,1,3)
scene.add(cameraPole);
cameraPole.add(camera);
const controls = new OrbitControls(camera, renderer.domElement);
const directionalLight = new THREE.DirectionalLight(0xffffff);
camera.add(directionalLight);
//オフスクリーンを適応する物体
const geometry = new THREE.BoxGeometry(1,1,1);
const material = new THREE.MeshPhongMaterial({
    map: renderTarget.texture,
  });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

init();
renderer.setAnimationLoop(animate);
window.addEventListener("resize", init);
function animate() {
  star.rotation.x += 0.01
  star.rotation.y += 0.01
  cameraPole.rotation.y += 0.005
  renderer.setClearColor(0x115558);
  renderer.setRenderTarget(renderTarget);
  renderer.render(rtScene, rtCamera);
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}

function init() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  resizeRendererToDisplaySize(renderer);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function resizeRendererToDisplaySize(renderer) {
  const canvas = renderer.domElement;
  const pixelRatio = window.devicePixelRatio;
  const width = (canvas.clientWidth * pixelRatio) | 0;
  const height = (canvas.clientHeight * pixelRatio) | 0;
  const needResize = canvas.width !== width || canvas.height !== height;
  if (needResize) {
    renderer.setSize(width, height, false);
  }
  return needResize;
}
//星型
function createStarGeometry(innerRadius = 0.3, outerRadius = 0.6, points = 5) {
  const shape = new THREE.Shape();
  const PI2 = Math.PI * 2;
  const inc = PI2 / (points * 2);
  shape.moveTo(outerRadius, 0);
  let inner = true;
  for (let i = inc; i < PI2; i += inc) {
    const radius = inner ? innerRadius : outerRadius;
    shape.lineTo(Math.cos(i) * radius, Math.sin(i) * radius);
    inner = !inner;
  }
  const extrudeSettings = {
    steps: 1,
    depth: 0.2,
    bevelEnabled: false,
  };
  return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}
