import * as THREE from 'three';

export interface CadMaterials {
  cast: THREE.Material;
  machined: THREE.Material;
  accent: THREE.Material;
  wire: THREE.Material;
}

function mat(m: THREE.Material, wire: THREE.Material, isWire: boolean) {
  return isWire ? wire : m;
}

/** Adds hex bolt head + circular washer ring arranged radially around Z axis. */
function addBoltCircle(
  group: THREE.Group,
  radius: number,
  count: number,
  zOffset: number,
  mats: CadMaterials,
  w: boolean,
  scale = 1
) {
  const washerGeo = new THREE.CylinderGeometry(0.082 * scale, 0.082 * scale, 0.025 * scale, 24);
  const headGeo = new THREE.CylinderGeometry(0.062 * scale, 0.062 * scale, 0.055 * scale, 6);
  const shankGeo = new THREE.CylinderGeometry(0.036 * scale, 0.036 * scale, 0.14 * scale, 16);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;

    const washer = new THREE.Mesh(washerGeo, mat(mats.machined, mats.wire, w));
    washer.rotation.x = Math.PI / 2;
    washer.position.set(x, y, zOffset);
    group.add(washer);

    const head = new THREE.Mesh(headGeo, mat(mats.accent, mats.wire, w));
    head.rotation.x = Math.PI / 2;
    head.position.set(x, y, zOffset + 0.035 * scale);
    group.add(head);

    const shank = new THREE.Mesh(shankGeo, mat(mats.accent, mats.wire, w));
    shank.rotation.x = Math.PI / 2;
    shank.position.set(x, y, zOffset - 0.05 * scale);
    group.add(shank);
  }
}

/** Adds stepped machined hub, inner bore chamfer collar, dark bore sleeve & steel shaft key. */
function addKeyedHub(
  group: THREE.Group,
  hubR: number,
  boreR: number,
  length: number,
  zOffset: number,
  mats: CadMaterials,
  w: boolean
) {
  const stepPts = [
    new THREE.Vector2(boreR, -length * 0.5),
    new THREE.Vector2(hubR * 0.82, -length * 0.5),
    new THREE.Vector2(hubR * 0.88, -length * 0.42),
    new THREE.Vector2(hubR, -length * 0.36),
    new THREE.Vector2(hubR, length * 0.36),
    new THREE.Vector2(hubR * 0.88, length * 0.42),
    new THREE.Vector2(hubR * 0.82, length * 0.5),
    new THREE.Vector2(boreR, length * 0.5),
    new THREE.Vector2(boreR, -length * 0.5),
  ];
  const hub = new THREE.Mesh(new THREE.LatheGeometry(stepPts, 48), mat(mats.machined, mats.wire, w));
  hub.rotation.x = Math.PI / 2;
  hub.position.z = zOffset;
  group.add(hub);

  // Dark inner bore sleeve for depth contrast
  const boreSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(boreR * 1.01, boreR * 1.01, length * 1.02, 32, 1, true),
    mat(mats.accent, mats.wire, w)
  );
  boreSleeve.rotation.x = Math.PI / 2;
  boreSleeve.position.z = zOffset;
  group.add(boreSleeve);

  // Square machine keyway bar along bore top
  const keyBar = new THREE.Mesh(
    new THREE.BoxGeometry(boreR * 0.32, boreR * 0.24, length * 1.04),
    mat(mats.accent, mats.wire, w)
  );
  keyBar.position.set(0, boreR * 0.94, zOffset);
  group.add(keyBar);
}

/** Adds tapered cast strengthening spokes/ribs around hub. */
function addRadialRibs(
  group: THREE.Group,
  count: number,
  innerR: number,
  outerR: number,
  ribHeight: number,
  ribDepth: number,
  zOffset: number,
  material: THREE.Material
) {
  const len = outerR - innerR;
  const geo = new THREE.BoxGeometry(len, ribHeight, ribDepth);
  const flangeGeo = new THREE.BoxGeometry(len * 0.86, ribHeight * 1.35, ribDepth * 0.42);
  const midR = (innerR + outerR) * 0.5;

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const rib = new THREE.Mesh(geo, material);
    rib.position.set(Math.cos(a) * midR, Math.sin(a) * midR, zOffset);
    rib.rotation.z = a;
    group.add(rib);

    const gusset = new THREE.Mesh(flangeGeo, material);
    gusset.position.set(Math.cos(a) * midR, Math.sin(a) * midR, zOffset);
    gusset.rotation.z = a;
    group.add(gusset);
  }
}

