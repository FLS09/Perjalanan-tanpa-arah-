import * as THREE from 'three';

function hash2d(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export interface TextureLibrary {
  dampWall: THREE.CanvasTexture;
  rustTin: THREE.CanvasTexture;
  wetEarth: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  floorTile: THREE.CanvasTexture;
  vanCarpet: THREE.CanvasTexture;
  vanPaint: THREE.CanvasTexture;
  mossHyphae: THREE.CanvasTexture;
  sporeSac: THREE.CanvasTexture;
  tarp: THREE.CanvasTexture;
  foliage: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  bumpNoise: THREE.CanvasTexture;
  photoMemento: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizePixelTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(size = 48): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export function createTextureLibrary(): TextureLibrary {
  // 1. Damp Indonesian plaster wall with water stains & moss bottom
  const [wallC, wallCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const n = hash2d(x, y, 11);
      const damp = Math.max(0, (y - 26) / 22);
      const stain = hash2d(Math.floor(x / 3), Math.floor(y / 6), 17) > 0.7 ? 0.16 : 0;
      const r = Math.round((138 - damp * 46 - stain * 35) + (n - 0.5) * 16);
      const g = Math.round((136 - damp * 32 - stain * 30) + (n - 0.5) * 14);
      const b = Math.round((118 - damp * 44 - stain * 32) + (n - 0.5) * 14);
      wallCtx.fillStyle = `rgb(${Math.max(20, r)},${Math.max(24, g)},${Math.max(18, b)})`;
      wallCtx.fillRect(x, y, 1, 1);
    }
  }
  const dampWall = finalizePixelTex(wallC, 2, 1);

  // 2. Corrugated rusted tin roof (seng berkarat)
  const [tinC, tinCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const rib = Math.sin((x / 48) * Math.PI * 16) * 0.5 + 0.5;
      const rust = hash2d(Math.floor(x / 2), Math.floor(y / 3), 23);
      const isRust = rust > 0.56 || (y > 34 && rust > 0.35);
      if (isRust) {
        tinCtx.fillStyle = `rgb(${Math.round(88 + rib * 34)},${Math.round(52 + rib * 18)},${Math.round(36 + rib * 12)})`;
      } else {
        tinCtx.fillStyle = `rgb(${Math.round(78 + rib * 42)},${Math.round(84 + rib * 40)},${Math.round(82 + rib * 38)})`;
      }
      tinCtx.fillRect(x, y, 1, 1);
    }
  }
  const rustTin = finalizePixelTex(tinC, 3, 2);

  // 3. Wet tropical mud/earth with moss flecks
  const [earthC, earthCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const n = hash2d(x, y, 31);
      const patch = hash2d(Math.floor(x / 4), Math.floor(y / 4), 37);
      if (patch > 0.72) {
        earthCtx.fillStyle = `rgb(${Math.round(52 + n * 18)},${Math.round(66 + n * 20)},${Math.round(40 + n * 12)})`;
      } else {
        earthCtx.fillStyle = `rgb(${Math.round(58 + n * 22)},${Math.round(48 + n * 18)},${Math.round(35 + n * 14)})`;
      }
      earthCtx.fillRect(x, y, 1, 1);
    }
  }
  const wetEarth = finalizePixelTex(earthC, 12, 12);

  // 4. Cracked asphalt road
  const [roadC, roadCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const n = hash2d(x, y, 41);
      const v = Math.round(46 + (n - 0.5) * 18);
      roadCtx.fillStyle = `rgb(${v},${v + 2},${v + 1})`;
      roadCtx.fillRect(x, y, 1, 1);
    }
  }
  // Faded dashed yellow-white center line & moss crack
  roadCtx.fillStyle = '#9a8b59';
  roadCtx.fillRect(22, 6, 3, 14);
  roadCtx.fillRect(22, 30, 3, 14);
  roadCtx.fillStyle = '#2d3b27';
  roadCtx.fillRect(6, 12, 2, 12);
  roadCtx.fillRect(8, 20, 4, 2);
  const asphalt = finalizePixelTex(roadC, 1, 10);

  // 5. Weatherworn dark teak wood
  const [woodC, woodCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const plank = y % 12 === 0 ? -18 : 0;
      const grain = Math.sin((x * 0.25) + hash2d(0, Math.floor(y / 12), 51) * 8) * 10;
      const n = hash2d(x, y, 53) * 12;
      const r = Math.max(20, Math.round(84 + grain + n + plank));
      const g = Math.max(16, Math.round(58 + grain * 0.7 + n * 0.8 + plank));
      const b = Math.max(12, Math.round(38 + grain * 0.5 + n * 0.6 + plank));
      woodCtx.fillStyle = `rgb(${r},${g},${b})`;
      woodCtx.fillRect(x, y, 1, 1);
    }
  }
  const wood = finalizePixelTex(woodC, 2, 2);

  // 6. Old village ceramic tile floor
  const [tileC, tileCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const border = x % 16 === 0 || y % 16 === 0;
      const n = hash2d(x, y, 61);
      if (border) {
        tileCtx.fillStyle = '#3b3c34';
      } else {
        const checker = ((Math.floor(x / 16) + Math.floor(y / 16)) % 2) * 10;
        tileCtx.fillStyle = `rgb(${Math.round(104 + checker + n * 12)},${Math.round(106 + checker + n * 12)},${Math.round(92 + checker + n * 10)})`;
      }
      tileCtx.fillRect(x, y, 1, 1);
    }
  }
  const floorTile = finalizePixelTex(tileC, 5, 5);

  // 7. Van interior dusty carpet
  const [carpC, carpCtx] = makeCanvas(32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const n = hash2d(x, y, 71);
      carpCtx.fillStyle = `rgb(${Math.round(48 + n * 16)},${Math.round(50 + n * 16)},${Math.round(46 + n * 14)})`;
      carpCtx.fillRect(x, y, 1, 1);
    }
  }
  const vanCarpet = finalizePixelTex(carpC, 3, 3);

  // 8. Faded retro Indonesian van paint (weathered teal-olive)
  const [paintC, paintCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const n = hash2d(x, y, 83);
      const grime = Math.max(0, (y - 30) / 18);
      const r = Math.round(78 - grime * 16 + n * 14);
      const g = Math.round(98 - grime * 22 + n * 14);
      const b = Math.round(88 - grime * 28 + n * 12);
      paintCtx.fillStyle = `rgb(${r},${g},${b})`;
      paintCtx.fillRect(x, y, 1, 1);
    }
  }
  // Vintage cream stripe across side
  paintCtx.fillStyle = '#bfb697';
  paintCtx.fillRect(0, 22, 48, 3);
  paintCtx.fillStyle = '#805238';
  paintCtx.fillRect(0, 42, 48, 6);
  const vanPaint = finalizePixelTex(paintC, 1, 1);

  // 9. Fungal hyphae & moss overgrowth
  const [mossC, mossCtx] = makeCanvas(32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const n = hash2d(x, y, 97);
      if (n > 0.84) {
        mossCtx.fillStyle = '#9c83a6';
      } else if (n > 0.55) {
        mossCtx.fillStyle = '#536b42';
      } else {
        mossCtx.fillStyle = '#38472e';
      }
      mossCtx.fillRect(x, y, 1, 1);
    }
  }
  const mossHyphae = finalizePixelTex(mossC, 2, 2);

  // 10. Glowing amber-violet spore sac texture
  const [sporeC, sporeCtx] = makeCanvas(32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 16, y - 16) / 16;
      const n = hash2d(x, y, 103);
      if (n > 0.86 || d < 0.35) {
        sporeCtx.fillStyle = '#d4a359';
      } else if (d < 0.72) {
        sporeCtx.fillStyle = '#8f639e';
      } else {
        sporeCtx.fillStyle = '#47344d';
      }
      sporeCtx.fillRect(x, y, 1, 1);
    }
  }
  const sporeSac = finalizePixelTex(sporeC, 1, 1);

  // 11. Woven blue tarp (terpal)
  const [tarpC, tarpCtx] = makeCanvas(32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const weave = (x + y) % 2 === 0 ? 12 : 0;
      tarpCtx.fillStyle = `rgb(${40 + weave},${78 + weave},${112 + weave})`;
      tarpCtx.fillRect(x, y, 1, 1);
    }
  }
  const tarp = finalizePixelTex(tarpC, 2, 2);

  // 12. Tropical foliage pixel texture
  const [folC, folCtx] = makeCanvas(32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const n = hash2d(x, y, 113);
      folCtx.fillStyle = n > 0.5 ? '#3e5436' : '#2e4028';
      folCtx.fillRect(x, y, 1, 1);
    }
  }
  const foliage = finalizePixelTex(folC, 2, 2);

  // 13. Soft radial contact shadow disc (for grounding vehicles, actors, props)
  const [shC, shCtx] = makeCanvas(64);
  const grad = shCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 64, 64);
  const contactShadow = new THREE.CanvasTexture(shC);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 14. Linear bump/roughness micro-noise
  const [bmpC, bmpCtx] = makeCanvas(48);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const v = Math.round(hash2d(x, y, 127) * 255);
      bmpCtx.fillStyle = `rgb(${v},${v},${v})`;
      bmpCtx.fillRect(x, y, 1, 1);
    }
  }
  const bumpNoise = finalizePixelTex(bmpC, 4, 4, false);

  // 15. Cracked family photo memento for dashboard
  const [phC, phCtx] = makeCanvas(32);
  phCtx.fillStyle = '#3b4a42';
  phCtx.fillRect(0, 0, 32, 32);
  phCtx.fillStyle = '#c9b796';
  phCtx.fillRect(4, 18, 24, 12);
  // Stylized tiny family silhouettes
  phCtx.fillStyle = '#4b5548'; phCtx.fillRect(7, 13, 4, 9);
  phCtx.fillStyle = '#6b4744'; phCtx.fillRect(12, 14, 4, 8);
  phCtx.fillStyle = '#3b4d5d'; phCtx.fillRect(17, 13, 4, 9);
  phCtx.fillStyle = '#8c703b'; phCtx.fillRect(22, 17, 3, 5);
  // Crack across center
  phCtx.strokeStyle = '#e8e5d8';
  phCtx.lineWidth = 1;
  phCtx.beginPath();
  phCtx.moveTo(15, 0); phCtx.lineTo(13, 14); phCtx.lineTo(18, 32);
  phCtx.stroke();
  const photoMemento = finalizePixelTex(phC, 1, 1);

  return {
    dampWall,
    rustTin,
    wetEarth,
    asphalt,
    wood,
    floorTile,
    vanCarpet,
    vanPaint,
    mossHyphae,
    sporeSac,
    tarp,
    foliage,
    contactShadow,
    bumpNoise,
    photoMemento,
    dispose: () => {
      [
        dampWall,
        rustTin,
        wetEarth,
        asphalt,
        wood,
        floorTile,
        vanCarpet,
        vanPaint,
        mossHyphae,
        sporeSac,
        tarp,
        foliage,
        contactShadow,
        bumpNoise,
        photoMemento,
      ].forEach((t) => t.dispose());
    },
  };
}
