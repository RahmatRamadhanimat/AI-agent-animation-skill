// Gizmo transformasi 3D ringan dalam ruang set (Z ke atas, depan -Y).
const COLORS = {
  x: 0xff5c6c,
  y: 0x38d996,
  z: 0x58a6ff,
  xy: 0xffd166,
  all: 0xffd166,
  yaw: 0xa78bfa,
  hover: 0xffffff,
};

function makeMat(T, color, opacity = 0.94) {
  return new T.MeshBasicMaterial({
    color,
    depthTest: false,
    depthWrite: false,
    transparent: opacity < 1,
    opacity,
    side: T.DoubleSide,
  });
}

function buildArrow(T, axis, isScale) {
  const g = new T.Group();
  const color = COLORS[axis];
  const shaftGeo = new T.CylinderGeometry(0.022, 0.022, 0.78, 10);
  const hitGeo = new T.CylinderGeometry(0.09, 0.09, 1.05, 8);
  const tipGeo = isScale
    ? new T.BoxGeometry(0.115, 0.115, 0.115)
    : new T.ConeGeometry(0.072, 0.22, 12);

  const mat = makeMat(T, color);
  const hitMat = new T.MeshBasicMaterial({ visible: false, depthTest: false });

  const shaft = new T.Mesh(shaftGeo, mat);
  shaft.position.y = 0.39;
  shaft.renderOrder = 999;

  const tip = new T.Mesh(tipGeo, mat);
  tip.position.y = isScale ? 0.84 : 0.86;
  tip.renderOrder = 999;

  const hit = new T.Mesh(hitGeo, hitMat);
  hit.position.y = 0.5;
  hit.userData.axis = axis;
  hit.renderOrder = 999;

  g.add(shaft, tip, hit);
  if (axis === 'x') g.rotation.z = -Math.PI / 2;
  if (axis === 'z') g.rotation.x = Math.PI / 2;
  g.userData.mats = [mat];
  g.userData.baseColor = color;
  g.userData.axis = axis;
  g.userData.hitMeshes = [hit];
  return g;
}