// 1. CI Split Pulley (two-piece lathe split halves, bolted split lugs, chamfered V-grooves & keyed hub)
function buildSplitPulley(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.44 : 0;

  const halfPts = [
    new THREE.Vector2(0.32, -0.46),
    new THREE.Vector2(0.62, -0.46),
    new THREE.Vector2(0.66, -0.22),
    new THREE.Vector2(1.12, -0.22),
    new THREE.Vector2(1.16, -0.44),
    new THREE.Vector2(1.5, -0.44),
    new THREE.Vector2(1.5, -0.28),
    new THREE.Vector2(1.32, -0.16),
    new THREE.Vector2(1.5, -0.05),
    new THREE.Vector2(1.5, 0.05),
    new THREE.Vector2(1.32, 0.16),
    new THREE.Vector2(1.5, 0.28),
    new THREE.Vector2(1.5, 0.44),
    new THREE.Vector2(1.16, 0.44),
    new THREE.Vector2(1.12, 0.22),
    new THREE.Vector2(0.66, 0.22),
    new THREE.Vector2(0.62, 0.46),
    new THREE.Vector2(0.32, 0.46),
    new THREE.Vector2(0.32, -0.46),
  ];

  const halfA = new THREE.Mesh(
    new THREE.LatheGeometry(halfPts, 56, 0, Math.PI - 0.045),
    mat(mats.machined, mats.wire, w)
  );
  halfA.rotation.x = Math.PI / 2;
  halfA.position.x = off * 0.48;
  g.add(halfA);

  const halfB = new THREE.Mesh(
    new THREE.LatheGeometry(halfPts, 56, Math.PI, Math.PI - 0.045),
    mat(mats.cast, mats.wire, w)
  );
  halfB.rotation.x = Math.PI / 2;
  halfB.position.x = -off * 0.48;
  g.add(halfB);

  // Split clamp bosses with machined face shims & 4 clamping hex bolts
  const lugGeo = new THREE.BoxGeometry(0.34, 0.34, 0.64);
  const boltShankGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.48, 12);
  const nutGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.06, 6);
  [-0.86, 0.86].forEach((y) => {
    const lug = new THREE.Mesh(lugGeo, mat(mats.cast, mats.wire, w));
    lug.position.set(0, y, 0);
    g.add(lug);

    [-0.17, 0.17].forEach((zOff) => {
      const bolt = new THREE.Mesh(boltShankGeo, mat(mats.machined, mats.wire, w));
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(0, y, zOff + (ex ? 0.12 : 0));
      g.add(bolt);

      [-0.22, 0.22].forEach((xSide) => {
        const nut = new THREE.Mesh(nutGeo, mat(mats.accent, mats.wire, w));
        nut.rotation.z = Math.PI / 2;
        nut.position.set(xSide + (xSide > 0 ? off * 0.3 : -off * 0.3), y, zOff);
        g.add(nut);
      });
    });
  });

  // Hub flange bolts
  addBoltCircle(g, 0.47, 4, 0.46 + off * 0.55, mats, w, 0.78);
  return g;
}

// 2. Multi-Groove V-Belt Pulley (5 precision belts, lightening web holes, stepped keyed hub)
function buildMultiGroovePulley(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.52 : 0;

  const rimPts: THREE.Vector2[] = [new THREE.Vector2(1.06, -0.52), new THREE.Vector2(1.52, -0.52)];
  const pitch = 0.21;
  for (let i = 0; i < 4; i++) {
    const y0 = -0.42 + i * pitch;
    rimPts.push(new THREE.Vector2(1.52, y0));
    rimPts.push(new THREE.Vector2(1.33, y0 + pitch * 0.44));
    rimPts.push(new THREE.Vector2(1.52, y0 + pitch * 0.88));
  }
  rimPts.push(new THREE.Vector2(1.52, 0.52), new THREE.Vector2(1.06, 0.52), new THREE.Vector2(1.06, -0.52));

  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimPts, 64), mat(mats.machined, mats.wire, w));
  rim.rotation.x = Math.PI / 2;
  rim.position.z = -off * 0.28;
  g.add(rim);

  const web = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.34, 56), mat(mats.cast, mats.wire, w));
  web.rotation.x = Math.PI / 2;
  g.add(web);

  addRadialRibs(g, 6, 0.56, 1.06, 0.14, 0.48, 0, mat(mats.cast, mats.wire, w));
  addKeyedHub(g, 0.58, 0.28, 0.98, off * 0.55, mats, w);
  addBoltCircle(g, 0.82, 6, 0.2 + off * 0.3, mats, w, 0.95);

  return g;
}

