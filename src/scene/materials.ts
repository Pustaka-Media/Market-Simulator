import * as THREE from 'three';
import {
  createAtmScreenTexture,
  createCeilingTileTexture,
  createDoorDecalTexture,
  createFloorTileTextures,
  createPavingTexture,
  createPosScreenTexture,
  createPriceRailTexture,
  createProductAtlasTexture,
  createQrisStandTexture,
  createRubberMatTexture,
  createSignTexture,
  createStoreBoardTexture,
  createWallFriezeTexture,
  createGrassTexture,
  createAsphaltRoadTexture,
  createBarkTexture,
} from './textures';

export interface StoreMaterials {
  floor: THREE.MeshPhysicalMaterial;
  wall: THREE.MeshStandardMaterial;
  baseboard: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  rubberMat: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  blueBrand: THREE.MeshStandardMaterial;
  redBrand: THREE.MeshStandardMaterial;
  yellowBrand: THREE.MeshStandardMaterial;
  gondolaWhite: THREE.MeshStandardMaterial;
  gondolaDark: THREE.MeshStandardMaterial;
  woodWarm: THREE.MeshStandardMaterial;
  chillerInterior: THREE.MeshStandardMaterial;
  trofferLight: THREE.MeshStandardMaterial;
  chillerLed: THREE.MeshStandardMaterial;
  neonOpen: THREE.MeshStandardMaterial;
  friezeDrink: THREE.MeshStandardMaterial;
  friezeSnack: THREE.MeshStandardMaterial;
  friezeDaily: THREE.MeshStandardMaterial;
  friezeCashier: THREE.MeshStandardMaterial;
  priceRail: THREE.MeshStandardMaterial;
  posScreen: THREE.MeshStandardMaterial;
  qrisStand: THREE.MeshStandardMaterial;
  atmScreen: THREE.MeshStandardMaterial;
  doorDecal: THREE.MeshStandardMaterial;
  storeBoard: THREE.MeshStandardMaterial;
  productAtlas: THREE.MeshStandardMaterial;
  chillerHeader: THREE.MeshStandardMaterial;
  promoHeader: THREE.MeshStandardMaterial;
  coffeeHeader: THREE.MeshStandardMaterial;
  staffDoorSign: THREE.MeshStandardMaterial;
  aisleSign1: THREE.MeshStandardMaterial;
  aisleSign2: THREE.MeshStandardMaterial;
  aisleSign3: THREE.MeshStandardMaterial;
  exteriorHeader: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  curbConcrete: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createStoreMaterials(
  anisotropy: number,
  isSoftwareGl: boolean
): StoreMaterials {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const floorTex = createFloorTileTextures(anisotropy, 15, 17);
  trackTex(floorTex.map);
  trackTex(floorTex.roughnessMap);
  trackTex(floorTex.bumpMap);

  const ceilingTex = trackTex(createCeilingTileTexture(anisotropy, 15, 17));
  const pavingTex = trackTex(createPavingTexture(anisotropy, 10, 4));
  const grassTex = trackTex(createGrassTexture(anisotropy, 20, 20));
  const asphaltTex = trackTex(createAsphaltRoadTexture(anisotropy, 9, 1));
  const barkTex = trackTex(createBarkTexture(anisotropy));
  const rubberMatTex = trackTex(createRubberMatTexture(anisotropy));
  const priceRailTex = trackTex(createPriceRailTexture(anisotropy));
  const posScreenTex = trackTex(createPosScreenTexture(anisotropy));
  const qrisTex = trackTex(createQrisStandTexture(anisotropy));
  const atmTex = trackTex(createAtmScreenTexture(anisotropy));
  const doorDecalTex = trackTex(
    createDoorDecalTexture('SELAMAT DATANG', 'BUKA 24 JAM · TARIK / DORONG', anisotropy)
  );
  const storeBoardTex = trackTex(createStoreBoardTexture(anisotropy));
  const productAtlasTex = trackTex(createProductAtlasTexture(anisotropy));

  const floor = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: floorTex.map,
      roughnessMap: floorTex.roughnessMap,
      bumpMap: floorTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.72,
      metalness: 0.02,
      clearcoat: 0.38,
      clearcoatRoughness: 0.18,
    })
  );

  const wall = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf6f7f9,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const baseboard = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.15,
    })
  );

  const ceiling = trackMat(
    new THREE.MeshStandardMaterial({
      map: ceilingTex,
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  const paving = trackMat(
    new THREE.MeshStandardMaterial({
      map: pavingTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rubberMatTex,
      roughness: 0.95,
      metalness: 0.0,
    })
  );

  const aluminum = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      metalness: 0.85,
      roughness: 0.28,
    })
  );

  const stainless = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    })
  );

  const glass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      metalness: 0.0,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 1,
      ior: 1.5,
      thickness: 0.06,
      depthWrite: false,
      envMapIntensity: 1.2,
    })
  );

  const blueBrand = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x005baa,
      roughness: 0.34,
      metalness: 0.14,
    })
  );

  const redBrand = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.36,
      metalness: 0.12,
    })
  );

  const yellowBrand = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.38,
      metalness: 0.1,
    })
  );

  const gondolaWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.44,
      metalness: 0.25,
    })
  );

  const gondolaDark = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.5,
      metalness: 0.48,
    })
  );

  const woodWarm = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb47b48,
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  const chillerInterior = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.2,
    })
  );

  const trofferLight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf8fafc,
      emissiveIntensity: 1.9,
      roughness: 0.2,
      metalness: 0.0,
    })
  );

  const chillerLed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );

  const neonOpen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    })
  );

  const makeBannerMat = (tex: THREE.Texture, emissive = 0.08) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: trackTex(tex),
        roughness: 0.42,
        metalness: 0.05,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: emissive,
      })
    );

  const friezeDrink = makeBannerMat(
    createWallFriezeTexture('MINUMAN DINGIN & SEGAR', 'Air Mineral · Teh · Kopi · Susu · Isotonik', anisotropy)
  );
  const friezeSnack = makeBannerMat(
    createWallFriezeTexture('MAKANAN RINGAN & ROTI', 'Biskuit · Wafer · Mie Instan · Roti Segar', anisotropy)
  );
  const friezeDaily = makeBannerMat(
    createWallFriezeTexture('KEBUTUHAN HARIAN', 'Perawatan Diri · Kebutuhan Dapur · Kebersihan', anisotropy)
  );
  const friezeCashier = makeBannerMat(
    createWallFriezeTexture('AREA KASIR & PEMBAYARAN', 'Tunai · QRIS · Debit · Top-Up · Point Coffee', anisotropy)
  );

  const priceRail = trackMat(
    new THREE.MeshStandardMaterial({
      map: priceRailTex,
      roughness: 0.45,
      metalness: 0.05,
    })
  );

  const posScreen = trackMat(
    new THREE.MeshStandardMaterial({
      map: posScreenTex,
      emissive: 0xffffff,
      emissiveMap: posScreenTex,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    })
  );

  const qrisStand = trackMat(
    new THREE.MeshStandardMaterial({
      map: qrisTex,
      roughness: 0.4,
    })
  );

  const atmScreen = trackMat(
    new THREE.MeshStandardMaterial({
      map: atmTex,
      emissive: 0xffffff,
      emissiveMap: atmTex,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );

  const doorDecal = trackMat(
    new THREE.MeshStandardMaterial({
      map: doorDecalTex,
      roughness: 0.35,
    })
  );

  const storeBoard = trackMat(
    new THREE.MeshStandardMaterial({
      map: storeBoardTex,
      roughness: 0.48,
    })
  );

  const productAtlas = trackMat(
    new THREE.MeshStandardMaterial({
      map: productAtlasTex,
      roughness: 0.38,
      metalness: 0.06,
    })
  );

  const chillerHeader = makeBannerMat(
    createSignTexture('MINUMAN DINGIN · SEGAR', '#005baa', '#ffffff', 'SUHU TERJAGA 2°C - 4°C', anisotropy, 1024, 160),
    0.45
  );

  const promoHeader = makeBannerMat(
    createSignTexture('PROMO MINGGU INI', '#dc2626', '#ffffff', 'HEMAT S/D 25% · PRODUK PILIHAN', anisotropy, 512, 160),
    0.15
  );

  const coffeeHeader = makeBannerMat(
    createSignTexture('POINT COFFEE & SNACK', '#1e293b', '#facc15', 'KOPI SEGAR · HOT & ICED', anisotropy, 512, 160),
    0.25
  );

  const staffDoorSign = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackTex(createSignTexture('KARYAWAN SAJA', '#dc2626', '#ffffff', 'RUANG GUDANG', anisotropy, 512, 160)),
      roughness: 0.4,
    })
  );

  const aisleSign1 = makeBannerMat(
    createSignTexture('LORONG 1', '#005baa', '#ffffff', 'SNACK · BISKUIT · COKELAT', anisotropy, 512, 160),
    0.18
  );
  const aisleSign2 = makeBannerMat(
    createSignTexture('LORONG 2', '#005baa', '#ffffff', 'MIE INSTAN · MINYAK · BUMBU', anisotropy, 512, 160),
    0.18
  );
  const aisleSign3 = makeBannerMat(
    createSignTexture('LORONG 3', '#005baa', '#ffffff', 'PERAWATAN DIRI · RUMAH TANGGA', anisotropy, 512, 160),
    0.18
  );

  const exteriorHeader = makeBannerMat(
    createSignTexture('MINIMARKET NUSANTARA', '#005baa', '#ffffff', 'BELANJA MUDAH & HEMAT · BUKA 24 JAM', anisotropy, 1024, 192),
    0.55
  );

  const grass = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const asphalt = trackMat(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const curbConcrete = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  const bark = trackMat(
    new THREE.MeshStandardMaterial({
      map: barkTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const foliage = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.0,
    })
  );

  return {
    floor,
    wall,
    baseboard,
    ceiling,
    paving,
    rubberMat,
    aluminum,
    stainless,
    glass,
    blueBrand,
    redBrand,
    yellowBrand,
    gondolaWhite,
    gondolaDark,
    woodWarm,
    chillerInterior,
    trofferLight,
    chillerLed,
    neonOpen,
    friezeDrink,
    friezeSnack,
    friezeDaily,
    friezeCashier,
    priceRail,
    posScreen,
    qrisStand,
    atmScreen,
    doorDecal,
    storeBoard,
    productAtlas,
    chillerHeader,
    promoHeader,
    coffeeHeader,
    staffDoorSign,
    aisleSign1,
    aisleSign2,
    aisleSign3,
    exteriorHeader,
    grass,
    asphalt,
    curbConcrete,
    bark,
    foliage,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
