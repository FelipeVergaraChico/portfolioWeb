import {
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from "three";

const ease = (t: number, start: number, end: number) => {
  const n = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return n * n * (3 - 2 * n);
};

export async function createCabinet(canvas: HTMLCanvasElement) {
  const texture = await new TextureLoader().loadAsync(
    "/images/veio/madeira.webp",
  );
  texture.colorSpace = SRGBColorSpace;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
  camera.position.set(0, 4, 14);
  camera.lookAt(0, 0, 0);
  const model = new Group();
  scene.add(model, new HemisphereLight(0xfff9ee, 0xe3c9b3, 1.65));
  const sun = new DirectionalLight(0xfff4e2, 2.4);
  sun.position.set(4, 7, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.014;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  const floor = new Mesh(
    new PlaneGeometry(40, 40),
    new ShadowMaterial({ opacity: 0.18 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.27;
  floor.receiveShadow = true;
  scene.add(floor);
  const line = new LineBasicMaterial({ color: 0x553619, transparent: true });
  const wood = new MeshStandardMaterial({ map: texture, roughness: 0.54 });
  const bronze = new MeshStandardMaterial({
    color: new Color("#94704a"),
    roughness: 0.48,
    metalness: 0.35,
  });
  const animations: ((t: number) => void)[] = [];
  const disposables: (BoxGeometry | EdgesGeometry)[] = [];
  // Dimensions are in units of 30 cm. Each panel moves from an exploded drawing to its installed position.
  function panel(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    dx = 0,
    dy = 0,
    dz = 0,
    parent = model,
    material = wood,
  ) {
    const geo = new BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        (uv.getX(i) * w + x - w / 2 + 3.1) / 6.2,
        (uv.getY(i) * h + y - h / 2 + 1.45) / 3,
      );
    }
    const mesh = new Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    const edges = new EdgesGeometry(geo);
    const outline = new LineSegments(edges, line);
    disposables.push(geo, edges);
    parent.add(mesh, outline);
    animations.push((t) => {
      const spread = 1 - ease(t, 0.18, 0.61);
      mesh.position.set(x + spread * dx, y + spread * dy, z + spread * dz);
      outline.position.copy(mesh.position);
      mesh.visible = t > 0.11;
      outline.visible = t < 0.43;
    });
  }
  panel(6, 0.1, 1.5, 0, 0.82, 0, 0, 0.93);
  panel(6, 0.1, 1.5, 0, -0.82, 0, 0, -0.46);
  panel(5.8, 1.54, 0.07, 0, 0, -0.71, 0, 0, -0.8);
  for (const sign of [-1, 1]) {
    panel(0.1, 1.54, 1.5, sign * 2.95, 0, 0, sign * 0.56);
    panel(0.075, 1.54, 1.39, sign * 0.98, 0, 0, sign * 0.22);
    for (const z of [-0.5, 0.5])
      panel(
        0.08,
        0.4,
        0.08,
        sign * 2.67,
        -1.07,
        z,
        sign * 0.22,
        -0.45,
        0,
        model,
        bronze,
      );
    const hinge = new Group();
    model.add(hinge);
    panel(1.91, 1.51, 0.09, -sign * 0.955, 0, 0, 0, 0, 0, hinge);
    panel(0.042, 0.49, 0.065, -sign * 1.77, 0, 0.064, 0, 0, 0, hinge, bronze);
    animations.push((t) => {
      const spread = 1 - ease(t, 0.24, 0.67);
      hinge.position.set(
        sign * (2.89 + 0.35 * spread),
        0,
        0.77 + spread * 1.18,
      );
      hinge.rotation.y =
        sign *
        (0.24 * spread + 1.07 * (ease(t, 0.63, 0.83) - ease(t, 0.86, 0.99)));
    });
  }
  for (const bay of [-1, 0, 1]) {
    panel(
      bay === 0 ? 1.885 : 1.882,
      0.065,
      1.31,
      bay * 1.959,
      0,
      -0.01,
      0,
      0,
      0.18,
    );
  }
  let width = 0,
    height = 0;
  return {
    draw(t: number) {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!height || !width) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
        renderer.setSize(width, height, false);
      }
      const half =
        Math.max(4.55, (2.62 * width) / height) - 0.77 * ease(t, 0.35, 0.87);
      camera.right = half;
      camera.left = -half;
      camera.top = (half * height) / width;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      model.rotation.y =
        -0.52 + 1.04 * ease(t, 0, 0.88) - 0.24 * ease(t, 0.85, 1);
      line.opacity = 1 - ease(t, 0.16, 0.43);
      wood.color.setScalar(0.98 + 1.1 * (1 - ease(t, 0.12, 0.42)));
      animations.forEach((update) => update(t));
      renderer.render(scene, camera);
    },
    dispose() {
      disposables.forEach((item) => item.dispose());
      floor.geometry.dispose();
      floor.material.dispose();
      texture.dispose();
      wood.dispose();
      line.dispose();
      bronze.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