// 3. Solid Multi-Groove Pulley (heavy 5-groove CNC turned rotor with taper lock bushing & bolts)
function buildSolidPulley(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.48 : 0;

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.32, -0.6),
    new THREE.Vector2(0.74, -0.6),
    new THREE.Vector2(1.1, -0.54),
    new THREE.Vector2(1.54, -0.54),
  ];
  for (let i = 0; i < 5; i++) {
    const y0 = -0.47 + i * 0.19;
    pts.push(new THREE.Vector2(1.54, y0), new THREE.Vector2(1.37, y0 + 0.085), new THREE.Vector2(1.54, y0 + 0.17));
  }
  pts.push(
    new THREE.Vector2(1.54, 0.54),
    new THREE.Vector2(1.1, 0.54),
    new THREE.Vector2(0.74, 0.58),
    new THREE.Vector2(0.32, 0.58),
    new THREE.Vector2(0.32, -0.6)
  );

  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(mats.machined, mats.wire, w));
  body.rotation.x = Math.PI / 2;
  g.add(body);

  // Recessed face web ring
  const recess = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 16, 48), mat(mats.cast, mats.wire, w));
  recess.position.z = 0.52;
  g.add(recess);

  // Taper-lock flange collar + 3 socket cap bolts
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 48), mat(mats.cast, mats.wire, w));
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.56 + off;
  g.add(collar);

  addBoltCircle(g, 0.49, 4, 0.67 + off, mats, w, 0.85);
  return g;
}

// 4. CI Split Flywheel (heavy inertial rim, dual clamp split seams, 6 ribbed T-spokes, keyed bore)
function buildSplitFlywheel(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.5 : 0;

  const rimPts = [
    new THREE.Vector2(1.22, -0.36),
    new THREE.Vector2(1.54, -0.36),
    new THREE.Vector2(1.6, -0.28),
    new THREE.Vector2(1.6, 0.28),
    new THREE.Vector2(1.54, 0.36),
    new THREE.Vector2(1.22, 0.36),
    new THREE.Vector2(1.22, -0.36),
  ];
  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimPts, 64), mat(mats.machined, mats.wire, w));
  rim.rotation.x = Math.PI / 2;
  rim.position.z = -off * 0.25;
  g.add(rim);

  addRadialRibs(g, 6, 0.54, 1.24, 0.2, 0.28, 0, mat(mats.cast, mats.wire, w));
  addKeyedHub(g, 0.58, 0.28, 0.88, off * 0.5, mats, w);

  // Split rim clamping lugs at horizontal equator
  const rimLugGeo = new THREE.BoxGeometry(0.32, 0.34, 0.52);
  [-1.4, 1.4].forEach((x) => {
    const lug = new THREE.Mesh(rimLugGeo, mat(mats.cast, mats.wire, w));
    lug.position.set(x, 0, 0);
    g.add(lug);
  });
  addBoltCircle(g, 0.44, 4, 0.45 + off * 0.5, mats, w, 0.72);

  return g;
}

