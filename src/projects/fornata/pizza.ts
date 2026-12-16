import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  TextureLoader,
  SRGBColorSpace,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";

const tau = 2 * Math.PI;
const { sin, cos } = Math;
function ease(t: number, a: number, b: number) {
  const f = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

export async function createPizza(canvas: HTMLCanvasElement) {
  const atlas = await new TextureLoader().loadAsync(
    "/images/fornata/texturas.webp",
  );
  atlas.colorSpace = SRGBColorSpace;
  const heat = { value: 0 };
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene(),
    camera = new PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.z = 10;
  const carrier = new Group(),
    dish = new Group();
  carrier.add(dish);
  scene.add(carrier);
  const key = new DirectionalLight(0xfff5e4, 2.14);
  key.position.set(-3, 5, 7);
  const fill = new AmbientLight(0xffebdb, 1.45);
  const fire = new DirectionalLight(0xff6a18, 0);
  fire.position.set(-6, 2, 2);
  scene.add(fill, key, fire);
  const updates: ((t: number, baked: number) => void)[] = [];
  let seed = 947;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function material(color: number, roughness = 0.66) {
    return new MeshStandardMaterial({ color, roughness });
  }
  const grain = document.createElement("canvas");
  grain.width = grain.height = 512;
  const ctx = grain.getContext("2d")!;
  ctx.fillStyle = "#bc804e";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const x = rand() * 520 - 4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + sin(x * 0.07) * 11,
      170,
      x + sin(x * 0.13) * 9,
      330,
      x,
      512,
    );
    ctx.lineWidth = rand() * 2;
    ctx.strokeStyle = rand() > 0.5 ? "#5e2e0c23" : "#ffda9233";
    ctx.stroke();
  }
  const grainMap = new CanvasTexture(grain);
  grainMap.colorSpace = SRGBColorSpace;
  const wood = material(0xffffff);
  wood.map = grainMap;
  const board = new Group();
  carrier.add(board);
  const paddle = new Mesh(new CylinderGeometry(2.33, 2.31, 0.095, 96), wood);
  paddle.rotation.x = Math.PI / 2;
  const handle = new Mesh(new BoxGeometry(0.34, 4.5, 0.115), wood);
  handle.position.y = -4.25;
  board.add(paddle, handle);
  board.position.z = -0.085;
  board.rotation.z = 0.37;

  // The dough and toppings share a polar mesh. Rings describe their cross sections.
  function surface(
    profile: number[][],
    segments: number,
    mat: MeshStandardMaterial,
    offset: (r: number, a: number, z: number) => number,
  ) {
    const positions: number[] = [],
      triangles: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * tau;
      for (let j = 0; j < profile.length; j++) {
        const [r, z] = profile[j],
          radius =
            r *
            (1 + 0.013 * sin(7 * a) + 0.008 * cos(11 * a) + 0.008 * sin(5 * a));
        positions.push(radius * cos(a), radius * sin(a), z + offset(r, a, z));
        if (j === 0) continue;
        const k = i * profile.length + j,
          next = ((i + 1) % segments) * profile.length + j;
        triangles.push(k - 1, k, next, next, next - 1, k - 1);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(positions), 3),
    );
    geo.setIndex(triangles);
    geo.computeVertexNormals();
    return new Mesh(geo, mat);
  }

  const crustMat = material(0xffffff);

  const dough = surface(
    [
      [0, 0.12],
      [1.67, 0.12],
      [1.79, 0.137],
      [1.83, 0.174],
      [1.87, 0.23],
      [1.93, 0.28],
      [2, 0.305],
      [2.07, 0.28],
      [2.13, 0.21],
      [2.155, 0.13],
      [2.14, 0.055],
      [2.06, 0],
      [1.8, 0],
      [0, 0],
    ],
    360,
    crustMat,
    (r, a, z) =>
      r > 1.8 && z > 0.02
        ? z *
          (0.14 * sin(7 * a) +
            0.08 * cos(13 * a) +
            0.07 * sin(19 * a) +
            0.08 * (rand() - 0.5))
        : 0,
  );
  dish.add(dough);
  // Atlas quadrants: flour and tomato above baked crust and melted cheese.
  // Project onto the dough plane so the center has no radial texture seam.
  function project(geo: BufferGeometry, x: number, y: number, scale: number) {
    const pos = geo.attributes.position;
    const uv = new BufferAttribute(new Float32Array(pos.count * 2), 2);
    for (let i = 0; i < pos.count; i++)
      uv.setXY(i, x + pos.getX(i) * scale, y + pos.getY(i) * scale);
    geo.setAttribute("uv", uv);
  }
  project(dough.geometry, 0.25, 0.75, 0.104);
  crustMat.map = atlas;
  crustMat.onBeforeCompile = (shader) => {
    shader.uniforms.uHeat = heat;
    shader.fragmentShader =
      "uniform float uHeat;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec4 raw = texture2D(map,vMapUv);
      vec4 baked = texture2D(map,vMapUv - vec2(0.,.5));
      diffuseColor *= mix(raw,baked,uHeat);
    `,
      );
  };
  updates.push((_, baked) => {
    heat.value = baked;
    dough.scale.z = 1 + baked * 0.5;
  });
  const sauceMat = material(0xffffff, 0.45);
  sauceMat.map = atlas;
  const sauce = surface(
    Array.from({ length: 38 }, (_, i) => [i * 0.049, 0.151]),
    160,
    sauceMat,
    () => rand() * 0.023,
  );
  project(sauce.geometry, 0.75, 0.75, 0.125);
  dish.add(sauce);
  updates.push((t, b) => {
    const spread = ease(t, 0.065, 0.245);
    sauce.visible = spread > 0;
    sauce.scale.set(spread, spread, 1);
    sauce.position.z = 0.065 * b;
    sauceMat.color.setScalar(1 - 0.32 * b);
  });

  // Soft cheese spreads laterally as the oven heats up.
  const cheese = material(0xfff9df, 0.38);
  cheese.map = atlas;
  cheese.onBeforeCompile = (shader) => {
    shader.uniforms.uHeat = heat;
    shader.fragmentShader =
      "uniform float uHeat;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      diffuseColor *= mix(vec4(1.),texture2D(map,vMapUv),.12+.88*uHeat);
    `,
      );
  };
  const basil = material(0x368b22, 0.52);
  const vein = material(0x83a93a);
  function fall(obj: Group | Mesh, start: number, z: number) {
    dish.add(obj);
    updates.push((t, b) => {
      const landed = ease(t, start, start + 0.085);
      obj.visible = landed > 0;
      obj.position.z = z + (1 - landed) * 1.45 + 0.065 * b;
      obj.scale.setScalar(ease(landed, 0, 0.42));
      obj.position.y = obj.userData.baseY + (1 - landed) * 1.4;
      obj.rotation.x = (1 - landed) * 1.1;
    });
    obj.userData.baseY = obj.position.y;
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      dist = 1.46 * Math.sqrt(i / 14);
    const cheesePiece = surface(
      [
        [0, 0.11],
        [0.19, 0.115],
        [0.29, 0.094],
        [0.325, 0.045],
        [0.3, 0],
        [0, 0],
      ],
      42,
      cheese,
      (r, angle) => r * 0.033 * sin(7 * angle + i),
    );
    const points = cheesePiece.geometry.attributes.position;
    for (let j = 0; j < points.count; j++) {
      const r =
        1 + 0.12 * cos((j / 6) * 0.69 + i) + 0.08 * sin((j / 6) * 0.46 + i);
      points.setXY(j, points.getX(j) * r, points.getY(j) * r);
    }
    project(
      cheesePiece.geometry,
      0.67 + rand() * 0.16,
      0.17 + rand() * 0.16,
      0.18,
    );
    cheesePiece.geometry.computeVertexNormals();
    cheesePiece.position.set(dist * cos(a), dist * sin(a), 0);
    cheesePiece.rotation.z = a;
    const size = 0.83 + rand() * 0.29;
    fall(cheesePiece, 0.24 + i * 0.0065, 0.16);
    updates.push((_, b) =>
      cheesePiece.scale.multiply(
        new Vector3(
          size * (1 + 0.32 * b),
          size * (0.86 + 0.36 * b),
          1 - 0.57 * b,
        ),
      ),
    );
  }
  updates.push((_, b) => cheese.color.setScalar(1 - 0.08 * b));
  // Curved, folded basil leaves with a raised midrib.
  for (let i = 0; i < 9; i++) {
    const leaf = new Group(),
      geo = new BufferGeometry(),
      v: number[] = [],
      index: number[] = [];
    for (let j = 0; j <= 14; j++) {
      const u = j / 14,
        w = 0.143 * sin(Math.PI * u) ** 0.73,
        z = 0.064 * sin(Math.PI * u);
      for (const side of [-1, 0, 1])
        v.push(side * w, (u - 0.5) * 0.54, z + Math.abs(side) * 0.04);
      if (j > 0)
        for (let s = 0; s < 2; s++) {
          const k = j * 3 + s;
          index.push(k - 3, k - 2, k, k, k - 2, k + 1);
        }
    }
    geo.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    leaf.add(new Mesh(geo, basil));
    const stem = new Mesh(new BoxGeometry(0.009, 0.38, 0.012), vein);
    stem.position.z = 0.066;
    leaf.add(stem);
    const a = i * 2.4,
      dist = i < 2 ? 0.17 : 0.82 + rand() * 0.65;
    leaf.position.set(dist * cos(a), dist * sin(a), 0);
    leaf.rotation.z = a - 0.89;
    fall(leaf, 0.42 + i * 0.004, 0.298);
    updates.push((_, b) => {
      leaf.scale.multiplyScalar(1 - b * 0.14);
      leaf.position.z -= b * 0.044;
    });
  }

  let width = 0,
    height = 0;
  return {
    draw(t: number) {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const approach = ease(t, 0.55, 0.64),
        inside = ease(t, 0.6, 0.735) - ease(t, 0.84, 0.965);
      const baked = ease(t, 0.705, 0.865),
        exit = ease(t, 0.89, 1);
      const oven = approach - exit;
      const scale = Math.min(0.845, camera.aspect * 1.035);
      carrier.scale.setScalar(scale * (1 + approach * 0.14));
      carrier.position.z = -inside * 8.2;
      carrier.position.y =
        (-0.44 - 0.86 * oven + 0.49 * inside) * (1 + inside * 0.82);
      carrier.rotation.x = -0.66 - 0.63 * oven - 0.06 * exit;
      dish.rotation.z = 0.65 * t + 0.24 * sin(t * 5);
      board.visible = t > 0.53 && !(t > 0.745 && t < 0.826);
      board.position.y =
        -15 * (1 - ease(t, 0.53, 0.614)) -
        16 * (ease(t, 0.712, 0.745) - ease(t, 0.826, 0.86));
      board.rotation.z = 0.42 - 0.38 * oven;
      fire.intensity = inside * 3.6;
      fill.intensity = 1.45 - inside * 0.9;
      key.intensity = 2.14 - inside * 1.25;
      updates.forEach((fn) => fn(t, baked));
      renderer.render(scene, camera);
    },
    dispose() {
      const meshes = new Set<MeshStandardMaterial>();
      scene.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          meshes.add(obj.material);
        }
      });
      meshes.forEach((m) => m.dispose());
      grainMap.dispose();
      atlas.dispose();
      renderer.dispose();
    },
  };
}
