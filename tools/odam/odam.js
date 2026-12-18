// Rasmlardagi odamlarni 3D inson modelidan (assets/3d/sportchi.glb, CC0) render qilish.
// tools/odam/render.js bu sahifani brauzerda ochib, window.renderOdam(spec) ni chaqiradi.
// Bo‘yash va qo‘l yo‘nalishi js/model-vaqt.js dagi paintAthlete/armTo bilan bir xil usulda.
(function () {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
  const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .6 }, o));
  const v3 = new THREE.Vector3(), q0 = new THREE.Quaternion();
  function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.encoding = THREE.sRGBEncoding; return t; }

  const W = 900, H = 1200;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.physicallyCorrectLights = true;
  document.body.appendChild(renderer.domElement);

  // yumshoq studiya yorug‘ligi: gradientli gumbaz + yorug‘ panellar → PMREM muhit xaritasi
  function studioEnv() {
    const s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 16), col = [], P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 20, c = new THREE.Color().setHSL(.08, .12, .32 + .5 * Math.max(0, y)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    [[-6, 6, -8, 6, 4, 2.4], [8, 4, -4, 3, 5, 1.4], [0, 12, 0, 8, 8, 1.2], [2, 3, 10, 6, 3, .9]].forEach(([x, y, z, w, h, e]) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(e, e * .97, e * .92), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 1, 0); s.add(p); });
    const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, .02); pm.dispose(); return rt.texture;
  }
  const scene = new THREE.Scene(); scene.environment = studioEnv();
  const key = new THREE.DirectionalLight(0xfff4e6, 2.4); key.position.set(-1.4, 5.5, -2.6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -.0004; Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.2, bottom: -.4, near: .5, far: 12 }); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdbeafe, 1.4); rim.position.set(2.5, 3, 3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a68, .35));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .32 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  let ATH = null;
  const ready = new Promise(res => new THREE.GLTFLoader().load('../../assets/3d/sportchi.glb', gl => { ATH = gl; res(); }));

  // kiyim — tana bo‘laklari uchlarini dam holatidagi koordinataga qarab bo‘yash (model-vaqt.js paintAthlete bilan bir xil chegaralar)
  function paint(o, k) {
    const C = new THREE.Color(), skin = new THREE.Color(k.skin), hair = new THREE.Color(k.hair || 0x16110d), top = new THREE.Color(k.vest != null ? k.vest : k.top), sleeve = k.vest != null ? 'vest' : (k.sleeve || 'short');
    const bot = new THREE.Color(k.shorts != null ? k.shorts : k.pants), longP = k.shorts == null, shoe = new THREE.Color(k.shoe), sole = new THREE.Color(k.sole || 0xf4f4f5), sock = new THREE.Color(0xf8fafc);
    const g = o.geometry = o.geometry.clone(), P = g.attributes.position, col = new Float32Array(P.count * 3), part = o.name.replace('body_', '');
    let cloth = 0, n = 0;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); let c = skin;
      if (part === 'head') {
        const back = z > -.035 + (1.70 - y) * .35;
        if (y > 1.738 || (back && y > (k.longHair ? 1.55 : 1.585)) || (y > 1.69 && ax > .06 && z > -.08)) c = hair;
      }
      else if (part === 'torso') { const arm = ax > .155 && y > 1.33, neck = y > 1.43 - (ax < .09 ? .02 + (ax < .06 ? .05 : 0) : -.03) && ax < .13;
        if (sleeve === 'vest') { c = arm || neck ? skin : top; if (y > 1.45 && ax > .1) c = skin; } else c = y > 1.5 && ax < .085 && z < .02 ? skin : top; }
      else if (part.startsWith('upperarm')) c = sleeve === 'long' || (sleeve === 'short' && y > 1.33) ? top : skin;
      else if (part.startsWith('forearm')) c = sleeve === 'long' && y > 1.115 ? top : skin;
      else if (part === 'pelvis') c = sleeve !== 'vest' && y > .995 ? top : bot;
      else if (part.startsWith('thigh')) c = longP || y > .76 ? bot : skin;
      else if (part.startsWith('shin')) c = longP ? bot : (y < .17 ? sock : skin);
      else if (part.startsWith('foot')) c = y < .028 ? sole : (y > .1 ? (longP ? bot : sock) : shoe);
      const N = g.attributes.normal; let off = 0;
      if (k.apron && /torso|pelvis/.test(part) && N.getZ(i) < -.3 && y > .8 && y < 1.4 && ax < (y > 1.06 ? .11 : .2)) { c = new THREE.Color(k.apron); off = .016; }
      else if (c === top) off = .01; else if (c === bot) off = longP ? .02 : .012; else if (c === shoe || c === sole) off = .013; else if (c === hair) off = .004;
      if (off) P.setXYZ(i, x + N.getX(i) * off, y + N.getY(i) * off, z + N.getZ(i) * off); // kiyim tanadan biroz qalin
      // mato burmalari: kiyimga kichik yorqinlik shovqini
      C.copy(c); if (c !== skin && c !== hair) { const f = 1 + .05 * Math.sin(x * 90 + y * 40) * Math.sin(z * 70 - y * 25); C.multiplyScalar(f); cloth++; } n++;
      C.convertSRGBToLinear(); col.set([C.r, C.g, C.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const isCloth = cloth / n > .5;
    o.material = phys(0xffffff, { vertexColors: true, skinning: true, roughness: isCloth ? .82 : .5, metalness: 0, clearcoat: isCloth ? 0 : .12, clearcoatRoughness: .5 }); if (isCloth) o.material.sheen = new THREE.Color(0x404040);
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
  }
  function attachAt(bone, mesh, wx, wy, wz) { mesh.position.copy(bone.worldToLocal(V3(wx, wy, wz))); bone.add(mesh); mesh.castShadow = true; return mesh; }
  function aim(b, child, w) { b.parent.getWorldQuaternion(q0).invert(); v3.copy(w).normalize().applyQuaternion(q0); b.quaternion.setFromUnitVectors(child.position.clone().normalize(), v3); b.updateMatrixWorld(true); }
  // qo‘l: model koordinatasida (oldinga −Z, o‘ngga +X)
  function armTo(R, sd, up, fore, hand) { const B = R.B, dirW = d => d.clone().transformDirection(R.m.matrixWorld);
    aim(B['upperarm_' + sd], B['lowerarm_' + sd], dirW(up)); aim(B['lowerarm_' + sd], B['hand_' + sd], dirW(fore)); aim(B['hand_' + sd], B['middle_metacarpal_' + sd], dirW(hand || fore)); }

  function makePerson(k) {
    const m = THREE.SkeletonUtils.clone(ATH.scene), B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; if (o.isMesh) paint(o, k); });
    const root = new THREE.Group(); root.add(m); m.updateMatrixWorld(true);
    return { root, m, B, mixer: new THREE.AnimationMixer(m) };
  }
  // dam holatida (pose qo‘yilishidan oldin) qo‘shiladigan bezaklar
  function dress(R, k) {
    const B = R.B; R.m.updateMatrixWorld(true);
    const hm = phys(k.hair || 0x16110d, { roughness: .45, sheen: new THREE.Color(0x5a4a3a) });
    if (!k.hat) {
      const capG = new THREE.SphereGeometry(.104, 32, 18, 0, Math.PI * 2, 0, Math.PI * (k.longHair ? .66 : .6));
      const hc = attachAt(B.head, new THREE.Mesh(capG, hm), 0, k.longHair ? 1.7 : 1.694, -.045); hc.rotation.x = k.longHair ? .55 : .42; if (k.longHair) hc.scale.set(.95, 1, 1.05); else hc.scale.set(.9, .93, .98);
    }
    if (k.longHair) { // yelkagacha soch: orqada va yonlarda tushgan tutamlar
      const tube = (pts, r) => { const cu = new THREE.CatmullRomCurve3(pts.map(v => B.head.worldToLocal(V3(...v)))), tg = new THREE.TubeGeometry(cu, 24, r, 12), tp = tg.attributes.position;
        for (let i = 0; i < tp.count; i++) { const u = Math.floor(i / 13) / 24, w = 1 - .55 * u * u, c = cu.getPointAt(Math.min(u, 1)); tp.setXYZ(i, c.x + (tp.getX(i) - c.x) * w, c.y + (tp.getY(i) - c.y) * w, c.z + (tp.getZ(i) - c.z) * w); }
        tg.computeVertexNormals(); const t = new THREE.Mesh(tg, hm); t.castShadow = true; B.head.add(t); };
      tube([[0, 1.74, .02], [0, 1.68, .09], [0, 1.58, .1], [0, 1.48, .08], [0, k.hairLen || 1.42, .07]], .06);
      [-1, 1].forEach(s => { tube([[s * .07, 1.73, -.01], [s * .095, 1.66, .02], [s * .1, 1.57, .04], [s * .1, (k.hairLen || 1.42) + .03, .05]], .035);
        tube([[s * .05, 1.74, .04], [s * .08, 1.64, .08], [s * .085, 1.52, .07], [s * .08, (k.hairLen || 1.42) + .02, .06]], .04); });
    }
    if (k.hat === 'chef') {
      const w = phys(0xfafafa, { roughness: .9, sheen: new THREE.Color(0x777777) });
      const band = attachAt(B.head, new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .07, 32, 1, true), w), 0, 1.74, -.035); band.material.side = THREE.DoubleSide;
      const puff = attachAt(B.head, new THREE.Mesh(new THREE.SphereGeometry(.13, 32, 18), w), 0, 1.83, -.035); puff.scale.set(1, .75, 1);
    }
    { // ko‘zlar: oq va qorachiq
      const e = B.eyes.getWorldPosition(new THREE.Vector3());
      [-1, 1].forEach(sd => { const w = attachAt(B.head, new THREE.Mesh(new THREE.SphereGeometry(.0088, 16, 12), phys(0xe9e4dc, { roughness: .2, clearcoat: 1 })), e.x + sd * .031, e.y, e.z - .009); w.updateMatrixWorld(true);
        const ir = new THREE.Mesh(new THREE.SphereGeometry(.0052, 16, 12), phys(k.eye || 0x3b2414, { roughness: .2, clearcoat: 1 })); ir.position.set(0, 0, 0); w.add(ir); ir.position.copy(w.worldToLocal(V3(e.x + sd * .031, e.y, e.z - .0135))); });
    }
    if (k.collar) { // XVII asr oq yoqasi
      const c = attachAt(B.spine_05 || B.spine_03, new THREE.Mesh(new THREE.CylinderGeometry(.075, .15, .045, 32, 1, true), phys(0xf8fafc, { roughness: .85, side: THREE.DoubleSide })), 0, 1.47, -.005);
    }
    if (k.num) { const tex = canvasTex(160, 120, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#94a3b8'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); x.fillStyle = '#0f172a'; x.font = '800 92px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k.num, w / 2, h / 2 + 6); });
      const bib = new THREE.Mesh(new THREE.PlaneGeometry(.17, .13), std(0xffffff, { map: tex, roughness: .85, side: THREE.DoubleSide }));
      bib.position.copy(B.spine_03.worldToLocal(V3(0, 1.25, -.152))); bib.rotation.y = Math.PI; B.spine_03.add(bib); R.bib = bib; }
  }

  // pozalar
  function rest(R) { for (const n in R.restQ) R.B[n].quaternion.copy(R.restQ[n]); }
  function pose(R, spec) {
    const A = ATH.animations.find(a => a.name === (spec.clip || 'idle'));
    R.mixer.clipAction(A).play(); R.mixer.setTime(spec.t != null ? spec.t : .5); R.m.updateMatrixWorld(true);
    (spec.arms || []).forEach(([sd, up, fore, hand]) => armTo(R, sd, V3(...up), V3(...fore), hand && V3(...hand)));
    if (spec.lean) { R.B.spine_01.rotation.x += spec.lean; R.B.neck_01.rotation.x -= spec.lean * .7; }
    if (spec.neck) { R.B.neck_01.rotation.x += spec.neck; }
    if (spec.headY) { R.B.head.rotation.y += spec.headY; }
    R.m.updateMatrixWorld(true);
  }
  function props(R, spec) {
    const B = R.B;
    if (spec.pistol) { const g = new THREE.Group(), dk = phys(0x1f2937, { metalness: .7, roughness: .35 });
      const grip = new THREE.Mesh(new THREE.BoxGeometry(.028, .09, .045), dk); grip.position.set(0, -.03, 0); g.add(grip);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.03, .035, .14), dk); bar.position.set(0, .03, -.05); g.add(bar);
      g.traverse(o => o.castShadow = true); B['hand_' + (spec.ph || 'r')].add(g); g.position.set(0, .07, -.02); g.rotation.set(-.2, 0, 0); }
    if (spec.watch) { const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .018, 32), phys(0x9ca3af, { metalness: .85, roughness: .25 })); body.rotation.x = Math.PI / 2; g.add(body);
      const tex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#0b1220'; x.beginPath(); x.arc(64, 64, 64, 0, 7); x.fill(); x.fillStyle = '#a7c4a0'; x.fillRect(18, 44, 92, 40); x.fillStyle = '#0f172a'; x.font = '700 30px monospace'; x.textAlign = 'center'; x.fillText(spec.watch, 64, 75); });
      const face = new THREE.Mesh(new THREE.CircleGeometry(.036, 32), std(0xffffff, { map: tex, roughness: .3 })); face.position.z = -.0095; face.rotation.y = Math.PI; g.add(face);
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .02, 12), phys(0xd1d5db, { metalness: .8, roughness: .3 })); btn.position.y = .048; g.add(btn);
      g.traverse(o => o.castShadow = true); R.watchG = g; scene.add(g); }
  }

  const cam = new THREE.PerspectiveCamera(10, W / H, .5, 60);
  window.renderOdam = async function (spec) {
    await ready;
    const k = spec.k, R = makePerson(k);
    R.restQ = {}; for (const n in R.B) R.restQ[n] = R.B[n].quaternion.clone();
    dress(R, k); pose(R, spec); props(R, spec);
    R.root.rotation.y = spec.rotY || 0; scene.add(R.root); R.root.updateMatrixWorld(true);
    if (R.watchG) { // sekundomer kaftda, yuzi kameraga
      const sd = spec.wh || 'r', hp = R.B['hand_' + sd].getWorldPosition(new THREE.Vector3()), mp = R.B['middle_metacarpal_' + sd].getWorldPosition(new THREE.Vector3());
      R.watchG.position.copy(hp.clone().lerp(mp, 1.4)).add(V3(0, 0, -.03)); R.watchG.rotation.set(spec.watchTilt || 0, Math.PI, 0); }
    // kamera: odam bo‘yi bo‘yicha
    const pts = Object.values(R.B).map(b => b.getWorldPosition(new THREE.Vector3()));
    const bb = new THREE.Box3().setFromPoints(pts); bb.max.y += .14; bb.min.y = Math.min(bb.min.y, 0);
    const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    const az = spec.camAz || 0, el = spec.camEl != null ? spec.camEl : .06; // az=0 — oldindan (model −Z ga qaragan)
    let tgt = c, span = Math.max(sz.y, sz.x * H / W, sz.z * H / W) * 1.15;
    if (spec.focus) { tgt = R.B[spec.focus[0]].getWorldPosition(new THREE.Vector3()).lerp(R.B[spec.focus[1]].getWorldPosition(new THREE.Vector3()), .5); span = spec.focusSpan; }
    const d = span / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(tgt.x - d * Math.sin(az) * Math.cos(el), tgt.y + d * Math.sin(el), tgt.z - d * Math.cos(az) * Math.cos(el)); cam.lookAt(tgt); cam.updateMatrixWorld(true);
    ground.visible = !spec.focus;
    renderer.render(scene, cam);
    const proj = b => { const p = (typeof b === 'string' ? R.B[b].getWorldPosition(new THREE.Vector3()) : b).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
    const anchors = { foot: proj(V3(c.x, 0, c.z)), head: proj(V3(R.B.head.getWorldPosition(v3).x, bb.max.y, R.B.head.getWorldPosition(v3).z)), hand_r: proj('hand_r'), hand_l: proj('hand_l') };
    if (R.watchG) anchors.watch = proj(R.watchG.position.clone());
    if (spec.pistol) anchors.muzzle = proj(R.B['hand_' + (spec.ph || 'r')].localToWorld(V3(0, .1, -.12)));
    const url = renderer.domElement.toDataURL('image/png');
    scene.remove(R.root); if (R.watchG) scene.remove(R.watchG);
    return { url, anchors, W, H };
  };
})();