// 5. CI & MS Helper Wheel (beveled tubular rim, 5 swept forged cutter blades & bolted hub flange)
function buildHelperWheel(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.45 : 0;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.16, 24, 64), mat(mats.machined, mats.wire, w));
  g.add(rim);

  // Outer wear band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.18, 64, 1, true), mat(mats.cast, mats.wire, w));
  band.rotation.x = Math.PI / 2;
  g.add(band);

  addKeyedHub(g, 0.48, 0.24, 0.72, off * 0.5, mats, w);

  const bladeGeo = new THREE.BoxGeometry(0.95, 0.16, 0.34);
  const edgeGeo = new THREE.BoxGeometry(0.92, 0.05, 0.36);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, mat(mats.cast, mats.wire, w));
    blade.position.set(Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0);
    blade.rotation.z = a + 0.18;
    blade.rotation.x = 0.34;
    g.add(blade);

    const cuttingEdge = new THREE.Mesh(edgeGeo, mat(mats.accent, mats.wire, w));
    cuttingEdge.position.set(Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0.04);
    cuttingEdge.rotation.z = a + 0.18;
    cuttingEdge.rotation.x = 0.34;
    g.add(cuttingEdge);
  }
  addBoltCircle(g, 0.36, 5, 0.37 + off * 0.5, mats, w, 0.68);

  return g;
}

// 6. Cast Iron Patta Pulley (wide crowned flat-belt drum with rolled edge beads & spoke center)
function buildPattaPulley(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.48 : 0;

  const pts = [
    new THREE.Vector2(1.2, -0.82),
    new THREE.Vector2(1.46, -0.82),
    new THREE.Vector2(1.43, -0.74),
    new THREE.Vector2(1.5, 0),
    new THREE.Vector2(1.43, 0.74),
    new THREE.Vector2(1.46, 0.82),
    new THREE.Vector2(1.2, 0.82),
    new THREE.Vector2(1.2, -0.82),
  ];
  const drum = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(mats.machined, mats.wire, w));
  drum.rotation.x = Math.PI / 2;
  g.add(drum);

  addRadialRibs(g, 6, 0.5, 1.22, 0.18, 0.24, off * 0.25, mat(mats.cast, mats.wire, w));
  addKeyedHub(g, 0.52, 0.26, 0.96, off * 0.65, mats, w);
  addBoltCircle(g, 0.4, 4, 0.48 + off * 0.65, mats, w, 0.7);

  return g;
}

// 7. Cast Iron Thresher Roller (heavy balanced drum, helical beater teeth, bearing journals & lock nuts)
function buildThresherRoller(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.4 : 0;

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 2.0, 56), mat(mats.cast, mats.wire, w));
  drum.rotation.z = Math.PI / 2;
  g.add(drum);

  const flangeGeo = new THREE.CylinderGeometry(0.98, 0.94, 0.14, 56);
  const collarGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 32);
  [-0.96 - off * 0.3, 0.96 + off * 0.3].forEach((x) => {
    const fl = new THREE.Mesh(flangeGeo, mat(mats.machined, mats.wire, w));
    fl.rotation.z = Math.PI / 2;
    fl.position.x = x;
    g.add(fl);

    const col = new THREE.Mesh(collarGeo, mat(mats.accent, mats.wire, w));
    col.rotation.z = Math.PI / 2;
    col.position.x = x + (x > 0 ? 0.2 : -0.2);
    g.add(col);
  });

  // Main CNC ground steel drive shaft with stepped ends
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.86, 32), mat(mats.machined, mats.wire, w));
  shaft.rotation.z = Math.PI / 2;
  g.add(shaft);

  // Hardened hex studs + beater bars
  const toothGeo = new THREE.CylinderGeometry(0.065, 0.085, 0.24, 6);
  for (let row = 0; row < 6; row++) {
    const a = (row / 6) * Math.PI * 2;
    for (let col = -3; col <= 3; col++) {
      const tooth = new THREE.Mesh(toothGeo, mat(mats.accent, mats.wire, w));
      const x = col * 0.25;
      const angle = a + col * 0.22;
      tooth.position.set(x, Math.cos(angle) * 0.95, Math.sin(angle) * 0.95);
      tooth.rotation.x = angle;
      g.add(tooth);
    }
  }

  return g;
}

// 8. Cast Iron Aata Chakki Patta Pulley (4-spoke ribbed mill pulley + twin set-screw collar)
function buildChakkiPulley(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.45 : 0;

  const pts = [
    new THREE.Vector2(1.14, -0.68),
    new THREE.Vector2(1.48, -0.68),
    new THREE.Vector2(1.5, 0),
    new THREE.Vector2(1.48, 0.68),
    new THREE.Vector2(1.14, 0.68),
    new THREE.Vector2(1.14, -0.68),
  ];
  const rim = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(mats.machined, mats.wire, w));
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  addRadialRibs(g, 4, 0.48, 1.16, 0.24, 0.34, 0, mat(mats.cast, mats.wire, w));
  addKeyedHub(g, 0.5, 0.25, 0.96, off * 0.55, mats, w);
  addBoltCircle(g, 0.38, 4, 0.48 + off * 0.55, mats, w, 0.72);

  return g;
}

