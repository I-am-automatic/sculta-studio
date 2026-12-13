// three.js viewport: loads the GLB that the Sculta engine exports and shows it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class Viewer {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 20000);
    this.camera.position.set(140, 110, 160);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;

    const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x1b2430, 0.45);
    this.scene.add(hemi);

    this.key = new THREE.DirectionalLight(0xffffff, 1.35);
    this.key.position.set(120, 220, 140);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0015;
    this.scene.add(this.key);

    const fill = new THREE.DirectionalLight(0x7fb2ff, 0.35);
    fill.position.set(-160, 90, -120);
    this.scene.add(fill);

    this.grid = new THREE.GridHelper(400, 40, 0x2b4054, 0x18232f);
    this.grid.material.transparent = true;
    this.grid.material.opacity = 0.85;
    this.scene.add(this.grid);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(4000, 4000),
      new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.24 })
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = 0;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.model = new THREE.Group();
    this.scene.add(this.model);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.8;
    this.controls.minDistance = 1;
    this.controls.maxDistance = 20000;

    this.loader = new GLTFLoader();
    this.wire = false;

    this._resize();
    if (window.ResizeObserver) new ResizeObserver(() => this._resize()).observe(canvas.parentElement);
    window.addEventListener('resize', () => this._resize());
    this._tick();
  }

  _resize() {
    const el = this.canvas.parentElement;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _tick() {
    requestAnimationFrame(() => this._tick());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  async setModel(arrayBuffer) {
    const gltf = await new Promise((resolve, reject) => {
      this.loader.parse(arrayBuffer, '', resolve, reject);
    });
    this._clear();
    const root = gltf.scene;
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            // Sculta writes colour factors as plain numbers; treat them as sRGB so they look as authored.
            if (m.color && m.color.convertSRGBToLinear) m.color.convertSRGBToLinear();
            if (m.emissive && m.emissive.convertSRGBToLinear) m.emissive.convertSRGBToLinear();
            if ('envMapIntensity' in m) m.envMapIntensity = 0.7;
            m.wireframe = this.wire;
            m.side = THREE.FrontSide;
          }
        }
      }
    });
    this.model.add(root);
    this.fit();
    return root;
  }

  _clear() {
    const dispose = (obj) => {
      obj.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            for (const k of Object.keys(m)) {
              const v = m[k];
              if (v && v.isTexture) v.dispose();
            }
            m.dispose();
          }
        }
      });
    };
    while (this.model.children.length) {
      const c = this.model.children.pop();
      dispose(c);
    }
  }

  clear() {
    this._clear();
  }

  fit() {
    if (!this.model.children.length) return;
    const box = new THREE.Box3().setFromObject(this.model);
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.length() * 0.5, 1e-4);
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov * 0.5))) * 1.35;
    const dir = new THREE.Vector3(1, 0.78, 1).normalize();
    this.camera.position.copy(center).addScaledVector(dir, dist);
    this.camera.near = Math.max(radius / 200, 0.01);
    this.camera.far = Math.max(radius * 200, 2000);
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(center);
    this.controls.minDistance = radius * 0.35;
    this.controls.maxDistance = radius * 12;
    this.controls.update();

    // grid + ground sit under the model
    const gridSize = Math.max(radius * 4.0, radius * 3.0);
    this.grid.scale.setScalar(gridSize / 400);
    this.grid.position.y = box.min.y - Math.max(radius * 0.002, 0.02);
    this.ground.position.y = this.grid.position.y;

    // shadow camera around the model
    const d = radius * 1.8;
    const cam = this.key.shadow.camera;
    cam.left = -d; cam.right = d; cam.top = d; cam.bottom = -d;
    cam.near = Math.max(radius * 0.1, 0.1); cam.far = radius * 12;
    cam.updateProjectionMatrix();
    this.key.position.copy(center).add(new THREE.Vector3(radius * 1.4, radius * 2.4, radius * 1.6));
    this.key.target.position.copy(center);
    this.key.target.updateMatrixWorld();
    this.key.shadow.bias = -0.0008;
  }

  setWireframe(on) {
    this.wire = !!on;
    this.model.traverse((o) => {
      if (o.isMesh && o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) m.wireframe = this.wire;
      }
    });
  }

  setGrid(on) {
    this.grid.visible = !!on;
    this.ground.visible = !!on;
  }
}
