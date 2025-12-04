import * as THREE from "https://cdn.skypack.dev/three@0.129.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.skypack.dev/three@0.129.0/examples/jsm/loaders/GLTFLoader.js";

console.log("script loaded");

// BASIC SCENE SETUP
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 6, 30);
camera.rotation.x = -0.22;
camera.lookAt(0, -1, 0);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("container3D").appendChild(renderer.domElement);

// LIGHTS
const topLight = new THREE.DirectionalLight(0xffffff, 1);
topLight.position.set(500, 500, 500);
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0x444444, 1.2);
scene.add(ambientLight);

// LOAD MODEL
const loader = new GLTFLoader();
let object = null;
let screenMesh = null;

let baseRotX = 0;
let baseRotY = 0;

loader.load(
  "models/laptop/laptop.gltf",
  (gltf) => {
    console.log("GLTF loaded");
    object = gltf.scene;

    object.scale.set(5, 5, 5);
    object.position.set(0, -1, 0);

    object.rotation.set(0, -1.7, 0);
    scene.add(object);

    baseRotX = object.rotation.x;
    baseRotY = object.rotation.y;

    object.traverse((child) => {
      if (child.isMesh && child.name === "Object_58") {
        screenMesh = child;
      }
    });

    if (screenMesh) {
      screenMesh.material = new THREE.MeshBasicMaterial({ color: 0x000000 });
    }
  },
  (xhr) => console.log((xhr.loaded / xhr.total) * 100 + "% loaded"),
  (error) => console.error("Model load error:", error)
);

// MOUSE
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

document.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// SPACEBAR LOGIC
let stage = 0;
const hint = document.getElementById("hint");
const flash = document.getElementById("flash");

const NEXT_PAGE_URL = "page2.html";

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();

    if (stage === 0) {
      if (screenMesh) {
        screenMesh.material.color.set(0xffffff);
      }
      stage = 1;
      if (hint) hint.textContent = "PRESS SPACEBAR TO CONTINUE";
    } else if (stage === 1) {
      stage = 2;
      if (flash) flash.classList.add("flash-on");
      if (hint) hint.textContent = "";

      setTimeout(() => {
        window.location.href = NEXT_PAGE_URL;
      }, 400);
    }
  }
});

// ANIMATION LOOP
function animate() {
  requestAnimationFrame(animate);

  if (object) {
    const offsetY = -0.4 + (mouseX / window.innerWidth) * 0.8; 
    const offsetX = -0.2 + (mouseY / window.innerHeight) * 0.4; 
    const targetY = baseRotY + offsetY;
    const targetX = baseRotX + offsetX;

    object.rotation.y += (targetY - object.rotation.y) * 0.08;
    object.rotation.x += (targetX - object.rotation.x) * 0.08;
  }

  renderer.render(scene, camera);
}

animate();

// HANDLE RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