// 9. Lentil Grinding Machine Parts (dual-zone grooved burr plate + 6 countersunk mounts + hub eye)
function buildGrinderPlate(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.48 : 0;

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.54, 0.24, 64), mat(mats.cast, mats.wire, w));
  baseDisc.rotation.x = Math.PI / 2;
  g.add(baseDisc);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 16, 56), mat(mats.machined, mats.wire, w));
  innerRing.position.z = 0.14 + off * 0.35;
  g.add(innerRing);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.08, 16, 56), mat(mats.machined, mats.wire, w));
  outerRing.position.z = 0.14 + off * 0.35;
  g.add(outerRing);

  // Coarse + fine radial grinding teeth
  const ribGeo = new THREE.BoxGeometry(0.9, 0.055, 0.12);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, mat(mats.machined, mats.wire, w));
    rib.position.set(Math.cos(a) * 0.94, Math.sin(a) * 0.94, 0.15 + off * 0.45);
    rib.rotation.z = a + 0.38;
    g.add(rib);
  }

  addKeyedHub(g, 0.44, 0.22, 0.42, off * 0.72, mats, w);
  addBoltCircle(g, 0.62, 6, 0.15 + off * 0.35, mats, w, 0.75);

  return g;
}

// 10. Woodworking Jointer-Planer Machine Parts (ribbed cast bed + spiral knife cutterhead + bearing housings)
function buildPlanerParts(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.45 : 0;

  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.22, 1.28), mat(mats.machined, mats.wire, w));
  bed.position.y = -0.35 - off * 0.2;
  g.add(bed);

  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 1.32), mat(mats.cast, mats.wire, w));
  lip.position.y = -0.45 - off * 0.22;
  g.add(lip);

  const ribGeo = new THREE.BoxGeometry(2.45, 0.26, 0.12);
  [-0.46, 0, 0.46].forEach((z) => {
    const rib = new THREE.Mesh(ribGeo, mat(mats.cast, mats.wire, w));
    rib.position.set(0, -0.6 - off * 0.35, z);
    g.add(rib);
  });

  // Cylindrical cutterhead with 4 axial steel knife bars & lock screws
  const cutter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.44, 48), mat(mats.machined, mats.wire, w));
  cutter.rotation.x = Math.PI / 2;
  cutter.position.set(0, 0.12 + off * 0.4, 0);
  g.add(cutter);

  const bladeGeo = new THREE.BoxGeometry(0.06, 0.09, 1.34);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const knife = new THREE.Mesh(bladeGeo, mat(mats.accent, mats.wire, w));
    knife.position.set(Math.cos(a) * 0.32, 0.12 + off * 0.4 + Math.sin(a) * 0.32, 0);
    knife.rotation.z = a;
    g.add(knife);
  }

  const bearingGeo = new THREE.BoxGeometry(0.46, 0.5, 0.26);
  const driveEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 24), mat(mats.machined, mats.wire, w));
  driveEnd.rotation.x = Math.PI / 2;
  driveEnd.position.set(0, 0.12 + off * 0.4, 0.96);
  g.add(driveEnd);

  [-0.78, 0.78].forEach((z) => {
    const block = new THREE.Mesh(bearingGeo, mat(mats.cast, mats.wire, w));
    block.position.set(0, 0.04 + off * 0.3, z);
    g.add(block);
  });

  return g;
}

