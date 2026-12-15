import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  PCFShadowMap,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

// Keep the sponge's pores in the same places after a resize or a remount.
function spongeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ecad61";
  ctx.fillRect(0, 0, 1024, 128);
  let seed = 9821;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 31000; i++) {
    const r = 0.4 + random() ** 4 * 3.3;
    ctx.fillStyle = random() > 0.5 ? "#803c0c50" : "#fff3b963";
    ctx.beginPath();
    ctx.ellipse(
      random() * 1024,
      random() * 128,
      r * 0.55,
      r,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapT = RepeatWrapping;
  return texture;
}
export function createCake(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(),
    cake = new Group();
  const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 40);
  camera.position.set(0, 4.7, 14);
  camera.lookAt(0, 0, 0);
  const sun = new DirectionalLight(0xfff5e9, 2.25);
  sun.position.set(-4, 7, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.0002;
  scene.add(cake, sun, new HemisphereLight(0xfffcf4, 0xffd7ce, 1.7));
  const texture = spongeTexture();
  const sponge = new MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.065,
    roughness: 1,
  });
  const cream = new MeshStandardMaterial({ color: 0xffefd0, roughness: 0.62 });
  const jam = new MeshStandardMaterial({ color: 0xaf0425, roughness: 0.27 });
  const porcelain = new MeshStandardMaterial({
    color: 0xfff8ef,
    roughness: 0.25,
  });
  const rim = new MeshStandardMaterial({ color: 0x8d2038 });
  const fruit = new MeshStandardMaterial({ roughness: 0.55 });
  const motions: ((t: number) => void)[] = [];
  function lathe(profile: number[][], segments = 112) {
    return new LatheGeometry(
      profile.map(([x, y]) => new Vector2(x, y)),
      segments,
    );
  }
  function add(
    parent: Group,
    geometry: LatheGeometry,
    material: MeshStandardMaterial,
  ) {
    const part = new Mesh(geometry, material);
    part.castShadow = part.receiveShadow = true;
    parent.add(part);
    return part;
  }
  add(
    cake,
    lathe([
      [0, -0.22],
      [1.65, -0.22],
      [1.72, -0.14],
      [2.36, -0.05],
      [2.48, 0.04],
      [2.47, 0.09],
      [2.41, 0.1],
      [2.2, 0.015],
      [1.92, 0],
      [0, 0],
    ]),
    porcelain,
  );
  add(
    cake,
    lathe([
      [2.42, 0.1],
      [2.46, 0.104],
      [2.47, 0.09],
    ]),
    rim,
  );

  // The timeline is a function of scroll position, so it also plays backwards.
  function drop(y: number, start: number, duration: number) {
    const group = new Group();
    cake.add(group);
    motions.push((t) => {
      const p = smooth((t - start) / duration);
      group.visible = p > 0;
      group.position.y = y + (1 - p) * 3.65;
      group.rotation.y = (1 - p) * 0.6;
      group.scale.setScalar(0.04 + 0.96 * smooth(p * 3));
    });
    return group;
  }
  let y = 0;
  function layer(
    material: MeshStandardMaterial,
    r: number,
    h: number,
    start: number,
  ) {
    const group = drop(y, start, 0.125);
    const geo = lathe([
      [0, 0],
      [r - 0.08, 0],
      [r - 0.025, 0.012],
      [r, 0.04],
      [r, h - 0.04],
      [r - 0.02, h - 0.01],
      [r - 0.065, h],
      [r - 0.07, h],
      [0, h],
    ]);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // Project the sponge top onto the baking plane, not around the rim.
      const cap = i % 9 >= 7;
      if (!cap) geo.attributes.uv.setY(i, pos.getY(i) / h);
      if (cap && material === sponge) {
        geo.attributes.uv.setXY(
          i,
          0.5 + pos.getX(i) / 4,
          0.5 + pos.getZ(i) * 1.1,
        );
      }
      const a = Math.atan2(pos.getX(i), pos.getZ(i));
      const ripple =
        Math.sin(a * 11 + y * 2) +
        0.5 * Math.sin(a * 29) +
        0.3 * Math.sin(a * 43);
      const dr = 1 + ripple * (material === sponge ? 0.004 : 0.009);
      pos.setXYZ(
        i,
        pos.getX(i) * dr,
        pos.getY(i) + (i % 9 >= 6 ? 0 : ripple * 0.012),
        pos.getZ(i) * dr,
      );
    }
    geo.computeVertexNormals();
    add(group, geo, material);
    y += h - 0.012;
  }
  layer(sponge, 1.86, 0.46, -0.125);
  layer(cream, 1.84, 0.235, 0.025);
  layer(jam, 1.855, 0.135, 0.135);
  layer(sponge, 1.86, 0.46, 0.242);
  layer(cream, 1.84, 0.235, 0.35);
  layer(jam, 1.855, 0.135, 0.455);
  layer(sponge, 1.86, 0.46, 0.56);
  layer(cream, 1.85, 0.19, 0.665);

  // Fluted piping with a twisting ridge and a curled tip.
  const swirl = lathe(
    [
      [0, 0],
      [0.21, 0],
      [0.26, 0.065],
      [0.25, 0.14],
      [0.21, 0.21],
      [0.16, 0.27],
      [0.105, 0.33],
      [0.05, 0.38],
      [0, 0.44],
    ],
    54,
  );
  const points = swirl.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const h = points.getY(i),
      x = points.getX(i),
      z = points.getZ(i);
    const f = 1 + 0.19 * Math.cos(8 * Math.atan2(x, z) + h * 17);
    points.setXYZ(i, x * f + h * h * 0.65, h, z * f);
  }
  swirl.computeVertexNormals();
  for (let i = 0; i < 18; i++) {
    const angle = (i * Math.PI) / 9;
    const tuft = add(drop(y - 0.02, 0.755 + i * 0.005, 0.085), swirl, cream);
    tuft.position.set(1.52 * Math.cos(angle), 0, 1.52 * Math.sin(angle));
    tuft.rotation.y = -angle;
  }
  // Each raspberry consists of rings of individual drupelets, drawn as one batch.
  const bead = new SphereGeometry(0.072, 10, 8);
  const dummy = new Object3D();
  const rings = [7, 10, 11, 10, 8, 5];
  for (let i = 0; i < 13; i++) {
    const holder = drop(
      y - 0.025 + (i > 8 ? 0.14 : 0),
      0.845 + i * 0.006,
      0.077,
    );
    const berry = new InstancedMesh(
      bead,
      fruit,
      rings.reduce((a, b) => a + b, 0),
    );
    berry.castShadow = berry.receiveShadow = true;
    const radius = i < 9 ? 0.91 : i < 12 ? 0.43 : 0,
      angle = i < 9 ? (i * 2 * Math.PI) / 9 : (i * 2 * Math.PI) / 3;
    berry.position.set(
      radius * Math.cos(angle),
      0.236,
      radius * Math.sin(angle),
    );
    berry.rotation.set(0.32 * Math.cos(i * 4), i, 0.46 * Math.sin(i * 3.5));
    let index = 0;
    rings.forEach((count, row) => {
      for (let j = 0; j < count; j++) {
        const a = (2 * Math.PI * j) / count + row * 0.31;
        const distance = [0.15, 0.195, 0.206, 0.188, 0.141, 0.078][row];
        dummy.position.set(
          Math.cos(a) * distance,
          row * 0.088 - 0.2,
          Math.sin(a) * distance,
        );
        dummy.updateMatrix();
        berry.setMatrixAt(index, dummy.matrix);
        berry.setColorAt(
          index++,
          new Color().setHSL(
            0.993 + 0.014 * Math.sin(j + i),
            0.91,
            0.19 + 0.046 * Math.cos(j * 6.7 + i + row),
          ),
        );
      }
    });
    holder.add(berry);
  }
  let width = 0,
    height = 0;
  return {
    draw(t: number) {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
        renderer.setSize(width, height, false);
        const half = Math.max(2.85, (2.74 * width) / height);
        camera.left = -half;
        camera.right = half;
        camera.top = (half * height) / width;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
      }
      cake.rotation.y = -0.6 + 2.3 * t;
      cake.position.y = -0.94 - 0.75 * smooth(t);
      motions.forEach((update) => update(t));
      renderer.render(scene, camera);
    },
    dispose() {
      const geometry = new Set<LatheGeometry | SphereGeometry>();
      cake.traverse((obj) => {
        if (obj instanceof Mesh) geometry.add(obj.geometry);
        if (obj instanceof InstancedMesh) obj.dispose();
      });
      geometry.forEach((g) => g.dispose());
      for (const m of [sponge, cream, jam, porcelain, rim, fruit]) m.dispose();
      texture.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