export function createGizmo(T, set, cam) {
  const root = new T.Group();
  root.visible = false;
  root.renderOrder = 999;
  set.add(root);

  const moveGroup = new T.Group();
  const rotGroup = new T.Group();
  const scaleGroup = new T.Group();
  root.add(moveGroup, rotGroup, scaleGroup);

  const handles = { move: [], rotate: [], scale: [] };

  // Move handles: X, Y, Z + XY ground plane pad
  for (const ax of ['x', 'y', 'z']) {
    const h = buildArrow(T, ax, false);
    moveGroup.add(h);
    handles.move.push(h);
  }
  const padMat = makeMat(T, COLORS.xy, 0.48);
  const pad = new T.Mesh(new T.PlaneGeometry(0.32, 0.32), padMat);
  pad.position.set(0.26, 0.26, 0.01);
  pad.renderOrder = 998;
  pad.userData.axis = 'xy';
  moveGroup.add(pad);
  handles.move.push({ userData: { axis: 'xy', baseColor: COLORS.xy, mats: [padMat], hitMeshes: [pad] } });

  // Rotate handle: Yaw ring around Z (in set space, XY plane)
  const ringMat = makeMat(T, COLORS.yaw, 0.95);
  const ring = new T.Mesh(new T.TorusGeometry(0.88, 0.028, 12, 64), ringMat);
  ring.renderOrder = 999;
  const ringHit = new T.Mesh(
    new T.TorusGeometry(0.88, 0.14, 8, 40),
    new T.MeshBasicMaterial({ visible: false, depthTest: false })
  );
  ringHit.userData.axis = 'yaw';
  const markerMat = makeMat(T, 0xffd166, 0.98);
  const marker = new T.Mesh(new T.ConeGeometry(0.065, 0.18, 10), markerMat);
  marker.position.set(0, -0.88, 0);
  marker.rotation.x = Math.PI;
  marker.renderOrder = 999;
  rotGroup.add(ring, ringHit, marker);
  handles.rotate.push({ userData: { axis: 'yaw', baseColor: COLORS.yaw, mats: [ringMat], hitMeshes: [ringHit] } });

  // Scale handles: X, Y, Z + center uniform cube
  for (const ax of ['x', 'y', 'z']) {
    const h = buildArrow(T, ax, true);
    scaleGroup.add(h);
    handles.scale.push(h);
  }
  const coreMat = makeMat(T, COLORS.all, 0.92);
  const core = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 0.18), coreMat);
  core.renderOrder = 1000;
  core.userData.axis = 'all';
  scaleGroup.add(core);
  handles.scale.push({ userData: { axis: 'all', baseColor: COLORS.all, mats: [coreMat], hitMeshes: [core] } });

  let mode = 'move';
  let hoverAxis = null;
  let activeDrag = null;
  const ray = new T.Raycaster();
  const invSet = new T.Matrix4();
  const worldPos = new T.Vector3();

  function setMode(next) {
    mode = next;
    moveGroup.visible = next === 'move';
    rotGroup.visible = next === 'rotate';
    scaleGroup.visible = next === 'scale';
  }
  setMode('move');

  function updateColors() {
    const list = handles[mode] || [];
    for (const h of list) {
      const { axis, baseColor, mats } = h.userData;
      const hi = axis === hoverAxis || axis === activeDrag?.axis;
      for (const m of mats) m.color.setHex(hi ? COLORS.hover : baseColor);
    }
  }

  function attach(x, y, z, yawDeg, visible) {
    if (!visible || mode === 'select') {
      root.visible = false;
      return;
    }
    root.visible = true;
    root.position.set(x, y, z + 0.48);
    rotGroup.rotation.z = mode === 'rotate' ? T.MathUtils.degToRad(yawDeg) : 0;
    set.updateWorldMatrix(true, false);
    root.getWorldPosition(worldPos);
    const dist = cam.position.distanceTo(worldPos);
    const s = Math.max(0.32, Math.min(2.8, dist * 0.15));
    root.scale.setScalar(s);
    updateColors();
  }

  function getHitMeshes() {
    const list = handles[mode] || [];
    return list.flatMap(h => h.userData.hitMeshes);
  }

  function rayInSet(ndcX, ndcY) {
    ray.setFromCamera({ x: ndcX, y: ndcY }, cam);
    set.updateWorldMatrix(true, false);
    invSet.copy(set.matrixWorld).invert();
    const origin = ray.ray.origin.clone().applyMatrix4(invSet);
    const dir = ray.ray.direction.clone().transformDirection(invSet).normalize();
    return new T.Ray(origin, dir);
  }

  function hit(ndcX, ndcY) {
    if (!root.visible || mode === 'select') return null;
    ray.setFromCamera({ x: ndcX, y: ndcY }, cam);
    const found = ray.intersectObjects(getHitMeshes(), false)[0];
    return found?.object?.userData?.axis || null;
  }

  function setHover(axis) {
    if (hoverAxis === axis) return;
    hoverAxis = axis;
    updateColors();
  }

  function intersectPlane(r, normal, point) {
    const plane = new T.Plane().setFromNormalAndCoplanarPoint(normal, point);
    const target = new T.Vector3();
    return r.intersectPlane(plane, target) ? target : null;
  }

  function startDrag(ndcX, ndcY, axis, initialPose) {
    const origin = new T.Vector3(initialPose.x, initialPose.y, initialPose.z + 0.48);
    const r = rayInSet(ndcX, ndcY);
    const camDir = new T.Vector3();
    cam.getWorldDirection(camDir);
    camDir.transformDirection(invSet).normalize();

    let normal;
    if (axis === 'xy' || axis === 'yaw') normal = new T.Vector3(0, 0, 1);
    else if (axis === 'x') normal = Math.abs(camDir.z) > Math.abs(camDir.y) ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
    else if (axis === 'y') normal = Math.abs(camDir.z) > Math.abs(camDir.x) ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0);
    else if (axis === 'z') normal = Math.abs(camDir.y) > Math.abs(camDir.x) ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0);
    else normal = camDir.clone().negate();

    const startPt = intersectPlane(r, normal, origin) || origin.clone();
    activeDrag = {
      axis,
      mode,
      origin,
      normal,
      startPt,
      startX: ndcX,
      startY: ndcY,
      startAngle: Math.atan2(startPt.y - origin.y, startPt.x - origin.x),
      initial: { ...initialPose },
    };
    updateColors();
  }

  function moveDrag(ndcX, ndcY, snap = false) {
    if (!activeDrag) return null;
    const { axis, origin, normal, startPt, startAngle, initial, startX, startY } = activeDrag;
    const r = rayInSet(ndcX, ndcY);
    const out = {};

    if (activeDrag.mode === 'move') {
      const pt = intersectPlane(r, normal, origin);
      if (!pt) return null;
      const d = pt.sub(startPt);
      const q = snap ? v => Math.round(v * 20) / 20 : v => v;
      if (axis === 'x' || axis === 'xy') out.x = Math.max(-30, Math.min(30, q(initial.x + d.x)));
      if (axis === 'y' || axis === 'xy') out.y = Math.max(-30, Math.min(30, q(initial.y + d.y)));
      if (axis === 'z') out.z = Math.max(-30, Math.min(30, q(initial.z + d.z)));
      return out;
    }

    if (activeDrag.mode === 'rotate') {
      const pt = intersectPlane(r, normal, origin);
      if (!pt) return null;
      const ang = Math.atan2(pt.y - origin.y, pt.x - origin.x);
      let deg = initial.yaw + T.MathUtils.radToDeg(ang - startAngle);
      if (snap) deg = Math.round(deg / 15) * 15;
      while (deg > 360) deg -= 360;
      while (deg < -360) deg += 360;
      out.yaw = +deg.toFixed(1);
      return out;
    }

    if (activeDrag.mode === 'scale') {
      const delta = (ndcX - startX) + (ndcY - startY);
      const base = initial.scale ?? 1;
      let next = base * Math.max(0.1, 1 + delta * 1.4);
      if (snap) next = Math.round(next * 20) / 20;
      out.scale = +Math.max(0.1, Math.min(8, next)).toFixed(3);
      return out;
    }

    return null;
  }

  function endDrag() {
    activeDrag = null;
    updateColors();
  }

  function dispose() {
    const res = new Set();
    root.traverse(n => {
      if (n.geometry) res.add(n.geometry);
      if (n.material) res.add(n.material);
    });
    root.removeFromParent();
    res.forEach(r => r.dispose());
  }

  return {
    root,
    setMode,
    getMode: () => mode,
    attach,
    hit,
    setHover,
    startDrag,
    moveDrag,
    endDrag,
    isDragging: () => Boolean(activeDrag),
    projectGround(ndcX, ndcY, z = 0) {
      const r = rayInSet(ndcX, ndcY);
      return intersectPlane(r, new T.Vector3(0, 0, 1), new T.Vector3(0, 0, z));
    },
    dispose,
  };
}