// 11. Burner Part (dual-ring gas burner head, 24 flame ports, machined cap & brass/steel mixing throat)
function buildBurnerPart(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.45 : 0;

  const bowlPts = [
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.68, 0.06),
    new THREE.Vector2(0.88, 0.36),
    new THREE.Vector2(0.9, 0.42),
    new THREE.Vector2(0.64, 0.42),
    new THREE.Vector2(0.56, 0.18),
    new THREE.Vector2(0.18, 0.16),
  ];
  const head = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 56), mat(mats.cast, mats.wire, w));
  head.position.y = 0.08 + off * 0.35;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.09, 56), mat(mats.machined, mats.wire, w));
  cap.position.y = 0.54 + off * 0.75;
  g.add(cap);

  const innerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 36), mat(mats.accent, mats.wire, w));
  innerCap.position.y = 0.6 + off * 0.85;
  g.add(innerCap);

  const portGeo = new THREE.BoxGeometry(0.12, 0.09, 0.06);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const p = new THREE.Mesh(portGeo, mat(mats.accent, mats.wire, w));
    p.position.set(Math.cos(a) * 0.89, 0.44 + off * 0.5, Math.sin(a) * 0.89);
    p.rotation.y = -a;
    g.add(p);
  }

  // Venturi mixing throat + mounting flange & air shutter nut
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 1.55, 32), mat(mats.cast, mats.wire, w));
  throat.rotation.z = Math.PI / 2;
  throat.position.set(-0.68, -0.14, 0);
  g.add(throat);

  const intakeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.22, 32), mat(mats.machined, mats.wire, w));
  intakeBell.rotation.z = Math.PI / 2;
  intakeBell.position.set(-1.44, -0.14, 0);
  g.add(intakeBell);

  return g;
}

// 12. Cast Iron Pan Support for Kitchens (reinforced ring, serrated burner arms & rubber/cast foot pads)
function buildPanSupport(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.35 : 0;

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.12, 20, 64), mat(mats.cast, mats.wire, w));
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.075, 16, 48), mat(mats.machined, mats.wire, w));
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.08 + off * 0.4;
  g.add(innerRing);

  const armGeo = new THREE.BoxGeometry(0.96, 0.18, 0.15);
  const riserGeo = new THREE.BoxGeometry(0.32, 0.12, 0.14);
  const footGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.16, 16);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const arm = new THREE.Mesh(armGeo, mat(mats.cast, mats.wire, w));
    arm.position.set(Math.cos(a) * 0.84, 0.06 + off * 0.25, Math.sin(a) * 0.84);
    arm.rotation.y = -a;
    g.add(arm);

    const riser = new THREE.Mesh(riserGeo, mat(mats.machined, mats.wire, w));
    riser.position.set(Math.cos(a) * 0.62, 0.18 + off * 0.35, Math.sin(a) * 0.62);
    riser.rotation.y = -a;
    g.add(riser);

    const foot = new THREE.Mesh(footGeo, mat(mats.accent, mats.wire, w));
    foot.position.set(Math.cos(a) * 1.24, -0.14, Math.sin(a) * 1.24);
    g.add(foot);
  }

  return g;
}

// 13. Agricultural Thresher Machine Spare Parts (6-bolt bearing flange, dust seal cap & grease nipple)
function buildThresherSpares(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.55 : 0;

  const pts = [
    new THREE.Vector2(0.34, -0.62),
    new THREE.Vector2(0.74, -0.62),
    new THREE.Vector2(0.78, -0.2),
    new THREE.Vector2(1.48, -0.2),
    new THREE.Vector2(1.48, 0.14),
    new THREE.Vector2(0.86, 0.14),
    new THREE.Vector2(0.82, 0.58),
    new THREE.Vector2(0.34, 0.58),
    new THREE.Vector2(0.34, -0.62),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(mats.machined, mats.wire, w));
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.36, 48, 1, true), mat(mats.cast, mats.wire, w));
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.36 + off * 0.4;
  g.add(collar);

  addKeyedHub(g, 0.56, 0.33, 1.18, off * 0.25, mats, w);
  addBoltCircle(g, 1.16, 6, 0.16 + off * 0.68, mats, w, 1.12);

  // Grease zerk fitting on top rim
  const zerk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 6), mat(mats.accent, mats.wire, w));
  zerk.position.set(0, 0.92, 0.36);
  g.add(zerk);

  return g;
}

