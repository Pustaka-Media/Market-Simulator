import * as THREE from 'three';
import { StoreMaterials } from '../materials';
import { AABB, AnimatedHinge, InspectInfo } from '../types';

export interface ShelfSlot {
  centerX: number;
  topY: number;
  centerZ: number;
  length: number; // span along slot axis
  depth: number;  // depth perpendicular to slot
  axis: 'x' | 'z';
  facing: 1 | -1;
  kind: 'snack' | 'noodle' | 'daily' | 'drink' | 'bakery' | 'impulse' | 'promo';
}

export interface FixturesResult {
  group: THREE.Group;
  hinges: AnimatedHinge[];
  colliders: AABB[];
  clickableObjects: THREE.Object3D[];
  shelfSlots: ShelfSlot[];
  dispose: () => void;
}

function tagInspect(obj: THREE.Object3D, info: InspectInfo): void {
  obj.traverse((child) => {
    child.userData.inspectInfo = info;
  });
}

export function buildFixtures(mats: StoreMaterials): FixturesResult {
  const group = new THREE.Group();
  group.name = 'StoreFixtures';
  const geometries: THREE.BufferGeometry[] = [];
  const hinges: AnimatedHinge[] = [];
  const colliders: AABB[] = [];
  const clickableObjects: THREE.Object3D[] = [];
  const shelfSlots: ShelfSlot[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // =========================================================
  // 1. CASHIER COUNTER, POS TERMINALS & BACKBAR (FRONT-LEFT)
  // =========================================================
  const cashierGroup = new THREE.Group();
  const cX = -2.85;
  const cZ = 3.65;
  const cLen = 3.35;
  const cDepth = 0.72;
  const cHeight = 0.92;

  // Main counter body along Z
  const counterBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(cDepth, cHeight - 0.04, cLen)),
    mats.gondolaWhite
  );
  counterBody.position.set(cX, (cHeight - 0.04) / 2, cZ);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  cashierGroup.add(counterBody);

  // Countertop laminate lip
  const counterTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(cDepth + 0.08, 0.05, cLen + 0.08)),
    mats.gondolaDark
  );
  counterTop.position.set(cX, cHeight - 0.015, cZ);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  cashierGroup.add(counterTop);

  // Stainless kickplate & Indomaret tri-color front band facing +X
  const kickplate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.03, 0.12, cLen)),
    mats.stainless
  );
  kickplate.position.set(cX + cDepth / 2 + 0.005, 0.06, cZ);
  cashierGroup.add(kickplate);

  const blueBand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.02, 0.16, cLen)),
    mats.blueBrand
  );
  blueBand.position.set(cX + cDepth / 2 + 0.01, cHeight - 0.13, cZ);
  cashierGroup.add(blueBand);

  const redBand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.02, 0.05, cLen)),
    mats.redBrand
  );
  redBand.position.set(cX + cDepth / 2 + 0.012, cHeight - 0.24, cZ);
  cashierGroup.add(redBand);

  // L-return counter wing at Z = 2.02
  const wingW = 1.9;
  const wingBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wingW, cHeight - 0.04, 0.68)),
    mats.gondolaWhite
  );
  wingBody.position.set(-4.15, (cHeight - 0.04) / 2, 2.02);
  wingBody.castShadow = true;
  wingBody.receiveShadow = true;
  cashierGroup.add(wingBody);

  const wingTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wingW + 0.06, 0.05, 0.74)),
    mats.gondolaDark
  );
  wingTop.position.set(-4.15, cHeight - 0.015, 2.02);
  cashierGroup.add(wingTop);

  // 2x Complete POS Terminals (Monitor, Cash Drawer, Scanner, Receipt Printer, EDC, QRIS, Sneeze Guard)
  const buildPosTerminal = (pz: number) => {
    const pos = new THREE.Group();

    // Cash drawer
    const drawer = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.1, 0.44)),
      mats.gondolaDark
    );
    drawer.position.set(0, 0.05, 0);
    pos.add(drawer);

    // Monitor stand + Screen
    const stand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.04, 0.24, 12)),
      mats.gondolaDark
    );
    stand.position.set(-0.04, 0.2, 0);
    pos.add(stand);

    const monitorHousing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.04, 0.28, 0.4)),
      mats.gondolaDark
    );
    monitorHousing.position.set(-0.02, 0.34, 0);
    monitorHousing.rotation.z = -0.15;
    pos.add(monitorHousing);

    const screen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.37, 0.24)),
      mats.posScreen
    );
    screen.position.set(-0.042, 0.34, 0);
    screen.rotation.y = -Math.PI / 2;
    screen.rotation.x = 0.15;
    pos.add(screen);

    // Flatbed barcode scanner glass window
    const flatbed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.02, 0.24)),
      mats.stainless
    );
    flatbed.position.set(0.18, 0.01, 0.34);
    pos.add(flatbed);

    // Thermal receipt printer + sticking paper roll
    const printer = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.12, 0.18)),
      mats.gondolaDark
    );
    printer.position.set(0.04, 0.06, -0.34);
    pos.add(printer);

    const receiptPaper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.07, 0.01)),
      mats.gondolaWhite
    );
    receiptPaper.position.set(0.04, 0.14, -0.32);
    receiptPaper.rotation.x = 0.2;
    pos.add(receiptPaper);

    // QRIS payment standee on customer edge
    const qrisBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.08, 0.02, 0.12)),
      mats.gondolaDark
    );
    qrisBase.position.set(0.24, 0.01, -0.25);
    pos.add(qrisBase);

    const qrisCard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.012, 0.18, 0.12)),
      mats.qrisStand
    );
    qrisCard.position.set(0.24, 0.1, -0.25);
    qrisCard.rotation.z = 0.14;
    pos.add(qrisCard);

    // Clear acrylic sneeze guard
    const guard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.015, 0.42, 0.62)),
      mats.glass
    );
    guard.position.set(0.29, 0.21, 0.04);
    guard.renderOrder = 3;
    pos.add(guard);

    pos.position.set(cX, cHeight + 0.01, pz);
    cashierGroup.add(pos);
  };

  buildPosTerminal(2.95);
  buildPosTerminal(4.45);

  tagInspect(cashierGroup, {
    id: 'kasir-pos',
    name: 'Meja Kasir & Terminal POS',
    category: 'Area Pembayaran',
    detail: '2 unit komputer kasir touchscreen, pemindai barcode, printer struk, EDC, dan QRIS.',
  });
  clickableObjects.push(cashierGroup);
  group.add(cashierGroup);

  colliders.push(
    { minX: cX - cDepth / 2 - 0.15, maxX: cX + cDepth / 2 + 0.25, minZ: 1.7, maxZ: 5.4 },
    { minX: -5.15, maxX: -2.8, minZ: 1.65, maxZ: 2.4 }
  );

  // =========================================================
  // 2. BEHIND-CASHIER BACKBAR (ETALASE ROKOK & POINT COFFEE)
  // =========================================================
  const backbar = new THREE.Group();
  const bbX = -5.62;
  const bbBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 2.25, 3.2)),
    mats.gondolaDark
  );
  bbBody.position.set(bbX, 1.125, 3.65);
  bbBody.castShadow = true;
  bbBody.receiveShadow = true;
  backbar.add(bbBody);

  // Lower cabinets
  const bbCounter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.72, 0.9, 3.22)),
    mats.woodWarm
  );
  bbCounter.position.set(bbX + 0.08, 0.45, 3.65);
  backbar.add(bbCounter);

  // Backlit "POINT COFFEE & SNACK" header
  const coffeeSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 0.42, 3.16)),
    mats.coffeeHeader
  );
  coffeeSign.position.set(bbX + 0.3, 2.15, 3.65);
  backbar.add(coffeeSign);

  // Espresso machine on counter (Z = 2.65)
  const espressoBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 0.44, 0.56)),
    mats.stainless
  );
  espressoBody.position.set(bbX + 0.14, 1.12, 2.65);
  backbar.add(espressoBody);

  const espressoHopper = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.06, 0.18, 16)),
    mats.gondolaDark
  );
  espressoHopper.position.set(bbX + 0.14, 1.43, 2.52);
  backbar.add(espressoHopper);

  // Glass doors for cigarette/medicine lock cabinet (Z = 3.6..5.1)
  const cigGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.02, 0.88, 1.8)),
    mats.glass
  );
  cigGlass.position.set(bbX + 0.3, 1.42, 4.25);
  cigGlass.renderOrder = 2;
  backbar.add(cigGlass);

  tagInspect(backbar, {
    id: 'backbar-coffee',
    name: 'Etalase Rokok & Point Coffee',
    category: 'Konter Belakang Kasir',
    detail: 'Rak display tertutup dengan pencahayaan internal serta mesin espresso Point Coffee.',
  });
  clickableObjects.push(backbar);
  group.add(backbar);

  // Stack of Red & Blue Shopping Baskets near Cashier Entrance
  const baskets = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const basket = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.18, 0.32)),
      i % 2 === 0 ? mats.redBrand : mats.blueBrand
    );
    basket.position.y = 0.09 + i * 0.075;
    basket.castShadow = true;
    baskets.add(basket);
  }
  baskets.position.set(-2.15, 0, 5.75);
  tagInspect(baskets, {
    id: 'keranjang',
    name: 'Tumpukan Keranjang Belanja',
    category: 'Perlengkapan Pelanggan',
    detail: 'Keranjang jinjing merah dan biru siap pakai di dekat pintu masuk.',
  });
  clickableObjects.push(baskets);
  group.add(baskets);

  // All display racks (gondolas & wall racks) removed as requested.

  // =========================================================
  // 4. 4x DOUBLE-DOOR BEVERAGE CHILLERS (KULKAS MINUMAN BACK WALL)
  // =========================================================
  const chillerStartX = -1.6;
  const chillerUnitW = 1.72;
  const chillerD = 0.82;
  const chillerH = 2.28;
  const chillerZ = -6.52;

  for (let u = 0; u < 4; u++) {
    const ux = chillerStartX + u * (chillerUnitW + 0.06) + chillerUnitW / 2;
    const unit = new THREE.Group();

    // Outer insulated shell (back, top, bottom, sides)
    const backPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(chillerUnitW, chillerH, 0.08)),
      mats.chillerInterior
    );
    backPanel.position.set(0, chillerH / 2, -chillerD / 2 + 0.04);
    unit.add(backPanel);

    [-1, 1].forEach((s) => {
      const sidePanel = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.06, chillerH, chillerD)),
        mats.gondolaWhite
      );
      sidePanel.position.set(s * (chillerUnitW / 2 - 0.03), chillerH / 2, 0);
      sidePanel.castShadow = true;
      unit.add(sidePanel);
    });

    // Bottom compressor grille
    const bottomDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(chillerUnitW, 0.28, chillerD)),
      mats.gondolaDark
    );
    bottomDeck.position.set(0, 0.14, 0);
    unit.add(bottomDeck);

    // Top illuminated header canopy
    const topCanopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(chillerUnitW, 0.3, chillerD)),
      mats.blueBrand
    );
    topCanopy.position.set(0, chillerH - 0.15, 0);
    unit.add(topCanopy);

    const headerSign = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(chillerUnitW - 0.08, 0.22)),
      mats.chillerHeader
    );
    headerSign.position.set(0, chillerH - 0.15, chillerD / 2 + 0.005);
    unit.add(headerSign);

    // Interior cool-white LED vertical light strips
    [-0.76, 0.76].forEach((lx) => {
      const ledStrip = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.03, 1.58, 0.03)),
        mats.chillerLed
      );
      ledStrip.position.set(lx, 1.12, chillerD / 2 - 0.12);
      unit.add(ledStrip);
    });

    // 5 Wire/Glass shelves inside chiller
    const cShelfGeo = trackGeo(new THREE.BoxGeometry(chillerUnitW - 0.16, 0.02, chillerD - 0.18));
    [0.34, 0.68, 1.02, 1.36, 1.7].forEach((cy) => {
      const cShelf = new THREE.Mesh(cShelfGeo, mats.gondolaWhite);
      cShelf.position.set(0, cy, -0.02);
      unit.add(cShelf);

      shelfSlots.push({
        centerX: ux,
        topY: cy + 0.01,
        centerZ: chillerZ - 0.02,
        length: chillerUnitW - 0.28,
        depth: chillerD - 0.26,
        axis: 'x',
        facing: 1,
        kind: 'drink',
      });
    });

    // 2 Glass Swing Doors per chiller unit (hinged on outer posts!)
    const doorW = (chillerUnitW - 0.14) / 2;
    const doorH = 1.66;
    ([-1, 1] as const).forEach((dSide, dIdx) => {
      const hingeX = dSide * (chillerUnitW / 2 - 0.06);
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0.3, chillerD / 2);

      const dir = -dSide; // extends inward toward center mullion
      const frameTop = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(doorW, 0.045, 0.035)),
        mats.aluminum
      );
      frameTop.position.set(dir * (doorW / 2), doorH - 0.022, 0);
      pivot.add(frameTop);

      const frameBot = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(doorW, 0.045, 0.035)),
        mats.aluminum
      );
      frameBot.position.set(dir * (doorW / 2), 0.022, 0);
      pivot.add(frameBot);

      const frameOuter = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.04, doorH, 0.035)),
        mats.aluminum
      );
      frameOuter.position.set(dir * 0.02, doorH / 2, 0);
      pivot.add(frameOuter);

      const frameInner = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.04, doorH, 0.035)),
        mats.aluminum
      );
      frameInner.position.set(dir * (doorW - 0.02), doorH / 2, 0);
      pivot.add(frameInner);

      const glassPane = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(doorW - 0.08, doorH - 0.09, 0.015)),
        mats.glass
      );
      glassPane.position.set(dir * (doorW / 2), doorH / 2, 0);
      glassPane.renderOrder = 3;
      pivot.add(glassPane);

      const handle = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 12)),
        mats.stainless
      );
      handle.position.set(dir * (doorW - 0.07), doorH * 0.52, 0.04);
      pivot.add(handle);

      const chillerDoorInfo: InspectInfo = {
        id: `chiller-${u}-${dIdx}`,
        name: `Kulkas Minuman Dingin #${u + 1}`,
        category: 'Pendingin Minuman',
        detail: 'Chiller pintu kaca berlampu LED berisi air mineral, teh, kopi, susu, dan soda dingin.',
        interactiveHint: 'Klik pintu kaca untuk buka / tutup',
      };
      tagInspect(pivot, chillerDoorInfo);
      clickableObjects.push(pivot);

      hinges.push({
        id: `chiller-${u}-${dIdx}`,
        pivot,
        closedAngle: 0,
        openAngle: dSide === -1 ? -Math.PI * 0.42 : Math.PI * 0.42,
        isOpen: false,
        currentAngle: 0,
        kind: 'chiller',
      });

      unit.add(pivot);
    });

    unit.position.set(ux, 0, chillerZ);
    tagInspect(unit, {
      id: `chiller-unit-${u}`,
      name: `Kulkas Minuman Dingin #${u + 1}`,
      category: 'Pendingin Minuman',
      detail: 'Chiller kaca 2 pintu dengan kontrol suhu otomatis 2°C – 4°C.',
      interactiveHint: 'Klik pintu kaca untuk buka / tutup',
    });
    group.add(unit);
  }

  colliders.push({
    minX: chillerStartX - 0.1,
    maxX: chillerStartX + 4 * (chillerUnitW + 0.06),
    minZ: -7.0,
    maxZ: chillerZ + chillerD / 2 + 0.25,
  });

  // =========================================================
  // 5. RIGHT WALL: OPEN FRESH CHILLER (Bakery rack removed)
  // =========================================================
  // Open Grab-and-Go Fresh Chiller (Right Wall Z = 0.2)
  const openChiller = new THREE.Group();
  const ocBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.74, 2.05, 1.95)),
    mats.gondolaDark
  );
  ocBody.position.set(5.6, 1.025, 0.2);
  ocBody.castShadow = true;
  openChiller.add(ocBody);

  const ocTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.26, 1.97)),
    mats.blueBrand
  );
  ocTop.position.set(5.58, 1.98, 0.2);
  openChiller.add(ocTop);

  [0.45, 0.86, 1.26, 1.62].forEach((oy) => {
    const shelf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.025, 1.82)),
      mats.stainless
    );
    shelf.position.set(5.42, oy, 0.2);
    openChiller.add(shelf);

    shelfSlots.push({
      centerX: 5.42,
      topY: oy + 0.013,
      centerZ: 0.2,
      length: 1.65,
      depth: 0.34,
      axis: 'z',
      facing: -1,
      kind: 'drink',
    });
  });

  tagInspect(openChiller, {
    id: 'chiller-terbuka',
    name: 'Open Chiller Makanan Siap Saji',
    category: 'Fresh & Dairy',
    detail: 'Pendingin terbuka tirai udara untuk minuman dingin, yogurt, sandwich, dan buah potong.',
  });
  clickableObjects.push(openChiller);
  group.add(openChiller);
  colliders.push({ minX: 5.15, maxX: 6.0, minZ: -0.85, maxZ: 1.25 });

  // =========================================================
  // 6. ICE CREAM CHEST FREEZER + ATM KIOSK + STORE PROPS
  // =========================================================
  // Ice Cream Freezer (Front-Right X = 2.65, Z = 5.05)
  const freezer = new THREE.Group();
  const frBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.48, 0.82, 0.78)),
    mats.gondolaWhite
  );
  frBody.position.y = 0.45;
  frBody.castShadow = true;
  frBody.receiveShadow = true;
  freezer.add(frBody);

  const frStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.5, 0.24, 0.8)),
    mats.redBrand
  );
  frStripe.position.y = 0.52;
  freezer.add(frStripe);

  const frTopRim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.52, 0.06, 0.82)),
    mats.blueBrand
  );
  frTopRim.position.y = 0.87;
  freezer.add(frTopRim);

  // Sliding glass lids
  [-0.35, 0.35].forEach((lx, idx) => {
    const lid = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.7, 0.025, 0.7)),
      mats.glass
    );
    lid.position.set(lx, 0.905 + idx * 0.02, 0);
    lid.renderOrder = 3;
    freezer.add(lid);
  });

  // 4 Wheels
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12));
  [-0.64, 0.64].forEach((wx) => {
    [-0.3, 0.3].forEach((wz) => {
      const wheel = new THREE.Mesh(wheelGeo, mats.gondolaDark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.035, wz);
      freezer.add(wheel);
    });
  });

  freezer.position.set(2.65, 0, 5.05);
  tagInspect(freezer, {
    id: 'freezer-es-krim',
    name: 'Freezer Box Es Krim',
    category: 'Produk Beku',
    detail: 'Chest freezer pintu kaca geser dengan suhu -18°C untuk aneka es krim.',
  });
  clickableObjects.push(freezer);
  group.add(freezer);
  colliders.push({ minX: 1.85, maxX: 3.45, minZ: 4.6, maxZ: 5.5 });

  // ATM Kiosk Booth (Front-Right Corner X = 5.42, Z = 5.45)
  const atm = new THREE.Group();
  const atmBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.72, 1.95, 0.78)),
    mats.blueBrand
  );
  atmBase.position.y = 0.975;
  atmBase.castShadow = true;
  atm.add(atmBase);

  const atmHood = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.38, 0.84)),
    mats.yellowBrand
  );
  atmHood.position.set(-0.04, 2.02, 0);
  atm.add(atmHood);

  const atmFascia = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.05, 0.75, 0.66)),
    mats.stainless
  );
  atmFascia.position.set(-0.36, 1.32, 0);
  atm.add(atmFascia);

  const atmMonitor = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.42, 0.3)),
    mats.atmScreen
  );
  atmMonitor.rotation.y = -Math.PI / 2;
  atmMonitor.position.set(-0.39, 1.48, 0);
  atm.add(atmMonitor);

  const atmKeypad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.04, 0.24)),
    mats.stainless
  );
  atmKeypad.position.set(-0.42, 1.06, 0.08);
  atmKeypad.rotation.z = 0.28;
  atm.add(atmKeypad);

  atm.position.set(5.45, 0, 5.45);
  tagInspect(atm, {
    id: 'mesin-atm',
    name: 'Anjungan Tunai Mandiri (ATM)',
    category: 'Layanan Perbankan',
    detail: 'Mesin ATM 24 jam di pojok pintu masuk untuk tarik tunai dan transfer.',
  });
  clickableObjects.push(atm);
  group.add(atm);
  colliders.push({ minX: 4.95, maxX: 6.0, minZ: 4.95, maxZ: 6.0 });

  // Entrance Rubber Mat (Keset)
  const mat = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.015, 1.15)),
    mats.rubberMat
  );
  mat.position.set(0, 0.008, 6.18);
  mat.receiveShadow = true;
  group.add(mat);

  // Yellow Wet Floor A-Frame Warning Sign
  const wetSign = new THREE.Group();
  const legGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.56, 0.025));
  const leg1 = new THREE.Mesh(legGeo, mats.yellowBrand);
  leg1.position.set(0, 0.27, 0.11);
  leg1.rotation.x = -0.22;
  leg1.castShadow = true;
  wetSign.add(leg1);

  const leg2 = new THREE.Mesh(legGeo, mats.yellowBrand);
  leg2.position.set(0, 0.27, -0.11);
  leg2.rotation.x = 0.22;
  leg2.castShadow = true;
  wetSign.add(leg2);

  wetSign.position.set(1.75, 0, 5.85);
  wetSign.rotation.y = -0.4;
  tagInspect(wetSign, {
    id: 'papan-licin',
    name: 'Papan Peringatan Lantai Licin',
    category: 'Perlengkapan Kebersihan',
    detail: 'Penanda lipat kuning untuk area lantai yang baru dipel.',
  });
  clickableObjects.push(wetSign);
  group.add(wetSign);

  // Dual Trash Bin near Front-Left Window
  const bin = new THREE.Group();
  const binBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.62, 0.72, 0.38)),
    mats.gondolaDark
  );
  binBody.position.y = 0.36;
  binBody.castShadow = true;
  bin.add(binBody);
  const binCap1 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.26, 0.06, 0.3)),
    mats.blueBrand
  );
  binCap1.position.set(-0.15, 0.73, 0);
  bin.add(binCap1);
  const binCap2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.26, 0.06, 0.3)),
    mats.yellowBrand
  );
  binCap2.position.set(0.15, 0.73, 0);
  bin.add(binCap2);
  bin.position.set(-5.45, 0, 6.45);
  group.add(bin);

  return {
    group,
    hinges,
    colliders,
    clickableObjects,
    shelfSlots,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}