// 14. Commercial Juice Machine Spare Parts (crusher grooved rollers + meshed 18-tooth spur gear & drive shaft)
function buildJuiceSpares(mats: CadMaterials, w: boolean, ex: boolean) {
  const g = new THREE.Group();
  const off = ex ? 0.48 : 0;

  // Knurled crusher roller + shaft + side bearing caps
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.48, 48), mat(mats.machined, mats.wire, w));
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, 0.4 + off * 0.25, 0);
  g.add(roller);

  const rollerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 24), mat(mats.accent, mats.wire, w));
  rollerShaft.rotation.z = Math.PI / 2;
  rollerShaft.position.set(0, 0.4 + off * 0.25, 0);
  g.add(rollerShaft);

  // Grooved crusher ribs along roller
  const ribRingGeo = new THREE.TorusGeometry(0.56, 0.03, 10, 36);
  for (let x = -0.56; x <= 0.56; x += 0.18) {
    const r = new THREE.Mesh(ribRingGeo, mat(mats.cast, mats.wire, w));
    r.rotation.y = Math.PI / 2;
    r.position.set(x, 0.4 + off * 0.25, 0);
    g.add(r);
  }

  // Spur gear wheel with hub + 18 precision involute teeth
  const gearCore = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.34, 48), mat(mats.cast, mats.wire, w));
  gearCore.rotation.x = Math.PI / 2;
  gearCore.position.set(0, -0.48 - off * 0.25, 0);
  g.add(gearCore);

  const gearHub = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.56, 32), mat(mats.machined, mats.wire, w));
  gearHub.rotation.x = Math.PI / 2;
  gearHub.position.set(0, -0.48 - off * 0.25, 0);
  g.add(gearHub);

  const toothGeo = new THREE.BoxGeometry(0.12, 0.22, 0.32);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const tooth = new THREE.Mesh(toothGeo, mat(mats.machined, mats.wire, w));
    tooth.position.set(Math.cos(a) * 0.82, -0.48 - off * 0.25 + Math.sin(a) * 0.82, 0);
    tooth.rotation.z = a + Math.PI / 2;
    g.add(tooth);
  }

  return g;
}

export function buildCadAssemblyByProduct(
  productIdOrName: string,
  mats: CadMaterials,
  wireframe: boolean,
  exploded: boolean
): THREE.Group {
  const key = productIdOrName.toLowerCase();

  if (key.includes('cc-01') || key.includes('ci split pulley')) return buildSplitPulley(mats, wireframe, exploded);
  if (key.includes('cc-02') || key.includes('multi-groove v-belt')) return buildMultiGroovePulley(mats, wireframe, exploded);
  if (key.includes('cc-03') || key.includes('solid multi-groove')) return buildSolidPulley(mats, wireframe, exploded);
  if (key.includes('cc-04') || key.includes('split flywheel')) return buildSplitFlywheel(mats, wireframe, exploded);
  if (key.includes('cc-05') || key.includes('helper wheel')) return buildHelperWheel(mats, wireframe, exploded);
  if (key.includes('cc-06') || key.includes('iron patta pulley')) return buildPattaPulley(mats, wireframe, exploded);
  if (key.includes('cc-07') || key.includes('thresher roller')) return buildThresherRoller(mats, wireframe, exploded);
  if (key.includes('cc-08') || key.includes('aata chakki')) return buildChakkiPulley(mats, wireframe, exploded);
  if (key.includes('cc-09') || key.includes('lentil') || key.includes('grinding')) return buildGrinderPlate(mats, wireframe, exploded);
  if (key.includes('cc-10') || key.includes('jointer') || key.includes('planer')) return buildPlanerParts(mats, wireframe, exploded);
  if (key.includes('cc-11') || key.includes('burner')) return buildBurnerPart(mats, wireframe, exploded);
  if (key.includes('cc-12') || key.includes('pan support')) return buildPanSupport(mats, wireframe, exploded);
  if (key.includes('cc-13') || key.includes('thresher machine spare')) return buildThresherSpares(mats, wireframe, exploded);
  if (key.includes('cc-14') || key.includes('juice')) return buildJuiceSpares(mats, wireframe, exploded);

  if (key.includes('flywheel') || key.includes('wheel')) return buildSplitFlywheel(mats, wireframe, exploded);
  if (key.includes('roller')) return buildThresherRoller(mats, wireframe, exploded);
  if (key.includes('pulley')) return buildMultiGroovePulley(mats, wireframe, exploded);
  return buildThresherSpares(mats, wireframe, exploded);
}
