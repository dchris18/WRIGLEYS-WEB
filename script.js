






import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// V105: choose the phone/tablet build by device identity, not touch capability.
// Touchscreen laptops and desktops must retain the original V98 HUD.
const gumUA = navigator.userAgent || '';
const gumIsIPad = /Macintosh/i.test(gumUA) && navigator.maxTouchPoints > 1;
const gumIsMobile = /Android|iPhone|iPad|iPod|Windows Phone|Mobile|Tablet|Silk/i.test(gumUA)
  || gumIsIPad || navigator.userAgentData?.mobile === true;
document.documentElement.classList.toggle('gumMobile', gumIsMobile);
document.documentElement.dataset.gumLayout = gumIsMobile ? 'mobile' : 'desktop';
if (gumIsMobile) {

// ============================================================
// GUM SPIT V1
// DENSE CITY + PROGRESSIVE BUILDING HEIGHTS
// WRIGLEY'S COLORS + VINTAGE ADVERTISEMENTS
// ============================================================

// V83: use the supplied brand icon for the browser tab.
const tabIcon = document.createElement('link');
tabIcon.rel = 'icon';
tabIcon.type = 'image/png';
tabIcon.href = './Icons/' + encodeURIComponent('Smiling Red Arrow House Icon.png');
document.querySelectorAll('link[rel~="icon"]').forEach(link => link.remove());
document.head.append(tabIcon);

const $ = id => document.getElementById(id);
// V99: responsive touch layout; mouse and keyboard remain available.
const mobileMedia = matchMedia('(pointer: coarse) and (hover: none)');
let mobileLayout = true;
let touchAim = null;
let ignoreMouseUntil = 0;
const touchHint = () => mobileLayout ? 'DRAG TO AIM · HOLD TO CHARGE · RELEASE TO SPIT' : 'MOUSE TO AIM · HOLD CLICK TO CHARGE';
const viewportMeta = document.querySelector('meta[name="viewport"]');
if (viewportMeta && !viewportMeta.content.includes('viewport-fit')) viewportMeta.content += ',viewport-fit=cover';
document.documentElement.classList.toggle('gumMobile', mobileLayout);

// V92: set to true to restore the branded startup loading screen.
const SHOW_LOADING_SCREEN = true;
if (!SHOW_LOADING_SCREEN && $('loadingScreen')) {
  $('loadingScreen').style.setProperty('display', 'none', 'important');
} else if (SHOW_LOADING_SCREEN && $('loadingScreen')) {
  // V93: keep the original loading screen and improve its progress indicator.
  const loadingStyle = document.createElement('style');
  loadingStyle.textContent = `
    #loadingScreen #loadingTrack {left:50%;bottom:10%;transform:translateX(-50%);width:min(70vw,720px);height:clamp(10px,1.6vh,17px);box-sizing:border-box;background:transparent;border:2px solid #fffef2;border-radius:999px;padding:2px;overflow:hidden;}
    #loadingScreen #loadingFill {background:#fffef2;border-radius:999px;transition:width .25s ease-out;}
    #loadingPercent {position:absolute;bottom:calc(10% - 30px);left:50%;transform:translateX(-50%);color:#fffef2;font:800 13px 'DM Sans',Arial,sans-serif;letter-spacing:2px;font-variant-numeric:tabular-nums;}
  `;
  document.head.append(loadingStyle);
  const percent = document.createElement('div');
  percent.id = 'loadingPercent';
  percent.setAttribute('aria-hidden','true');
  const track = $('loadingTrack');
  percent.textContent = (track?.getAttribute('aria-valuenow') || '0') + '%';
  $('loadingScreen').append(percent);
  const originalProgress = window.gumLoadingProgress;
  window.gumLoadingProgress = n => {
    originalProgress?.(n);
    percent.textContent = (track?.getAttribute('aria-valuenow') || Math.round(n*100)) + '%';
  };
}

function powerupBonusPoints(currentFloor) {
  return currentFloor <= 5 ? 100 : currentFloor <= 10 ? 250 : currentFloor <= 15 ? 500 : 1000;
}
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;

const ease = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

// ============================================================
// SCENE
// ============================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color('#f2e8d2');
scene.fog = new THREE.Fog('#f2e8d2', 115, 245);

const camera = new THREE.PerspectiveCamera(
  74, innerWidth / innerHeight, .04, 1800
);

camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, mobileLayout ? 1.25 : 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
let lastShadowUpdate = -Infinity;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

$('game').prepend(renderer.domElement);

scene.add(
  new THREE.HemisphereLight(
    0xfff8e8, 0x9ca88b, 2.2
  )
);

const sun = new THREE.DirectionalLight(
  0xffefd5, 3
);

sun.position.set(-45, 85, -30);
sun.castShadow = true;
sun.shadow.mapSize.set(mobileLayout ? 1024 : 2048, mobileLayout ? 1024 : 2048);

Object.assign(sun.shadow.camera, {
  left: -100,
  right: 100,
  top: 100,
  bottom: -100,
  near: 1,
  far: 400
});

sun.shadow.bias = -.0002;
sun.shadow.normalBias = .04;
sun.shadow.radius = 3;

scene.add(sun);

// ============================================================
// MATERIALS
// ============================================================

const mat = (color, roughness = .9) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness
  });

const M = {
  grass: mat('#b3cea5'),
  grass2: mat('#b3cea5'),
  road: mat('#a6a395'),
  walk: mat('#dedbca'),
  curb: mat('#b7b9a9'),
  line: mat('#eee6d5'),
  cream: mat('#f4dfb9'),
  white: mat('#fff0d5'),
  sand: mat('#dcb18b'),
  peach: mat('#e9a77f'),
  coral: mat('#dc826b'),
  orange: mat('#d98c50'),
  red: mat('#c95f5b'),
  mint: mat('#a9cdb7'),
  teal: mat('#4d9c9a'),
  blue: mat('#6c99ae'),
  navy: mat('#405f73'),
  lavender: mat('#afa2bd'),
  brown: mat('#98725d'),
  dark: mat('#30454b'),
  glass: mat('#829f91', .35),
  lit: mat('#f5d99e'),
  leaf: mat('#5c9b63'),
  leaf2: mat('#85b96d'),
  leaf3: mat('#397b60'),
  wood: mat('#8d7657'),
  metal: mat('#788c89'),
  skin: mat('#e9b18c'),
  gum: mat('#f3a0af'),
  black: mat('#344147')
};

const shirts = [
  M.coral,
  M.blue,
  M.orange,
  M.leaf,
  M.lavender,
  M.cream
];

const world = new THREE.Group();
const city = new THREE.Group();
const balcony = new THREE.Group();
const bin = new THREE.Group();
const peopleGroup = new THREE.Group();
const hands = new THREE.Group();

scene.add(
  world,
  city,
  balcony,
  bin,
  peopleGroup,
  camera
);

camera.add(hands);

// ============================================================
// GEOMETRY HELPERS
// ============================================================

const geoCache = new Map();

function shape(w, h, d, r = .08) {
  r = Math.min(r, w * .45, h * .45, d * .45);

  const key = [w, h, d, r].join(',');

  if (!geoCache.has(key)) {
    geoCache.set(
      key,
      new RoundedBoxGeometry(w, h, d, 2, r)
    );
  }

  return geoCache.get(key);
}

function box(
  parent, w, h, d, m,
  x = 0, y = 0, z = 0, r = .08
) {
  const o = new THREE.Mesh(
    shape(w, h, d, r), m
  );

  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;

  parent.add(o);

  return o;
}

function cyl(
  parent, top, bottom, h, m,
  x = 0, y = 0, z = 0, n = 10
) {
  const o = new THREE.Mesh(
    new THREE.CylinderGeometry(
      top, bottom, h, n
    ),
    m
  );

  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;

  parent.add(o);

  return o;
}

function ball(
  parent, r, m,
  x = 0, y = 0, z = 0
) {
  const o = new THREE.Mesh(
    new THREE.IcosahedronGeometry(r, 1),
    m
  );

  o.position.set(x, y, z);
  o.castShadow = true;

  parent.add(o);

  return o;
}

// ============================================================
// RANDOM GENERATORS
// ============================================================

function rng(seed) {
  let n = seed >>> 0;

  return () => {
    n = (
      Math.imul(n, 1664525) + 1013904223
    ) >>> 0;

    return n / 4294967296;
  };
}

// V67: fresh procedural world seed for each complete run.
function newRunSeed() {
  return globalThis.crypto?.getRandomValues
    ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random() * 4294967296);
}
let runSeed = newRunSeed();
function worldRng(seed) { return rng((seed ^ runSeed) >>> 0); }

let rand = Math.random;
let colorRand = Math.random;
let adRand = Math.random;

const pick = a =>
  a[Math.floor(rand() * a.length)];

// ============================================================
// BUILDING HEIGHT SETTINGS
// ============================================================

// Change these values to adjust how quickly
// the surrounding city grows.

const SIDE_BUILDING_GROWTH = 6;
const FRONT_BUILDING_GROWTH = 2.4;
const DISTANT_BUILDING_GROWTH = 1.6;

// ============================================================
// WRIGLEY'S ADVERTISEMENT FILES
// ============================================================

const advertisementFiles = [
  "A Famous Flavor Vintage Gum Poster (1)",
  "Crisp Wrigley’s Royal Gum Poster",
  "Juicy Fruit Retro Ski Poster",
  "Juicy Fruit Sailboat Retro Poster",
  "Polka-Dot Hats and Doublemint Smiles",
  "Retro Spearmint Gum Advertisement",
  "Vintage Doublemint Advertisement",
  "Vintage Doublemint and Spearmint Mascots",
  "Vintage Doublemint Gum Advertisement (1)",
  "Vintage Doublemint Gum Advertisement (2)",
  "Vintage Doublemint Gum Advertisement",
  "Vintage Doublemint Gum Floral Poster",
  "Vintage Doublemint Gum Twins Advertisement",
  "Vintage Doublemint Winter Advertisement",
  "Vintage Juicy Fruit Advertisement (1)",
  "Vintage Juicy Fruit Advertisement",
  "Vintage Juicy Fruit Advertising Poster (1)",
  "Vintage Juicy Fruit Advertising Poster",
  "Vintage Juicy Fruit Beach Advertisement",
  "Vintage Juicy Fruit Candy Shop Advertisement",
  "Vintage Juicy Fruit Dance Advertisement",
  "Vintage Juicy Fruit Poolside Advertisement",
  "Vintage Juicy Fruit Snow Day Ad",
  "Vintage Juicy Fruit Tennis Advertisement",
  "Vintage Skiing Juicy Fruit Advertisement",
  "Vintage Spearmint Gum Wedding Poster",
  "Vintage Wrigley’s Double Mint Sign",
  "Vintage Wrigley’s Flavor Circus Poster",
  "Vintage Wrigley’s Gum Advertisement",
  "Vintage Wrigley’s Gum Art Deco Poster",
  "Vintage Wrigley’s Gum Poster",
  "Vintage Wrigley’s Gum Royal Advertisement (1)",
  "Vintage Wrigley’s Gum Sign Collection",
  "Vintage Wrigley’s Juicy Fruit Poster (2)",
  "Vintage Wrigley’s Nips Gum Sign",
  "Vintage Wrigley’s Spearmint Advertisement (2)",
  "Vintage Wrigley’s Spearmint Gum Advertisement (1)",
  "Vintage Wrigley’s Spearmint Gum Advertisement (2)",
  "Vintage Wrigley’s Spearmint Gum Advertisement",
  "Vintage Wrigley’s Spearmint Gum Poster",
  "Vintage Wrigley’s Spearmint Schoolhouse Advertisement",
  "Vintage Wrigley’s Spearmint Sign",
  "Vintage Wrigley’s Spearmint Time Poster",
  "Vintage Wrigley’s Storefront Singalong",
  "Wrigley’s Spearmint Leads the Way"
];

let texturePending = 0, textureStarted = 0, textureFinished = 0;
const textureLoader = new THREE.TextureLoader();
const originalTextureLoad = textureLoader.load.bind(textureLoader);
textureLoader.load = (url, onLoad, onProgress, onError) => {
  texturePending++; textureStarted++;
  const finish = callback => value => { try { callback?.(value); } finally { texturePending--; textureFinished++; } };
  return originalTextureLoad(url, finish(onLoad), onProgress, finish(onError));
};
const advertisementTextures = [];

let advertisementsReady = false;
let advertisementBag = [];

const advertisementGroup = new THREE.Group();

city.add(advertisementGroup);

function loadAdvertisement(name) {
  return new Promise(resolve => {

    const variants = [...new Set([
      name,
      name.replace(/’/g, "'"),
      name.replace(/'/g, "’")
    ])];

    function attempt(index) {
      if (index >= variants.length) {
        console.warn(
          'Advertisement not found:', name
        );

        resolve(null);
        return;
      }

      const url =
        './links/' +
        encodeURIComponent(
          variants[index] + '.png'
        );

      textureLoader.load(
        url,

        texture => {
          texture.colorSpace =
            THREE.SRGBColorSpace;

          texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy()
          );

          const image = texture.image;

          resolve({
            name,
            texture,
            aspect: image.width / image.height,

            material:
              new THREE.MeshBasicMaterial({
                map: texture,
                toneMapped: false,
                side: THREE.FrontSide
              })
          });
        },

        undefined,

        () => attempt(index + 1)
      );
    }

    attempt(0);
  });
}

async function preloadAdvertisements() {
  const results = await Promise.all(
    advertisementFiles.map(loadAdvertisement)
  );

  advertisementTextures.push(
    ...results.filter(Boolean)
  );

  advertisementsReady = true;

  console.log(
    'Loaded Wrigley’s advertisements:',
    advertisementTextures.length,
    '/',
    advertisementFiles.length
  );

  populateAdvertisements();
  pedestrianRoutesDirty = true;
}

function randomAdvertisement() {
  if (!advertisementTextures.length) {
    return null;
  }

  if (!advertisementBag.length) {
    advertisementBag = [
      ...advertisementTextures
    ];

    for (
      let i = advertisementBag.length - 1;
      i > 0;
      i--
    ) {
      const j = Math.floor(
        adRand() * (i + 1)
      );

      [
        advertisementBag[i],
        advertisementBag[j]
      ] = [
        advertisementBag[j],
        advertisementBag[i]
      ];
    }
  }

  return advertisementBag.pop();
}

const adFrameMaterial = mat('#30454b');
const adSupportMaterial = mat('#788c89');

function advertisementPanel(
  parent,
  ad,
  maxWidth,
  maxHeight,
  x,
  y,
  z,
  rotation = 0
) {
  if (!ad) return null;

  let width = maxWidth;
  let height = width / ad.aspect;

  if (height > maxHeight) {
    height = maxHeight;
    width = height * ad.aspect;
  }

  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.rotation.y = rotation;

  parent.add(group);

  box(
    group,
    width + .18,
    height + .18,
    .13,
    adFrameMaterial,
    0, 0, 0,
    .035
  );

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(
      width, height
    ),
    ad.material
  );

  poster.position.z = .076;

  group.add(poster);

  return {
    group,
    width,
    height
  };
}

function rooftopBillboard(b) {
  const { x, z, w, d, h } = b;

  const ad = randomAdvertisement();

  if (!ad) return;

  const maxWidth = Math.min(
    w * .92, 12
  );

  const maxHeight = 5;

  const panelHeight = Math.min(
    maxHeight,
    maxWidth / ad.aspect
  );

  const bottom = h + 1.65;
  const roofZ = z + d * .28;

  const panel = advertisementPanel(
    advertisementGroup,
    ad,
    maxWidth,
    maxHeight,
    x,
    bottom + panelHeight / 2,
    roofZ,
    0
  );

  if (!panel) return;

  for (const side of [-1, 1]) {
    box(
      advertisementGroup,
      .18,
      1.5,
      .18,
      adSupportMaterial,
      x + side * panel.width * .34,
      h + .95,
      roofZ - .12
    );
  }
}

// Clear facade windows under a poster, retaining original matrices for ad refreshes.
function wallAdvertisement(b) {
  const {x,z,w,d,h}=b;
  const ad=randomAdvertisement();
  if(!ad || !b.wallGroup)return;
  const side=b.nearPlayer?(x<0?1:-1):0;
  const maxW=side?Math.min(d*.65,11):Math.min(w-1.3,9.5);
  const maxH=side?Math.min(h*.4,5.5):Math.min(h*.5,5.5,h-3.8);
  const width=Math.min(maxW,maxH*ad.aspect), height=width/ad.aspect;
  const y=side?clamp(12+(floor-1)*6-2,4,h-3):Math.min(h-maxH/2-.25,Math.max(h*.58,3.35+maxH/2))+.38;
  const center=side?-d*.18:0;
  const g=b.wallGroup;
  const matrix=new THREE.Matrix4(), pos=new THREE.Vector3();
  for(const mesh of g.children){
    if(!mesh.userData.windowInstances)continue;
    mesh.geometry.computeBoundingBox();
    const bounds=mesh.geometry.boundingBox;
    const halfU=side?Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z)):Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x));
    const halfY=Math.max(Math.abs(bounds.min.y),Math.abs(bounds.max.y));
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);
      const onFace=side?side*pos.x>=w/2:pos.z>=d/2;
      if(!onFace||Math.abs((side?pos.z:pos.x)-center)>width/2+halfU+.12||Math.abs(pos.y-(y-g.position.y))>height/2+halfY+.18)continue;
      (mesh.userData.adHidden||(mesh.userData.adHidden=[])).push([i,matrix.clone()]);
      matrix.makeScale(0,0,0);mesh.setMatrixAt(i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  // A matching solid facade backing also conceals residual sill/trim details.
  const rotation=side* Math.PI/2;
  const backing=new THREE.Group();
  backing.position.set(side?x+side*(w/2+.29):x,y,side?z+center:z+d/2+.29);
  backing.rotation.y=rotation;advertisementGroup.add(backing);
  box(backing,width+.24,height+.24,.62,b.wallMaterial,0,0,0);
  advertisementPanel(advertisementGroup,ad,maxW,maxH,side?x+side*(w/2+.68):x,y,side?z+center:z+d/2+.68,rotation);
}

function streetBillboard(
  x, z, rotation = 0
) {
  const ad = randomAdvertisement();

  if (!ad) return;

  const panel = advertisementPanel(
    advertisementGroup,
    ad,
    4.4,
    2.4,
    x,
    3.2,
    z,
    rotation
  );

  if (!panel) return;

  for (const side of [-1, 1]) {
    box(
      panel.group,
      .13,
      2.8,
      .13,
      adSupportMaterial,
      side * panel.width * .35,
      -1.5,
      -.13
    );
  }
}

function clearAdvertisements() {
  for(const b of placedBuildings){
    if(!b.wallGroup)continue;
    for(const mesh of b.wallGroup.children){
      if(!mesh.userData.adHidden)continue;
      for(const [i,m] of mesh.userData.adHidden)mesh.setMatrixAt(i,m);
      mesh.instanceMatrix.needsUpdate=true;delete mesh.userData.adHidden;
    }
  }
  advertisementGroup.traverse(object => {
    if (
      object.isMesh &&
      object.geometry.type === 'PlaneGeometry'
    ) {
      object.geometry.dispose();
    }
  });

  advertisementGroup.clear();
}

function selectStorefrontSigns(level) {
  const rng=worldRng(51931+level*137);
  const candidates=placedBuildings.filter(b=>b.storefrontCandidate&&!b.nearPlayer&&!b.spawnBuilding&&b.z>-70&&Math.abs(b.x)<85).map(b=>({b,r:Math.abs(b.x)*.65+rng()*12})).sort((a,b)=>a.r-b.r);
  const chosen=[]; const limit=2+Math.floor(rng()*2);
  const availablePhraseIndices=[0,1,2,3,4];
  for(const {b} of candidates){
    if(chosen.length>=limit) break;
    if(chosen.some(o=>Math.abs(o.z-b.z)<Math.max(o.d,b.d)+3&&Math.abs(o.x-b.x)<(o.w+b.w)/2+5))continue;
    const phraseIndex=availablePhraseIndices.splice(Math.floor(rng()*availablePhraseIndices.length),1)[0];
    const paletteIndex=chosen.length%2;
    const {g,w,h,face}=b.storefrontCandidate;
    // V54: large, high-contrast stacked storefront advertisements.
    const storefrontSignText = [["WRIGLEY’S","GUM SOLD HERE"],["CHEW","WRIGLEY’S"],["FRESHEN UP","WITH WRIGLEY’S"],["WRIGLEY’S","SPEARMINT GUM"],["GET YOUR","WRIGLEY’S HERE"]];
    const adIndex=phraseIndex;
    const adWidth=w-.65, adHeight=Math.max(.8,Math.min(h-.65,5.65)-3.12);
    const adY=3.12+adHeight/2;
    const adKey='v69-fascia-'+adIndex+'-'+paletteIndex+'-'+Math.round(adWidth/adHeight*10);
    if(!signCache.has(adKey)){
      const c=document.createElement('canvas');c.width=1536;c.height=Math.round(1536*adHeight/adWidth);
      const ctx=c.getContext('2d'), H=c.height;
      ctx.fillStyle=paletteIndex%2?'#174b45':'#fffef2';ctx.fillRect(0,0,c.width,H);
      ctx.strokeStyle=paletteIndex%2?'#fffef2':'#174b45';ctx.lineWidth=9;ctx.strokeRect(14,14,c.width-28,H-28);
      ctx.fillStyle=paletteIndex%2?'#fffef2':'#ee4145';ctx.textAlign='center';ctx.textBaseline='middle';
      storefrontSignText[adIndex].forEach((line,i)=>{let size=H*.39;ctx.font=`900 ${size}px Arial`;while(ctx.measureText(line).width>c.width*.91){size*=.96;ctx.font=`900 ${size}px Arial`;}ctx.fillText(line,c.width/2,H*(i?.73:.27));});
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      signCache.set(adKey,new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide}));
    }
    box(g,adWidth+.08,adHeight+.08,.12,M.cream,0,adY,face+.24);
    const fascia=new THREE.Mesh(new THREE.PlaneGeometry(adWidth,adHeight),signCache.get(adKey));fascia.position.set(0,adY,face+.32);g.add(fascia);
    b.hasStorefrontSign=true; chosen.push(b);
  }
}

function populateAdvertisements() {
  if (!advertisementsReady) return;
  if (!advertisementTextures.length) return;

  clearAdvertisements();

  adRand = worldRng(
    71827 + floor * 9187
  );

  advertisementBag = [];

  // V81: reserve most advertisements for the first row across the street.
  // Use the run/floor RNG for both placement and artwork; never pin a poster
  // to the same central street slot simply because it is closest.
  const occupied = [];
  const front = [], other = [];
  const signs = placedBuildings.filter(b=>b.hasStorefrontSign);
  for (const b of placedBuildings) {
    if (b.spawnBuilding || b.hasStorefrontSign || !b.wallGroup) continue;
    if (Math.abs(b.x)>105 || b.z < -115 || b.z>22) continue;
    const isFront = !b.nearPlayer && Math.abs(b.z+58)<4;
    const c={x:b.x,z:b.z,b,priority:adRand()*100+Math.abs(b.x)*.25};
    (isFront?front:other).push(c);
  }
  const sort = list=>list.sort((a,b)=>a.priority-b.priority);
  sort(front); sort(other);
  const limit=8+Math.floor(adRand()*2);
  const frontGoal=5+Math.floor(adRand()*2);
  function fits(c){
    return !occupied.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<(c.b&&o.b?18:23)) &&
      !signs.some(b=>Math.abs(c.z-b.z)<14 && Math.abs(c.x-b.x)<((c.b?.w||4.4)+b.w)/2+3);
  }
  function place(c){
    if(!fits(c))return false;
    if(c.b) wallAdvertisement(c.b);
    else streetBillboard(c.x,c.z,(adRand()-.5)*.2);
    occupied.push(c); return true;
  }
  for(const c of front){if(occupied.length>=frontGoal)break;place(c);}
  // Fill remaining slots with nearby facades, with occasional street posters.
  // Street posters no longer automatically occupy the two closest positions.
  const street=[];
  for(const x of [-48,-23,23,48])street.push({x,z:-23,priority:adRand()*100+35});
  for(const x of [-35,35])street.push({x,z:-45,priority:adRand()*100+35});
  let streetCount=0;
  for(const c of sort([...other,...street])){
    if(occupied.length>=limit)break;
    if(!c.b&&streetCount>=2)continue;
    if(place(c)&&!c.b)streetCount++;
  }
  // If other locations are blocked, use any remaining well-spaced front facade.
  for(const c of front){if(occupied.length>=limit)break;place(c);}
}

// ============================================================
// WRIGLEY'S BUILDING COLORS
// ============================================================

const buildingPalette = [
  '#174b45',
  '#d8e2c8',
  '#4a7567',
  '#fffdf1',
  '#ee4145',
  '#90192a'
].map(color => ({
  wall: mat(color),

  trim: mat(
    new THREE.Color(color)
      .multiplyScalar(.75)
  )
}));

const placedBuildings = [];

function chooseBuildingColor(
  x, z, w, d, h, options = {}
) {
  const excluded = new Set(
    placedBuildings.filter(b =>
      Math.abs(x - b.x) -
        (w + b.w) / 2 < 4 &&

      Math.abs(z - b.z) -
        (d + b.d) / 2 < 4
    ).map(b => b.colorIndex)
  );

  const available = buildingPalette
    .map((_, i) => i)
    .filter(i => !excluded.has(i));

  if (!available.length) {
    throw new Error(
      'No available building color'
    );
  }

  const colorIndex = available[
    Math.floor(
      colorRand() * available.length
    )
  ];

  placedBuildings.push({
    x,
    z,
    w,
    d,
    h,
    colorIndex,
    ...options
  });

  return buildingPalette[colorIndex];
}

// ============================================================
// SHOP SIGNS
// ============================================================

function textTexture(
  t,
  bg = '#f6e9cf',
  fg = '#30454b'
) {
  const c = document.createElement('canvas');

  c.width = 512;
  c.height = 128;

  const a = c.getContext('2d');

  a.fillStyle = bg;
  a.fillRect(0, 0, 512, 128);

  a.fillStyle = fg;
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.font = '900 65px Arial';

  a.fillText(t, 256, 65, 485);

  const tex = new THREE.CanvasTexture(c);

  tex.colorSpace = THREE.SRGBColorSpace;

  return tex;
}

const signCache = new Map();

function sign(parent, t, w, x, y, z) {
  if (!signCache.has(t)) {
    signCache.set(
      t,
      new THREE.MeshBasicMaterial({
        map: textTexture(t),
        side: THREE.DoubleSide
      })
    );
  }

  const s = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w / 4),
    signCache.get(t)
  );

  s.position.set(x, y, z);

  parent.add(s);
}

// ============================================================
// TREES AND STREET DECORATIONS
// ============================================================

// V33: foliage families refined to match the preferred references.
const botanicalMaterials = ['#174b45','#4a7567','#668a70','#8ea987','#b3cea5']
  .map(c => new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));
const botanicalBark = new THREE.MeshStandardMaterial({color:'#786b50',roughness:1,flatShading:true});
const botanicalGeo = {
  ico: new THREE.IcosahedronGeometry(1,0),
  round: new THREE.IcosahedronGeometry(1,1),
  box: new THREE.BoxGeometry(1,1,1),
  cone: new THREE.CylinderGeometry(.035,1,1,7,1),
  tier: new THREE.CylinderGeometry(.44,1,1,7,1),
  trunk: new THREE.CylinderGeometry(.72,1,1,7,1)
};
const TREE_STYLE = {
  CHRISTMAS: 0,
  ROUND: 2,
  SPREADING: 3,
  EVERGREEN: 4
};
const SHRUB_STYLE = {
  FACETED: 0,
  HEDGE: 1,
  UPRIGHT: 2,
  MOUND: 3
};
const botanicalSites = [];
function botanicalRandom(x,z,salt=0) {
  return worldRng((Math.imul(Math.round(x*103),73856093)^Math.imul(Math.round(z*107),19349663)^salt)>>>0);
}
function botanicalPart(g,geometry,material,x,y,z,sx,sy,sz,angle=0) {
  const m=new THREE.Mesh(geometry,material);
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=angle;
  m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
function botanicalBranch(g,a,b,r) {
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
  const delta=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5);
  const m=botanicalPart(g,botanicalGeo.trunk,botanicalBark,mid.x,mid.y,mid.z,r,delta.length(),r);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
}
function pickTreeStyle(r,family='mixed') {
  return family === 'park' ? (r() < .58 ? TREE_STYLE.ROUND : TREE_STYLE.SPREADING) : TREE_STYLE.CHRISTMAS;
}
function pickShrubStyle(r,family='mixed') {
  if (family === 'lush') {
    return r() < .5 ? SHRUB_STYLE.MOUND : SHRUB_STYLE.FACETED;
  }
  if (family === 'planter') {
    return r() < .5 ? SHRUB_STYLE.FACETED : SHRUB_STYLE.UPRIGHT;
  }
  return Math.floor(r() * 4);
}
function botanicalTree(g,r,style) {
  const p=botanicalMaterials, q=botanicalGeo;
  const shade=1+Math.floor(r()*3), light=Math.min(4,shade+1), dark=Math.max(0,shade-1);
  const turn=r()*Math.PI*2;
  const leaf=(geo,c,x,y,z,sx,sy,sz,rot=turn)=>botanicalPart(g,geo,p[c],x,y,z,sx,sy,sz,rot);
  const trunk=(h,w=.16)=>botanicalPart(g,q.trunk,botanicalBark,0,h/2,0,w,h,w);
  if(style!==TREE_STYLE.ROUND && style!==TREE_STYLE.SPREADING) {
    trunk(3.05,.18);
    leaf(q.tier,dark,0,1.72,0,1.28,1.36,1.28);
    leaf(q.tier,shade,0,2.52,0,1.02,1.24,1.02,turn+.18);
    leaf(q.cone,light,0,3.34,0,.76,1.32,.76,turn+.10);
  } else if(style===TREE_STYLE.ROUND) {
    trunk(2.12,.19);
    leaf(q.round,shade,0,2.74,0,1.55,1.30,1.34);
    leaf(q.ico,light,-.62,2.96,.14,.82,.78,.77,turn+.32);
    leaf(q.ico,dark,.72,2.78,-.08,.72,.70,.68,turn-.22);
  } else if(style===TREE_STYLE.SPREADING) {
    trunk(1.85,.20);
    botanicalBranch(g,[0,1.18,0],[-1.02,2.56,.08],.12);
    botanicalBranch(g,[0,1.24,0],[1.00,2.74,.02],.125);
    leaf(q.ico,shade,-1.00,2.88,.04,1.02,.90,.92);
    leaf(q.round,light,.02,3.16,0,1.28,1.02,1.06);
    leaf(q.ico,dark,1.07,2.86,.06,.96,.82,.88,turn+.25);
  }
}
function botanicalShrub(g,r,style) {
  const q=botanicalGeo,p=botanicalMaterials;
  const c=1+Math.floor(r()*3),angle=r()*Math.PI*2;
  const leaf=(geo,color,x,y,z,sx,sy,sz,rot=angle)=>botanicalPart(g,geo,p[color],x,y,z,sx,sy,sz,rot);
  if(style===SHRUB_STYLE.FACETED) {
    leaf(q.ico,c,0,.54,0,1.02,.78,.86);
    leaf(q.ico,Math.max(0,c-1),-.52,.42,.10,.58,.52,.56,angle+.28);
    leaf(q.ico,Math.min(4,c+1),.52,.36,-.08,.54,.48,.50,angle-.35);
  } else if(style===SHRUB_STYLE.HEDGE) {
    leaf(q.box,c,0,.44,0,1.42,.74,.98,angle);
    leaf(q.box,Math.min(4,c+1),-.26,.82,.04,.98,.42,.74,angle+.1);
    leaf(q.box,Math.max(0,c-1),.34,.70,-.02,.84,.36,.62,angle-.08);
  } else if(style===SHRUB_STYLE.UPRIGHT) {
    leaf(q.round,c,-.28,.56,0,.54,.88,.53);
    leaf(q.ico,Math.min(4,c+1),.28,.46,.12,.44,.62,.43);
    leaf(q.ico,Math.max(0,c-1),.00,.82,-.06,.40,.44,.38,angle+.2);
  } else {
    leaf(q.round,c,0,.48,0,1.08,.64,.84);
    leaf(q.ico,Math.max(0,c-1),-.56,.34,.08,.54,.44,.48);
    leaf(q.ico,Math.min(4,c+1),.48,.30,-.04,.46,.38,.40,angle-.28);
  }
}
function lawnBush(g,r) {
  const q=botanicalGeo,p=botanicalMaterials;
  const shade=1+Math.floor(r()*3);
  const lobes=[[-.58,.43,.04,.78,.58,.67],[.53,.48,.02,.79,.66,.72],[0,.67,-.18,.91,.84,.82],[.05,.36,.55,.77,.47,.62]];
  for(let i=0;i<lobes.length;i++) {
    const [x,y,z,a,b,c]=lobes[i];
    botanicalPart(g,i===2?q.round:q.ico,p[Math.max(0,Math.min(4,shade+(i===2?1:i===0?-1:0)))],x,y,z,a,b,c,r()*6.28);
  }
  if(r()<.38) {
    const berryMaterials=botanicalBerryMaterials();
    for(let i=0;i<5;i++) {
      const a=r()*6.28, y=.65+r()*.48, radius=.78*Math.sqrt(Math.max(.15,1-((y-.67)/.84)**2));
      const size=.075+r()*.035;
      botanicalPart(g,q.ico,berryMaterials[i%2],Math.cos(a)*radius,y,Math.sin(a)*radius-.18,size,size,size,r()*6.28);
    }
  }
}
function botanicalBerryMaterials(){
  return botanicalBerryMaterials.cache ||= ['#ee4145','#90192a'].map(color=>new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));
}
function roadClear(x,z,r) {
  return !city.children.some(o=>{
    if(!o.isMesh||o.material!==M.road)return false;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    const b=o.geometry.boundingBox;
    return x+r>o.position.x+b.min.x&&x-r<o.position.x+b.max.x&&z+r>o.position.z+b.min.z&&z-r<o.position.z+b.max.z;
  });
}
function furnitureClear(x,z,r) {
  return roadClear(x,z,r)&&!botanicalSites.some(b=>Math.hypot(x-b.x,z-b.z)<r+b.r+.25)&&!placedBuildings.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
}
function botanicalSurface(x,z) {
  // Correct planted height on the pre-existing city sidewalks and park lawns.
  let y=-.1;
  for(const o of city.children) {
    if(!o.isMesh||![M.walk,M.grass2,M.grass].includes(o.material)) continue;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    const b=o.geometry.boundingBox;
    if(x>=o.position.x+b.min.x&&x<=o.position.x+b.max.x&&z>=o.position.z+b.min.z&&z<=o.position.z+b.max.z)
      y=Math.max(y,o.position.y+b.max.y);
  }
  return y;
}
function decorativePlanter(parent,x,y,z,{width=2.3,depth=1.15,height=.65,kind='shrub',count=3,scale=.42,register=false,footprint=1.4,salt=5303}={}) {
  const g = new THREE.Group();
  g.position.set(x,y,z);
  parent.add(g);
  box(g,width,height,depth,M.cream,0,height/2,0,.08);
  box(g,width-.24,.10,Math.max(.08,depth-.16),M.brown,0,height-.01,0,.04);
  const r=botanicalRandom(x,z,salt);
  for(let i=0;i<count;i++) {
    const child = new THREE.Group();
    const t = count === 1 ? 0 : i / (count - 1) - .5;
    child.position.set(
      count === 1 ? 0 : t * width * .52,
      height + .02,
      (r() - .5) * depth * .22
    );
    child.scale.setScalar(scale * (.88 + r() * .34));
    g.add(child);
    if (kind === 'evergreen') {
      botanicalTree(child,r,pickTreeStyle(r,'evergreen'));
    } else {
      botanicalShrub(child,r,pickShrubStyle(r,'planter'));
    }
  }
  if(floor>5){
    const world=g.getWorldPosition(new THREE.Vector3());
    const distance=Math.hypot(world.x,world.z+4.66,12+(floor-1)*6-world.y);
    const lod=sceneryLOD(distance);
    if(lod){
      const plants=g.children.filter(o=>o.isGroup);
      for(const child of plants){
        if(lod>=2 && kind!=='evergreen'){
          const leaves=child.children.filter(o=>o.isMesh);
          const main=leaves.reduce((a,b)=>!a||b.scale.lengthSq()>a.scale.lengthSq()?b:a,null);
          if(main){child.clear();botanicalPart(child,botanicalGeo.ico,main.material,0,.48,0,.95,.70,.78);}
        }else simplifyDistantPlant(child,kind==='evergreen',distance);
      }
      g.traverse(o=>{if(o.isMesh)o.castShadow=false;});
    }
  }
  if (register) botanicalSites.push({x,z,r:footprint});
  return g;
}
function windowPlanter(parent,x,y,z,width=.95,depth=.40) {
  decorativePlanter(parent,x,y,z,{
    width,
    depth,
    height:.20,
    kind:'shrub',
    count: width < .85 ? 1 : width < 1.35 ? 2 : 3,
    scale:.18,
    register:false,
    salt: 9803
  });
}
// V86: progressively reduce static prop geometry using balcony distance.
// The camera rotates in place during play, so select LOD once per floor.
function sceneryLOD(distance){return distance<38?0:distance<72?1:distance<125?2:3;}
function simplifyDistantPlant(g,isTree,distance){
  const lod=sceneryLOD(distance);if(!lod)return;
  const q=botanicalGeo;
  const leaves=g.children.filter(o=>o.isMesh&&botanicalMaterials.includes(o.material));
  if(!leaves.length)return;
  const main=leaves.reduce((a,b)=>a.scale.lengthSq()>b.scale.lengthSq()?a:b);
  const evergreen=leaves.some(o=>o.geometry===q.tier||o.geometry===q.cone);
  const bark=g.children.find(o=>o.isMesh&&o.material===botanicalBark);
  q.lowTier ||= new THREE.CylinderGeometry(.44,1,1,5,1);
  q.lowCone ||= new THREE.CylinderGeometry(.035,1,1,5,1);
  q.lowTrunk ||= new THREE.CylinderGeometry(.72,1,1,4,1);
  if(lod===3){
    g.clear();
    if(isTree){
      if(bark) {bark.geometry=q.lowTrunk;g.add(bark);}
      if(evergreen){
        botanicalPart(g,q.lowCone,main.material,0,2.32,0,1.28,2.85,1.28,main.rotation.y);
      }else{
        botanicalPart(g,q.ico,main.material,0,2.88,0,1.85,1.22,1.35,main.rotation.y);
      }
    }else{
      botanicalPart(g,q.ico,main.material,0,.56,0,1.42,.84,1.04,main.rotation.y);
    }
  }else{
    for(const o of [...g.children]){
      if(!o.isMesh)continue;
      if(!isTree&&!botanicalMaterials.includes(o.material)){g.remove(o);continue;}
      if(o.geometry===q.round)o.geometry=q.ico;
      if(o.material===botanicalBark){
        if(lod>=2&&o!==bark){g.remove(o);continue;}
        o.geometry=q.lowTrunk;
      }
      if(lod>=2&&o.geometry===q.tier)o.geometry=q.lowTier;
      if(lod>=2&&o.geometry===q.cone)o.geometry=q.lowCone;
    }
    if(!isTree&&lod>=2){
      // Preserve the broad bush silhouette without tiny individual lobes.
      const other=leaves.find(o=>o!==main);g.clear();
      botanicalPart(g,q.ico,main.material,0,.60,0,1.30,.83,1.02,main.rotation.y);
      if(other)botanicalPart(g,q.ico,other.material,-.65,.40,.12,.65,.52,.65);
    }
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;if(lod>=2)o.receiveShadow=false;}});
}
// Shared primitives keep distant street furniture inexpensive and batchable.
function sceneryBox(g,w,h,d,m,x,y,z){
  const o=new THREE.Mesh(botanicalGeo.box,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;
}
function sceneryCylinder(g,top,bottom,h,m,y,n=5){
  const key=`scenery:${top}:${bottom}:${n}`;
  if(!geoCache.has(key))geoCache.set(key,new THREE.CylinderGeometry(top,bottom,1,n));
  const o=new THREE.Mesh(geoCache.get(key),m);o.position.y=y;o.scale.y=h;g.add(o);return o;
}
function plantViewDistance(x,z,level){
  return Math.hypot(x,z+4.66,12+(level-1)*6);
}
function tree(x,z,size=1,family='mixed') {
  if(!furnitureClear(x,z,1.85*size))return;
  const r=botanicalRandom(x,z,1031),g=new THREE.Group();
  g.position.set(x,botanicalSurface(x,z),z);g.scale.setScalar(size);
  g.rotation.y=r()*Math.PI*2;city.add(g);
  botanicalTree(g,r,pickTreeStyle(r,family));
  if(floor>5)simplifyDistantPlant(g,true,plantViewDistance(x,z,floor));
  botanicalSites.push({x,z,r:1.8*size});
}
function shrub(x,z,size=.95,family='mixed') {
  if(!furnitureClear(x,z,1.9*size))return;
  const r=botanicalRandom(x,z,7103),g=new THREE.Group();
  g.position.set(x,botanicalSurface(x,z),z);g.scale.set(size*1.35,size*.9,size*1.35);city.add(g);
  lawnBush(g,r);
  if(floor>5)simplifyDistantPlant(g,false,plantViewDistance(x,z,floor));
  botanicalSites.push({x,z,r:1.65*size});
}
function planter(x,z,kind='shrub') {
  if(!furnitureClear(x,z,1.55))return;
  decorativePlanter(city,x,botanicalSurface(x,z),z,{
    kind,
    count: kind === 'evergreen' ? 2 : 4,
    scale: kind === 'evergreen' ? .30 : .44,
    register:true,
    footprint:1.55,
    salt: kind === 'evergreen' ? 6103 : 5303
  });
}

function bench(x,z,rot=0) {
  if(!furnitureClear(x,z,1.45))return;
  const g=new THREE.Group();g.position.set(x,botanicalSurface(x,z),z);g.rotation.y=rot;city.add(g);
  const lod=floor>5?sceneryLOD(plantViewDistance(x,z,floor)):0;
  if(lod){
    sceneryBox(g,2.35,.12,.66,M.wood,0,.65,0);
    sceneryBox(g,2.35,.56,.10,M.wood,0,1.06,.32);
    for(const a of [-.86,.86]){
      sceneryBox(g,.12,.65,.13,M.metal,a,.32,-.23);
      sceneryBox(g,.12,1.28,.13,M.metal,a,.64,.32);
      if(lod===1)sceneryBox(g,.15,.10,.63,M.metal,a,.98,.02);
    }
    botanicalSites.push({x,z,r:1.45});return;
  }
  for(let i=0;i<3;i++)box(g,2.35,.12,.20,M.wood,0,.65,-.23+i*.23);
  for(let i=0;i<3;i++)box(g,2.35,.17,.10,M.wood,0,.86+i*.20,.32);
  for(const a of [-.86,.86]) {
    box(g,.12,.65,.13,M.metal,a,.32,-.23);
    box(g,.12,1.28,.13,M.metal,a,.64,.32);
    box(g,.13,.10,.64,M.metal,a,.58,0);
    box(g,.12,.30,.12,M.metal,a,.81,-.22);
    box(g,.15,.10,.63,M.metal,a,.98,.02);
  }
  botanicalSites.push({x,z,r:1.45});
}
function lamp(x,z) {
  if(!furnitureClear(x,z,.65))return;
  const g=new THREE.Group();g.position.set(x,botanicalSurface(x,z),z);city.add(g);
  const metal=M.metal;
  const lod=floor>5?sceneryLOD(plantViewDistance(x,z,floor)):0;
  if(lod){
    const n=lod===1?6:4;
    sceneryCylinder(g,.14,.40,1.65,metal,.825,n);
    sceneryCylinder(g,.075,.095,2.58,metal,2.91,n);
    sceneryCylinder(g,.43,.23,.76,M.lit,4.60,n);
    sceneryCylinder(g,.035,.49,.38,metal,5.17,n);
    if(lod===1){
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        const bar=sceneryBox(g,.055,.80,.055,metal,Math.sin(a)*.33,4.60,Math.cos(a)*.33);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a)*.20,.76,Math.cos(a)*.20).normalize());
      }
    }
    botanicalSites.push({x,z,r:.65});return;
  }
  cyl(g,.32,.43,.25,metal,0,.125,0,8);
  cyl(g,.22,.32,.28,metal,0,.39,0,8);
  cyl(g,.13,.22,1.05,metal,0,1.05,0,8);
  cyl(g,.21,.21,.15,metal,0,1.62,0,8);
  cyl(g,.075,.095,2.35,metal,0,2.85,0,8);
  cyl(g,.24,.12,.22,metal,0,4.13,0,6);
  cyl(g,.43,.23,.76,M.lit,0,4.60,0,6);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    const bar=box(g,.055,.80,.055,metal,Math.sin(a)*.33,4.60,Math.cos(a)*.33);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a)*.20,.76,Math.cos(a)*.20).normalize());
  }
  cyl(g,.46,.46,.10,metal,0,5.03,0,6);
  cyl(g,.07,.49,.27,metal,0,5.20,0,6);
  cyl(g,0,.075,.20,metal,0,5.43,0,6);
  botanicalSites.push({x,z,r:.65});
}

// ============================================================
// BUILDING WINDOW INSTANCING
// Improves performance as buildings get taller.
// ============================================================

function addWindowInstances(
  parent,
  geometry,
  material,
  positions
) {
  if (!positions.length) return;

  const mesh = new THREE.InstancedMesh(
    geometry,
    material,
    positions.length
  );

  const dummy = new THREE.Object3D();

  positions.forEach((p, i) => {
    dummy.position.set(
      p[0], p[1], p[2]
    );

    dummy.updateMatrix();

    mesh.setMatrixAt(
      i,
      dummy.matrix
    );
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;

  mesh.userData.windowInstances = true;
  parent.add(mesh);
}

// ============================================================
// BUILDINGS
// ============================================================

function building(
  x, z, w, d, h, kind,
  options = {}
) {
  const g = new THREE.Group();

  g.position.set(x, .38, z);

  city.add(g);

  rand();
  rand();

  const { wall, trim } =
    chooseBuildingColor(
      x, z, w, d, h, options
    );

  const buildingRecord = placedBuildings[placedBuildings.length-1];
  buildingRecord.wallGroup = g;
  buildingRecord.wallMaterial = wall;
  box(
    g,
    w, h, d,
    wall,
    0, h / 2, 0,
    .17
  );

  box(
    g,
    w + .5, .42, d + .5,
    trim,
    0, h + .17, 0,
    .1
  );

  box(
    g,
    w + .15, .14, d + .15,
    M.cream,
    0, h - .4, 0
  );

  const floors = Math.max(
    1,
    Math.floor((h - 2.5) / 3.2)
  );

  const cols = Math.max(
    2,
    Math.floor((w - 2) / 2.55)
  );

  const sideCols = Math.max(
    2,
    Math.floor((d - 2) / 2.8)
  );

  const frontGlass = [];
  const frontLit = [];
  const frontSills = [];
  const frontBars = [];

  const sideGlass = [];
  const sideLit = [];
  const sideSills = [];

  // Windows grow with the building height.

  for (let f = 0; f < floors; f++) {
    const yy = 3.3 + f * 3.2;

    if (yy > h - 1.1) break;

    for (let j = 0; j < cols; j++) {
      const xx =
        -w / 2 + (j + .5) * w / cols;

      const list =
        rand() < .15
          ? frontLit
          : frontGlass;

      list.push([
        xx,
        yy,
        -d / 2 - .09
      ]);

      frontSills.push([
        xx,
        yy - .83,
        -d / 2 - .16
      ]);

      frontBars.push([
        xx,
        yy,
        -d / 2 - .17
      ]);

      // Additional rear-facing windows on
      // buildings beside the player.

      {
        if (!(f === 0 && (kind === "shop" || kind === "cafe"))) frontGlass.push([
          xx,
          yy,
          d / 2 + .09
        ]);

        frontSills.push([
          xx,
          yy - .83,
          d / 2 + .16
        ]);

        frontBars.push([
          xx,
          yy,
          d / 2 + .17
        ]);
      }
    }

    for (let j = 0; j < sideCols; j++) {
      const zz =
        -d / 2 +
        (j + .5) * d / sideCols;

      for (const side of [-1, 1]) {
        const list =
          rand() < .12
            ? sideLit
            : sideGlass;

        list.push([
          side * (w / 2 + .09),
          yy,
          zz
        ]);

        sideSills.push([
          side * (w / 2 + .18),
          yy - .83,
          zz
        ]);
      }
    }
  }

  addWindowInstances(
    g,
    shape(1.15, 1.55, .13, .035),
    M.glass,
    frontGlass
  );

  addWindowInstances(
    g,
    shape(1.15, 1.55, .13, .035),
    M.lit,
    frontLit
  );

  addWindowInstances(
    g,
    shape(1.4, .13, .31),
    M.cream,
    frontSills
  );

  addWindowInstances(
    g,
    shape(.07, 1.53, .15, .015),
    M.navy,
    frontBars
  );

  addWindowInstances(
    g,
    shape(.13, 1.55, 1.15, .035),
    M.glass,
    sideGlass
  );

  addWindowInstances(
    g,
    shape(.13, 1.55, 1.15, .035),
    M.lit,
    sideLit
  );

  addWindowInstances(
    g,
    shape(.3, .12, 1.38),
    M.cream,
    sideSills
  );

  // Place selected upper-floor boxes directly on existing sill tops.
  const sillRandom = botanicalRandom(x,z,7731);
  for (const [xx,yy,zz] of frontSills) {
    if (sillRandom() > .24) continue;
    // Avoid the central billboard area and keep the box inside the sill.
    if (Math.abs(xx) < Math.min(w-1.3,9.5)/2 && Math.abs(yy-h*.58)<4) continue;
    windowPlanter(g,xx,yy+.065,zz,.98,.26);
  }
  for (const [xx,yy,zz] of sideSills) {
    if (sillRandom() > .16) continue;
    const holder = new THREE.Group();
    holder.position.set(xx,yy+.06,zz);
    holder.rotation.y=Math.PI/2;
    g.add(holder);
    windowPlanter(holder,0,0,0,.98,.26);
  }

  // Ground-floor shops and cafes.

  if (
    kind === 'shop' ||
    kind === 'cafe'
  ) {
    box(
      g,
      w - .8, 2.35, .18,
      M.glass,
      0, 1.35, -d / 2 - .13
    );

    box(
      g,
      1.45, 2.3, .22,
      M.navy,
      0, 1.25, -d / 2 - .25
    );

    box(
      g,
      w + .4, .18, 2.2,
      M.cream,
      0, 3.05, -d / 2 - 1.1
    );

    const n = Math.max(
      5,
      Math.round(w / 1.1)
    );

    for (let i = 0; i < n; i += 2) {
      box(
        g,
        w / n, .2, 2.23,
        trim,
        -w / 2 + (i + .5) * w / n,
        3.08,
        -d / 2 - 1.1
      );
    }

    box(
      g,
      w - .8, .75, .17,
      trim,
      0, 4.1, -d / 2 - .17
    );

    sign(
      g,
      kind === 'cafe'
        ? 'CAFE'
        : pick([
          'MARKET',
          'BAKERY',
          'SHOP',
          'DINER'
        ]),
      Math.min(w - 1, 7),
      0,
      4.1,
      -d / 2 - .28
    );

    if (kind === 'cafe') {
      for (const a of [-w * .27, w * .27]) {
        cyl(
          g,
          .62, .62, .09,
          M.cream,
          a, .9, -d / 2 - 2.3
        );

        cyl(
          g,
          .06, .07, .82,
          M.metal,
          a, .5, -d / 2 - 2.3
        );
      }
    }

  } else {
    box(
      g,
      1.7, 2.5, .16,
      M.navy,
      0, 1.25, -d / 2 - .16
    );

    box(
      g,
      2.3, .17, .5,
      M.cream,
      0, 2.55, -d / 2 - .3
    );

    if (kind === 'apartment') {
      for (let f = 1; f < floors; f += 2) {
        const yy = 3.3 + f * 3.2;

        box(
          g,
          3, .13, 1,
          M.cream,
          -w * .22,
          yy - .95,
          -d / 2 - .65
        );

        box(
          g,
          3, .08, .08,
          M.metal,
          -w * .22,
          yy + .05,
          -d / 2 - 1.08
        );

        for (const a of [-1.2, 0, 1.2]) {
          cyl(
            g,
            .035, .035, .95,
            M.metal,
            -w * .22 + a,
            yy - .45,
            -d / 2 - 1.08
          );
        }
      }
    }
  }

  // Player-facing street facade (+Z). Preserve the original opposite facade.
  const face = d / 2;
  const storefront = kind === 'shop' || kind === 'cafe';
  const doorWidth = storefront ? 1.5 : 1.65;
  const doorMat = M.navy;
  box(g, doorWidth + .25, 2.65, .16, M.cream, 0, 1.33, face + .10);
  box(g, doorWidth, 2.42, .17, doorMat, 0, 1.22, face + .20);
  box(g, doorWidth - .28, 1.25, .06, M.glass, 0, 1.68, face + .30);
  box(g, .08, .24, .09, M.metal, doorWidth * .34, 1.08, face + .33);
  if (storefront) {
    const pane = (w - doorWidth - 1.2) / 2;
    for (const side of [-1, 1]) {
      const px = side * (doorWidth / 2 + .22 + pane / 2);
      box(g, pane + .12, 2.15, .15, M.cream, px, 1.28, face + .11);
      box(g, pane - .12, 1.88, .16, M.glass, px, 1.28, face + .21);
      box(g, .08, 1.88, .08, trim, px, 1.28, face + .31);
      // Street-level pots remain on the ground.
    }
    const record=placedBuildings[placedBuildings.length-1];
    if(record) record.storefrontCandidate={g,w,h,face};
    // The opposite facade already has its own shop sign.
    const aw = w - .35, stripes = Math.max(6, Math.round(aw / .8));
    for (let i = 0; i < stripes; i++) {
      const px = -aw / 2 + (i + .5) * aw / stripes;
      const cloth = i % 2 ? trim : M.white;
      const canopy = box(g, aw / stripes + .015, .12, 1.65, cloth, px, 2.91, face + .82, .015);
      canopy.rotation.x = .17;
      box(g, aw / stripes + .015, .22, .09, cloth, px, 2.67, face + 1.63, .015);
    }
    decorativePlanter(g, -w * .30, 0, face + .48, {
      width: .72,
      depth: .72,
      height: .46,
      kind: rand() < .25 ? 'evergreen' : 'shrub',
      count: 2,
      scale: .24,
      register: false,
      salt: 10021
    });
    decorativePlanter(g, w * .30, 0, face + .48, {
      width: .72,
      depth: .72,
      height: .46,
      kind: rand() < .25 ? 'evergreen' : 'shrub',
      count: 2,
      scale: .24,
      register: false,
      salt: 10039
    });
  } else {
    box(g, 2.35, .17, .65, M.cream, 0, 2.72, face + .32);
    for (const side of [-1, 1]) {
      const px = side * w * .29;
      box(g, 1.15, 1.45, .13, M.glass, px, 1.55, face + .10);
      box(g, 1.4, .12, .28, M.cream, px, .77, face + .16);
      if (rand() < .55) {
        windowPlanter(g, px, .83, face + .16, .92, .25);
      }
    }
    if (kind === 'apartment') {
      // Keep balconies outside the central billboard zone.
      const bw = Math.min(2.5, w * .25);
      for (let f = 1; f < floors; f += 2) {
        const yy = 3.3 + f * 3.2;
        if (yy + .3 > h) break;
        for (const side of [-1, 1]) {
          const px = side * (w / 2 - bw / 2 - .25);
          if (Math.abs(px) - bw / 2 < Math.min(w - 1.3, 9.5) / 2 + .15 && Math.abs(yy - h * .58) < 4) continue;
          box(g, bw, .14, .95, M.cream, px, yy - .95, face + .48);
          box(g, bw, .08, .08, M.metal, px, yy + .02, face + .92);
          for (const a of [-.43, 0, .43]) box(g, .065, .92, .065, M.metal, px + a * bw, yy - .46, face + .92);
        }
      }
    }
  }

  // Rooftop architectural details.

  if (h > 10) {
    box(
      g,
      2.5, .8, 2.2,
      M.cream,
      w * .18,
      h + .72,
      d * .15
    );

    cyl(
      g,
      .55, .55, .7,
      M.metal,
      -w * .2,
      h + .75,
      d * .12
    );
  }

  return g;
}

// ============================================================
// NEW BUILDINGS BESIDE THE PLAYER
// ============================================================

function createNeighborBuildings(level) {
  const growth =
    (level - 1) * SIDE_BUILDING_GROWTH;

  // Continuous sidewalk beneath both sides.

  box(
    city,
    300, .34, 26,
    M.walk,
    0, .17, 10
  );

  for (const side of [-1, 1]) {

    // The closest building on each side.
    // Front edges remain behind the balcony.

    building(
      side * 23.5,
      9,
      17,
      18,
      17 + growth + rand() * 5,
      'office',
      {
        nearPlayer: true,
        primaryNeighbor: true
      }
    );

    // Second building beside the player.

    building(
      side * 42,
      8,
      17,
      19,
      13 + growth + rand() * 8,
      'apartment',
      {
        nearPlayer: true
      }
    );

    // Additional buildings extending outward.

    building(
      side * 61,
      9,
      17,
      20,
      15 + growth + rand() * 7,
      'shop',
      {
        nearPlayer: true
      }
    );

    building(
      side * 80,
      10,
      17,
      18,
      12 + growth + rand() * 8,
      'office',
      {
        nearPlayer: true
      }
    );

    building(
      side * 100,
      10,
      18,
      19,
      17 + growth + rand() * 6,
      'apartment',
      {
        nearPlayer: true
      }
    );

    building(
      side * 121,
      10,
      19,
      20,
      11 + growth + rand() * 8,
      'office',
      {
        nearPlayer: true
      }
    );

    // Buildings behind the neighboring row.

    for (let i = 0; i < 4; i++) {
      building(
        side * (24 + i * 23),
        35,
        20,
        21,
        15 +
          growth * .8 +
          rand() * 12,
        'office',
        {
          nearPlayer: true
        }
      );
    }
  }

  // Street decorations around the new buildings.

  for (let x = -125; x <= 125; x += 13) {
    if (Math.abs(x) < 15) continue;

    const slot = Math.round((x + 125) / 13);
    if (slot % 4 === 2) {
      rand(); // facade pots replace free-standing sidewalk pots
    } else {
      tree(
        x,
        -3,
        .78 + rand() * .42,
        'evergreen'
      );
    }
  }

  for (let x=-130;x<=130;x+=12) {
    if(Math.abs(x)<16)continue;
    lamp(x, -8.6);
    if(Math.round((x+130)/12)%2===0)bench(x + 3, -8.6);
  }
}

// ============================================================
// PARKS
// ============================================================

function park(x, z, w, d, type) {
  box(
    city,
    w, .35, d,
    M.grass2,
    x, .34, z
  );

  const treeCount = type === 'plaza' ? 7 : 11;
  for (let i = 0; i < treeCount; i++) {
    const xx =
      x - w / 2 + 2 +
      rand() * (w - 4);

    const zz =
      z - d / 2 + 2 +
      rand() * (d - 4);

    if (
      type === 'plaza' &&
      Math.abs(xx - x) < 4.5 &&
      Math.abs(zz - z) < 4.5
    ) continue;

    tree(
      xx,
      zz,
      .78 + rand() * .72,
      'park'
    );
  }

  const shrubCount = type === 'plaza' ? 5 : 9;
  for (let i = 0; i < shrubCount; i++) {
    const xx = x - w / 2 + 1.6 + rand() * (w - 3.2);
    const zz = z - d / 2 + 1.6 + rand() * (d - 3.2);
    if (type === 'plaza' && Math.abs(xx - x) < 4.8 && Math.abs(zz - z) < 4.8) continue;
    shrub(xx, zz, .9 + rand() * .55, 'lush');
  }

  if (type === 'plaza') {
    box(
      city,
      6, 1, 6,
      M.cream,
      x, .85, z
    );

    box(
      city,
      4.7, .08, 4.7,
      M.teal,
      x, 1.4, z
    );

    cyl(
      city,
      .4, .65, 1.5,
      M.white,
      x, 2.1, z
    );

    ball(
      city,
      .5,
      M.blue,
      x, 3, z
    );
  } else {
    bench(x, z);
    planter(x + 3, z + 2);
    planter(x - 3.5, z - 2.4, 'evergreen');
  }
}

// ============================================================
// CARS
// ============================================================

const cars = [];
const carPaints = ['#174b45','#4a7567','#d8e2c8','#ee4145','#fffdf1','#90192a'].map(c=>mat(c,.65));
const carGlass = mat('#344e50',.35);
const carRubber = mat('#292e2e');
const carChrome = mat('#a5aaa0',.55);
const carLights = mat('#fff2bd');
const carTail = mat('#ee4145');
const trafficLength = 280;
const trafficGap = 2.4;

// A tapered, flat-shaded prism along the vehicle's X axis.
function carPrism(g, bottom, top, y0, y1, material) {
  const vertices = [...bottom.map(([x,z])=>[x,y0,z]),...top.map(([x,z])=>[x,y1,z])].flat();
  const indices = [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  const flat = geo.toNonIndexed(); geo.dispose(); flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat,material); mesh.castShadow=true; mesh.receiveShadow=true; g.add(mesh);
  return mesh;
}
function carQuad(g, points, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([points[0],points[1],points[2],points[0],points[2],points[3]].flat(),3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo,material); g.add(mesh); return mesh;
}
carGlass.side = THREE.DoubleSide;
// V88: eliminate clipping and self-shadow artifacts on all road vehicles.
function disableVehicleShadows(group) {
  group.traverse(object => {
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
}
function car(x,z,m,dir=1,powerup=null) {
  const g = new THREE.Group(); city.add(g);
  const randomType = Math.floor(rand()*3), randomPaint=carPaints[Math.floor(rand()*carPaints.length)];
  const type=powerup?2:randomType, paint=powerup?mat("#ee4145"):randomPaint;
  const truck=type===2, suv=type===0;
  const L=truck?4.8:suv?4.1:3.8, W=truck?2.05:1.85, half=L/2, w=W/2;
  const radius=powerup?.51:truck?.43:.38, axle=half-.85;
  const rect=(a,b,c)=>[[a,-c],[b,-c],[b,c],[a,c]];
  const part=(l,h,d,material,x=0,y=0,z=0)=>box(g,l,h,d,material,x,y,z,.005);
  carPrism(g,rect(-half+.12,half-.12,w-.06),rect(-half,half,w),.43,1.04,paint);
  const rear=truck?-.62:-half+.16, front=half-.88;
  const roofRear=truck?-.48:rear+.20, roofFront=front-(powerup?.12:suv?.20:.48), roofY=powerup?2.30:suv?2.20:truck?2.04:1.88;
  carPrism(g,rect(rear,front,w-.06),rect(roofRear,roofFront,w-.20),1.04,roofY,paint);
  // Windows sit on the actual sloping cabin surfaces.
  const low=1.13, high=roofY-.09;
  const t0=(low-1.04)/(roofY-1.04), t1=(high-1.04)/(roofY-1.04);
  const mix=(a,b,t)=>a+(b-a)*t;
  for(const end of [0,1]) {
    const a=end?front:rear,b=end?roofFront:roofRear, sign=end?1:-1;
    const x0=mix(a,b,t0)+sign*.015,x1=mix(a,b,t1)+sign*.015;
    const z0=mix(w-.06,w-.20,t0)-.08,z1=mix(w-.06,w-.20,t1)-.08;
    carQuad(g,[[x0,low,-z0],[x0,low,z0],[x1,high,z1],[x1,high,-z1]],carGlass);
  }
  for(const side of [-1,1]) {
    const z0=side*(mix(w-.06,w-.20,t0)+.014),z1=side*(mix(w-.06,w-.20,t1)+.014);
    const a0=mix(rear,roofRear,t0)+.09,b0=mix(front,roofFront,t0)-.09;
    const a1=mix(rear,roofRear,t1)+.09,b1=mix(front,roofFront,t1)-.09;
    const sections=truck?1:2;
    for(let i=0;i<sections;i++) {
      const u=i/sections+.025,v=(i+1)/sections-.025;
      carQuad(g,[[mix(a0,b0,u),low,z0],[mix(a0,b0,v),low,z0],[mix(a1,b1,v),high,z1],[mix(a1,b1,u),high,z1]],carGlass);
    }
    part(.23,.055,.035,carRubber,front-.65,.96,side*(w+.015));
    part(.23,.16,.20,paint,front-.08,1.19,side*(w+.09));
    if(truck) {
      part(half+rear,.27,.12,paint,(-half+rear)/2,1.17,side*(w-.06));
      if(!powerup)part(L-.16,.13,.025,M.white,0,.83,side*(w+.012));
    }
  }
  if(truck) {part(.13,.27,W,paint,-half+.065,1.17);part(half+rear,.045,W-.28,carRubber,(-half+rear)/2,1.065);}
  for(const end of [-1,1]) part(.16,.20,W+.06,carRubber,end*(half+.025),.49);
  part(.035,.18,W*.43,carRubber,half+.018,.79);
  for(const side of [-1,1]) {
    if(suv) {const lamp=cyl(g,.16,.16,.055,carLights,half+.035,.80,side*w*.68,10);lamp.rotation.z=Math.PI/2;}
    else part(.055,.18,.35,carLights,half+.025,.80,side*w*.68);
    part(.055,.19,.34,carTail,-half-.025,.82,side*w*.68);
  }
  const wheels=[];
  for(const xx of [-axle,axle]) for(const side of [-1,1]) {
    const pivot=new THREE.Group(); pivot.position.set(xx,radius,side*(w-.025));g.add(pivot);
    const tire=cyl(pivot,radius,radius,.25,carRubber,0,0,0,12);tire.rotation.x=Math.PI/2;
    if(powerup){const whitewall=cyl(pivot,radius*.78,radius*.78,.025,M.white,0,0,side*.135,16);whitewall.rotation.x=Math.PI/2;}
    const hub=cyl(pivot,radius*.57,radius*.57,.028,carChrome,0,0,side*.14,10);hub.rotation.x=Math.PI/2;
    wheels.push(pivot);
  }
  // Even initial spacing prevents overlap before the first animation frame.
  const laneIndex=cars.filter(c=>c.dir===dir).length;
  const count=dir===1?6:7;
  const u=(laneIndex+.5)*trafficLength/count;
  g.position.set(dir*(u-trafficLength/2),.10,z);
  g.rotation.y=dir<0?Math.PI:0;
  const cruise=2.6+rand()*1.95;
  const c={g,dir,u,length:L+.42,wheels,radius,cruise,speed:cruise};
  if(powerup){
    c.powerup=powerup;c.previousX=g.position.x;
    const wood=mat('#8c6245');
    for(const side of [-1,1]){
      for(const xx of [-2.15,-.85])part(.10,.48,.10,wood,xx,1.48,side*.91);
      for(const yy of [1.43,1.68])part(1.72,.14,.10,wood,-1.48,yy,side*.91);
      for(const xx of [-axle,axle]){
        const f=new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,.29,12,1,false,0,Math.PI),paint);
        f.rotation.x=Math.PI/2;f.rotation.y=Math.PI/2;f.position.set(xx,radius,side*w);g.add(f);
      }
    }
    const logoMat=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.08,depthWrite:false});
    const logos=[];
    for(const side of [-1,1]){const logo=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.34),logoMat);logo.position.set(-1.45,.82,side*(w+.025));logo.rotation.y=side===1?0:Math.PI;g.add(logo);logos.push(logo);}
    const loadLogo=(name,fallback)=>textureLoader.load('./Icons/'+encodeURIComponent(name),tex=>{tex.colorSpace=THREE.SRGBColorSpace;logoMat.map=tex;logoMat.needsUpdate=true;for(const logo of logos)logo.scale.y=Math.min(.34,1.65*tex.image.height/tex.image.width)/.34;},undefined,()=>{if(fallback)loadLogo(fallback);});
    loadLogo('Bold Cream WRIGLEY’S Logo Text (1).png',"Bold Cream WRIGLEY'S Logo Text (1).png");
    c.rim=new THREE.Group();c.rim.position.set(-1.5,1.88,0);g.add(c.rim);
    c.rimMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9});
    for(const side of [-1,1]){box(c.rim,1.55,.055,.055,c.rimMat,0,0,side*.82);box(c.rim,.055,.055,1.64,c.rimMat,side*.775,0,0);}
    c.glowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.65});
    box(g,1.55,.025,1.64,c.glowMat,-1.5,1.10,0);
    c.glowLight=new THREE.PointLight(0xee4145,4,3);c.glowLight.position.set(-1.5,1.45,0);g.add(c.glowLight);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const ctx=canvas.getContext('2d');ctx.font='900 176px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#fffef2';ctx.lineWidth=13;ctx.strokeText(powerup,256,128);ctx.fillStyle='#ee4145';ctx.fillText(powerup,256,128);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    c.label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false}));c.label.scale.set(3.5,1.75,1);c.label.position.set(-1.5,3.0,0);g.add(c.label);
  }
  if(!powerup && floor>5){
    const detail=new THREE.Group(); for(const child of [...g.children])detail.add(child);g.add(detail);
    const simple=new THREE.Group();g.add(simple);simple.visible=false;
    const slab=(a,b,d,material,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),material);o.position.set(x,y,z);simple.add(o);};
    slab(L,.62,W,paint,0,.74,0);
    carPrism(simple,rect(rear,front,w-.06),rect(roofRear,roofFront,w-.20),1.04,roofY,carGlass);
    slab(Math.max(.2,roofFront-roofRear),.09,W-.4,paint,(roofRear+roofFront)/2,roofY,0);
    for(const xx of [-axle,axle])for(const side of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.25,8),carRubber);wheel.rotation.x=Math.PI/2;wheel.position.set(xx,radius,side*w);simple.add(wheel);}
    simple.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
    Object.assign(c,{detail,simple,lowDetail:false});
  }
  disableVehicleShadows(g);
  cars.push(c);
}

// ============================================================
// V47: open-top municipal garbage truck, integrated with traffic.
function garbageTruck(z, dir) {
  const g = new THREE.Group(); city.add(g);
  const paint = mat('#92a58f'), inside = mat('#596b58');
  const L=7.1, W=2.45, w=W/2, radius=.53;
  const part=(l,h,d,m,x,y,z,r=.035)=>box(g,l,h,d,m,x,y,z,r);
  const rect=(a,b,c)=>[[a,-c],[b,-c],[b,c],[a,c]];
  part(6.85,.38,1.85,carRubber,0,.76,0);
  part(2.25,1.05,W,paint,2.28,1.35,0);
  carPrism(g,rect(1.15,3.39,w-.025),rect(1.25,3.02,w-.12),1.83,3.12,paint);
  carQuad(g,[[3.37,1.94,-1.04],[3.37,1.94,1.04],[3.05,3.02,1.04],[3.05,3.02,-1.04]],carGlass);
  for(const side of [-1,1]) {
    carQuad(g,[[1.42,1.95,side*1.22],[3.23,1.95,side*1.22],[2.93,2.98,side*1.13],[1.42,2.98,side*1.13]],carGlass);
    part(.28,.09,.04,carRubber,1.5,1.75,side*1.24);
    part(.23,.28,.24,carRubber,3.05,2.15,side*1.35);
    // Separate walls leave the hopper genuinely open from above.
    part(4.30,2.15,.16,paint,-1.05,2.05,side*1.12);
    part(4.35,.13,.24,paint,-1.05,3.17,side*1.12);
    part(3.9,.10,.08,paint,-1.05,1.30,side*1.23);
    part(.07,.23,.43,carLights,3.43,1.12,side*.83);
    part(.07,.22,.35,carTail,-3.53,1.02,side*.85);
  }
  part(4.25,.20,2.15,inside,-1.05,1.05,0);
  part(.18,2.15,2.25,paint,1.05,2.05,0);
  const tail=part(.20,2.27,2.25,paint,-3.24,2.05,0); tail.rotation.z=-.20;
  part(.20,.16,2.42,paint,-3.01,3.17,0);
  part(.22,.30,2.48,carRubber,3.45,.77,0);
  part(.22,.30,2.48,carRubber,-3.48,.77,0);
  part(.06,.32,1.28,carRubber,3.43,1.48,0);
  for(let i=0;i<3;i++)part(.07,.045,1.19,carChrome,3.47,1.38+i*.10,0);
  const logoTexture=textureLoader.load('./Icons/' + encodeURIComponent('Bold Cream WRIGLEY’S Logo Text (1).png'), tex => {
    const aspect=tex.image.width/tex.image.height;
    for(const logo of logos) logo.scale.y = Math.min(.85,3.35/aspect)/.85;
  }, undefined, () => { logoTexture.image = null; const fallback=textureLoader.load("./Icons/"+encodeURIComponent("Bold Cream WRIGLEY'S Logo Text (1).png"), tex=>{tex.colorSpace=THREE.SRGBColorSpace;logoMat.map=tex;logoMat.needsUpdate=true;for(const logo of logos)logo.scale.y=Math.min(.85,3.35*tex.image.height/tex.image.width)/.85;}); });
  const logos=[];
  logoTexture.colorSpace=THREE.SRGBColorSpace;
  const logoMat=new THREE.MeshBasicMaterial({map:logoTexture,transparent:true,alphaTest:.08,depthWrite:false,side:THREE.FrontSide});
  for(const side of [-1,1]) {
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(3.35,.85),logoMat);
    logo.position.set(-1.05,2.13,side*1.207); logo.rotation.y=side===1?0:Math.PI; g.add(logo); logos.push(logo);
  }
  const wheels=[];
  for(const x of [-2.35,-1.32,2.35])for(const side of [-1,1]) {
    const pivot=new THREE.Group();pivot.position.set(x,radius,side*1.10);g.add(pivot);
    const tire=cyl(pivot,radius,radius,.34,carRubber,0,0,0,12);tire.rotation.x=Math.PI/2;
    const hub=cyl(pivot,.29,.29,.035,carChrome,0,0,side*.185,10);hub.rotation.x=Math.PI/2;
    wheels.push(pivot);
  }
  const glowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide});
  const glowFloor=new THREE.Mesh(new THREE.PlaneGeometry(3.95,1.95),glowMat);
  glowFloor.rotation.x=-Math.PI/2; glowFloor.position.set(-1,1.16,0);g.add(glowFloor);
  // Soft red illumination on the inside walls of the hopper.
  const innerGlowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide});
  for(const side of [-1,1]) {
    const wallGlow=new THREE.Mesh(new THREE.PlaneGeometry(3.85,1.72),innerGlowMat);
    wallGlow.position.set(-1.05,2.08,side*1.035);g.add(wallGlow);
  }
  const glowLight=new THREE.PointLight(0xee4145,7.0,4.5,2);glowLight.position.set(-1,2.15,0);g.add(glowLight);
  const rim=new THREE.Group();rim.position.set(-1,3.48,0);g.add(rim);
  const rimMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9,depthWrite:false});
  for(const side of [-1,1]) {
    partRim(4.12,.075,.075,0,side*1.04);
    partRim(.075,.075,2.08,side*2.06,0);
  }
  function partRim(w,h,d,x,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),rimMat);m.position.set(x,0,z);rim.add(m);}
  // Replace a regular car's lane slot, keeping the same traffic density.
  const laneIndex=cars.filter(c=>c.dir===dir).length;
  const count=dir===1?6:7;
  const u=(laneIndex+.5)*trafficLength/count;
  g.position.set(dir*(u-trafficLength/2),.10,z);g.rotation.y=dir<0?Math.PI:0;
  const cruise=3.35;
  disableVehicleShadows(g);
  cars.push({g,dir,u,length:L+.42,wheels,radius,cruise,speed:cruise,bonusTruck:true,rim,rimMat,glowMat,glowLight,previousX:g.position.x});
}

// FULL CITY GENERATION
// ============================================================

function createCity(level) {
  botanicalSites.length = 0;
  placedBuildings.length = 0;

  colorRand = worldRng(
    8719 + level * 7919
  );

  clearAdvertisements();

  city.traverse(object => {
    if (object.isInstancedMesh) {
      object.dispose();
    }
  });

  city.clear();

  city.add(advertisementGroup);

  cars.length = 0;

  peopleGroup.clear();
  pedestrians.length = 0;
  pedestrianRoutesDirty = true;

  rand = worldRng(
    2026 + level * 9173
  );

  // Expanded ground behind the player.

  box(
    city,
    340, .4, 360,
    M.grass,
    0, -.3, -70
  );

  // Horizontal streets.

  for (const z of [-34, -82, -130, 55]) {
    box(
      city,
      300, .12, 14,
      M.road,
      0, .02, z
    );
  }

  // Vertical streets.

  for (const x of [-96, -48, 0, 48, 96]) {
    box(
      city,
      13, .12, 245,
      M.road,
      x, .025, -100
    );
  }

  // Main sidewalk.

  box(
    city,
    300, .28, 14,
    M.walk,
    0, .15, -17
  );

  // Road markings: keep intersection boxes clear.
  const junctionXs = [-96, -48, 0, 48, 96];
  const junctionZs = [-34, -82, -130];
  for (const z of [...junctionZs, 55]) {
    for (let x = -140; x <= 140; x += 9) {
      if (z !== 55 && junctionXs.some(j => Math.abs(x-j) < 10.5)) continue;
      box(city, 3.6, .02, .28, M.line, x, .12, z, .005);
    }
  }
  for (const x of junctionXs) {
    for (let z = -216; z <= 17; z += 9) {
      // V81: no center stripes on the short road approaches on the player's
      // side of the main street. Keep all other road markings and crossings.
      if (z > -27 || junctionZs.some(j => Math.abs(z-j) < 11)) continue;
      box(city, .28, .02, 3.6, M.line, x, .12, z, .005);
    }
  }
  // Zebra crossings sit outside the junction, across each approach.
  for (const x of junctionXs) for (const z of junctionZs) {
    for (const side of [-1, 1]) for (let i = -4; i <= 4; i++) {
      box(city, .82, .025, 2.4, M.line, x+i*1.35, .13, z+side*8.6, .005);
      box(city, 2.4, .025, .82, M.line, x+side*8.1, .13, z+i*1.45, .005);
    }
  }

  // Reserve the player's building color.
  // Neighboring buildings cannot match it.

  placedBuildings.push({
    x: 0,
    z: 9.4,
    w: 28,
    d: 10,
    h: 18 + (level - 1) * 6,
    colorIndex:
      (level - 1) % buildingPalette.length,
    spawnBuilding: true
  });

  // Original city across the street.

  const xs = [
    -120, -72, -24,
    24, 72, 120
  ];

  const zs = [
    -58, -106, -154, -194
  ];

  for (
    let row = 0;
    row < zs.length;
    row++
  ) {
    for (
      let col = 0;
      col < xs.length;
      col++
    ) {
      const x = xs[col];
      const z = zs[row];

      box(
        city,
        32, .34, 27,
        M.walk,
        x, .18, z
      );

      const parkChance =
        row === 0 && col >= 1 && col <= 4
          ? 0
          : .13;

      if (rand() < parkChance) {
        park(
          x,
          z,
          28,
          23,
          rand() < .5
            ? 'plaza'
            : 'garden'
        );

        continue;
      }

      const count =
        rand() < .5 ? 2 : 3;

      for (let k = 0; k < count; k++) {
        const w =
          count === 2 ? 12.5 : 8.3;

        const px =
          x +
          (k - (count - 1) / 2) *
          (count === 2 ? 14 : 9.4);

        // Front buildings grow slower than
        // the buildings directly beside you.

        const growthRate =
          row <= 1
            ? FRONT_BUILDING_GROWTH
            : DISTANT_BUILDING_GROWTH;

        const h =
          7 +
          Math.floor(rand() * 4) * 3.2 +
          (level - 1) * growthRate;

        let kind =
          rand() < .27 ? 'shop' :
          rand() < .22 ? 'cafe' :
          rand() < .45 ? 'apartment' :
          'office';
        // Reserve visible shops in separate central blocks every floor.
        if(row===0 && col>=1 && col<=4 && k===Math.floor(count/2)) kind='shop';

        building(
          px,
          z + (rand() - .5) * 2,
          w,
          16 + rand() * 2,
          h,
          kind
        );
      }

      if (rand() < .9) {
        tree(x - 14, z + 10, .86 + rand() * .35, 'park');
        tree(x + 14, z - 10, .82 + rand() * .38, 'park');
      }

      if (rand() < .75) {
        rand(); rand(); // pots now attached to building fronts
      }
    }
  }

  // Original sidewalk trees.

  for (
    let x = -138;
    x <= 138;
    x += 10
  ) {
    if (Math.abs(x) < 9) continue;

    const slot = Math.round((x + 138) / 10);
    if (slot % 5 === 3) {
      rand(); // leave pedestrian route open
    } else {
      tree(
        x,
        -11,
        .76 + rand() * .36,
        'evergreen'
      );
    }
  }

  for(let x=-138;x<=138;x+=12) {
    if(Math.abs(x)<15)continue;
    lamp(x,-23);
    if(Math.round((x+138)/12)%2===0)bench(x+4,-22.5);
  }
  for(const z of [-58,-106,-154,-194])for(const x of [-120,-72,-24,24,72,120]) {
    lamp(x-10,z+11.5); bench(x+7,z+11.5);
  }

  // Original moving traffic.
  const kinds=level>=10?["X4","PED"]:["2X","BIG","GUM","PED"];
  const garbageSlot = rand()<.5 ? 7 : 6;
  const powerSlots=new Map();
  if(Math.random()<.78){const slot=Math.random()<.5?4:9;powerSlots.set(slot,kinds[Math.floor(Math.random()*kinds.length)]);if(Math.random()<.16)powerSlots.set(slot===4?9:4,kinds[Math.floor(Math.random()*kinds.length)]);}

  for (let i = 0; i < 13; i++) {
    if ((level - 1) % 3 === 0 && i === garbageSlot) {
      for (let k=0;k<5;k++) rand();
      garbageTruck(i % 2 ? -30 : -38, i % 2 ? 1 : -1);
      continue;
    }
    car(
      -135 + rand() * 270,
      i % 2 ? -30 : -38,
      pick([
        M.red,
        M.blue,
        M.cream,
        M.orange,
        M.teal
      ]),
      i % 2 ? 1 : -1,
      powerSlots.get(i)||null
    );
  }

  // Shift the entire near lane together, preserving safe vehicle spacing.
  for(const dir of [-1,1]){
    const bonus=cars.find(c=>c.dir===dir&&c.bonusTruck)||cars.find(c=>c.dir===dir&&c.powerup);
    if(!bonus)continue;
    const shift=trafficLength/2-(bonus.bonusTruck?32+Math.min(12,level*.6)+rand()*6:20+Math.random()*18)-bonus.u;
    for(const c of cars.filter(c=>c.dir===dir)){c.u=((c.u+shift)%trafficLength+trafficLength)%trafficLength;c.g.position.x=dir*(c.u-trafficLength/2);c.previousX=c.g.position.x;}
  }

  // Original pedestrians.

  for (let i = 0; i < 28; i++) {
    const near = i < 18;

    // V87: redistribute existing pedestrians toward the current bin.
    // Keep the original random draws and population count.
    const rx=rand(), rz=rand();
    const binPatrol=i<10;
    const binX=target.x, binZ=target.z<=-10?target.z:-13;
    pedestrian(
      binPatrol ? binX+(rx-.5)*18 : -110+rx*220,
      binPatrol ? clamp(binZ+(rz-.5)*8,-22.5,-11.5) : near ? -13-rz*8 : -47-rz*6,
      rand() < .5 ? -1 : 1,
      .7 + rand() * 1.1,
      i
    );
    pedestrians[pedestrians.length-1].binPatrol=binPatrol;
  }

  // Independent generation for the new
  // buildings surrounding the player.

  rand = worldRng(
    51827 + level * 6719
  );

  createNeighborBuildings(level);

  // Additional pedestrians near side buildings.

  for (let i = 0; i < 8; i++) {
    pedestrian(
      -125 + rand() * 250,
      -4 - rand() * 2,
      rand() < .5 ? -1 : 1,
      .7 + rand() * .8,
      i + 28
    );
  }

  rand = Math.random;

  selectStorefrontSigns(level);
  populateAdvertisements();
}

// ============================================================
// PEDESTRIANS
// ============================================================

const pedestrians = [];

// Shared low-poly clothing and anatomical mesh profiles.
const winterColors = ['#174b45','#4a7567','#d8e2c8','#ee4145','#fffdf1','#90192a'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));
const winterSkin = ['#f0c4a1','#d8a17b','#a96e50','#70452f','#e5b18d'].map(c=>mat(c));
const winterHair = ['#332820','#654332','#b68c50','#211e1b'].map(c=>mat(c));
const winterBoot = mat('#293c36');
const winterMeshCache = new Map();
// Each ring specifies height, half width, half depth and optional depth offset.
function winterForm(parent, rings, material, x=0,y=0,z=0) {
  const key=JSON.stringify(rings);
  if(!winterMeshCache.has(key)) {
    const vertices=[], indices=[], n=8;
    for(const [h,w,d,offset=0] of rings) for(let j=0;j<n;j++) {
      const a=(j+.5)*Math.PI*2/n;
      vertices.push(Math.cos(a)*w,h,Math.sin(a)*d+offset);
    }
    for(let k=0;k<rings.length-1;k++) for(let j=0;j<n;j++) {
      const a=k*n+j,b=k*n+(j+1)%n,c=a+n,e=b+n;
      indices.push(a,c,b,b,c,e);
    }
    for(let j=1;j<n-1;j++) {indices.push(0,j,j+1);const a=(rings.length-1)*n;indices.push(a,a+j+1,a+j);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);
    const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();winterMeshCache.set(key,flat);
  }
  const mesh=new THREE.Mesh(winterMeshCache.get(key),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function pedestrian(x,z,dir,speed,i) {
  const g=new THREE.Group();g.position.set(x,.4,z);g.visible=false;peopleGroup.add(g);
  // Independent random stream preserves the existing city layout.
  const r=worldRng(83219+floor*9173+i*7919), choose=a=>a[Math.floor(r()*a.length)];
  const female=i%2===0, coat=choose(winterColors), pants=choose(winterColors), hat=choose(winterColors), scarf=choose(winterColors), skin=choose(winterSkin), hair=choose(winterHair);
  const shoulder=female?.32:.38, hip=female?.32:.29, waist=female?.24:.29;
  const longCoat=r()<.35, puffer=!longCoat&&r()<.55;
  winterForm(g,[[.89,hip,.19],[1.05,hip,.20],[1.28,waist,.18],[1.48,shoulder,.22],[1.61,shoulder*.82,.19],[1.69,.15,.13]],coat);
  if(longCoat) winterForm(g,[[.94,hip+.065,.245],[1.02,hip+.04,.23],[1.08,hip,.20]],coat);
  if(puffer) for(const y of [1.08,1.25,1.42]) winterForm(g,[[y,waist+.035,.205],[y+.035,waist+.035,.205]],coat);
  box(g,.025,.54,.025,winterBoot,0,1.36,-.205,.004);
  for(const side of [-1,1]) {const pocket=box(g,.12,.025,.025,winterBoot,side*.16,1.13,-.195,.005);pocket.rotation.z=side*.35;}
  winterForm(g,[[1.60,.105,.105],[1.80,.10,.10]],skin);
  winterForm(g,[[1.73,.10,.12,-.025],[1.80,.17,.16,-.02],[1.96,.205,.185],[2.10,.19,.17],[2.19,.11,.11]],skin);
  // Hair behind the face, with longer hair on some characters.
  const longHair=female&&r()<.65;
  winterForm(g,[[longHair?1.55:1.88,.18,.09,.12],[2.06,.21,.12,.09],[2.18,.15,.13,.03]],hair);
  // Continuous scalp cap, with a raised front hairline.
  winterForm(g,[[2.065,.204,.183,.008],[2.13,.191,.175],[2.20,.135,.125],[2.235,.055,.055]],hair);
  if(r()<.78) {
    winterForm(g,[[2.02,.216,.19],[2.10,.22,.195],[2.23,.19,.17],[2.30,.10,.10]],hat);
    winterForm(g,[[2.01,.225,.20],[2.075,.225,.20]],hat);
    if(r()<.35) winterForm(g,[[2.28,.06,.06],[2.34,.075,.075],[2.40,.025,.025]],hat);
  }
  if(r()<.65) {winterForm(g,[[1.63,.16,.15],[1.73,.17,.16],[1.78,.14,.14]],scarf);box(g,.13,.32,.045,scarf,.09,1.50,-.19,.012);}
  const arms=[],legs=[],knees=[],elbows=[],feet=[];
  winterForm(g,[[.805,hip*.88,.16],[.89,hip,.18],[.99,hip,.19]],pants);
  for(const side of [-1,1]) {
    const a=new THREE.Group();a.position.set(side*(shoulder+.045),1.53,0);g.add(a);a.rotation.z=side*.16;
    winterForm(a,[[-.32,.095,.10],[-.18,.12,.12],[.04,.135,.135]],coat);
    const e=new THREE.Group();e.position.y=-.30;a.add(e);
    winterForm(e,[[-.30,.075,.085],[-.12,.10,.105],[.035,.10,.105]],coat);
    winterForm(e,[[-.43,.065,.075],[-.37,.09,.085],[-.28,.075,.075]],r()<.7?hat:skin);
    arms.push(a);elbows.push(e);
    const l=new THREE.Group();l.position.set(side*.155,.93,0);g.add(l);
    winterForm(l,[[-.43,.115,.115],[-.20,.14,.145],[.035,.15,.15]],pants);
    const k=new THREE.Group();k.position.y=-.40;l.add(k);
    winterForm(k,[[-.40,.09,.10],[-.19,.105,.115],[.04,.115,.115]],pants);
    const foot=new THREE.Group();foot.position.y=-.40;k.add(foot);
    winterForm(foot,[[-.14,.12,.19,-.07],[-.03,.125,.20,-.07],[.05,.10,.105]],winterBoot);
    feet.push(foot);
    legs.push(l);knees.push(k);
  }
  g.rotation.y=dir>0?-Math.PI/2:Math.PI/2;
  const scale=.85+rand()*.25;g.scale.setScalar(scale*(female?.95:1));
  const detail=new THREE.Group();
  for(const child of [...g.children]) detail.add(child);
  g.add(detail);
  const simple=new THREE.Group();g.add(simple);simple.visible=false;
  const simplePart=(w,h,d,m,x,y,z)=>{const mesh=box(simple,w,h,d,m,x,y,z,0);mesh.castShadow=false;mesh.receiveShadow=false;return mesh;};
  simplePart(.65,.80,.40,coat,0,1.29,0);
  simplePart(.36,.40,.34,skin,0,1.96,0);
  simplePart(.38,.14,.36,hat,0,2.20,0);
  const simpleLegs=[simplePart(.23,.80,.25,pants,-.16,.48,0),simplePart(.23,.80,.25,pants,.16,.48,0)];
  // Low-detail pedestrians only draw these arms during a hit reaction.
  const simpleArms=[-1,1].map(side=>{
    const pivot=new THREE.Group();pivot.position.set(side*.34,1.55,0);simple.add(pivot);pivot.visible=false;
    sceneryBox(pivot,.19,.58,.19,coat,0,-.25,0);
    sceneryBox(pivot,.16,.16,.17,skin,0,-.61,0);
    return pivot;
  });
  // V89: disable shadows on every pedestrian mesh, including reaction arms.
  disableVehicleShadows(g);
  pedestrians.push({detail,simple,simpleLegs,simpleArms,lowDetail:false,g,dir,speed:clamp(speed*.83,.65,1.48),arms,legs,knees,elbows,feet,phase:rand(),reaction:0,walkSpeed:0,gaitBlend:0,stride:.84+r()*.08,homeZ:z,spawnX:x,scale:scale*(female?.95:1)});
}

// V30: sidewalk patrol corridors and distance-driven, planted-foot gait.
// The four walk-cycle poses are contact, down, passing and up.
// Each stance foot travels backwards relative to the root at exactly the
// root's forward speed. Two-link IK keeps the ankle at pavement height.
let pedestrianRoutesDirty = true;
const PED_CLEARANCE = .66;
const PED_ROUTE_GAP = 1.55;
const pedBox = new THREE.Box3();

function pedestrianBounds(mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  return pedBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
}

function rebuildPedestrianRoutes() {
  pedestrianRoutesDirty = false;
  city.updateMatrixWorld(true);
  const pavement = [];
  const obstacles = [];
  const trafficRoots = new Set(cars.map(c => c.g));
  for (const mesh of city.children) {
    if (!mesh.isMesh || mesh.material !== M.walk) continue;
    const b = pedestrianBounds(mesh);
    if (b.max.x-b.min.x < 5 || b.max.z-b.min.z < 2 || b.max.y > .6) continue;
    // All routes stay inside the original concrete surfaces, not grass.
    if (b.min.z < -72 || b.max.z > 24) continue;
    pavement.push({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y:b.max.y});
  }
  function scan(obj) {
    if (trafficRoots.has(obj)) return;
    if (obj.isMesh && !obj.isInstancedMesh && ![M.walk,M.road,M.line,M.grass].includes(obj.material)) {
      const b = pedestrianBounds(obj);
      if (b.max.y > .52 && b.min.y < 2.55 && b.max.x-b.min.x > .025 && b.max.z-b.min.z > .025) {
        obstacles.push({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z});
      }
    }
    for (const child of obj.children) scan(child);
  }
  scan(city);
  // The spawn building is not a child of city; reserve its footprint too.
  for (const b of placedBuildings) {
    if (b.spawnBuilding) obstacles.push({x0:b.x-b.w/2,x1:b.x+b.w/2,z0:b.z-b.d/2,z1:b.z+b.d/2});
  }
  // Conservative footprint for the bin, including its rim.
  // Reserve the larger footprint too, including possible BIG upgrades.
  obstacles.push({x0:target.x-1.85,x1:target.x+1.85,z0:target.z-1.30,z1:target.z+1.30});
  const routes = [];
  for (const s of pavement) {
    const group = s.z1 <= -40 ? 'far' : s.z0 >= -5 ? 'side' : 'near';
    // Use the street-facing edge of the across-street blocks first.
    // On broad sidewalks use spaced parallel lanes.
    const zs = group === 'far' ? [s.z1-.85,s.z1-3.15,s.z0+.85] : group === 'side' ? [s.z0+.85,s.z0+3.15,s.z1-.85] : [s.z0+1.1,s.z0+4.0,s.z0+6.9,s.z0+9.8,s.z0+12.7];
    for (const z of zs) {
      if(z<s.z0+PED_CLEARANCE || z>s.z1-PED_CLEARANCE) continue;
      let spans = [[s.x0+PED_CLEARANCE,s.x1-PED_CLEARANCE]];
      for (const b of obstacles) {
        if(z<b.z0-PED_CLEARANCE || z>b.z1+PED_CLEARANCE) continue;
        const lo=b.x0-PED_CLEARANCE, hi=b.x1+PED_CLEARANCE;
        const next=[];
        for(const [a,c] of spans) {
          if(hi<=a || lo>=c) next.push([a,c]);
          else {if(lo>a) next.push([a,lo]); if(hi<c) next.push([hi,c]);}
        }
        spans=next;
      }
      for(const [a,b] of spans) {
        const length=b-a;
        if(length<5.5) continue;
        // Private patrol intervals: adjacent pedestrians cannot meet head-on.
        const count=Math.max(1,Math.floor((length+PED_ROUTE_GAP)/(22+PED_ROUTE_GAP)));
        const size=(length-(count-1)*PED_ROUTE_GAP)/count;
        for(let j=0;j<count;j++) {
          const x0=a+j*(size+PED_ROUTE_GAP), x1=x0+size;
          // Disallow overlapping patrols even if two pavement meshes overlap.
          if(routes.some(r=>Math.abs(r.z-z)<PED_ROUTE_GAP && x0<r.x1+PED_ROUTE_GAP && x1>r.x0-PED_ROUTE_GAP)) continue;
          routes.push({x0,x1,z,y:s.y,group,used:false});
        }
      }
    }
  }
  for (const p of pedestrians) {
    const preferred=p.homeZ<-40?'far':p.homeZ<-10?'near':'side';
    const available=routes.filter(r=>!r.used);
    // Prefer a nearby sidewalk on the original side of the street.
    available.sort((a,b)=>{
      const score=r=>{
        if(p.binPatrol){
          const dx=Math.max(r.x0-target.x,0,target.x-r.x1);
          return (r.group==='near'?0:1000)+Math.hypot(dx,r.z-target.z)*3
            +Math.abs(clamp(p.spawnX,r.x0,r.x1)-p.spawnX)*.25
            +Math.abs(r.z-p.homeZ)*.35;
        }
        return (r.group===preferred?0:1000)+Math.abs((r.x0+r.x1)/2-p.spawnX)+Math.abs(r.z-p.homeZ)*.5;
      };
      return score(a)-score(b);
    });
    const reserved=available[0];
    // Shorten target-side patrols when possible so walkers stay relevant
    // throughout a round, without sharing or crossing another patrol.
    let route=reserved;
    if(reserved && p.binPatrol && reserved.group==='near'){
      const x0=Math.max(reserved.x0,target.x-12), x1=Math.min(reserved.x1,target.x+12);
      if(x1-x0>=5.5) route={...reserved,x0,x1};
    }
    p.route=route||null;
    p.g.visible=!!route;
    if(!route) continue;
    reserved.used=true;
    const sameRoute=Math.abs(p.g.position.z-route.z)<.01 && p.g.position.x>=route.x0 && p.g.position.x<=route.x1;
    p.g.position.x=sameRoute?p.g.position.x:clamp(p.spawnX,route.x0+.4,route.x1-.4);
    p.g.position.z=route.z;
    p.g.position.y=route.y;
    if(!sameRoute) {p.walkSpeed=0;p.gaitBlend=0;p.turning=false;}
    if(p.g.position.x>route.x1-.5) p.dir=-1;
    if(p.g.position.x<route.x0+.5) p.dir=1;
    if(!sameRoute) p.g.rotation.y=p.dir>0?-Math.PI/2:Math.PI/2;
  }
}

const PED_HIT_DURATION=1.15;
function pedestrianHitPose(p){
  if(p.reaction<=0)return 0;
  const elapsed=PED_HIT_DURATION-p.reaction;
  const t=clamp(Math.min(elapsed/.18,p.reaction/.30),0,1);
  return t*t*(3-2*t);
}
function updatePedestrianPose(p,dt) {
  // One cycle = two steps. Speed controls distance along the cycle,
  // rather than exaggerating the animation independently of movement.
  const blend=p.gaitBlend;
  const cycle=p.phase;
  const stride=p.stride;
  const stance=.62;
  const bob=(-.025-.035*Math.cos(cycle*4*Math.PI-.55))*blend;
  p.g.position.y=p.route.y+bob*p.scale;
  p.g.rotation.z=0;
  const hipHeight=.93;
  const upper=.40, lower=.40;
  for(let i=0;i<2;i++) {
    const side=i===0?-1:1;
    const t=(cycle+i*.5)%1;
    const reach=stride*stance*.5;
    let forward,lift,footPitch=0;
    if(t<stance) {
      // Contact -> down -> passing -> toe off. The shoe stays on pavement.
      forward=reach-stride*t;
      lift=0;
    } else {
      const u=(t-stance)/(1-stance);
      const smooth=u*u*(3-2*u);
      // Cubic Hermite: match the stance velocity at both boundaries.
      forward=lerp(-reach,reach,smooth)-stride*(1-stance)*(2*u*u*u-3*u*u+u);
      lift=.105*Math.pow(Math.sin(Math.PI*u),1.35);
      footPitch=-.17*Math.sin(2*Math.PI*u);
    }
    forward*=blend;lift*=blend;footPitch*=blend;
    // Account for shoe thickness and the root's subtle vertical motion.
    const ankle=.14+lift+Math.abs(Math.sin(footPitch))*.26-bob;
    const drop=hipHeight-ankle;
    const distance=clamp(Math.hypot(drop,forward),.05,upper+lower-.001);
    const knee=-Math.acos(clamp((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1));
    const hip=Math.atan2(forward,drop)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
    p.legs[i].rotation.x=hip;
    p.knees[i].rotation.x=knee;
    p.feet[i].rotation.x=footPitch-hip-knee;
    // Opposite arm swing, relaxed elbows, and restrained shoulders.
    const swing=-Math.cos((t-.07)*2*Math.PI);
    p.arms[i].rotation.x=swing*.23*blend;
    const raise=pedestrianHitPose(p);
    p.arms[i].rotation.x=lerp(p.arms[i].rotation.x,-.12,raise);
    p.arms[i].rotation.z=side*lerp(.19,2.62,raise);
    p.elbows[i].rotation.x=lerp(.13+Math.max(0,swing)*.12*blend,.35,raise);
  }
}

function updatePeople(dt, pose=true) {
  dt=clamp(dt,0,.05);
  if(pedestrianRoutesDirty) rebuildPedestrianRoutes();
  for(const p of pedestrians) {
    if(!p.g.visible || !p.route) continue;
    const pos=p.g.position,r=p.route;
    let moved=0;
    if(p.reaction>0) p.reaction=Math.max(0,p.reaction-dt);
    const end=p.dir>0?r.x1:r.x0;
    const remaining=Math.max(0,(end-pos.x)*p.dir);
    if(remaining<.025&&!p.turning&&p.reaction<=0) {
      p.dir*=-1;p.turning=true;p.walkSpeed=0;
    }
    const heading=p.dir>0?-Math.PI/2:Math.PI/2;
    const delta=Math.atan2(Math.sin(heading-p.g.rotation.y),Math.cos(heading-p.g.rotation.y));
    p.g.rotation.y+=delta*(1-Math.exp(-dt*7));
    if(p.turning && Math.abs(delta)<.12) p.turning=false;
    const desired=p.turning||p.reaction>0?0:Math.min(p.speed,Math.sqrt(2*1.8*remaining));
    p.walkSpeed+=clamp(desired-p.walkSpeed,-dt*3.0,dt*1.8);
    if(!p.turning&&p.reaction<=0) {
      moved=Math.min(remaining,p.walkSpeed*dt);
      pos.x=clamp(pos.x+p.dir*moved,r.x0,r.x1);
    }
    // Each stride is expressed in character-local units; scale to world units.
    p.phase=(p.phase+moved/(p.stride*p.scale))%1;
    const targetBlend=p.turning||p.reaction>0?0:clamp(p.walkSpeed/.48,0,1);
    p.gaitBlend=lerp(p.gaitBlend,targetBlend,1-Math.exp(-dt*8));
    if(pose) {
      const distance=p.g.position.distanceTo(camera.position);
      const low=floor>5 && (p.lowDetail?distance>32:distance>40);
      if(low!==p.lowDetail){p.lowDetail=low;p.detail.visible=!low;p.simple.visible=low;}
      if(low){
        p.g.position.y=r.y;
        const swing=Math.sin(p.phase*Math.PI*2)*.12*p.gaitBlend;
        p.simpleLegs[0].position.z=swing;p.simpleLegs[1].position.z=-swing;
        const raise=pedestrianHitPose(p);
        for(let i=0;i<2;i++){
          const arm=p.simpleArms[i];arm.visible=p.reaction>0;
          arm.rotation.z=(i===0?-1:1)*lerp(.19,2.62,raise);
          arm.rotation.x=-.12*raise;
        }
      } else updatePedestrianPose(p,dt);
    }
  }
}

function updateCars(dt) {
  dt=Math.max(0,Math.min(dt,.1));
  const wave=Math.sin(performance.now()*Math.PI*2/2800);
  for(const dir of [-1,1]) {
    const lane=cars.filter(c=>c.dir===dir).sort((a,b)=>a.u-b.u);
    const moves=lane.map((c,i)=>{
      const next=lane[(i+1)%lane.length];
      const distance=lane.length===1?trafficLength:(next.u-c.u+trafficLength)%trafficLength;
      const gap=distance-(c.length+next.length)/2-trafficGap;
      const desired=Math.min(c.cruise,Math.max(0,gap*.8));
      const speed=desired<c.speed?desired:Math.min(desired,c.speed+dt*.9);
      return Math.min(speed*dt,Math.max(0,gap));
    });
    lane.forEach((c,i)=>{
      const move=moves[i]; c.speed=dt>0?move/dt:c.speed;
      if(c.bonusTruck || (c.powerup && !c.collected)){
        c.previousX=c.g.position.x;
        c.rim.scale.set(1+wave*.12,1,1+wave*.12);
        c.rimMat.opacity=.78+wave*.20;
        c.glowMat.opacity=.52+wave*.10;
        c.glowLight.intensity=3.5+wave*.6;
      }
      c.u=(c.u+move)%trafficLength;
      c.g.position.x=dir*(c.u-trafficLength/2);
      if(c.simple){const distance=c.g.position.distanceTo(camera.position);const low=floor>5&&(c.lowDetail?distance>64:distance>78);if(low!==c.lowDetail){c.lowDetail=low;c.detail.visible=!low;c.simple.visible=low;}}
      if(!c.lowDetail)for(const wheel of c.wheels) wheel.rotation.z-=move/c.radius;
    });
  }
}

// ============================================================
// GAME STATE
// ============================================================

let floor = 1;
let score = 0;
let shots = 3;
let gumCapacity=3, shotsTaken=0, roundMultiplier=1, bigTarget=false;
let power = 10;
let wind = 0;
let height = 12;
let state = 'idle';
let intro = 0;
const INTRO_DURATION = 2500;
const INTRO_GIF_DURATION = 2500;
const INTRO_GIF = './videos/Wrigleys_lighting_corrected.gif';
// Remove GIF loop application extensions without re-encoding any frames.
function singlePlayGif(buffer) {
  const b = new Uint8Array(buffer);
  if (b.length < 13 || String.fromCharCode(...b.subarray(0,3)) !== 'GIF') throw new Error('Invalid GIF');
  let i = 13 + ((b[10] & 128) ? 3 * (2 << (b[10] & 7)) : 0);
  const chunks = [b.subarray(0,i)];
  function blocks() {
    while (i < b.length) { const n = b[i++]; if (!n) return; i += n; }
    throw new Error('Incomplete GIF');
  }
  while (i < b.length) {
    const start = i, tag = b[i++];
    let omit = false;
    if (tag === 0x21) {
      const label = b[i++];
      if (label === 0xff) {
        const n = b[i];
        const id = String.fromCharCode(...b.subarray(i+1,i+1+n));
        omit = id === 'NETSCAPE2.0' || id === 'ANIMEXTS1.0';
      }
      blocks();
    } else if (tag === 0x2c) {
      const flags = b[i+8]; i += 9;
      if (flags & 128) i += 3 * (2 << (flags & 7));
      i++; blocks();
    } else if (tag === 0x3b) { chunks.push(b.subarray(start,i)); break; }
    else throw new Error('Unexpected GIF block');
    if (!omit) chunks.push(b.subarray(start,i));
  }
  return new Blob(chunks, {type:'image/gif'});
}
const introGifReady = fetch(INTRO_GIF).then(r => {
  if (!r.ok) throw new Error('Intro GIF unavailable');
  return r.arrayBuffer();
}).then(singlePlayGif).catch(e => { console.warn(e); return null; });
let introStartedAt = null;
let introImage = null;
function showIntroGif() {
  hideIntroGif();
  const img = document.createElement('img');
  img.alt = '';
  img.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(85vw,920px);height:auto;max-height:88%;object-fit:contain;z-index:4;pointer-events:none;';
  introStartedAt = null;
  introImage = img;
  img.style.visibility = 'hidden';
  const begin = () => {
    if (introImage !== img || state !== 'intro' || introStartedAt !== null) return;
    img.style.visibility = 'visible';
    introStartedAt = performance.now();
  };
  img.onload = () => requestAnimationFrame(begin);
  img.onerror = () => { img.remove(); begin(); };
  $('game').appendChild(img);
  introGifReady.then(blob => {
    if (introImage !== img || introStartedAt !== null) return;
    if (!blob) { img.remove(); begin(); return; }
    img.dataset.objectUrl = URL.createObjectURL(blob);
    img.src = img.dataset.objectUrl;
  });
  setTimeout(() => {
    if (introImage === img && introStartedAt === null) { img.remove(); begin(); }
  }, 5000);

}
function hideIntroGif() {
  if (introImage?.dataset.objectUrl) URL.revokeObjectURL(introImage.dataset.objectUrl);
  introImage?.remove();
  introImage = null;
}
// Only the first Start button press triggers the balcony walk.
let firstWalkPending = true;
let yaw = 0;
let pitch = -.16;
let locked = false;
let projectile = null;
let flight = 0;
let wait = 0;
let popupTime = 0;

const difficulty = 'normal';
let aimGuideEnabled = false;
let startupPreparing = true;
let charging = false;
let chargeDirection = 1;
let aimLocked = false;
let swivelTime = 0;
let swivelCenter = 0;
let swivelRange = .5;
let swivelSpeed = .9;

let perfectStreak = 0;
let comboMultiplier = 1;
let scoreboardPaused = false;
let restartPending = false;
const gameTimers = new Map();
let nextGameTimer = 0;
function gameTimeout(fn, ms) { const id=++nextGameTimer; gameTimers.set(id,{fn,left:ms}); return id; }
function clearGameTimeout(id) { gameTimers.delete(id); }
function tickGameTimers(dt) { for(const [id,t] of [...gameTimers]) { if(!gameTimers.has(id)) continue; t.left-=dt*1000; if(t.left<=0){gameTimers.delete(id);t.fn();} } }
let resultTimer = null;
let comboTimer = null;
let previousTarget = null;

const MIN_POWER = 10;
const MAX_POWER = 100;
const CHARGE_SPEED = 75;

const target = new THREE.Vector3();
const velocity = new THREE.Vector3();
const previous = new THREE.Vector3();

const START = 1.35;
const EDGE = -4.66;

let pack;
let flap;
let stick;
let rightHand;
let chew;

// ============================================================
// RED TRAJECTORY GUIDE
// ============================================================

const guideMaterial =
  new THREE.MeshBasicMaterial({
    color: 0xee4145,
    transparent: true,
    opacity: .72,
    depthTest: true,
    depthWrite: false
  });

const guideLine = new THREE.Mesh(
  new THREE.BufferGeometry(),
  guideMaterial
);

const landingRing = new THREE.Mesh(
  new THREE.RingGeometry(
    .40, .48, 48
  ),

  new THREE.MeshBasicMaterial({
    color: 0xe84646,
    transparent: true,
    opacity: .78,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);

landingRing.rotation.x =
  -Math.PI / 2;

guideLine.visible = false;
landingRing.visible = false;

scene.add(
  guideLine,
  landingRing
);

// ============================================================
// PLAYER'S BUILDING AND BALCONY
// ============================================================

function makeBalcony() {
  balcony.clear();

  const ground = height - 1.65;

  const buildingHeight =
    height + 6;

  const palette =
    buildingPalette[
      (floor - 1) %
      buildingPalette.length
    ];

  // Player's building extends down to ground
  // level and grows with the current floor.

  box(
    balcony,
    28,
    buildingHeight,
    10,
    palette.wall,
    0,
    buildingHeight / 2,
    9.4
  );

  box(
    balcony,
    28.5, .42, 10.5,
    palette.trim,
    0,
    buildingHeight + .17,
    9.4
  );

  // Windows on the player's building.

  const playerWindows = [];
  const playerSills = [];

  for (
    let y = 3.3;
    y < buildingHeight - 1;
    y += 3.2
  ) {
    for (
      let x = -11;
      x <= 11;
      x += 3.2
    ) {
      // Leave space for the balcony doorway.

      if (
        Math.abs(x) < 2.5 &&
        Math.abs(y - ground - 2) < 3
      ) continue;

      playerWindows.push([
        x, y, 4.31
      ]);

      playerSills.push([
        x, y - .83, 4.2
      ]);
    }
  }

  addWindowInstances(
    balcony,
    shape(1.4, 1.65, .13, .035),
    M.glass,
    playerWindows
  );

  addWindowInstances(
    balcony,
    shape(1.65, .13, .31),
    M.cream,
    playerSills
  );

  // Balcony platform.

  box(
    balcony,
    8.6, .32, 6.3,
    M.walk,
    0, ground - .2, -1.05
  );

  box(
    balcony,
    8.8, .15, .3,
    M.cream,
    0, ground - .08, -4.12
  );

  // Slim painted steel balustrade with a warm cream cap.
  const rail = M.dark;
  const railY = ground + 1.08;
  box(balcony, 8.6, .12, .18, M.cream, 0, railY, -4.02, .035);
  box(balcony, 8.5, .09, .09, rail, 0, ground+.20, -4.02, .015);
  for (let i=0; i<=16; i++) {
    const x=-4.25+i*8.5/16;
    const post=i%4===0;
    box(balcony, post?.13:.065, 1.04, post?.13:.065, rail, x, ground+.52, -4.02, .012);
  }
  for (const side of [-1,1]) {
    const x=side*4.25;
    box(balcony,.18,.12,6.1,M.cream,x,railY,-.97,.035);
    box(balcony,.09,.09,6.1,rail,x,ground+.20,-.97,.015);
    for(let i=1;i<=12;i++) {
      const z=-4.02+i*6.1/12;
      const post=i%4===0;
      box(balcony,post?.13:.065,1.04,post?.13:.065,rail,x,ground+.52,z,.012);
    }
  }

  // Balcony doorway.

  box(
    balcony,
    3.5, 4.5, .25,
    M.cream,
    0, ground + 2.15, 3.6
  );

  box(
    balcony,
    2.7, 3.9, .08,
    M.glass,
    0, ground + 2.1, 3.4
  );

  // Balcony plant.

  cyl(
    balcony,
    .43, .35, .6,
    M.coral,
    3.1, ground + .3, .5
  );

  ball(
    balcony,
    .6,
    M.leaf2,
    3.1, ground + 1, .5
  );
}

// ============================================================
// TRASH CAN
// ============================================================

// V97: continuous opaque interior glow with baked vertex-color falloff.
// No transparent overlapping walls or additional dynamic lights.
function addBinInteriorGlow(isDumpster) {
  const group = new THREE.Group();
  group.name = 'binInteriorGlow';
  bin.add(group);
  const bright = new THREE.Color(0xee4145);
  const hot = new THREE.Color(0xff7775);
  const upper = new THREE.Color(0x8c292d);
  const wallMat = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const floorMat = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  function surface(geometry, material, x,y,z, rx=0,ry=0, floor=false, halfHeight=1) {
    const pos=geometry.attributes.position;
    const colors=new Float32Array(pos.count*3);
    const c=new THREE.Color();
    for(let i=0;i<pos.count;i++){
      if(floor){
        const r=isDumpster?Math.hypot(pos.getX(i)/1.72,pos.getY(i)/1.17):Math.hypot(pos.getX(i),pos.getY(i))/.53;
        c.copy(hot).lerp(bright,Math.min(1,r));
      }else{
        const t=THREE.MathUtils.clamp((pos.getY(i)+halfHeight)/(2*halfHeight),0,1);
        c.copy(bright).lerp(upper,t*t*(3-2*t));
      }
      c.toArray(colors,i*3);
    }
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);
    mesh.castShadow=false;mesh.receiveShadow=false;
    group.add(mesh);return mesh;
  }
  if(isDumpster){
    surface(new THREE.PlaneGeometry(3.44,2.34,8,6),floorMat,0,.344,0,-Math.PI/2,0,true);
    for(const side of [-1,1]){
      surface(new THREE.PlaneGeometry(3.44,1.04,1,8),wallMat,0,.864,side*1.17,0,side===1?Math.PI:0,false,.52);
      surface(new THREE.PlaneGeometry(2.34,1.04,1,8),wallMat,side*1.72,.864,0,0,-side*Math.PI/2,false,.52);
    }
  }else{
    wallMat.side=THREE.BackSide;
    surface(new THREE.CylinderGeometry(.685,.525,1.24,24,8,true),wallMat,0,.72,0,0,0,false,.62);
    surface(new THREE.CircleGeometry(.53,32),floorMat,0,.112,0,-Math.PI/2,0,true);
  }
}

function makeBin() {
  // Dispose only V96-owned resources; the rest of the model uses shared assets.
  const previousInterior=bin.getObjectByName('binInteriorGlow');
  if(previousInterior){
    const materials=new Set();
    previousInterior.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material);}});
    materials.forEach(m=>m.dispose());
  }
  const previousShell=bin.getObjectByName('openBinShell');
  if(previousShell)previousShell.geometry.dispose();
  const previousInner=bin.getObjectByName('openBinInner');
  if(previousInner)previousInner.geometry.dispose();
  const previousBase=bin.getObjectByName('openBinBase');
  if(previousBase)previousBase.geometry.dispose();
  bin.clear();

  bin.position.copy(target);
  if(bigTarget){
    // V60: ribbed commercial dumpster, with the lid folded open behind it.
    // Keep the original opening and scoring dimensions (3.3 x 2.2 at y=1.5).
    const w=3.6,d=2.5,h=1.5;
    const panel=(ww,hh,dd,mat,x,y,z,parent=bin)=>box(parent,ww,hh,dd,mat,x,y,z,.025);
    panel(w,.16,d,M.dark,0,.25,0);
    for(const side of [-1,1]){
      panel(w,1.17,.15,M.teal,0,.835,side*d/2);
      panel(.15,1.17,d,M.teal,side*w/2,.835,0);
      // Horizontal pressed-steel ribs and reinforced upper lip.
      for(const y of [.43,.79,1.13]){
        panel(w-.16,.10,.11,M.teal,0,y,side*(d/2+.085));
        panel(.11,.10,d-.16,M.teal,side*(w/2+.085),y,0);
      }
      panel(w+.19,.15,.23,M.teal,0,1.425,side*d/2);
      panel(.23,.15,d+.19,M.teal,side*w/2,1.425,0);
      // Forklift pockets on the short ends.
      panel(.18,.29,.83,M.teal,side*(w/2+.12),.77,0);
      panel(.19,.12,.59,M.dark,side*(w/2+.15),.77,0);
      for(const z of [-.88,.88]){
        panel(.16,.17,.16,M.dark,side*1.38,.25,z);
        const wheel=cyl(bin,.16,.16,.12,M.dark,side*1.38,.16,z,12);
        wheel.rotation.z=Math.PI/2;
      }
    }
    // Two ribbed dark lids folded down against the outside rear wall.
    // Nothing covers the opening or the existing target collision area.
    for(const side of [-1,1]){
      const lid=new THREE.Group();lid.position.set(side*.88,1.48,-1.40);bin.add(lid);
      panel(1.70,.96,.10,M.dark,0,-.48,0,lid);
      for(let i=0;i<5;i++)panel(.065,.85,.065,M.dark,-.64+i*.32,-.48,-.065,lid);
      panel(1.62,.09,.15,M.dark,0,-.04,0,lid);
    }
    const glow=new THREE.Group();glow.name='glow';glow.position.y=1.73;bin.add(glow);
    glow.material=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9});
    for(const side of [-1,1]){
      const a=box(glow,w,.055,.055,glow.material,0,0,side*d/2);
      const b=box(glow,.055,.055,d,glow.material,side*w/2,0,0);
      a.castShadow=b.castShadow=false;
    }
    addBinInteriorGlow(true);
    return;
  }

  // Keep the same exterior dimensions, but open the top to reveal the glow.
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.73,.56,1.35,24,1,true),M.teal);
  shell.name='openBinShell'; shell.position.y=.675;
  shell.castShadow=true; shell.receiveShadow=true; bin.add(shell);
  cyl(bin,.55,.55,.035,M.dark,0,.085,0,24).name='openBinBase';
  addBinInteriorGlow(false);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(
      .68, .07, 10, 32
    ),
    M.cream
  );

  ring.rotation.x =
    Math.PI / 2;

  ring.position.y = 1.4;

  bin.add(ring);

  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(
      .87, .035, 8, 32
    ),

    new THREE.MeshBasicMaterial({
      color: 0xffd886,
      transparent: true,
      opacity: 0.9
    })
  );

  glow.rotation.x =
    Math.PI / 2;

  glow.position.y = 1.73;
  glow.name = 'glow';

  bin.add(glow);

  // V97: omit the old vertical ribs that protruded into the open interior.
}

// ============================================================
// FACETED LOW-POLY HANDS
// ============================================================

let leftHand;
let foilStick;

const handSkin =
  new THREE.MeshStandardMaterial({
    color: '#edc19e',
    roughness: 1,
    flatShading: true
  });

const wrapperWhite =
  new THREE.MeshStandardMaterial({
    color: '#fffdf5',
    roughness: .64
  });

const wrapperRed =
  new THREE.MeshStandardMaterial({
    color: '#ae2339',
    roughness: .7
  });

const wrapperGreen =
  new THREE.MeshStandardMaterial({
    color: '#075844',
    roughness: .68
  });

const foilMat =
  new THREE.MeshStandardMaterial({
    color: '#e3e6d9',
    metalness: .24,
    roughness: .42
  });

function facetedMitten(
  parent,
  rings,
  material,
  sides = 7
) {
  const vertices = [];
  const indices = [];

  for (const ring of rings) {
    for (let j = 0; j < sides; j++) {
      const a =
        2 * Math.PI * j / sides;

      vertices.push(
        ring.x +
          Math.cos(a) * ring.rx,
        ring.y,
        ring.z +
          Math.sin(a) * ring.rz
      );
    }
  }

  for (
    let i = 0;
    i < rings.length - 1;
    i++
  ) {
    for (let j = 0; j < sides; j++) {
      const n = (j + 1) % sides;

      const a = i * sides + j;
      const b = i * sides + n;

      const c =
        (i + 1) * sides + j;

      const d =
        (i + 1) * sides + n;

      indices.push(
        a, b, c,
        b, d, c
      );
    }
  }

  for (
    let j = 1;
    j < sides - 1;
    j++
  ) {
    indices.push(
      0, j + 1, j
    );

    const last =
      (rings.length - 1) * sides;

    indices.push(
      last,
      last + j,
      last + j + 1
    );
  }

  const geometry =
    new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      vertices, 3
    )
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(
    geometry,
    material
  );

  mesh.castShadow = true;

  parent.add(mesh);

  return mesh;
}

function createHand(side) {
  const g = new THREE.Group();

  hands.add(g);

  g.position.set(
    side * .66,
    -.44,
    -1.19
  );

  g.rotation.z =
    -side * .075;

  facetedMitten(g, [
    {
      x: side * .018,
      y: -.56,
      z: -.025,
      rx: .091,
      rz: .075
    },
    {
      x: side * .014,
      y: -.37,
      z: -.02,
      rx: .103,
      rz: .077
    },
    {
      x: 0,
      y: -.23,
      z: 0,
      rx: .09,
      rz: .066
    }
  ], M.blue, 8);

  facetedMitten(g, [
    {
      x: 0,
      y: -.27,
      z: 0,
      rx: .071,
      rz: .053
    },
    {
      x: 0,
      y: -.16,
      z: 0,
      rx: .096,
      rz: .068
    },
    {
      x: side * .012,
      y: .005,
      z: 0,
      rx: .142,
      rz: .087
    },
    {
      x: side * .006,
      y: .17,
      z: -.004,
      rx: .151,
      rz: .085
    },
    {
      x: -side * .004,
      y: .29,
      z: -.014,
      rx: .133,
      rz: .074
    },
    {
      x: -side * .009,
      y: .345,
      z: -.023,
      rx: .105,
      rz: .058
    },
    {
      x: -side * .01,
      y: .37,
      z: -.027,
      rx: .073,
      rz: .043
    }
  ], handSkin, 7);

  const thumbBase =
    new THREE.Group();

  thumbBase.position.set(
    -side * .105,
    .035,
    .012
  );

  thumbBase.rotation.z =
    side * .54;

  g.add(thumbBase);

  facetedMitten(thumbBase, [
    {
      x: 0,
      y: 0,
      z: 0,
      rx: .065,
      rz: .055
    },
    {
      x: 0,
      y: .095,
      z: .004,
      rx: .062,
      rz: .052
    },
    {
      x: -side * .008,
      y: .18,
      z: .002,
      rx: .047,
      rz: .041
    },
    {
      x: -side * .015,
      y: .235,
      z: -.008,
      rx: .029,
      rz: .029
    }
  ], handSkin, 6);

  return {
    g,
    fingers: [],
    thumbBase,
    thumbTip: thumbBase
  };
}

// ============================================================
// WRIGLEY'S SPEARMINT GUM PACK
// ============================================================

function gumPackTexture() {
  const c =
    document.createElement('canvas');

  c.width = 1536;
  c.height = 640;

  const a = c.getContext('2d');

  a.fillStyle = '#fffdf8';

  a.fillRect(
    0, 0,
    c.width,
    c.height
  );

  a.fillStyle = '#ae2035';

  a.fillRect(0, 0, 175, 640);
  a.fillRect(1375, 0, 161, 640);

  a.fillStyle = '#fffdf8';

  a.beginPath();
  a.moveTo(105, 0);
  a.lineTo(1425, 0);
  a.lineTo(1320, 640);
  a.lineTo(180, 640);
  a.closePath();
  a.fill();

  a.fillStyle = '#ad2637';
  a.font = '900 104px Arial';
  a.textAlign = 'center';

  a.fillText(
    "WRIGLEY'S",
    790,
    175
  );

  a.fillStyle = '#065740';

  a.beginPath();
  a.moveTo(275, 235);
  a.lineTo(1160, 235);
  a.lineTo(1300, 332);
  a.lineTo(1160, 430);
  a.lineTo(275, 430);
  a.lineTo(195, 332);
  a.closePath();
  a.fill();

  a.strokeStyle = '#ffffff';
  a.lineWidth = 15;
  a.stroke();

  a.fillStyle = '#fff';
  a.font = '900 105px Arial';

  a.fillText(
    'SPEARMINT',
    770,
    363
  );

  a.fillStyle = '#ad2637';
  a.font = '800 54px Arial';

  a.fillText(
    'CHEWING GUM',
    780,
    512
  );

  a.font = '800 36px Arial';

  a.fillText(
    '7 STICKS',
    1320,
    570
  );

  a.fillStyle = '#176b4e';

  a.beginPath();

  a.ellipse(
    1350, 140,
    38, 25,
    -.3,
    0,
    Math.PI * 2
  );

  a.fill();

  const t = new THREE.CanvasTexture(c);

  t.colorSpace =
    THREE.SRGBColorSpace;

  t.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy()
  );

  return t;
}

function makeHands() {
  hands.clear();

  leftHand = createHand(-1);
  rightHand = createHand(1);

  for (const h of [leftHand, rightHand]) {
    h.fingers.forEach(f => {
      f.root.rotation.x = -.12;
      f.tip.rotation.x = -.28;
    });

    h.thumbBase.rotation.x = 0;
  }

  pack = new THREE.Group();

  hands.add(pack);

  pack.position.set(
    0, -.23, -1.03
  );

  pack.rotation.set(
    -.045, 0, 0
  );

  box(
    pack,
    1.02, .405, .18,
    wrapperWhite,
    0, 0, 0,
    .025
  );

  box(
    pack,
    .12, .407, .184,
    wrapperRed,
    -.46, 0, 0,
    .018
  );

  box(
    pack,
    .12, .407, .184,
    wrapperRed,
    .46, 0, 0,
    .018
  );

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(
      .965, .37
    ),

    new THREE.MeshBasicMaterial({
      map: gumPackTexture()
    })
  );

  label.position.z = .093;

  pack.add(label);

  box(
    pack,
    .96, .022, .185,
    wrapperWhite,
    0, .204, 0,
    .009
  );

  box(
    pack,
    .96, .022, .185,
    wrapperRed,
    0, -.204, 0,
    .009
  );

  box(
    pack,
    .74, .009, .014,
    wrapperGreen,
    0, .212, .03,
    .003
  );

  flap = new THREE.Group();

  flap.position.set(
    0, .204, -.01
  );

  pack.add(flap);

  box(
    flap,
    1, .145, .024,
    wrapperWhite,
    0, .072, 0,
    .008
  );

  box(
    flap,
    .13, .145, .026,
    wrapperRed,
    -.435, .072, 0,
    .006
  );

  box(
    flap,
    .13, .145, .026,
    wrapperRed,
    .435, .072, 0,
    .006
  );

  stick = new THREE.Group();

  pack.add(stick);

  stick.position.set(
    .16, .025, -.12
  );

  foilStick = box(
    stick,
    .145, .315, .055,
    foilMat,
    0, 0, 0,
    .012
  );

  for (let i = 0; i < 3; i++) {
    box(
      stick,
      .13, .009, .058,
      wrapperWhite,
      0,
      -.095 + i * .095,
      .004,
      .002
    );
  }

  chew = ball(
    hands,
    .052,
    M.gum,
    0, -.05, -.68
  );

  chew.visible = false;

  leftHand.g.position.set(
    -.66, -.44, -1.19
  );

  rightHand.g.position.set(
    .66, -.44, -1.19
  );
}

// ============================================================
// HUD AND WIND
// ============================================================

function hud() {
  $('floor').textContent = floor;

  $('score').textContent =
    score.toLocaleString();

  // Project the existing world-X wind onto the horizontal view plane.
  const magnitude = Math.abs(wind);
  const horizontal = wind * Math.cos(yaw);
  const forward = -wind * Math.sin(yaw);
  const direction = magnitude < .05 ? 'calm' :
    Math.abs(horizontal) >= Math.abs(forward)
      ? (horizontal > 0 ? 'right' : 'left')
      : (forward > 0 ? 'up' : 'down');
  const windMarkup = (direction === 'calm'
    ? '<span class="wind-calm" aria-label="No wind"></span>'
    : `<img class="wind-icon" src="./Icons/arrow_${direction}.png" alt="${direction}">`)
    + `<span>${magnitude.toFixed(1)}</span>`;
  if ($('wind').dataset.markup !== windMarkup) { $('wind').innerHTML = windMarkup; $('wind').dataset.markup = windMarkup; }

  $('powerText').textContent =
    Math.round(power) + '%';

  $('powerFill').style.width =
    power + '%';

  const shotsKey = `${gumCapacity}:${shots}`;
  if ($('shots').dataset.shotsKey === shotsKey) return;
  $('shots').dataset.shotsKey = shotsKey;
  $('shots').innerHTML =
    '<div>GUM LEFT</div>' +
    '<div class="pieces">' +

    Array.from(
      { length: gumCapacity },

      (_, i) =>
        `<div class="piece ${
          i >= shots ? 'used' : ''
        }"></div>`
    ).join('') +

    '</div>';
}

// ============================================================
// DIFFICULTY AND AIMING
// ============================================================

function isHard() {
  return difficulty === 'hard';
}

function updateAimStatus() {
  const status = $('aimStatus');

  if (state !== 'aiming') {
    status.classList.add('hidden');
    return;
  }

  status.classList.remove('hidden');

  if (isHard()) {
    status.textContent =
      aimLocked
        ? charging
          ? 'RELEASE TO SPIT'
          : 'AIM LOCKED · HOLD TO CHARGE'
        : 'CLICK TO LOCK AIM';

    $('aimHint').textContent =
      aimLocked
        ? 'HOLD CLICK TO CHARGE · RELEASE TO SPIT'
        : 'TIME THE SWIVEL · CLICK TO LOCK';

    $('crosshair').classList.toggle(
      'aimLocked',
      aimLocked
    );
  } else {
    status.textContent =
      charging
        ? 'RELEASE TO SPIT'
        : aimGuideEnabled
          ? 'RED TRAJECTORY · FREE AIM'
          : 'NORMAL · FREE AIM';

    $('aimHint').textContent =
      charging
        ? (mobileLayout ? 'RELEASE TO SPIT' : 'RELEASE AT YOUR DESIRED POWER')
        : touchHint();

    $('crosshair').classList.remove(
      'aimLocked'
    );
  }
}

function suggestedPitch() {
  const dx =
    target.x - camera.position.x;

  const dz =
    target.z - camera.position.z;

  const distance =
    Math.hypot(dx, dz);

  const dy =
    target.y + (bigTarget?1.5:1.38) -
    (camera.position.y - .12);

  const speed = 5 + 65 * .24;
  const g = 9.81;

  const discriminant =
    speed ** 4 -
    g * (
      g * distance ** 2 +
      2 * dy * speed ** 2
    );

  if (discriminant < 0) {
    return aimAngles().pitch;
  }

  return clamp(
    Math.atan(
      (
        speed ** 2 -
        Math.sqrt(discriminant)
      ) /
      (g * distance)
    ),
    -1.52,
    .25
  );
}

function prepareAim(preserveView = false) {
  charging = false;
  power = MIN_POWER;
  chargeDirection = 1;
  aimLocked = !isHard();
  swivelTime = 0;

  const a = aimAngles();

  swivelCenter = a.yaw;

  swivelRange =
    floor <= 5 ? .48 :
    floor <= 8 ? .55 :
    .65;

  swivelSpeed =
    floor <= 5 ? .85 :
    floor <= 8 ? 1.25 :
    Math.min(
      2.1,
      1.55 + (floor - 9) * .07
    );

  if (!preserveView) {
    pitch = suggestedPitch();
    yaw = isHard() ? swivelCenter - swivelRange : a.yaw;
  }

  angles();

  state = 'aiming';

  $('crosshair').classList.remove(
    'hidden'
  );

  $('powerHud').classList.remove(
    'hidden'
  );

  updateAimStatus();
  hud();
}

function updateSwivel(dt) {
  if (
    state !== 'aiming' ||
    !isHard() ||
    aimLocked
  ) return;

  swivelTime +=
    dt * swivelSpeed;

  yaw =
    swivelCenter +
    Math.sin(
      swivelTime - Math.PI / 2
    ) * swivelRange;

  angles();
}

function startCharge() {
  if (
    state !== 'aiming' ||
    (isHard() && !aimLocked) ||
    charging
  ) return;

  charging = true;
  power = MIN_POWER;
  chargeDirection = 1;

  updateAimStatus();
  hud();
}

function updateCharge(dt) {
  if (
    state !== 'aiming' ||
    !charging
  ) return;

  power +=
    chargeDirection *
    CHARGE_SPEED *
    dt;

  if (power >= MAX_POWER) {
    power = MAX_POWER;
    chargeDirection = -1;
  }

  if (power <= MIN_POWER) {
    power = MIN_POWER;
    chargeDirection = 1;
  }

  hud();
}

function releaseCharge() {
  if (
    state !== 'aiming' ||
    !charging
  ) return;

  charging = false;

  spit();
}

// ============================================================
// FIRST-SHOT COMBO SYSTEM
// ============================================================

function resetStreak() {
  perfectStreak = 0;
  comboMultiplier = 1;
}

function hideCombo() {
  if (comboTimer !== null) {
    clearGameTimeout(comboTimer);
    comboTimer = null;
  }

  $('comboPopup').classList.add(
    'hidden'
  );

  $('comboPopup').classList.remove(
    'comboAnimate'
  );
}

function showCombo(points) {
  const el = $('comboPopup');
  $('comboMultiplier').classList.remove('truckCombo');

  $('comboLabel').textContent =
    perfectStreak === 1
      ? 'PERFECT SHOT!'
      : 'PERFECT COMBO!';

  $('comboMultiplier').textContent =
    comboMultiplier.toLocaleString() +
    '× COMBO';

  $('comboPoints').textContent =
    '+' +
    points.toLocaleString() +
    ' POINTS';

  $('comboStreak').textContent =
    perfectStreak === 1
      ? 'FIRST-SHOT BONUS!'
      : perfectStreak +
        ' PERFECT ROUNDS IN A ROW';

  el.classList.remove(
    'hidden',
    'comboAnimate'
  );

  void el.offsetWidth;

  el.classList.add(
    'comboAnimate'
  );

  if (comboTimer !== null) {
    clearGameTimeout(comboTimer);
  }

  comboTimer = gameTimeout(() => {
    el.classList.add('hidden');

    el.classList.remove(
      'comboAnimate'
    );

    comboTimer = null;
  }, 2800);
}

// ============================================================
// TRAJECTORY PREDICTION
// ============================================================

let guideLastKey = "", guideLastBuild = -Infinity;
function updateGuide() {
  const show =
    aimGuideEnabled &&
    state === 'aiming';

  guideLine.visible = show;
  landingRing.visible = show;

  if (!show) { guideLastKey = ""; return; }
  const key = [yaw,pitch,power,wind,height,target.x,target.y,target.z,bigTarget].join("|");
  const now = performance.now();
  if (key === guideLastKey || now-guideLastBuild < 33) return;
  guideLastKey=key; guideLastBuild=now;

  const direction =
    new THREE.Vector3();

  camera.getWorldDirection(
    direction
  );

  const origin =
    camera.position.clone()
      .addScaledVector(
        direction, .75
      );

  origin.y -= .12;

  const v =
    direction.multiplyScalar(
      5 + power * .24
    );

  const a = -.5 * 9.81;
  const b = v.y;
  const c = origin.y - .34;

  const disc =
    b * b - 4 * a * c;

  if (disc < 0) {
    guideLine.visible = false;
    landingRing.visible = false;
    return;
  }

  const t =
    (-b - Math.sqrt(disc)) /
    (2 * a);

  if (
    !Number.isFinite(t) ||
    t <= 0
  ) {
    guideLine.visible = false;
    landingRing.visible = false;
    return;
  }

  const points = [origin.clone()];
  const step=1/120, pos=origin.clone(), vel=v.clone();
  let landingY=.36;
  for(let sec=0;sec<12;sec+=step){
    const old=pos.clone();vel.y-=9.81*step;vel.x+=wind*step;pos.addScaledVector(vel,step);
    const top=target.y+(bigTarget?1.5:1.38);
    if(old.y>top&&pos.y<=top){const f=(old.y-top)/(old.y-pos.y);const q=old.clone().lerp(pos,f);if(bigTarget?Math.abs(q.x-target.x)<1.65&&Math.abs(q.z-target.z)<1.10:Math.hypot(q.x-target.x,q.z-target.z)<.55){points.push(q);landingY=top+.025;break;}}
    if(pos.y<=.34){points.push(old.lerp(pos,(old.y-.34)/(old.y-pos.y)));break;}
    if(points.length===1||sec%(.05)<step)points.push(pos.clone());
  }
  if(points.length<2){guideLine.visible=false;landingRing.visible=false;return;}
  guideLine.geometry.dispose();
  guideLine.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.min(96,points.length*2),.035,5,false);
  const landing=points[points.length-1];landingRing.position.set(landing.x,landingY,landing.z);

}

// ============================================================
// CAMERA AND LEVEL RESET
// ============================================================

function message(s) {
  $('message').textContent = s;
}

function angles() {
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

function aimAngles() {
  const d =
    target.clone()
      .add(
        new THREE.Vector3(
          0, 1.38, 0
        )
      )
      .sub(camera.position)
      .normalize();

  return {
    yaw: Math.atan2(-d.x, -d.z),
    pitch: Math.asin(d.y)
  };
}

function removeGum() {
  if (projectile) {
    scene.remove(projectile);

    projectile.geometry.dispose();

    projectile = null;
  }
}

function resetLevel() {
  renderer.shadowMap.needsUpdate = true;
  hideIntroGif();
  hideCombo();

  if (resultTimer !== null) {
    clearGameTimeout(resultTimer);
    resultTimer = null;
  }

  height =
    12 + (floor - 1) * 6;

  // Maintain visibility as the city grows.

  camera.far = Math.max(
    1000,
    height + 400
  );

  camera.updateProjectionMatrix();

  scene.fog.near =
    115 + (floor - 1) * 2;

  scene.fog.far =
    245 + (floor - 1) * 6;

  sun.position.set(
    -45,
    85 + (floor - 1) * 6,
    -30
  );

  sun.shadow.camera.far =
    400 + height;

  sun.shadow.camera.updateProjectionMatrix();

  gumCapacity=3+Math.floor(floor/5); shots= gumCapacity; shotsTaken=0; roundMultiplier=1; bigTarget=floor>=10;
  power = MIN_POWER;
  charging = false;

  wind =
    (Math.random() - .5) *
    Math.min(.5 * floor, 3);

  let x, z;

  for (let i = 0; i < 30; i++) {
    x =
      -8 + Math.random() * 16;

    z =
      -13 - Math.random() * 7;

    if (
      !previousTarget ||
      Math.hypot(
        x - previousTarget.x,
        z - previousTarget.z
      ) > 4
    ) break;
  }

  previousTarget = { x, z };

  target.set(x, .34, z);

  createCity(floor);
  makeBalcony();
  makeBin();
  makeHands();

  hands.visible = true;

  removeGum();

  hands.visible = false;
  intro = 0;
  if (!firstWalkPending) {
    camera.position.set(0, height, EDGE);
    prepareAim();
    message(isHard() ? 'CLICK TO LOCK YOUR AIM' : 'HOLD CLICK TO CHARGE');
    return;
  }
  firstWalkPending = false;
  camera.position.set(0, height, START);
  yaw = 0;
  pitch = -.16;
  angles();
  state = 'intro';
  if (!startupPreparing) showIntroGif();
  for (const id of ['crosshair','powerHud','aimStatus','message']) $(id).classList.add('hidden');
  hud();
}

// ============================================================
// INTRO ANIMATION
// ============================================================

function updateIntro(dt) {
  if (state !== 'intro') return;
  if (introStartedAt === null) return;
  intro = (performance.now() - introStartedAt) / 1000;
  if (introImage && intro * 1000 >= INTRO_GIF_DURATION) hideIntroGif();
  const p = Math.min(1, intro * 1000 / INTRO_DURATION);
  const t = ease(p);
  camera.position.set(0, height + Math.sin(p*Math.PI*6)*.025*Math.sin(p*Math.PI), lerp(START, EDGE, t));
  pitch = lerp(-.16, -.48, t);
  yaw = 0;
  angles();
  if (p >= 1) {
    hideIntroGif();
    camera.position.set(0,height,EDGE);
    prepareAim();
    $('message').classList.remove('hidden');
    message(isHard() ? 'CLICK TO LOCK YOUR AIM' : 'HOLD CLICK TO CHARGE');
  }
}

// ============================================================
// MOUSE AND KEYBOARD CONTROLS
// ============================================================

function lockMouse() {
  const p =
    renderer.domElement
      .requestPointerLock?.();

  p?.catch?.(() => {});
}

document.addEventListener(
  'pointerlockchange',
  () => {
    locked =
      document.pointerLockElement ===
      renderer.domElement;

    if (!locked && charging && !touchAim) {
      charging = false;
      power = MIN_POWER;

      hud();
      updateAimStatus();
    }

    if (
      state === 'aiming' &&
      !locked
    ) {
      message('FREE AIM · HOLD CLICK TO CHARGE');
    }
  }
);

document.addEventListener(
  'mousemove',
  e => {
    if (
      touchAim || performance.now() < ignoreMouseUntil || e.sourceCapabilities?.firesTouchEvents || scoreboardPaused || restartPending || state !== 'aiming' ||
      (!locked && e.target !== renderer.domElement) ||
      !skinMenu.hidden ||
      isHard()
    ) return;

    yaw = clamp(
      yaw - e.movementX * .0022,
      -1.35,
      1.35
    );

    pitch = clamp(
      pitch - e.movementY * .0022,
      -1.54,
      .35
    );

    angles();
  }
);

document.addEventListener(
  'keydown',
  e => {
    if (scoreboardPaused || restartPending || state !== 'aiming') return;

    if ([
      'Space',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight'
    ].includes(e.code)) {
      e.preventDefault();
    }

    if (
      e.code === 'Space' &&
      !e.repeat
    ) {
      if (
        isHard() &&
        !aimLocked
      ) {
        aimLocked = true;

        updateAimStatus();

        message(
          'AIM LOCKED · HOLD TO CHARGE'
        );
      } else {
        startCharge();
      }
    }

    if (!isHard()) {
      if (e.code === 'ArrowLeft') {
        yaw += .035;
      }

      if (e.code === 'ArrowRight') {
        yaw -= .035;
      }

      if (e.code === 'ArrowUp') {
        pitch += .035;
      }

      if (e.code === 'ArrowDown') {
        pitch -= .035;
      }

      yaw = clamp(
        yaw,
        -1.35,
        1.35
      );

      pitch = clamp(
        pitch,
        -1.54,
        .35
      );

      angles();
    }
  }
);

document.addEventListener(
  'keyup',
  e => {
    if (
      e.code === 'Space' &&
      charging
    ) {
      releaseCharge();
    }
  }
);

renderer.domElement.addEventListener(
  'mousedown',
  e => {
    if (
      e.button !== 0 || touchAim || performance.now() < ignoreMouseUntil || e.sourceCapabilities?.firesTouchEvents || scoreboardPaused || restartPending ||
      state !== 'aiming'
    ) return;

    if (!skinMenu.hidden) { setSkinMenu(false); return; }

    if (!locked) {
      lockMouse();
    }

    if (
      isHard() &&
      !aimLocked
    ) {
      aimLocked = true;

      updateAimStatus();

      message(
        'AIM LOCKED · HOLD TO CHARGE'
      );

      return;
    }

    startCharge();
  }
);

document.addEventListener(
  'mouseup',
  e => {
    if (
      e.button === 0 && !touchAim && performance.now() >= ignoreMouseUntil && !e.sourceCapabilities?.firesTouchEvents &&
      charging
    ) {
      releaseCharge();
    }
  }
);

// ============================================================
// SHOOTING
// ============================================================

function spit() {
  if (
    state !== 'aiming' ||
    shots <= 0
  ) return;

  shots--; shotsTaken++;

  hud();

  state = 'flying';
  flight = 0;

  updateAimStatus();

  guideLine.visible = false;
  landingRing.visible = false;

  const d =
    new THREE.Vector3();

  camera.getWorldDirection(d);

  velocity.copy(d)
    .multiplyScalar(
      5 + power * .24
    );

  projectile = new THREE.Mesh(
    new THREE.SphereGeometry(
      .14, 12, 10
    ),
    M.gum
  );

  projectile.scale.set(
    1.2, .65, .95
  );

  projectile.position
    .copy(camera.position)
    .addScaledVector(d, .75);

  projectile.position.y -= .12;

  projectile.castShadow = true;

  scene.add(projectile);

  message(
    'BON VOYAGE, GUM!'
  );
}

// ============================================================
// COLLISION DETECTION
// ============================================================

function segmentHit(a, b, c, r) {
  const v =
    b.clone().sub(a);

  const len =
    v.lengthSq();

  const t =
    len < 1e-8
      ? 0
      : clamp(
        c.clone()
          .sub(a)
          .dot(v) / len,
        0,
        1
      );

  return a.clone()
    .addScaledVector(v, t)
    .distanceTo(c) < r;
}

function popup(s, description = '') {
  const el = $('popup');
  el.textContent = s;
  if (description) {
    const subtitle = document.createElement('span');
    subtitle.textContent = description;
    Object.assign(subtitle.style, {
      display: 'block',
      fontSize: '0.45em',
      lineHeight: '1.2',
      marginTop: '0.35em',
      letterSpacing: '0.04em',
      textAlign: 'center'
    });
    el.appendChild(subtitle);
  }
  el.classList.add('show');
  popupTime = description ? 1.8 : 1.2;
}

// ============================================================
// SCORING
// ============================================================

function complete(hit) {
  if (state !== 'flying') return;

  if (hit) {
    const perfect =
      shotsTaken === 1;

    let points =
      floor * 100 * roundMultiplier;

    if (perfect) {
      perfectStreak++;

      comboMultiplier =
        2 ** perfectStreak;

      points *= comboMultiplier;

      showCombo(points);

    } else {
      resetStreak();

      popup(
        '+' +
        points.toLocaleString()
      );
    }

    score += points;

    hud();

    result(
      true,
      points,
      perfect
    );

    return;
  }

  if (shotsTaken === 1) {
    resetStreak();
  }

  state = 'between';
  wait = .7;

  message(
    shots
      ? 'SHOT MISSED · ' +
        shots + ' LEFT'
      : 'OUT OF GUM!'
  );
}

// ============================================================
// PROJECTILE PHYSICS
// ============================================================

function completeTruckBonus(){
  if(state!=='flying')return;
  state='truckBonus';
  charging=false;
  guideLine.visible=false;
  removeGum();
  const perfect=shotsTaken===1;
  if(perfect){perfectStreak++;comboMultiplier=2**perfectStreak;}else resetStreak();
  const bonusPoints=500*Math.ceil(floor/5);
  const points=floor*100*roundMultiplier*(perfect?comboMultiplier:1)+bonusPoints;
  const nextFloor=Math.min(20,floor+2);
  score+=points;
  hud();
  for(const id of ['crosshair','powerHud','aimStatus']) $(id).classList.add('hidden');
  message('SPECIAL DELIVERY!');
  showCombo(points);
  $('comboLabel').textContent='SPECIAL DELIVERY!';
  $('comboMultiplier').textContent='+'+bonusPoints.toLocaleString()+' BONUS';
  $('comboMultiplier').classList.add('truckCombo');
  $('comboStreak').textContent=nextFloor===floor+2?'SKIPPING TO FLOOR '+nextFloor:'FINAL FLOOR NEXT';
  resultTimer=gameTimeout(()=>{resultTimer=null;if(state!=='truckBonus')return;floor=nextFloor;resetLevel();},2800);
}
function updateFlight(dt) {
  if (
    state !== 'flying' ||
    !projectile
  ) return;

  flight += dt;

  previous.copy(
    projectile.position
  );

  velocity.y -= 9.81 * dt;
  velocity.x += wind * dt;

  projectile.position
    .addScaledVector(
      velocity, dt
    );

  projectile.rotation.x += dt * 6;
  projectile.rotation.z += dt * 4;

  // Swept collision in the moving vehicle's local frame, including its floating label.
  if(Math.min(previous.y,projectile.position.y)<=5) for(const c of cars){
    if((!c.bonusTruck&&!c.powerup)||c.collected)continue;
    if(Math.min(previous.y,projectile.position.y)>c.g.position.y+4.1 || Math.max(previous.y,projectile.position.y)<c.g.position.y-.2 || Math.min(previous.z,projectile.position.z)>c.g.position.z+2 || Math.max(previous.z,projectile.position.z)<c.g.position.z-2)continue;
    const oldX=Math.abs(c.g.position.x-c.previousX)>trafficLength/2?c.g.position.x:c.previousX;
    const a=new THREE.Vector3((previous.x-oldX)*c.dir,previous.y-c.g.position.y,previous.z-c.g.position.z);
    const b=new THREE.Vector3((projectile.position.x-c.g.position.x)*c.dir,projectile.position.y-c.g.position.y,projectile.position.z-c.g.position.z);
    const hit=(min,max)=>{let lo=0,hi=1;for(const k of ['x','y','z']){const d=b[k]-a[k];if(Math.abs(d)<1e-8){if(a[k]<min[k]||a[k]>max[k])return false;continue;}let t=(min[k]-a[k])/d,u=(max[k]-a[k])/d;if(t>u)[t,u]=[u,t];lo=Math.max(lo,t);hi=Math.min(hi,u);if(lo>hi)return false;}return true;};
    const bounds=(x0,y0,z0,x1,y1,z1)=>hit(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1));
    if(c.powerup?(bounds(-2.65,-.1,-1.35,2.65,1.35,1.35)||bounds(-.8,1.2,-1.1,1.65,2.45,1.1)||bounds(-2.45,1.2,-1.1,-.65,2.0,1.1)||bounds(-3.25,2.1,-1.75,.25,3.9,1.75)):bounds(-3.75,-.1,-1.5,3.65,3.4,1.5)){
        if(c.powerup){
          c.collected=true;c.rim.visible=false;c.label.visible=false;c.glowLight.visible=false;c.glowMat.opacity=0;
          shots=Math.min(gumCapacity,shots+1);shotsTaken--;
          if(c.powerup==='2X')roundMultiplier=2;
          if(c.powerup==='X4')roundMultiplier=4;
          if(c.powerup==='BIG'){bigTarget=true;makeBin();}
          if(c.powerup==='GUM'){gumCapacity++;shots=gumCapacity;}
          if(c.powerup==='PED'){peopleGroup.clear();pedestrians.length=0;}
          const bonus = powerupBonusPoints(floor);
          score += bonus;
          const description = ({'2X':'DOUBLE POINTS','X4':'QUADRUPLE POINTS','PED':'PEDESTRIANS REMOVED','GUM':'GUM RESTORED + EXTRA SLOT','BIG':'BIGGER TRASHCAN'})[c.powerup] || '';
          removeGum();prepareAim(true);
          popup(c.powerup+' POWER-UP!', description+' · +'+bonus.toLocaleString()+' POINTS');
          message(c.powerup+' POWER-UP · GUM REFUNDED');return;
        }
        completeTruckBonus();return;
    }
  }
  const opening =
    target.y + (bigTarget?1.5:1.38);

  if (
    previous.y > opening &&
    projectile.position.y <= opening &&
    velocity.y < 0
  ) {
    const t =
      (previous.y - opening) /
      (
        previous.y -
        projectile.position.y
      );

    const x = lerp(
      previous.x,
      projectile.position.x,
      t
    );

    const z = lerp(
      previous.z,
      projectile.position.z,
      t
    );

    if (
      (bigTarget ? Math.abs(x-target.x)<1.65 && Math.abs(z-target.z)<1.10 : Math.hypot(x-target.x,z-target.z)<.55)
    ) {
      complete(true);
      return;
    }
  }

  if(Math.min(previous.y,projectile.position.y)<=5) for (const p of pedestrians) {
    if (!p.g.visible) continue;
    const r = .7 * p.scale;
    const pp = p.g.position;
    if (Math.min(previous.y,projectile.position.y)>pp.y+1.3*p.scale+r || Math.max(previous.y,projectile.position.y)<pp.y-r || Math.min(previous.x,projectile.position.x)>pp.x+r || Math.max(previous.x,projectile.position.x)<pp.x-r || Math.min(previous.z,projectile.position.z)>pp.z+r || Math.max(previous.z,projectile.position.z)<pp.z-r) continue;
    const center =
      p.g.localToWorld(
        new THREE.Vector3(
          0, 1.3, 0
        )
      );

    if (
      segmentHit(
        previous,
        projectile.position,
        center,
        .7 * p.scale
      )
    ) {
      p.reaction = PED_HIT_DURATION;

      const penaltyRate = .50;
      const lost = Math.min(score, Math.round(score * penaltyRate));
      score -= lost;

      hud();

      popup(`-${lost.toLocaleString()} POINTS (${penaltyRate * 100}%)`);

      complete(false);

      message(
        'WATCH WHERE YOU SPIT!'
      );

      return;
    }
  }

  if (
    projectile.position.y <= .34 ||
    flight > 12
  ) {
    complete(false);
  }
}

function updateBetween(dt) {
  if (state !== 'between') return;

  wait -= dt;

  if (wait > 0) return;

  removeGum();

  if (shots <= 0) {
    result(false);
    return;
  }

  prepareAim(true);

  message(
    isHard()
      ? 'NEW SHOT · CLICK TO LOCK AIM'
      : shots +
        ' SHOTS LEFT · HOLD TO CHARGE'
  );
}

// ============================================================
// RESULT SCREEN
// ============================================================

function result(
  hit,
  points = 0,
  perfect = false
) {
  state =
    hit ? 'success' : 'out';

  charging = false;

  guideLine.visible = false;
  landingRing.visible = false;

  if (
    !hit && document.pointerLockElement ===
    renderer.domElement
  ) {
    document.exitPointerLock();
  }

  if (hit) {
    removeGum();
    for (const id of ['crosshair', 'powerHud', 'aimStatus']) $(id).classList.add('hidden');
    message('NEXT FLOOR · ' + (floor + 1));
    resultTimer = gameTimeout(() => {
      resultTimer = null;
      if (state !== 'success') return;
      if(floor>=20){showVictoryBonus();return;}
      floor++;
      resetLevel();
    }, perfect ? 2800 : 1200);
    return;
  }

  showArcadeResults();
}

// V80: award the fixed victory bonus once, after the final round popup.
function showVictoryBonus(){
  if(state!=='success' || floor!==20)return;
  state='victory';
  score+=5000;
  hud();
  popupTime=0;
  $('popup').classList.remove('show');
  showCombo(5000);
  $('comboLabel').textContent='ALL 20 FLOORS COMPLETE!';
  $('comboMultiplier').textContent='YOU WON!';
  $('comboPoints').textContent='+5,000 POINTS';
  $('comboStreak').textContent='VICTORY BONUS!';
  resultTimer=gameTimeout(()=>{
    resultTimer=null;
    if(state!=='victory')return;
    state='out';
    if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();
    showArcadeResults(true);
  },2800);
}

// V64: local arcade leaderboard and full-run restart.
// Public Supabase URL and publishable (or anon) key only. Never use a service-role key.
const leaderboardURL = '';
const leaderboardKey = '';
const sharedEnabled = Boolean(leaderboardURL && leaderboardKey);
let sharedScores = [];
async function leaderboardRequest(method='GET', entry=null){
 const base=leaderboardURL.replace(/\/$/,'')+'/rest/v1/gum_scores';
 const headers={apikey:leaderboardKey,Authorization:'Bearer '+leaderboardKey,'Content-Type':'application/json'};
 if(method==='POST'){
  const response=await fetch(base+'?select=id,initials,score,floor',{method,headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(entry)});
  if(!response.ok)throw Error('Leaderboard request failed: '+response.status);
  const result=await response.json();return result[0];
 }
 const response=await fetch(base+'?select=id,initials,score,floor&order=score.desc,floor.desc,id.asc&limit=10',{headers});
 if(!response.ok)throw Error('Leaderboard request failed: '+response.status);
 return await response.json();
}
function renderSharedRows(rows,entries,selected=null,pending=null){
 rows.replaceChildren();
 entries.slice(0,10).forEach((r,i)=>{
  const tr=document.createElement('tr');
  if(r===pending)tr.classList.add('arcadePendingScore');
  if(selected && (r===selected || (selected.id!=null && r.id!=null && String(r.id)===String(selected.id))))tr.classList.add('arcadeNewScore');
  [i+1,r.initials,Number(r.score).toLocaleString(),r.floor].forEach((v,col)=>{
    const td=document.createElement('td');td.textContent=v;
    if(col===1){
      td.style.position='relative';
      const name=document.createElement('span');name.style.cssText='position:relative;display:inline-block;min-width:3ch;';
      const nameText=document.createElement('span');nameText.className='arcadeInitialsText';nameText.textContent=v || '\u00a0';name.append(nameText);
      if(i===0){
      const crown=document.createElement('span');crown.style.cssText='position:absolute;right:calc(100% + 7px);top:50%;transform:translateY(-50%);width:23px;height:20px;display:block;';
      crown.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 52" width="100%" height="100%" role="img" aria-label="First place"><path fill="#ee4145" d="M5 14 Q2 12 3 17 L7 39 Q8 47 30 47 Q52 47 53 39 L57 17 Q58 12 54 14 L41 21 L32 3 Q30 0 28 3 L19 21 Z"/><ellipse cx="30" cy="40" rx="23" ry="8" fill="#ee4145"/></svg>';
      name.prepend(crown);
      }
      td.replaceChildren(name);
    }
    tr.append(td);
  });rows.append(tr);
 });
 if(!entries.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=4;td.textContent='NO SCORES YET';tr.append(td);rows.append(tr);}
 const resetRow=document.createElement('tr');resetRow.className='arcadeResetRow';const resetCell=document.createElement('td');resetCell.colSpan=4;const resetButton=document.createElement('button');resetButton.type='button';resetButton.className='arcadeResetScores';resetButton.textContent='RESET SCORES';resetCell.append(resetButton);resetRow.append(resetCell);rows.append(resetRow);
}
async function refreshShared(rows,note,render=entries=>renderSharedRows(rows,entries)){
 if(!sharedEnabled)return;
 note.textContent='LOADING GLOBAL SCORES…';
 try{sharedScores=await leaderboardRequest();if(rows.dataset.submitting)return;render(sharedScores);note.textContent='GLOBAL HIGH SCORES';}
 catch(e){if(rows.dataset.submitting)return;note.hidden=false;note.textContent='GLOBAL SCORES UNAVAILABLE · SHOWING LOCAL RANK';render(rankedScores());}
}
const arcadeKey='wrigleys-gum-drop-high-scores-v1';
let arcadeScores=[];
try { const data=JSON.parse(localStorage.getItem(arcadeKey)||'[]'); if(Array.isArray(data)) arcadeScores=data.filter(r=>r&&/^[A-Z]{3}$/.test(r.initials)&&Number.isFinite(r.score)&&Number.isFinite(r.floor)); } catch(e) { console.warn('Leaderboard storage unavailable',e); }
function rankedScores(){return arcadeScores.slice().sort((a,b)=>b.score-a.score||b.floor-a.floor).slice(0,10);}
arcadeScores=rankedScores();
// V95: reset the local leaderboard, never grant public global deletion.
function bindArcadeReset(panel,render,canReset=()=>true){
 const note=panel.querySelector('.arcadeNote');
 panel.onclick=e=>{
  if(!e.target.closest('.arcadeResetScores')||!canReset())return;
  if(sharedEnabled){note.hidden=false;note.textContent='GLOBAL SCORES CAN ONLY BE RESET BY AN ADMINISTRATOR';return;}
  if(!window.confirm('Reset all saved high scores on this device? This cannot be undone.'))return;
  try{localStorage.removeItem(arcadeKey);}catch(err){note.hidden=false;note.textContent='COULD NOT RESET SAVED SCORES · TRY AGAIN';return;}
  arcadeScores=[];
  note.hidden=true;
  render();
 };
}

// V91: preview the unsaved score at its estimated rank without persisting it.
function previewScoreEntries(entries,pending){
 return [...entries,pending].sort((a,b)=>b.score-a.score||b.floor-a.floor).slice(0,10);
}
// V98: exact points needed to qualify for the top ten, including tie rules.
function arcadePointsShort(entries,pending){
 const tenth=entries.slice().sort((a,b)=>b.score-a.score||b.floor-a.floor)[9];
 if(!tenth)return 0;
 return Math.max(0,Math.ceil(tenth.score-pending.score+(pending.floor>tenth.floor?0:1)));
}
function scrollArcadeRow(rows,selector){
 const row=rows.querySelector(selector),scroller=rows.closest('.arcadeTable');
 if(row&&scroller){const r=row.getBoundingClientRect(),c=scroller.getBoundingClientRect();scroller.scrollTop+=r.top-c.top-(scroller.clientHeight-r.height)/2;}
}
function showArcadeResults(won=false){
  hideCombo();
  for(const id of ['crosshair','powerHud','aimStatus','message']) $(id).classList.add('hidden');
  const screen=$('resultScreen');
  const panel=screen.querySelector('.panel');
  panel.classList.add('arcadePanel');
  panel.innerHTML=`<h2>${won?'YOU WIN!':'GAME OVER!'}</h2>${won?'<div class="arcadeEyebrow">FINAL FLOOR COMPLETE</div>':''}<div class="arcadeStats"><div>FINAL SCORE<strong id="arcadeScore"></strong></div><div>FLOOR REACHED<strong id="arcadeFloor"></strong></div></div><div class="arcadeEyebrow">HIGH SCORES</div><div class="arcadeTable"><table><thead><tr><th>RANK</th><th>NAME</th><th>SCORE</th><th>FLOOR</th></tr></thead><tbody id="arcadeRows"></tbody></table></div><form id="arcadeForm"><label for="arcadeInitials">ENTER YOUR INITIALS</label><input id="arcadeInitials" maxlength="3" minlength="3" pattern="[A-Z]{3}" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="AAA"><div class="arcadePointsShort" role="status" hidden></div><button type="submit">SAVE SCORE</button></form><div class="arcadeNote" role="status" hidden></div>`;
  $('arcadeScore').textContent=score.toLocaleString(); $('arcadeFloor').textContent=floor;
  const rows=$('arcadeRows');
  const pending={initials:'',score,floor};
  const input=$('arcadeInitials');
  const form=$('arcadeForm');
  const note=panel.querySelector('.arcadeNote');
  const shortMessage=form.querySelector('.arcadePointsShort');
  let saved=false,qualifies=false;
  const renderPreview=entries=>{
    const preview=previewScoreEntries(entries,pending);
    qualifies=preview.includes(pending);
    renderSharedRows(rows,preview,null,pending);
    form.querySelector('label').hidden=!qualifies;input.hidden=!qualifies;input.style.display=qualifies?'':'none';input.required=qualifies;
    form.querySelector('button').textContent=qualifies?'SAVE SCORE':'PLAY AGAIN';
    const short=qualifies?0:arcadePointsShort(entries,pending);
    shortMessage.hidden=qualifies||short===0;
    shortMessage.textContent=shortMessage.hidden?'':`You were ${short.toLocaleString()} ${short===1?'point':'points'} away from the leaderboard!`;
    if(qualifies)scrollArcadeRow(rows,'.arcadePendingScore');
  };
  renderPreview(rankedScores());
  input.addEventListener('input',()=>{
    input.value=input.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
    pending.initials=input.value;
    const liveName=rows.querySelector('.arcadePendingScore .arcadeInitialsText');
    if(liveName)liveName.textContent=pending.initials || '\u00a0';
  });
  bindArcadeReset(panel,()=>{if(saved)renderSharedRows(rows,[]);else renderPreview([]);},()=>!form.querySelector('button').disabled);
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(state!=='out')return;
    if(saved||!qualifies){
      screen.classList.add('hidden');runSeed=newRunSeed();floor=1;score=0;resetStreak();previousTarget=null;firstWalkPending=true;popupTime=0;$('popup').classList.remove('show');resetLevel();return;
    }
    if(!/^[A-Z]{3}$/.test(input.value))return;
    const submit=form.querySelector('button');if(submit.disabled)return;submit.disabled=true;input.disabled=true;rows.dataset.submitting='true';
    const localEntry={initials:input.value,score,floor};let remoteEntry=null;
    if(sharedEnabled){try{sharedScores=await leaderboardRequest();if(!previewScoreEntries(sharedScores,pending).includes(pending)){submit.disabled=false;input.disabled=false;delete rows.dataset.submitting;renderPreview(sharedScores);return;}remoteEntry=await leaderboardRequest('POST',localEntry);}catch(err){note.hidden=false;note.textContent='COULD NOT SAVE GLOBAL SCORE · TRY AGAIN';submit.disabled=false;input.disabled=false;delete rows.dataset.submitting;return;}}
    arcadeScores.push(localEntry);arcadeScores=rankedScores();
    try{localStorage.setItem(arcadeKey,JSON.stringify(arcadeScores));}catch(err){console.warn('Leaderboard could not be saved persistently',err);}
    saved=true;
    if(sharedEnabled){
      try{sharedScores=await leaderboardRequest();if(!remoteEntry)throw Error('Saved score not returned');renderSharedRows(rows,sharedScores,remoteEntry);note.textContent='GLOBAL HIGH SCORES · YOUR SCORE HIGHLIGHTED';}
      catch(err){renderSharedRows(rows,rankedScores(),localEntry);note.hidden=false;note.textContent='SCORE SAVED · GLOBAL RANK UNAVAILABLE · SHOWING LOCAL RANK';}
    }else{renderSharedRows(rows,rankedScores(),localEntry);note.textContent='YOUR SCORE HIGHLIGHTED · SCORES SAVED ON THIS DEVICE';}
    form.querySelector('label').hidden=true;input.hidden=true;input.style.display='none';submit.textContent='PLAY AGAIN';submit.disabled=false;
    submit.focus({preventScroll:true});
    scrollArcadeRow(rows,'.arcadeNewScore');
  });
  screen.classList.remove('hidden');if(!mobileLayout || !qualifies)(qualifies?input:form.querySelector('button')).focus({preventScroll:true});scrollArcadeRow(rows,'.arcadePendingScore');refreshShared(rows,note,renderPreview);
}

// ============================================================
// MAIN ANIMATION LOOP
// ============================================================

// ============================================================
// V18: VINTAGE WRIGLEY'S ATMOSPHERE
// ============================================================
const vintageSky = new THREE.Mesh(
  new THREE.SphereGeometry(1200, 32, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      upper: { value: new THREE.Color('#c1d4bc') },
      horizon: { value: new THREE.Color('#f2e8d2') }
    },
    vertexShader: `varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform vec3 upper;
      uniform vec3 horizon;
      varying vec3 vDirection;
      void main() {
        float h = smoothstep(0.0, 0.65, normalize(vDirection).y);
        gl_FragColor = vec4(mix(horizon, upper, h), 1.0);
        #include <colorspace_fragment>
      }`
  })
);
vintageSky.frustumCulled = false;
vintageSky.renderOrder = -100;
scene.add(vintageSky);

// V20: soft atmospheric cloud sprites, without solid geometry.
const vintageClouds = new THREE.Group();
scene.add(vintageClouds);
const cloudRandom = rng(38172);
const cloudOrbits = [];
for (let i = 0; i < 12; i++) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 192;
  const ctx = canvas.getContext('2d');
  for (let j = 0; j < 26; j++) {
    const x = 85 + cloudRandom() * 342;
    const y = 96 + (cloudRandom() - .5) * 55;
    const r = 35 + cloudRandom() * 45;
    ctx.save(); ctx.translate(x,y); ctx.scale(1.25,.65);
    const g = ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'rgba(255,253,241,0.25)');
    g.addColorStop(.45,'rgba(255,253,241,0.16)');
    g.addColorStop(1,'rgba(255,253,241,0)');
    ctx.fillStyle=g; ctx.fillRect(-r,-r,r*2,r*2); ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const cloud = new THREE.Sprite(new THREE.SpriteMaterial({
    map:texture, transparent:true, opacity:.88, depthWrite:false,
    fog:false, toneMapped:false
  }));
  const size = 2.24 * (85 + cloudRandom()*100);
  cloud.scale.set(size,size*(.22+cloudRandom()*.12),1);
  vintageClouds.add(cloud);
  cloudOrbits.push({cloud, angle:i*Math.PI*2/12+cloudRandom()*.3,
    radius:330+cloudRandom()*260, altitude:85+cloudRandom()*155,
    speed:.0056+cloudRandom()*.0084});
}

// V31: restore V21 angular mountains and snowcaps at V30 peak heights.
const mountainGroup = new THREE.Group();
scene.add(mountainGroup);
function alpineRange(radius, phase, amplitude, baseColor, haze, snowy) {
  const profile = [0.10,.18,.35,.25,.53,1,.62,.42,.51,.22,.14,.09];
  const summits = [1,.72,.91,.63,1.08,.81];
  const count = profile.length * summits.length;
  const positions=[], colors=[];
  const rock=new THREE.Color(baseColor), snow=new THREE.Color('#fffdf1');
  const mist=new THREE.Color('#f2e8d2');
  const rows=[];
  for(let i=0;i<=count;i++) {
    const k=i%count, sector=Math.floor(k/profile.length), j=k%profile.length;
    const t=k/count*Math.PI*2+phase;
    const h=22+amplitude*summits[sector]*profile[j];
    const snowFraction=.68+.08*Math.sin(k*2.7);
    const ridgeR=radius+25*Math.sin(k*1.7);
    const point=(r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];
    rows.push([point(radius-190,-5),point(radius-105,h*.35),
      point(ridgeR-35,h*snowFraction),point(ridgeR,h)]);
  }
  function tri(a,b,c,color){
    for(const v of [a,b,c]){positions.push(...v);colors.push(color.r,color.g,color.b);}
  }
  for(let i=0;i<count;i++) for(let j=0;j<3;j++) {
    const a=rows[i][j], b=rows[i+1][j], c=rows[i][j+1], d=rows[i+1][j+1];
    const isSnow=snowy && j===2 && Math.min(c[1],d[1])>amplitude*.48;
    const color=(isSnow?snow:rock).clone();
    const shade=.91+.10*Math.sin(i*2.1+j);
    const c1=color.clone().multiplyScalar(isSnow?1:shade).lerp(mist,haze+(j===0?.13:0));
    const c2=color.clone().multiplyScalar(isSnow?.98:shade*.90).lerp(mist,haze+(j===0?.13:0));
    tri(a,b,c,c1);tri(b,d,c,c2);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  mountainGroup.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,fog:false,toneMapped:false
  })));
}
alpineRange(1050,.10,460*1.04/1.08,'#a9bfae',.32,true);
alpineRange(850,.17,145*1.04/1.08,'#78978a',.28,false);

// Static, very faint print grain; affects the 3D canvas only.
const grainCanvas = document.createElement('canvas');
grainCanvas.width = grainCanvas.height = 128;
const grainContext = grainCanvas.getContext('2d');
const grainPixels = grainContext.createImageData(128, 128);
for (let i = 0; i < grainPixels.data.length; i += 4) {
  const shade = cloudRandom() < .5 ? 0 : 255;
  grainPixels.data[i] = grainPixels.data[i + 1] = grainPixels.data[i + 2] = shade;
  grainPixels.data[i + 3] = Math.floor(cloudRandom() * 100);
}
grainContext.putImageData(grainPixels, 0, 0);
const grainOverlay = document.createElement('div');
Object.assign(grainOverlay.style, {
  position: 'absolute', inset: '0', pointerEvents: 'none',
  zIndex: '1', opacity: '0.045',
  backgroundImage: `url(${grainCanvas.toDataURL()})`,
  backgroundRepeat: 'repeat'
});
$('game').appendChild(grainOverlay);

function updateVintageAtmosphere(dt) {
  vintageSky.position.copy(camera.position);
  for (const orbit of cloudOrbits) {
    orbit.angle += dt * orbit.speed;
    orbit.cloud.position.set(
      Math.cos(orbit.angle) * orbit.radius,
      camera.position.y + orbit.altitude,
      Math.sin(orbit.angle) * orbit.radius
    );
    // Sprites face the camera automatically.
  }
}

// V65: preserve original full rendering resolution; no adaptive downsampling.
function batchStaticCity() {
  city.updateMatrixWorld(true);
  const excluded=new Set([advertisementGroup,...cars.map(c=>c.g)]);
  const batches=new Map(), world=new THREE.Vector3();
  function visit(o) {
    if(excluded.has(o)||!o.visible)return;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.layers.mask===1&&
       !Array.isArray(o.material)&&!o.material.transparent&&!o.material.map&&
       !o.material.alphaTest&&o.geometry&&o.children.length===0) {
      world.setFromMatrixPosition(o.matrixWorld);
      const key=[o.geometry.id,o.material.id,o.castShadow,o.receiveShadow,Math.floor(world.x/32),Math.floor(world.z/32)].join(':');
      if(!batches.has(key))batches.set(key,[]);
      batches.get(key).push(o);
    }
    for(const child of o.children)visit(child);
  }
  visit(city);
  const inverse=city.matrixWorld.clone().invert(), matrix=new THREE.Matrix4();
  for(const list of batches.values()) {
    if(list.length<3)continue;
    const first=list[0], batch=new THREE.InstancedMesh(first.geometry,first.material,list.length);
    batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
    list.forEach((o,i)=>{matrix.multiplyMatrices(inverse,o.matrixWorld);batch.setMatrixAt(i,matrix);o.layers.set(31);});
    batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();city.add(batch);
    // Freeze original static mesh local matrices; retain originals for city queries.
    for(const o of list) o.matrixAutoUpdate=false;
  }
}
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const rawDt=clock.getDelta();
  const dt=Math.min(rawDt,.10);

  if (startupPreparing || scoreboardPaused || restartPending) return;
  refreshRunControls();
  tickGameTimers(dt);
  if (typeof updateAdPlane === "function" && adPlaneReady) updateAdPlane(dt);
  updateIntro(dt);
  updateVintageAtmosphere(dt);
  updateSwivel(dt);
  updateCharge(dt);
  updateGuide();
  const steps=Math.max(1,Math.ceil(dt/(1/60)));
  for(let i=0;i<steps;i++){const step=dt/steps;updateCars(step);updateFlight(step);updatePeople(step,i===steps-1);}
  updateBetween(dt);

  if (popupTime > 0) {
    popupTime -= dt;

    if (popupTime <= 0) {
      $('popup').classList.remove(
        'show'
      );
    }
  }

  const glow =
    bin.getObjectByName('glow');

  if (glow) {
    const pulse = 1 + Math.sin(clock.elapsedTime * Math.PI * 2 / 2.8) * .12;
    glow.scale.set(pulse, bigTarget?1:pulse, bigTarget?pulse:1);
    glow.position.y = 1.73;
    glow.material.opacity = .82 + .16 * Math.sin(clock.elapsedTime * Math.PI * 2 / 2.8);
  }

  const shadowNow=performance.now();
  if(shadowNow-lastShadowUpdate>=(state==='flying'?500:180)){renderer.shadowMap.needsUpdate=true;lastShadowUpdate=shadowNow;}
  renderer.render(
    scene,
    camera
  );
}

// ============================================================
// WINDOW RESIZE
// ============================================================

addEventListener(
  'resize',
  () => {
    camera.aspect =
      innerWidth / innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      innerWidth,
      innerHeight
    );
  }
);

// ============================================================
// INITIALIZE GAME
// ============================================================

createCity(1);

target.set(
  0, .34, -13
);

camera.position.set(
  0, 12, START
);

makeBalcony();
makeBin();
makeHands();

hands.visible = false;

angles();
hud();
animate();

const startupAds = preloadAdvertisements();


// ============================================================
// GUM SPIT V17
// EXTENDED CITY, CONNECTED ROADS AND UPDATED COLORS
// ============================================================

const V17_GRASS = '#b3cea5';
const V17_RED = '#ee4145';

// ============================================================
// UPDATED MATERIALS
// ============================================================

M.grass.color.set(V17_GRASS);
M.grass2.color.set(V17_GRASS);

const v17BinRed = new THREE.MeshStandardMaterial({
  color: V17_RED,
  roughness: .8
});

const v17BinDarkRed = new THREE.MeshStandardMaterial({
  color: V17_RED,
  roughness: .9
});

// ============================================================
// EXTENDED CITY GROUP
// ============================================================

const v17Outskirts = new THREE.Group();

scene.add(v17Outskirts);

const v17Ground = new THREE.Mesh(
  new THREE.PlaneGeometry(6000, 6000),
  M.grass
);

v17Ground.rotation.x = -Math.PI / 2;
v17Ground.position.y = -.53;
v17Ground.receiveShadow = true;

scene.add(v17Ground);

// ============================================================
// DISTANT BUILDING MATERIALS
// ============================================================

const v17Palette = [
  '#174b45',
  '#d8e2c8',
  '#4a7567',
  '#fffdf1',
  '#ee4145',
  '#90192a'
];

const v17DistantMaterials = v17Palette.map(color =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 1
  })
);

const v17RoofMaterials = v17Palette.map(color =>
  new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(.78),
    roughness: 1
  })
);

const v17WindowMaterial =
  new THREE.MeshStandardMaterial({
    color: '#829f91',
    roughness: .8
  });

const v17LitWindowMaterial =
  new THREE.MeshStandardMaterial({
    color: '#e8d7a5',
    roughness: 1
  });

// ============================================================
// SHARED GEOMETRY
// ============================================================

const v17CubeGeometry = new THREE.BoxGeometry(1, 1, 1);

const v17BuildingRecords = [];

function v17AddBox(
  parent,
  w, h, d,
  material,
  x, y, z
) {
  const mesh = new THREE.Mesh(
    v17CubeGeometry,
    material
  );

  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);

  mesh.castShadow = false;
  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

// ============================================================
// CLEAN UP PREVIOUS OUTSKIRTS
// ============================================================

function v17ClearOutskirts() {
  v17Outskirts.traverse(object => {
    if (object.isInstancedMesh) {
      object.dispose();
    }
  });

  v17Outskirts.clear();
  v17BuildingRecords.length = 0;
}

// ============================================================
// OUTER ROAD NETWORK
// ============================================================

function v17HorizontalRoad(z, startX, endX) {
  const length = endX - startX;

  v17AddBox(
    v17Outskirts,
    length, .12, 14,
    M.road,
    (startX + endX) / 2,
    .025,
    z
  );
}

function v17VerticalRoad(x, startZ, endZ) {
  const length = endZ - startZ;

  v17AddBox(
    v17Outskirts,
    13, .12, length,
    M.road,
    x,
    .027,
    (startZ + endZ) / 2
  );
}

// ============================================================
// INSTANCED MESH HELPER
// ============================================================

function v17Instances(material, records) {
  if (!records.length) return;

  const mesh = new THREE.InstancedMesh(
    v17CubeGeometry,
    material,
    records.length
  );

  const dummy = new THREE.Object3D();

  records.forEach((record, i) => {
    dummy.position.set(
      record.x,
      record.y,
      record.z
    );

    dummy.scale.set(
      record.w,
      record.h,
      record.d
    );

    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();

    mesh.setMatrixAt(i, dummy.matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;

  mesh.castShadow = false;
  mesh.receiveShadow = true;

  v17Outskirts.add(mesh);
}

// ============================================================
// BUILDING COLOR SELECTION
// ============================================================

function v17ChooseColor(x, z, w, d, random) {
  const excluded = new Set();

  const allBuildings = [
    ...placedBuildings,
    ...v17BuildingRecords
  ];

  for (const b of allBuildings) {
    const gapX =
      Math.abs(x - b.x) -
      (w + b.w) / 2;

    const gapZ =
      Math.abs(z - b.z) -
      (d + b.d) / 2;

    if (gapX < 4 && gapZ < 4) {
      excluded.add(b.colorIndex);
    }
  }

  const available = v17Palette
    .map((_, i) => i)
    .filter(i => !excluded.has(i));

  if (!available.length) {
    return null;
  }

  return available[
    Math.floor(random() * available.length)
  ];
}

// ============================================================
// PREVENT BUILDINGS FROM OVERLAPPING
// ============================================================

function v17CanPlaceBuilding(x, z, w, d) {
  const allBuildings = [
    ...placedBuildings,
    ...v17BuildingRecords
  ];

  for (const b of allBuildings) {
    const overlapX =
      Math.abs(x - b.x) <
      (w + b.w) / 2 + 1;

    const overlapZ =
      Math.abs(z - b.z) <
      (d + b.d) / 2 + 1;

    if (overlapX && overlapZ) {
      return false;
    }
  }

  return true;
}

// ============================================================
// DISTANT BUILDING GENERATION
// ============================================================

function v17CreateSkyline(level) {
  const random = worldRng(816271 + level * 8191);

  const walls = Array.from(
    { length: 6 },
    () => []
  );

  const roofs = Array.from(
    { length: 6 },
    () => []
  );

  const windows = [];
  const litWindows = [];
  const sidewalks = [];

  function addBuilding(x, z, w, d, h, detailed) {
    if (!v17CanPlaceBuilding(x, z, w, d)) {
      return;
    }

    const colorIndex = v17ChooseColor(
      x, z, w, d, random
    );

    if (colorIndex === null) return;

    v17BuildingRecords.push({
      x,
      z,
      w,
      d,
      h,
      colorIndex
    });

    walls[colorIndex].push({
      x,
      y: .38 + h / 2,
      z,
      w,
      h,
      d
    });

    roofs[colorIndex].push({
      x,
      y: h + .58,
      z,
      w: w + .5,
      h: .4,
      d: d + .5
    });

    // Rooftop utility structures.

    if (random() < .6) {
      roofs[colorIndex].push({
        x: x + w * .18,
        y: h + 1.2,
        z: z + d * .15,
        w: 2.8,
        h: 1.2,
        d: 2.6
      });
    }

    // Preserve detailed windows on the nearer outskirts.
    // Faraway buildings use fewer windows for performance.

    const floorSpacing = 3.2;
    const windowSpacing = 2.7;

    const rows = Math.max(
      1,
      Math.floor((h - 2) / floorSpacing)
    );

    const columns = Math.max(
      2,
      Math.floor(w / windowSpacing)
    );

    const sideColumns = Math.max(
      2,
      Math.floor(d / windowSpacing)
    );

    for (let row = 0; row < rows; row++) {
      const y = 3.2 + row * floorSpacing;

      if (y > h - .7) break;

      for (let col = 0; col < columns; col++) {
        const xx =
          x - w / 2 +
          (col + .5) * w / columns;

        for (const side of [-1, 1]) {
          const list =
            random() < .12
              ? litWindows
              : windows;

          list.push({
            x: xx,
            y,
            z: z + side * (d / 2 + .065),
            w: 1.25,
            h: 1.55,
            d: .13
          });
        }
      }

      for (let col = 0; col < sideColumns; col++) {
        const zz =
          z - d / 2 +
          (col + .5) * d / sideColumns;

        for (const side of [-1, 1]) {
          const list =
            random() < .12
              ? litWindows
              : windows;

          list.push({
            x: x + side * (w / 2 + .065),
            y,
            z: zz,
            w: .13,
            h: 1.55,
            d: 1.25
          });
        }
      }
    }
  }

  // ==========================================================
  // OUTER CITY GRID
  // ==========================================================

  const xBlocks = [
    -408, -360, -312, -264,
    -216, -168, -120, -72,
    -24, 24, 72, 120,
    168, 216, 264, 312,
    360, 408
  ];

  const zBlocks = [
    320, 272, 224, 176,
    128, 80, 32,
    -10, -58, -106,
    -154, -202, -250,
    -298, -346, -394,
    -442, -490
  ];

  for (const x of xBlocks) {
    for (const z of zBlocks) {

      // Do not replace or cover the original playable city.

      const insideOriginalCity =
        Math.abs(x) <= 145 &&
        z >= -215 &&
        z <= 65;

      if (insideOriginalCity) continue;

      const distance = Math.hypot(x, z);

      const detailed = distance < (level>5?180:290);

      // Occasional open areas prevent a monotonous skyline.

      if (random() < .045) continue;

      sidewalks.push({
        x,
        y: .17,
        z,
        w: 33,
        h: .34,
        d: 33
      });

      const growth =
        (level - 1) *
        (detailed ? 1.6 : 1.15);

      const count =
        detailed && random() < .65
          ? 2
          : 1;

      for (let i = 0; i < count; i++) {
        const w =
          count === 2
            ? 13
            : 22 + random() * 6;

        const d = 20 + random() * 8;

        const px =
          x +
          (i - (count - 1) / 2) * 15;

        const h =
          10 +
          random() * 23 +
          growth;

        addBuilding(
          px,
          z,
          w,
          d,
          h,
          detailed
        );
      }
    }
  }

  // Fill the empty spaces immediately outside the
  // original left and right edges.

  for (const side of [-1, 1]) {
    for (let z = -190; z <= 50; z += 48) {
      addBuilding(
        side * 147,
        z,
        14,
        22,
        12 +
          random() * 15 +
          (level - 1) * 2.4,
        true
      );
    }
  }

  // Build all distant structures using instancing.
  // This reduces the number of rendering draw calls.

  for (let i = 0; i < 6; i++) {
    v17Instances(
      v17DistantMaterials[i],
      walls[i]
    );

    v17Instances(
      v17RoofMaterials[i],
      roofs[i]
    );
  }

  v17Instances(
    M.walk,
    sidewalks
  );

  v17Instances(
    v17WindowMaterial,
    windows
  );

  v17Instances(
    v17LitWindowMaterial,
    litWindows
  );
}

// ============================================================
// CONNECT THE ORIGINAL STREETS TO THE OUTSKIRTS
// ============================================================

function v17CreateRoadNetwork() {
  const left = -432;
  const right = 432;

  const front = -514;
  const back = 344;

  // Extend the existing horizontal streets.

  for (const z of [-34, -82, -130, 55]) {
    v17HorizontalRoad(z, left, -149);
    v17HorizontalRoad(z, 149, right);
  }

  // Continue the original vertical streets.

  for (const x of [-96, -48, 0, 48, 96]) {
    v17VerticalRoad(x, front, -222);
  }

  // Outer streets running vertically.

  for (let x = -432; x <= 432; x += 48) {
    if (Math.abs(x) >= 144) {
      v17VerticalRoad(x, front, back);
    } else {
      v17VerticalRoad(x, front, -222);
      v17VerticalRoad(x, 65, back);
    }
  }

  // Outer streets running horizontally.

  const horizontalRoads = [
    -514, -466, -418,
    -370, -322, -274,
    -226, 104, 152,
    200, 248, 296, 344
  ];

  for (const z of horizontalRoads) {
    v17HorizontalRoad(z, left, right);
  }

  // Additional connecting streets on the outer edges.

  for (const z of [-178, -130, -82, -34, 55]) {
    v17HorizontalRoad(z, left, -144);
    v17HorizontalRoad(z, 144, right);
  }

  // Outer perimeter streets connect into a continuous loop.

  v17HorizontalRoad(front, left, right);
  v17HorizontalRoad(back, left, right);

  v17VerticalRoad(left, front, back);
  v17VerticalRoad(right, front, back);

  // Road markings are instanced for performance.

  const markings = [];

  for (const z of horizontalRoads) {
    for (let x = left + 9; x < right; x += 12) {
      if (Math.abs(x % 48) < 7) continue;

      markings.push({
        x,
        y: .105,
        z,
        w: 3.6,
        h: .02,
        d: .28
      });
    }
  }

  for (let x = -432; x <= 432; x += 48) {
    for (let z = front + 9; z < back; z += 12) {
      if (
        Math.abs(x) < 144 &&
        z > -222 &&
        z < 65
      ) continue;

      markings.push({
        x,
        y: .105,
        z,
        w: .28,
        h: .02,
        d: 3.6
      });
    }
  }

  v17Instances(
    M.line,
    markings
  );
}

// ============================================================
// RED TRASH CAN
// ============================================================

function v17RecolorTrashCan() {
  bin.traverse(object => {
    if (!object.isMesh) return;

    // Preserve the dark interior and cream rim.

    if (object.material === M.teal) {
      object.material = v17BinRed;
    }

    if (object.material === M.leaf3) {
      object.material = v17BinDarkRed;
    }

    if (object.name === 'glow') {
      object.material.color.set(V17_RED);
    }
  });
}

// ============================================================
// ATMOSPHERIC DISTANCE
// ============================================================

function v17UpdateAtmosphere(level) {
  const elevation = 12 + (level - 1) * 6;

  // Distant buildings gradually blend into the sky.
  // The far clipping plane stays beyond the visible skyline.

  scene.fog = new THREE.Fog(
    '#f2e8d2',
    150 + elevation * .25,
    490 + elevation * .7
  );

  camera.far = Math.max(
    1800,
    elevation + 1400
  );

  camera.updateProjectionMatrix();
}

// ============================================================
// GENERATE THE COMPLETE EXTENDED CITY
// ============================================================

// V32: landscape only exposed lawns/verges, not paved routes or building footprints.
function v32Landscape(level) {
  const random=worldRng(320329+level*8731);
  const cellSize=16,grid=new Map(),bounds=new THREE.Box3(),instance=new THREE.Matrix4();
  const worldMatrix=new THREE.Matrix4();
  const cell=(x,z)=>`${x},${z}`;
  function insert(b,kind) {
    const item={x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y:b.max.y,kind};
    for(let i=Math.floor(item.x0/cellSize);i<=Math.floor(item.x1/cellSize);i++)
      for(let j=Math.floor(item.z0/cellSize);j<=Math.floor(item.z1/cellSize);j++) {
        const key=cell(i,j);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(item);
      }
  }
  function reserve(x,z,r,kind='solid') {
    bounds.min.set(x-r,0,z-r);bounds.max.set(x+r,3,z+r);insert(bounds,kind);
  }
  function nearby(x,z,r) {
    const set=new Set();
    for(let i=Math.floor((x-r)/cellSize);i<=Math.floor((x+r)/cellSize);i++)
      for(let j=Math.floor((z-r)/cellSize);j<=Math.floor((z+r)/cellSize);j++)
        for(const b of grid.get(cell(i,j))||[])set.add(b);
    return [...set];
  }
  city.updateMatrixWorld(true);v17Outskirts.updateMatrixWorld(true);
  const traffic=new Set(cars.map(c=>c.g));
  function scan(o) {
    if(traffic.has(o))return;
    if(o.isMesh) {
      const material=o.material;
      // Grass2 is a raised lawn in a park. Grass is the large underlying ground.
      if(material!==M.grass&&material!==M.line) {
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
        const kind=material===M.grass2?'lawn':material===M.walk?'pavement':material===M.road?'road':'solid';
        if(o.isInstancedMesh) {
          // Distant windows and roofs do not require individual reservations.
          if(kind!=='solid')for(let i=0;i<o.count;i++) {
            o.getMatrixAt(i,instance);worldMatrix.multiplyMatrices(o.matrixWorld,instance);
            bounds.copy(o.geometry.boundingBox).applyMatrix4(worldMatrix);insert(bounds,kind);
          }
        } else {
          bounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          if(kind!=='solid'||(bounds.min.y<4.3&&bounds.max.y>.05))insert(bounds,kind);
        }
      }
    }
    for(const child of o.children)scan(child);
  }
  scan(city);scan(v17Outskirts);
  // Existing distant buildings are instanced; reserve their actual footprints.
  for(const b of [...placedBuildings,...v17BuildingRecords]) {
    bounds.min.set(b.x-b.w/2-1,0,b.z-b.d/2-1);
    bounds.max.set(b.x+b.w/2+1,b.h,b.z+b.d/2+1);insert(bounds,'solid');
  }
  for(const site of botanicalSites)reserve(site.x,site.z,site.r);
  // Keep the entire aiming/target area open, including the balcony and bin.
  bounds.min.set(-13,0,-25);bounds.max.set(13,4,4);insert(bounds,'solid');
  function overlaps(b,x,z,r) {
    const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);
    return dx*dx+dz*dz<r*r;
  }
  function plantingHeight(x,z,r) {
    const list=nearby(x,z,r+.8);
    // A raised park lawn can sit over a paved base. Stay within its edges.
    const lawn=list.find(b=>b.kind==='lawn'&&x-r>b.x0&&x+r<b.x1&&z-r>b.z0&&z+r<b.z1);
    for(const b of list) {
      if(!overlaps(b,x,z,r))continue;
      if(b.kind==='lawn') {if(!lawn)return null;continue;}
      if(b.kind==='pavement'&&lawn&&b.y<lawn.y-.02)continue;
      return null;
    }
    return lawn?lawn.y:(Math.abs(x)<170&&z>-250&&z<110?-.1:-.53);
  }
  const batches=new Map(),temp=new THREE.Group();
  let nearCount=0,farCount=0;
  function plant(x,z,size,isTree,near) {
    const radius=(isTree?1.85:1.95)*size+.25;
    const y=plantingHeight(x,z,radius);if(y===null)return false;
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(size);
    g.rotation.y=random()*Math.PI*2;temp.add(g);
    if(isTree) {
      const inPark=nearby(x,z,0).some(b=>b.kind==='lawn'&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);
      botanicalTree(g,random,pickTreeStyle(random,inPark?'park':'evergreen'));
    } else {
      g.scale.set(size*1.35,size*.9,size*1.35);
      lawnBush(g,random);
    }
    if(level>5) simplifyDistantPlant(g,isTree,plantViewDistance(x,z,level));
    g.updateMatrixWorld(true);
    g.traverse(o=>{
      if(!o.isMesh)return;
      const shadow=near && (level<=5 || plantViewDistance(x,z,level)<48);
      const receive=o.receiveShadow;
      const key=`${o.geometry.id}:${o.material.id}:${shadow}:${receive}`;
      if(!batches.has(key))batches.set(key,{geo:o.geometry,mat:o.material,near:shadow,receive,matrices:[]});
      batches.get(key).matrices.push(o.matrixWorld.clone());
    });
    temp.remove(g);reserve(x,z,radius+.35);
    if(near)nearCount++;else farCount++;
    return true;
  }
  // Small grass verges and parks near the player get more dense, mixed landscaping.
  // Shuffle candidates to avoid obvious repeated rows and spatial bias.
  const nearCandidates=[],farCandidates=[];
  for(let z=-224;z<=66;z+=4.8)for(let x=-143;x<=143;x+=4.8)
    nearCandidates.push([x+(random()-.5)*3.5,z+(random()-.5)*3.5]);
  for(let z=-490;z<=320;z+=13)for(let x=-408;x<=408;x+=13) {
    if(Math.abs(x)<=145&&z>=-225&&z<=66)continue;
    if(Math.hypot(x,z)>440)continue;
    farCandidates.push([x+(random()-.5)*9,z+(random()-.5)*9]);
  }
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}
  shuffle(nearCandidates);shuffle(farCandidates);
  // Give the narrow main-road verge priority before filling other lawns.
  for (let x=-135;x<=135;x+=5.5) {
    const xx=x+(random()-.5)*1.8;
    const z=-25.5+(random()-.5)*.15;
    const isTree=random()<.27;
    if (!plant(xx,z,isTree?.55+random()*.08:.55+random()*.07,isTree,true))
      plant(xx,z,.55+random()*.06,false,true);
  }
  for(const [x,z] of nearCandidates) {
    if(nearCount>=340)break;
    const isTree=random()<.30;
    if(!plant(x,z,isTree?.67+random()*.43:.78+random()*.42,isTree,true)&&isTree)
      plant(x,z,.72+random()*.30,false,true);
  }
  for(const [x,z] of farCandidates) {
    if(farCount>=170)break;
    const isTree=random()<.70;
    plant(x,z,isTree?1.0+random()*.55:.65+random()*.38,isTree,false);
  }
  // Instance all additional vegetation by geometry/material, rather than adding
  // hundreds of separate draw calls. Nearby plants cast shadows; far ones don't.
  for(const {geo,mat,near,receive,matrices} of batches.values()) {
    const mesh=new THREE.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
    mesh.castShadow=near;mesh.receiveShadow=receive;mesh.computeBoundingSphere();
    v17Outskirts.add(mesh);
  }
  console.log(`V32 landscaping: ${nearCount} near and ${farCount} distant additional plants.`);
}

function v17BuildOutskirts(level) {
  v17ClearOutskirts();

  v17CreateRoadNetwork();
  v17CreateSkyline(level);
  v32Landscape(level);

  v17UpdateAtmosphere(level);
}

// ============================================================
// CONNECT V17 TO THE EXISTING GAME
// ============================================================

const v17OriginalCreateCity = createCity;
const v17OriginalMakeBin = makeBin;

createCity = function(level) {
  v17OriginalCreateCity(level);

  v17BuildOutskirts(level);
  batchStaticCity();
};

makeBin = function() {
  v17OriginalMakeBin();

  v17RecolorTrashCan();
};

// ============================================================
// APPLY V17 TO THE CURRENT START SCREEN
// ============================================================

v17BuildOutskirts(floor);
v17RecolorTrashCan();

console.log(
  'GUM SPIT V17 loaded: extended city, connected streets, red accents and updated grass.'
);

// V22: distant mountain tunnel portals aligned with major streets.
const tunnelGroup = new THREE.Group();
scene.add(tunnelGroup);
const tunnelRay = new THREE.Raycaster();
mountainGroup.updateMatrixWorld(true);
const tunnelMat = color => new THREE.MeshBasicMaterial({color, fog:false, toneMapped:false, side:THREE.DoubleSide});
const tunnelTrim = tunnelMat('#a9bfae');
const tunnelIvory = tunnelMat('#fffdf1');
const tunnelDark = tunnelMat('#174b45');
const tunnelRoad = tunnelMat('#c8c6b7');
function tunnelArch(r, spring) {
  const s = new THREE.Shape();
  s.moveTo(-r,0); s.lineTo(r,0); s.lineTo(r,spring);
  s.absarc(0,spring,r,0,Math.PI,false); s.lineTo(-r,0);
  return s;
}
function tunnelRing(outer, inner, spring) {
  const s = tunnelArch(outer,spring);
  const h = new THREE.Path();
  h.moveTo(-inner,-.1); h.lineTo(-inner,spring);
  h.absarc(0,spring,inner,Math.PI,0,true);
  h.lineTo(inner,-.1); h.lineTo(-inner,-.1);
  // Use a closed arch ring above a shared ground line.
  const ring = new THREE.Shape();
  ring.moveTo(-outer,0); ring.lineTo(-outer,spring);
  ring.absarc(0,spring,outer,Math.PI,0,true);
  ring.lineTo(outer,0); ring.lineTo(inner,0); ring.lineTo(inner,spring);
  ring.absarc(0,spring,inner,0,Math.PI,false);
  ring.lineTo(-inner,0); ring.closePath();
  return ring;
}
function addMountainTunnel(x,z,dx,dz) {
  const dir = new THREE.Vector3(dx,0,dz);
  tunnelRay.set(new THREE.Vector3(x,18,z),dir);
  const hit = tunnelRay.intersectObjects(mountainGroup.children,false)[0];
  if (!hit) return;
  const end = hit.point.clone().addScaledVector(dir,-38);
  const g = new THREE.Group();
  g.position.set(end.x,.12,end.z);
  g.rotation.y = Math.atan2(-dx,-dz);
  tunnelGroup.add(g);
  function archMesh(shape,material,depth,zOffset) {
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16}),material);
    mesh.position.z=zOffset; g.add(mesh);
  }
  archMesh(tunnelArch(9.5,7),tunnelDark,.15,-.1);
  archMesh(tunnelRing(12,9.5,7),tunnelTrim,2,-1.9);
  archMesh(tunnelRing(11,9.5,7),tunnelIvory,.45,.2);
  const length = Math.hypot(end.x-x,end.z-z)+3;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13,length),tunnelRoad);
  road.rotation.x=-Math.PI/2;
  road.rotation.z=Math.atan2(dx,dz);
  road.position.set((x+end.x)/2,.09,(z+end.z)/2);
  tunnelGroup.add(road);
}
for (const x of [-96,0,96]) addMountainTunnel(x,-514,0,-1);
addMountainTunnel(0,344,0,1);
for (const side of [-1,1]) {
  for (const z of [-82,55]) addMountainTunnel(side*432,z,side,0);
}
// V37 HUD style overrides
{
  const hudStyle = document.createElement("style");
  hudStyle.textContent = `/* V37 — custom Wrigley's HUD icons */
#hud .stat b { color: #ee4145; }
#wind { display: flex; align-items: center; gap: 7px; }
#wind .wind-icon { width: 21px; height: 21px; object-fit: contain; display: block; }
#wind .wind-calm { width: 10px; height: 10px; border-radius: 50%; background: #ee4145; margin: 0 5.5px; flex-shrink: 0; }
#shots .piece { width: 31px; height: 23px; background: url('./Icons/Red%20Diagonal%20Rounded%20Tag.png') center / contain no-repeat; border: 0; border-radius: 0; transform: none; }
#shots .piece.used { opacity: .2; transform: none; }
@media(max-width:650px) { #shots .piece { width: 22px; height: 17px; } #wind .wind-icon { width: 16px; height: 16px; } #wind .wind-calm { width: 8px; height: 8px; margin: 0 4px; } }
`;
  document.head.appendChild(hudStyle);
}



// V44: reference-matched menu geometry; gameplay remains unchanged.
{
 const ns='http://www.w3.org/2000/svg';
 const result=document.querySelector('#resultScreen .panel');
 function badge(panel,view,d){
   const svg=document.createElementNS(ns,'svg'); svg.setAttribute('viewBox',view); svg.setAttribute('aria-hidden','true'); svg.classList.add('menu44badge');
   svg.innerHTML=`<path d="${d}" fill="#174b45" stroke="#174b45" stroke-width="12" transform="translate(4 9)"/><path d="${d}" fill="#d8e2c8" stroke="#174b45" stroke-width="9" stroke-linejoin="round"/>`; panel.prepend(svg); return svg;
 }
 document.title="Wrigley's Gum Drop";
 badge(result,'0 0 700 520','M 190 12 H 510 Q 550 12 550 52 V 62 Q 550 78 570 78 H 630 Q 690 78 690 138 V 245 Q 690 285 655 302 Q 650 305 650 320 V 370 Q 650 410 605 410 H 575 Q 550 410 550 435 V 465 Q 550 500 510 500 H 190 Q 150 500 150 465 V 435 Q 150 410 125 410 H 95 Q 50 410 50 370 V 320 Q 50 305 45 302 Q 10 285 10 245 V 138 Q 10 78 70 78 H 130 Q 150 78 150 62 V 52 Q 150 12 190 12 Z');
 const style=document.createElement('style');style.textContent=`
 #startScreen .panel,#resultScreen .panel{position:relative;isolation:isolate;background:transparent;border:0;box-shadow:none;padding:0;overflow:visible;container-type:inline-size;filter:none;}
 #startScreen .panel{width:min(580px,92vw,76dvh);aspect-ratio:900/1080;}
 #resultScreen .panel{width:min(570px,92vw,115dvh);aspect-ratio:700/520;}
 #startScreen .panel::before,#resultScreen .panel::before{content:none;}
 .menu44badge,.menu44logo{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;}
 .menu44badge{z-index:-1;}
 #startScreen h1{position:absolute;inset:0;margin:0;line-height:0;pointer-events:none;}
 #startScreen .difficulty{position:absolute;top:67.5%;left:6%;width:88%;max-width:none;margin:0;}
 #startScreen .difficultyTitle{color:#174b45;font-size:2.7cqw;letter-spacing:.15em;margin-bottom:3.1cqw;}
 #startScreen .difficultyChoices{gap:2.1cqw;}
 #startScreen .difficultyChoice span{min-height:0;height:10cqw;padding:1cqw .3cqw;gap:.6cqw;border:2px solid #174b45;border-radius:2.5cqw;}
 #startScreen .difficultyChoice strong{font-size:2.65cqw;} #startScreen .difficultyChoice small{font-size:2cqw;}
 #startScreen .difficultyChoice input:not(:checked)+span{background:#fffdf1;border-color:#174b45;} #startScreen .difficultyChoice input:not(:checked)+span strong{color:#184b45;} #startScreen .difficultyChoice input:not(:checked)+span small{color:#4a7567;}
 #startScreen .difficultyChoice input:checked+span{background:#ee4145;border-color:#174b45;box-shadow:2px 3px 0 #174b45;}
 #startScreen #startButton,#resultScreen #resultButton{position:absolute;left:50%;transform:translateX(-50%);margin:0;padding:0;background:#ee4145;color:#fffdf1;border:3px solid #174b45;border-radius:2.8cqw;box-shadow:1px 1px 0 #174b45,2px 2px 0 #174b45,3px 4px 0 #174b45;white-space:nowrap;}
 #startScreen #startButton{top:86%;width:52%;height:10cqw;font-size:3.4cqw;}
 #resultScreen .eyebrow{position:absolute;top:7%;left:20%;width:60%;margin:0;color:#174b45;font-size:3.5cqw;letter-spacing:.14em;}
 #resultScreen h2{position:absolute;top:22%;left:5%;width:90%;margin:0;color:#ee4145;font-size:12cqw;line-height:1;letter-spacing:-.045em;font-weight:900;white-space:nowrap;}
 #resultScreen p{position:absolute;top:48%;left:9%;width:82%;margin:0;color:#174b45;font-size:3.8cqw;line-height:1.25;font-weight:800;}
 #resultScreen #resultButton{top:75%;width:49%;height:12cqw;font-size:4.4cqw;}
 #startScreen #startButton:hover:not(:disabled),#resultScreen #resultButton:hover:not(:disabled){transform:translate(-50%,-2px);}
 `;document.head.append(style);
}

var adPlaneReady;

// V52: independent skyline advertising aircraft.
const adPlane = new THREE.Group();
scene.add(adPlane);
const planeRed = new THREE.MeshStandardMaterial({color:0xee4145,roughness:.85,flatShading:true});
const planeGlass = new THREE.MeshStandardMaterial({color:0x315e65,roughness:.35,flatShading:true});
const planeMetal = new THREE.MeshStandardMaterial({color:0x92a58f,flatShading:true});
const planeRubber = new THREE.MeshStandardMaterial({color:0x263c43,flatShading:true});
function planePart(geo,material,x,y,z,parent=adPlane){
 const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
}
// Nose points along +X; wings extend along Z.
const fuselage=planePart(new THREE.CylinderGeometry(.65,.32,4.7,8),planeRed,0,0,0);
fuselage.rotation.z=-Math.PI/2;
const nose=planePart(new THREE.CylinderGeometry(.36,.65,.75,8),planeRed,2.65,0,0);nose.rotation.z=-Math.PI/2;
const canopy=planePart(new THREE.IcosahedronGeometry(1,0),planeGlass,.35,.49,0);canopy.scale.set(1.05,.43,.56);
function planeWing(points,depth,material){
 const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false});const m=planePart(g,material,0,0,0);m.rotation.x=Math.PI/2;return m;
}
planeWing([[1.25,-.35],[.45,-4.1],[-.65,-4.1],[-.95,-.35],[-.95,.35],[-.65,4.1],[.45,4.1],[1.25,.35]],.18,planeRed);
planeWing([[-1.65,-.2],[-2.1,-1.65],[-2.85,-1.65],[-2.8,1.65],[-2.1,1.65],[-1.65,.2]],.12,planeRed);
const finShape=new THREE.Shape();finShape.moveTo(-1.65,.2);finShape.lineTo(-2.35,1.75);finShape.lineTo(-2.95,1.75);finShape.lineTo(-2.85,.2);finShape.closePath();
planePart(new THREE.ExtrudeGeometry(finShape,{depth:.13,bevelEnabled:false}),planeRed,0,0,-.065);
for(const z of [-1.15,1.15]){
 planePart(new THREE.BoxGeometry(.11,.55,.11),planeMetal,.5,-.51,z);
 const wheel=planePart(new THREE.CylinderGeometry(.25,.25,.19,10),planeRubber,.5,-.80,z);wheel.rotation.x=Math.PI/2;
}
const propeller=new THREE.Group();propeller.position.x=3.13;adPlane.add(propeller);
planePart(new THREE.BoxGeometry(.11,2.55,.18),planeMetal,0,0,0,propeller);
const hub=planePart(new THREE.CylinderGeometry(.24,.24,.25,8),planeMetal,0,0,0,propeller);hub.rotation.z=Math.PI/2;
// Canvas preserves the supplied logo's aspect ratio on the fabric.
const bannerCanvas=document.createElement('canvas');bannerCanvas.width=1536;bannerCanvas.height=384;
const bannerCtx=bannerCanvas.getContext('2d');bannerCtx.fillStyle='#fffef2';bannerCtx.fillRect(0,0,1536,384);
const bannerTex=new THREE.CanvasTexture(bannerCanvas);bannerTex.colorSpace=THREE.SRGBColorSpace;bannerTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const bannerLogo=new Image();
const startupBanner = new Promise(resolve => { bannerLogo.addEventListener("load",resolve,{once:true}); bannerLogo.addEventListener("error",resolve,{once:true}); });bannerLogo.onload=()=>{const s=Math.min(1320/bannerLogo.width,290/bannerLogo.height);const w=bannerLogo.width*s,h=bannerLogo.height*s;bannerCtx.drawImage(bannerLogo,(1536-w)/2,(384-h)/2,w,h);bannerTex.needsUpdate=true;};
bannerLogo.onerror=()=>{bannerCtx.fillStyle='#ee4145';bannerCtx.font='900 150px Arial';bannerCtx.textAlign='center';bannerCtx.textBaseline='middle';bannerCtx.fillText('WRIGLEY’S',768,192);bannerTex.needsUpdate=true;};
bannerLogo.src='./Icons/'+encodeURIComponent('Bold Red WRIGLEY’S Text.png');
const bannerGeo=new THREE.PlaneGeometry(16,4,40,10);
const banner=planePart(bannerGeo,new THREE.MeshBasicMaterial({map:bannerTex,side:THREE.DoubleSide,toneMapped:false,fog:false}),-15,0,0);
// Keep the advertising readable from either side of the orbit.
banner.material.side=THREE.FrontSide;
const bannerBackTex=bannerTex.clone();
bannerBackTex.repeat.x=-1; bannerBackTex.offset.x=1; bannerBackTex.needsUpdate=true;
const bannerBack=planePart(bannerGeo,new THREE.MeshBasicMaterial({map:bannerBackTex,side:THREE.BackSide,toneMapped:false,fog:false}),-15,0,0);
bannerLogo.addEventListener('load',()=>{bannerBackTex.needsUpdate=true;});
bannerLogo.addEventListener('error',()=>{bannerBackTex.needsUpdate=true;});
const bannerBase=bannerGeo.attributes.position.array.slice();
const towGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3,0,0),new THREE.Vector3(-7,2,0),new THREE.Vector3(-3,0,0),new THREE.Vector3(-7,-2,0)]);
adPlane.add(new THREE.LineSegments(towGeo,new THREE.LineBasicMaterial({color:0x4a7567})));
let planeTravel=0, planeBannerLastUpdate=-Infinity;
function updateAdPlane(dt){
 planeTravel+=dt;
 const t=planeTravel;
 const orbit = -t * .075 + Math.PI / 6;
 const rx = 108, rz = 46;
 adPlane.position.set(rx*Math.sin(orbit),Math.max(43,camera.position.y+14),-91-rz*Math.cos(orbit));
 const vx = -rx*Math.cos(orbit), vz = -rz*Math.sin(orbit);
 adPlane.rotation.y = -Math.atan2(vz,vx);
 adPlane.position.y+=Math.sin(t*.8)*.55;
 adPlane.rotation.z=Math.sin(t*.8)*.018;
 propeller.rotation.x+=dt*35;
 const a=bannerGeo.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=bannerBase[i*3],y=bannerBase[i*3+1],u=(8-x)/16;
  a.setXYZ(i,x,y+u*.13*Math.sin(x*.85+t*4),u*(.28*Math.sin(x*.9+t*5)+.12*Math.sin(y*1.8+t*3)));
 }
 a.needsUpdate=true;
}

adPlaneReady = true;

const v54Style=document.createElement("style");v54Style.textContent="#shots{width:max-content;max-width:none} #shots .pieces{flex-wrap:nowrap;max-width:none;justify-content:flex-end} #shots .piece{flex:0 0 auto}";document.head.appendChild(v54Style);

// V55: difficulty-based score penalties and automatic successful-floor progression.

// V56: automatic startup and independent aim assist.
const guideToggle = document.createElement('button');
guideToggle.id = 'guideToggle';
guideToggle.type = 'button';
const guideIcon = '<span class="hudAssetIcon hudGuideIcon" aria-hidden="true"></span>';
function renderGuideLabel(){guideToggle.innerHTML=guideIcon+'<span>AIM GUIDE: '+(aimGuideEnabled?'ON':'OFF')+'<span class="desktopKey"> [1]</span></span>';}
renderGuideLabel();
guideToggle.setAttribute('aria-pressed','false');
guideToggle.style.cssText = 'position:absolute;bottom:20px;left:20px;z-index:3;margin:0;padding:10px 13px;font-size:11px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;pointer-events:auto;';
$('hud').append(guideToggle);
function toggleGuide(){
 if(restartPending)return;
 aimGuideEnabled = !aimGuideEnabled;
 renderGuideLabel();
 guideToggle.setAttribute('aria-pressed',String(aimGuideEnabled));
 guideToggle.style.background = aimGuideEnabled?'#ee4145':'#fffdf1';
 guideToggle.style.color = aimGuideEnabled?'#fffdf1':'#174b45';
 updateAimStatus(); updateGuide();
}
guideToggle.addEventListener('click',toggleGuide);
document.addEventListener('keydown',e=>{if((e.code==='Digit1'||e.code==='Numpad1'||e.code==='KeyG')&&!e.repeat&&!scoreboardPaused&&state==='aiming'){toggleGuide();}});
const guideVisibility = new MutationObserver(()=>{guideToggle.hidden = $('crosshair').classList.contains('hidden');});
guideVisibility.observe($('crosshair'),{attributes:true,attributeFilter:['class']});
guideToggle.hidden=true;
// V62: cosmetic gum skins, independent of scoring and physics.
const gumSkins = [
 {name:'NORMAL', color:'#f3a0af', key:'3'},
 {name:'SPEARMINT', color:'#d8e4c9', key:'4'},
 {name:'DOUBLEMINT', color:'#fffef2', key:'5'},
 {name:'JUICY FRUIT', color:'#FFF380', key:'6'}
];
let selectedGumSkin = 0;
const skinUI = document.createElement('div');
skinUI.id='skinUI';
skinUI.hidden=true;
skinUI.style.cssText='position:absolute;bottom:20px;right:20px;z-index:4;pointer-events:auto;';
const skinButton=document.createElement('button');
skinButton.type='button'; skinButton.innerHTML='<span class="skinButtonTag" aria-hidden="true"></span><span>SKINS<span class="desktopKey"> [2]</span></span>';
skinButton.setAttribute('aria-expanded','false');
skinButton.style.cssText='display:flex;align-items:center;gap:7px;margin:0 0 0 auto;padding:10px 13px;font-size:11px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;pointer-events:auto;';
const skinMenu=document.createElement('div');
skinMenu.hidden=true; skinMenu.id='skinMenu';
skinButton.setAttribute('aria-controls','skinMenu');
skinMenu.style.cssText='position:absolute;right:0;bottom:48px;width:max-content;max-width:calc(100vw - 40px);padding:8px;background:#d8e2c8;border:2px solid #174b45;border-radius:12px;box-shadow:4px 5px 0 #174b45;';
const skinOptions=gumSkins.map((skin,i)=>{
 const b=document.createElement('button'); b.type='button';
 b.style.cssText='display:flex;align-items:center;gap:9px;width:100%;margin:0 0 5px;padding:9px;border:2px solid #174b45;border-radius:8px;box-shadow:none;font-size:11px;text-align:left;';
 const swatch=document.createElement('span'); swatch.style.cssText='width:31px;height:23px;flex:none;background:'+skin.color+';mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;-webkit-mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;';
 const iconWrap=document.createElement('span');iconWrap.style.cssText='display:flex;align-items:center;flex:none;filter:drop-shadow(0 0 1px #174b45) drop-shadow(0 1px 0 #174b45);';iconWrap.append(swatch);
 const name=document.createElement('span');name.textContent=skin.name;const shortcut=document.createElement('span');shortcut.className='desktopKey';shortcut.textContent=' ['+skin.key+']';name.append(shortcut);name.style.whiteSpace='nowrap';
 b.append(iconWrap,name); b.addEventListener('click',()=>selectGumSkin(i));skinMenu.append(b);return b;
});
let skinCloseTimer;
function setSkinMenu(open){
 clearTimeout(skinCloseTimer);
 skinMenu.hidden=!open;skinButton.setAttribute('aria-expanded',String(open));
 skinButton.style.background=open?'#ee4145':'#fffdf1';skinButton.style.color=open?'#fffdf1':'#174b45';
 if(open && document.pointerLockElement===renderer.domElement) document.exitPointerLock?.();
}
function selectGumSkin(i, preview=true){
 if(restartPending || scoreboardPaused)return;
 selectedGumSkin=i; M.gum.color.set(gumSkins[i].color);
 skinOptions.forEach((b,j)=>{b.style.background=j===i?'#174b45':'#fffdf1';b.style.color=j===i?'#fffdf1':'#174b45';b.setAttribute('aria-pressed',String(j===i));});
 if(preview){
   setSkinMenu(true);
   skinCloseTimer=setTimeout(()=>setSkinMenu(false),350);
 }else setSkinMenu(false);
}
skinButton.addEventListener('click',()=>setSkinMenu(skinMenu.hidden));
skinUI.append(skinMenu,skinButton);$('hud').append(skinUI);selectGumSkin(0,false);
const skinVisibility=new MutationObserver(()=>{skinUI.hidden=$('crosshair').classList.contains('hidden');if(skinUI.hidden)setSkinMenu(false);});
skinVisibility.observe($('crosshair'),{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{
 if(e.repeat||scoreboardPaused||restartPending||state!=='aiming'||charging)return;
 const key=e.code.replace(/^(Digit|Numpad)/,'');
 if(key==='2'){e.preventDefault();setSkinMenu(skinMenu.hidden);}
 else if(/^[3-6]$/.test(key)){e.preventDefault();selectGumSkin(Number(key)-3);}
 else if(e.code==='Escape')setSkinMenu(false);
});

const arcadeStyle=document.createElement('style');arcadeStyle.textContent=`
#comboMultiplier.truckCombo{font-size:clamp(28px,6vw,76px);}
:is(#resultScreen,#scoreboardScreen) .panel.arcadePanel{width:min(520px,92vw);max-height:92dvh;aspect-ratio:auto;overflow:auto;background:#d8e2c8;border:3px solid #174b45;border-radius:22px;box-shadow:3px 3px 0 #174b45,6px 7px 0 #174b45;padding:22px;color:#174b45;container-type:normal;}
:is(#resultScreen,#scoreboardScreen) .arcadePanel h2{position:static;width:auto;margin:8px 0 15px;font-size:clamp(34px,7vw,58px);color:#ee4145;letter-spacing:-2px;}
.arcadeEyebrow{font-size:12px;font-weight:900;letter-spacing:2px;}
.arcadeStats{display:flex;justify-content:space-around;background:#fffdf1;border:2px solid #174b45;border-radius:12px;padding:10px;margin-bottom:18px;font-size:11px;font-weight:900;}
.arcadeStats strong{display:block;color:#ee4145;font-size:30px;}
.arcadeTable{max-height:24dvh;overflow:auto;margin:8px 0 16px;}
.arcadeTable table{width:100%;border-collapse:collapse;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;}
.arcadeTable th,.arcadeTable td{padding:6px 4px;border-bottom:1px solid #92a58f;text-align:center;}
.arcadeTable th{font-size:10px;letter-spacing:1px;}
.arcadeTable tr:is(.arcadePendingScore,.arcadeNewScore) td{background:#ee4145!important;color:#fffdf1!important;}
.arcadeTable tr:is(.arcadePendingScore,.arcadeNewScore) svg :is(path,ellipse){fill:#fffdf1!important;}
#arcadeForm{display:grid;justify-items:center;gap:9px;font-size:12px;font-weight:900;letter-spacing:1px;}
#arcadeInitials{width:150px;background:#fffdf1;color:#ee4145;border:2px solid #174b45;border-radius:9px;text-align:center;font:900 32px 'DM Sans',sans-serif;letter-spacing:8px;padding:7px 0 7px 8px;text-transform:uppercase;}
.arcadePointsShort{font-size:12px;font-weight:700;letter-spacing:0;color:#174b45;text-align:center;line-height:1.4;}
.arcadePointsShort[hidden]{display:none!important;}
#arcadeForm button{margin:4px 0 0;background:#ee4145;color:#fffdf1;border-color:#174b45;box-shadow:3px 4px 0 #174b45;font-size:15px;}
.arcadeNote{font-size:9px;letter-spacing:1px;margin-top:12px;color:#4a7567;font-weight:800;}
:is(#resultScreen,#scoreboardScreen) .arcadeResetScores{display:block;width:100%;box-sizing:border-box;margin:3px 0 5px!important;padding:10px 12px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;font:900 12px 'DM Sans',sans-serif;letter-spacing:1px;cursor:pointer;}
:is(#resultScreen,#scoreboardScreen) .arcadeResetScores:is(:hover,:active,:focus-visible){background:#ee4145;color:#fffdf1;outline:none;}
.arcadeResetRow td{padding:5px 5px 7px!important;border-bottom:0!important;}
.arcadeNote[hidden]{display:none!important;}

`;document.head.append(arcadeStyle);


// V66: pauseable scoreboard, restart control, and cleaner HUD.
const v66Style=document.createElement('style');
v66Style.textContent=`#hud #message,#hud #aimStatus{display:none!important} #guideToggle{bottom:64px!important} #scoreboardScreen .panel{max-height:92dvh;overflow:auto} #scoreboardScreen button{margin:10px 0 0} #scoreboardScreen .arcadePanel h2{font-weight:900;letter-spacing:0;transform:scaleX(1.06);font-size:clamp(30px,6.5vw,58px);margin:8px 0 20px} .pauseActions{display:grid;grid-template-columns:1fr 1fr;gap:12px} #scoreboardScreen .pauseActions button{font-size:clamp(11px,2.7vw,15px);padding:12px 6px;border-color:#174b45;box-shadow:3px 4px 0 #174b45} #pauseRestart{background:#fffdf1;color:#174b45} #resumeGame{background:#ee4145;color:#fffdf1} #comboPopup.pausedCombo{animation-play-state:paused!important}`;
document.head.append(v66Style);
const scoreScreen=document.createElement('div');scoreScreen.id='scoreboardScreen';scoreScreen.className='overlay hidden';scoreScreen.setAttribute('role','dialog');scoreScreen.setAttribute('aria-modal','true');scoreScreen.setAttribute('aria-label','Scoreboard');
scoreScreen.innerHTML=`<div class="panel arcadePanel"><h2>HIGH SCORES</h2><div class="arcadeStats"><div>CURRENT SCORE<strong id="pauseScore"></strong></div><div>CURRENT FLOOR<strong id="pauseFloor"></strong></div></div><div class="arcadeTable"><table><thead><tr><th>RANK</th><th>NAME</th><th>SCORE</th><th>FLOOR</th></tr></thead><tbody id="pauseRows"></tbody></table></div><div class="pauseActions"><button type="button" id="resumeGame">RESUME GAME</button><button type="button" id="pauseRestart">RESTART GAME</button></div><div class="arcadeNote" role="status" hidden></div></div>`;
$('game').append(scoreScreen);
bindArcadeReset(scoreScreen,()=>renderSharedRows($('pauseRows'),rankedScores()));
function activeRun(){return !startupPreparing && !['idle','intro','out'].includes(state);}
function makeHudButton(id,label){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.style.cssText=guideToggle.style.cssText;b.style.bottom='20px';$('hud').append(b);return b;}
const scoreButton=makeHudButton('scoreboardToggle','SCOREBOARD [ESC]');
scoreButton.innerHTML='<svg aria-hidden="true" width="19" height="17" viewBox="0 0 60 52"><path fill="#ee4145" d="M5 14 Q2 12 3 17 L7 39 Q8 47 30 47 Q52 47 53 39 L57 17 Q58 12 54 14 L41 21 L32 3 Q30 0 28 3 L19 21 Z"/><ellipse cx="30" cy="40" rx="23" ry="8" fill="#ee4145"/></svg><span>SCOREBOARD<span class="desktopKey"> [ESC]</span></span>';
const v77Style=document.createElement('style');v77Style.textContent=`
#guideToggle:not([hidden]){display:flex;align-items:center;justify-content:center;gap:7px;}
#scoreboardToggle{display:flex;align-items:center;justify-content:center;gap:7px;}
#scoreboardToggle[hidden]{display:none!important;}
#scoreboardToggle:focus,#scoreboardScreen .pauseActions button:focus{outline:none!important;box-shadow:3px 4px 0 #174b45!important;}
#scoreboardScreen .pauseActions button:not(.pauseSelected){background:#fffdf1;color:#174b45;}
#scoreboardScreen .pauseActions button.pauseSelected{background:#ee4145;color:#fffdf1;}
#scoreboardToggle:focus-visible{border-color:#174b45!important;}
.skinButtonTag{display:block;width:23px;height:16px;flex:none;background:#ee4145;mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;-webkit-mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;filter:drop-shadow(0 0 1px #174b45);}
#skinUI button[aria-expanded="true"] .skinButtonTag{background:#fffdf1;}
`;document.head.append(v77Style);
const pauseButtons=[$('resumeGame'),$('pauseRestart')];
let pauseSelection=0;
function selectPauseAction(i){pauseSelection=i;pauseButtons.forEach((b,j)=>b.classList.toggle('pauseSelected',i===j));pauseButtons[i].focus({preventScroll:true});}
pauseButtons.forEach((b,i)=>b.addEventListener('focus',()=>{pauseSelection=i;pauseButtons.forEach((x,j)=>x.classList.toggle('pauseSelected',i===j));}));
const restartButton=makeHudButton('restartToggle','');
restartButton.innerHTML='<span class="hudAssetIcon hudRestartIcon" aria-hidden="true"></span><span>RESTART<span class="desktopKey"> [9]</span></span>';
restartButton.style.cssText+=';left:auto;right:20px;bottom:auto;display:flex;align-items:center;gap:7px;';
function positionRestart(){const r=$('shots').getBoundingClientRect(),h=$('hud').getBoundingClientRect();restartButton.style.top=(r.bottom-h.top+12)+'px';restartButton.style.setProperty('--mobile-restart-top',(r.bottom-h.top+8)+'px');restartButton.style.right=(h.right-r.right)+'px';}
new ResizeObserver(positionRestart).observe($('shots'));addEventListener('resize',positionRestart);positionRestart();
function refreshRunControls(){const visible=activeRun();scoreButton.hidden=!visible;restartButton.style.display=visible?'flex':'none';}
function toggleScoreboard(){
 if(restartPending)return;
 if(scoreboardPaused){scoreboardPaused=false;scoreScreen.classList.add('hidden');$('comboPopup').classList.remove('pausedCombo');scoreButton.blur();return;}
 if(!activeRun())return;
 scoreboardPaused=true;charging=false;power=MIN_POWER;hud();setSkinMenu(false);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();
 $('comboPopup').classList.add('pausedCombo');$('pauseScore').textContent=score.toLocaleString();$('pauseFloor').textContent=floor;
 const rows=$('pauseRows');rows.replaceChildren();renderSharedRows(rows,rankedScores());
 if(!rows.children.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=4;td.textContent='NO SCORES YET';tr.append(td);rows.append(tr);}
 scoreScreen.classList.remove('hidden');selectPauseAction(0);refreshShared(rows,scoreScreen.querySelector('.arcadeNote'));
}
function restartRun(){
 if(restartPending||(!activeRun()&&!scoreboardPaused))return;
 restartPending=true;charging=false;power=MIN_POWER;hud();setSkinMenu(false);
 if(scoreboardPaused)selectPauseAction(1);
 restartButton.classList.add('hudKeyFlash');
 // Allow the red/white state to paint before resetting the city.
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
 restartPending=false;restartButton.classList.remove('hudKeyFlash');restartButton.blur();
 finishRestartRun();
 },300)));
}
function finishRestartRun(){if(!activeRun()&&!scoreboardPaused)return;scoreboardPaused=false;scoreScreen.classList.add('hidden');$('comboPopup').classList.remove('pausedCombo');setSkinMenu(false);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();runSeed=newRunSeed();floor=1;score=0;resetStreak();previousTarget=null;firstWalkPending=true;popupTime=0;$('popup').classList.remove('show');resetLevel();refreshRunControls();}
scoreButton.addEventListener('click',toggleScoreboard);$('resumeGame').addEventListener('click',toggleScoreboard);restartButton.addEventListener('click',restartRun);$('pauseRestart').addEventListener('click',restartRun);
document.addEventListener('keydown',e=>{if(e.repeat||e.target.matches?.('input,textarea,select'))return;if(restartPending){e.preventDefault();e.stopImmediatePropagation();return;}const key=e.code.replace(/^(Digit|Numpad)/,'');if(scoreboardPaused && e.code==='Enter' && e.target.matches?.('.arcadeResetScores'))return;if(scoreboardPaused && ['ArrowLeft','ArrowRight','Enter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Enter')pauseButtons[pauseSelection].click();else selectPauseAction(e.code==='ArrowLeft'?0:1);return;}if(e.code==='Escape'){e.preventDefault();toggleScoreboard();}else if(key==='9'){e.preventDefault();restartRun();}},true);
refreshRunControls();

// V83: shared red/white hover, press and selected states for HUD controls.
const hudIconStyle = document.createElement('style');
hudIconStyle.textContent = `
.hudAssetIcon{display:block;width:17px;height:17px;flex:none;background:#ee4145;mask-position:center;mask-size:contain;mask-repeat:no-repeat;-webkit-mask-position:center;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;}
.hudGuideIcon{mask-image:url("./Icons/Bright%20Red%20Target%20Crosshair%20Icon.png");-webkit-mask-image:url("./Icons/Bright%20Red%20Target%20Crosshair%20Icon.png");}
.hudRestartIcon{mask-image:url("./Icons/Red%20Circular%20Refresh%20Arrow%20Icon.png");-webkit-mask-image:url("./Icons/Red%20Circular%20Refresh%20Arrow%20Icon.png");}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):is(:hover,:active,[aria-pressed="true"],[aria-expanded="true"],.hudKeyFlash){background:#ee4145!important;color:#fffdf1!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):is(:hover,:active,[aria-pressed="true"],[aria-expanded="true"],.hudKeyFlash) :is(.hudAssetIcon,.skinButtonTag){background:#fffdf1!important;}
#scoreboardToggle:is(:hover,:active,[aria-expanded="true"]) svg :is(path,ellipse){fill:#fffdf1!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):focus{outline:none!important;box-shadow:3px 4px 0 #174b45!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):focus-visible{outline:2px solid #174b45!important;outline-offset:3px;}
#skinUI > button .skinButtonTag{filter:none;}
`;
document.head.append(hudIconStyle);
scoreButton.setAttribute('aria-controls','scoreboardScreen');
scoreButton.setAttribute('aria-expanded','false');
new MutationObserver(()=>scoreButton.setAttribute('aria-expanded',String(!scoreScreen.classList.contains('hidden')))).observe(scoreScreen,{attributes:true,attributeFilter:['class']});
// V89: keep a single clean scoreboard border even after keyboard focus.
const v89Style=document.createElement('style');
v89Style.textContent=`#scoreboardToggle:is(:focus,:focus-visible){outline:none!important;outline-offset:0!important;border-color:#174b45!important;box-shadow:3px 4px 0 #174b45!important;} #scoreboardToggle:focus-visible:not(:hover):not([aria-expanded="true"]){text-decoration:underline;text-underline-offset:3px;}`;
document.head.append(v89Style);

// V85: smaller centered Wrigley's wordmark in the gameplay HUD.
const gameplayLogo = document.createElement('img');
gameplayLogo.id = 'gameplayBrandLogo';
gameplayLogo.alt = "Wrigley's";
gameplayLogo.draggable = false;
gameplayLogo.src = './Icons/' + encodeURIComponent('Bold Red WRIGLEY’S Text.png');
gameplayLogo.addEventListener('error', () => {
  if (!gameplayLogo.dataset.retried) {
    gameplayLogo.dataset.retried = '1';
    gameplayLogo.src = './Icons/' + encodeURIComponent("Bold Red WRIGLEY'S Text.png");
  } else gameplayLogo.hidden = true;
});
const gameplayLogoStyle = document.createElement('style');
gameplayLogoStyle.textContent = `
#gameplayBrandLogo {
  position:absolute; top:18px; left:50%; transform:translateX(-50%);
  width:clamp(75px,8vw,120px); height:auto; max-height:28px;
  object-fit:contain; pointer-events:none; user-select:none; z-index:2;
}
@media (max-width:800px) {
  #gameplayBrandLogo {top:88px; width:clamp(65px,12vw,95px); max-height:23px;}
}
`;
document.head.append(gameplayLogoStyle);
$('hud').append(gameplayLogo);


// V99: direct touch aiming, charging and shooting. No synthetic mouse shot.
const playCanvas = renderer.domElement;
playCanvas.style.touchAction = 'none';
function cancelTouchAim() {
  if (!touchAim) return;
  const id = touchAim.id;
  touchAim = null;
  ignoreMouseUntil = performance.now() + 800;
  if (playCanvas.hasPointerCapture(id)) playCanvas.releasePointerCapture(id);
  if (charging) { charging = false; power = MIN_POWER; hud(); updateAimStatus(); }
}
function touchCanAim() { return state === 'aiming' && !startupPreparing && !scoreboardPaused && !restartPending && skinMenu.hidden; }
playCanvas.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
  e.preventDefault();
  ignoreMouseUntil = performance.now() + 800;
  if (touchAim || !e.isPrimary) return;
  if (!skinMenu.hidden) { setSkinMenu(false); return; }
  if (!touchCanAim() || charging) return;
  touchAim = {id:e.pointerId, x:e.clientX, y:e.clientY};
  playCanvas.setPointerCapture(e.pointerId);
  startCharge();
}, {passive:false});
function moveTouchAim(e) {
  const dx=e.clientX-touchAim.x, dy=e.clientY-touchAim.y;
  touchAim.x=e.clientX; touchAim.y=e.clientY;
  const sensitivity=THREE.MathUtils.degToRad(camera.fov)/Math.max(240,playCanvas.clientHeight)*1.25;
  yaw=clamp(yaw-dx*sensitivity,-1.35,1.35);
  pitch=clamp(pitch-dy*sensitivity,-1.54,.35);
  angles();
}
playCanvas.addEventListener('pointermove', e => {
  if (touchAim?.id !== e.pointerId) return;
  e.preventDefault();
  if (!touchCanAim()) { cancelTouchAim(); return; }
  moveTouchAim(e);
}, {passive:false});
playCanvas.addEventListener('pointerup', e => {
  if (touchAim?.id !== e.pointerId) return;
  e.preventDefault();
  if (!touchCanAim()) { cancelTouchAim(); return; }
  moveTouchAim(e);
  touchAim=null;
  ignoreMouseUntil=performance.now()+800;
  if(playCanvas.hasPointerCapture(e.pointerId))playCanvas.releasePointerCapture(e.pointerId);
  releaseCharge();
}, {passive:false});
for (const event of ['pointercancel','lostpointercapture']) playCanvas.addEventListener(event,e=>{if(touchAim?.id===e.pointerId)cancelTouchAim();});
document.addEventListener('pointerdown',e=>{if(touchAim && e.target!==playCanvas)cancelTouchAim();},true);
addEventListener('blur',cancelTouchAim);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelTouchAim();});
playCanvas.addEventListener('contextmenu',e=>{if(mobileLayout||touchAim)e.preventDefault();});
const mobileStyle=document.createElement('style');
mobileStyle.textContent=`
.gumMobile {--safe-t:env(safe-area-inset-top,0px);--safe-b:env(safe-area-inset-bottom,0px);--safe-l:env(safe-area-inset-left,0px);--safe-r:env(safe-area-inset-right,0px);}
.gumMobile body{margin:0;overflow:hidden;overscroll-behavior:none;}
.gumMobile #game{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;}
.gumMobile #game canvas{display:block;touch-action:none;user-select:none;-webkit-user-select:none;}
.gumMobile #hud{position:absolute;inset:0;pointer-events:none;}
.gumMobile #hud .desktopKey{display:none;}
.gumMobile #hud :is(.stats,#shots,#powerHud,#popup,#comboPopup,#crosshair){pointer-events:none!important;}
.gumMobile #hud .stats{position:absolute!important;display:flex!important;top:calc(var(--safe-t) + 32px)!important;left:calc(var(--safe-l) + 9px)!important;right:auto!important;gap:5px!important;max-width:calc(100% - 18px);}
.gumMobile #hud .stat{box-sizing:border-box;min-width:0!important;width:auto!important;padding:6px 9px!important;font-size:10px!important;letter-spacing:.7px!important;border-radius:9px!important;box-shadow:2px 3px 0 #4a7567!important;}
.gumMobile #hud .stat b{font-size:19px!important;line-height:1.15!important;margin-top:2px!important;}
.gumMobile #wind{gap:4px!important;}.gumMobile #wind .wind-icon{width:14px!important;height:14px!important;}
.gumMobile #gameplayBrandLogo{top:calc(var(--safe-t) + 8px)!important;width:92px!important;max-height:20px!important;}
.gumMobile #shots{position:absolute!important;top:calc(var(--safe-t) + 91px)!important;right:calc(var(--safe-r) + 9px)!important;left:auto!important;width:max-content!important;max-width:calc(100% - var(--safe-l) - var(--safe-r) - 18px)!important;box-sizing:border-box;padding:5px 8px!important;font-size:10px!important;border-radius:9px!important;box-shadow:2px 3px 0 #4a7567!important;}
.gumMobile #shots .pieces{display:flex!important;gap:2px!important;flex-wrap:wrap!important;max-width:100%!important;justify-content:flex-end!important;}
.gumMobile #shots .piece{width:16px!important;height:13px!important;}
.gumMobile #hud :is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button){min-height:44px!important;padding:6px 9px!important;font-size:11px!important;line-height:1.1!important;gap:5px!important;touch-action:manipulation;pointer-events:auto;white-space:nowrap;}
.gumMobile #guideToggle{left:calc(var(--safe-l) + 9px)!important;bottom:calc(var(--safe-b) + 62px)!important;}
.gumMobile #scoreboardToggle{left:calc(var(--safe-l) + 9px)!important;bottom:calc(var(--safe-b) + 10px)!important;}
.gumMobile #restartToggle{top:auto!important;left:auto!important;right:calc(var(--safe-r) + 9px)!important;bottom:calc(var(--safe-b) + 62px)!important;}
.gumMobile #skinUI{right:calc(var(--safe-r) + 9px)!important;bottom:calc(var(--safe-b) + 10px)!important;}
.gumMobile #skinMenu{bottom:52px!important;max-width:calc(100vw - 24px)!important;max-height:calc(100dvh - 90px);overflow:auto;touch-action:pan-y;}
.gumMobile #skinMenu button{min-height:44px!important;touch-action:manipulation;}
.gumMobile #powerHud{position:absolute!important;box-sizing:border-box;left:50%!important;right:auto!important;bottom:calc(var(--safe-b) + 117px)!important;top:auto!important;transform:translateX(-50%)!important;width:min(330px,calc(100% - 24px))!important;min-width:0!important;max-width:none!important;padding:7px 10px!important;border-radius:10px!important;}
.gumMobile #powerHud .powerHeading{font-size:11px!important;}.gumMobile #powerHud .powerTrack{height:10px!important;}.gumMobile #aimHint{font-size:9px!important;line-height:1.2!important;margin-top:4px!important;letter-spacing:0!important;}
.gumMobile #crosshair{pointer-events:none;}.gumMobile #popup{max-width:90vw;font-size:clamp(16px,5vw,30px)!important;}.gumMobile #comboPopup{max-width:94vw;pointer-events:none;}.gumMobile #comboMultiplier{font-size:clamp(25px,8vw,55px)!important;}.gumMobile #comboLabel,.gumMobile #comboPoints,.gumMobile #comboStreak{font-size:clamp(11px,3.5vw,20px)!important;}
.gumMobile :is(#resultScreen,#scoreboardScreen,#errorScreen){box-sizing:border-box;padding:calc(var(--safe-t) + 8px) calc(var(--safe-r) + 8px) calc(var(--safe-b) + 8px) calc(var(--safe-l) + 8px)!important;overflow:auto;touch-action:pan-y;}
.gumMobile :is(#resultScreen,#scoreboardScreen) .panel.arcadePanel{box-sizing:border-box;width:min(520px,100%)!important;max-height:calc(100dvh - var(--safe-t) - var(--safe-b) - 20px)!important;padding:12px!important;border-radius:15px!important;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;}
.gumMobile :is(#resultScreen,#scoreboardScreen) .arcadePanel h2{font-size:clamp(26px,7vw,42px)!important;margin:4px 0 9px!important;transform:none!important;}
.gumMobile .arcadeStats{padding:6px!important;margin-bottom:8px!important;}.gumMobile .arcadeStats strong{font-size:23px!important;}
.gumMobile .arcadeTable{max-height:30dvh;overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;margin:6px 0 9px;}
.gumMobile .arcadeTable th,.gumMobile .arcadeTable td{padding:6px 2px!important;}.gumMobile .arcadeTable table{font-size:12px!important;}.gumMobile .arcadeTable th{font-size:9px!important;}
.gumMobile :is(#resultScreen,#scoreboardScreen) button{min-height:44px!important;touch-action:manipulation;}.gumMobile #arcadeInitials{font-size:26px!important;min-height:44px;box-sizing:border-box;}
.gumMobile #arcadeForm{gap:5px!important;}
.gumMobile #resultScreen.keyboardOpen{top:var(--keyboard-top,0px)!important;bottom:auto!important;height:var(--keyboard-height,100dvh)!important;}
.gumMobile #resultScreen.keyboardOpen .arcadePanel{max-height:calc(var(--keyboard-height,100dvh) - 20px)!important;}.gumMobile .arcadeEyebrow{font-size:10px!important;}
@media (orientation:landscape) and (min-width:570px){
.gumMobile #hud .stats{top:calc(var(--safe-t) + 8px)!important;}.gumMobile #shots{top:calc(var(--safe-t) + 8px)!important;max-width:35vw!important;}.gumMobile #gameplayBrandLogo{top:calc(var(--safe-t) + 10px)!important;}
.gumMobile #powerHud{bottom:calc(var(--safe-b) + 10px)!important;width:clamp(155px,36vw,330px)!important;}.gumMobile #aimHint{font-size:8px!important;}
.gumMobile .arcadeTable{max-height:27dvh;}.gumMobile #skinMenu{max-height:calc(100dvh - 80px);}
}
`;
mobileStyle.textContent += `
/* V100: compact phone-only HUD. Keep desktop controls unchanged. */
.gumMobile #gameplayBrandLogo{display:none!important;}
.gumMobile #hud .stats{top:calc(var(--safe-t) + 9px)!important;gap:3px!important;max-width:56%!important;}
.gumMobile #hud .stat{padding:5px 5px!important;font-size:9px!important;letter-spacing:0!important;}
.gumMobile #hud .stat b{font-size:clamp(12px,4vw,18px)!important;}
.gumMobile #shots{top:calc(var(--safe-t) + 9px)!important;max-width:calc(40% - var(--safe-r))!important;}
.gumMobile #hud :is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button){box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;justify-content:center!important;gap:0!important;}
.gumMobile #hud :is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button)>span:not(.hudAssetIcon):not(.skinButtonTag){display:none!important;}
.gumMobile #hud :is(.hudAssetIcon,.skinButtonTag){width:23px!important;height:23px!important;}
.gumMobile #scoreboardToggle>svg{width:24px!important;height:22px!important;}
.gumMobile #powerHud{bottom:calc(var(--safe-b) + 9px)!important;width:calc(100% - var(--safe-l) - var(--safe-r) - 24px)!important;max-width:420px!important;}
.gumMobile #guideToggle{bottom:calc(var(--safe-b) + var(--mobile-control-offset,85px))!important;left:calc(var(--safe-l) + 9px)!important;}
.gumMobile #scoreboardToggle{bottom:calc(var(--safe-b) + var(--mobile-control-offset,85px))!important;left:calc(var(--safe-l) + 61px)!important;}
.gumMobile #skinUI{bottom:calc(var(--safe-b) + var(--mobile-control-offset,85px))!important;right:calc(var(--safe-r) + 9px)!important;}
.gumMobile #restartToggle{bottom:auto!important;top:var(--mobile-restart-top,65px)!important;right:calc(var(--safe-r) + 9px)!important;}
@media (orientation:landscape) and (min-width:570px){
.gumMobile #powerHud{width:min(420px,55vw)!important;}
.gumMobile #guideToggle,.gumMobile #scoreboardToggle,.gumMobile #skinUI{bottom:calc(var(--safe-b) + var(--mobile-control-offset,85px))!important;}
}
`;
mobileStyle.textContent += `
/* V101: slightly larger mobile stats and swapped lower-left controls. */
.gumMobile #scoreboardToggle{left:calc(var(--safe-l) + 9px)!important;}
.gumMobile #guideToggle{left:calc(var(--safe-l) + 61px)!important;}
.gumMobile #hud .stats{gap:4px!important;max-width:60%!important;}
.gumMobile #hud .stat{padding:7px clamp(4px,1.5vw,8px)!important;font-size:10px!important;}
.gumMobile #hud .stat b{font-size:clamp(13px,4.5vw,20px)!important;}
.gumMobile #shots{padding:7px 9px!important;font-size:11px!important;max-width:calc(38% - var(--safe-r))!important;}
.gumMobile #shots .piece{width:18px!important;height:15px!important;}
@media (max-width:360px){
.gumMobile #hud .stat{padding:6px 4px!important;font-size:9px!important;}
.gumMobile #shots{padding:6px!important;}
.gumMobile #shots .piece{width:15px!important;height:13px!important;}
}
`;
mobileStyle.textContent += `
/* V102: clean, legible mobile feedback without offset duplicate lettering. */
.gumMobile #comboPopup{box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px)!important;text-align:center;}
.gumMobile :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup),
.gumMobile #popup span{font-family:Arial,Helvetica,sans-serif!important;font-style:normal!important;font-weight:900!important;letter-spacing:.015em!important;line-height:1.2!important;color:#ee4145!important;-webkit-text-fill-color:#ee4145!important;-webkit-text-stroke:0!important;text-shadow:0 1px 2px #174b45,0 0 4px #fffdf1!important;filter:none!important;overflow-wrap:normal;white-space:normal!important;}
.gumMobile :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup)::before,
.gumMobile :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup)::after{content:none!important;}
.gumMobile #comboMultiplier{font-size:clamp(24px,8vw,48px)!important;margin:3px 0!important;}
.gumMobile #comboLabel,.gumMobile #comboPoints{font-size:clamp(14px,4.2vw,22px)!important;}
.gumMobile #comboStreak{font-size:clamp(12px,3.4vw,18px)!important;margin-top:5px!important;}
.gumMobile #popup span{font-size:clamp(12px,3.4vw,18px)!important;}
`;
document.head.append(mobileStyle);
const mobilePowerObserver=new ResizeObserver(()=>{const r=$("powerHud").getBoundingClientRect(); if(r.height>0) $("hud").style.setProperty("--mobile-control-offset",(Math.ceil(r.height)+18)+"px");});
mobilePowerObserver.observe($("powerHud"));
for (const [button,label] of [[guideToggle,"Aim guide"],[scoreButton,"Scoreboard"],[restartButton,"Restart game"],[skinButton,"Skins"]]) button.setAttribute("aria-label",label);

function resizeMobileGame(){
  cancelTouchAim();
  mobileLayout=true;
  document.documentElement.classList.toggle('gumMobile',mobileLayout);
  positionRestart();
  const w=innerWidth,h=innerHeight;
  camera.aspect=w/h;
  // Widen the vertical field on portrait phones to preserve usable horizontal aim.
  camera.fov=mobileLayout&&w<h?Math.min(104,Math.max(74,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(52)/2)/(w/h))))):74;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobileLayout?1.25:1.5));
  renderer.setSize(w,h);
  updateAimStatus();
}
function updateMobileKeyboard(){
 const screen=$('resultScreen'), vv=window.visualViewport;
 const editing=mobileLayout&&vv&&document.activeElement?.id==='arcadeInitials';
 screen.classList.toggle('keyboardOpen',Boolean(editing));
 if(editing){screen.style.setProperty('--keyboard-height',vv.height+'px');screen.style.setProperty('--keyboard-top',vv.offsetTop+'px');}
}
window.visualViewport?.addEventListener('resize',updateMobileKeyboard);
window.visualViewport?.addEventListener('scroll',updateMobileKeyboard);
document.addEventListener('focusin',updateMobileKeyboard);
document.addEventListener('focusout',()=>requestAnimationFrame(updateMobileKeyboard));
addEventListener('resize',resizeMobileGame);
mobileMedia.addEventListener?.('change',resizeMobileGame);
resizeMobileGame();

const startupFrame = () => new Promise(resolve=>requestAnimationFrame(resolve));
async function launchV56(){
 const setProgress = n => { if (SHOW_LOADING_SCREEN) window.gumLoadingProgress?.(n); };
 setProgress(.12);
 $('hud').classList.remove('hidden');
 resetLevel();
 setProgress(.28);
 let ready=false;
 const logoReady = SHOW_LOADING_SCREEN ? (window.gumLoadingLogoReady || Promise.resolve()) : Promise.resolve();
 if (!SHOW_LOADING_SCREEN) renderer.render(scene,camera);
 Promise.allSettled([startupAds,introGifReady,startupBanner,logoReady,document.fonts?.ready]).then(()=>{ready=true;});
 while(!ready || texturePending>0){
   setProgress(Math.min(.92,.28+.64*textureFinished/Math.max(1,textureStarted)));
   await startupFrame();
 }
 // Render and compile the initial city before revealing the intro.
 if(renderer.compileAsync) await renderer.compileAsync(scene,camera); else renderer.compile(scene,camera);
 renderer.render(scene,camera);
 setProgress(1);
 if (SHOW_LOADING_SCREEN) await new Promise(resolve=>setTimeout(resolve,350));
 startupPreparing=false;
 $('loadingScreen')?.remove();
 showIntroGif();
}
launchV56().catch(e=>{console.error(e);$('loadingScreen')?.remove();$('errorText').textContent=e.message;$('errorScreen').classList.remove('hidden');});

} else {

// ============================================================
// GUM SPIT V1
// DENSE CITY + PROGRESSIVE BUILDING HEIGHTS
// WRIGLEY'S COLORS + VINTAGE ADVERTISEMENTS
// ============================================================

// V83: use the supplied brand icon for the browser tab.
const tabIcon = document.createElement('link');
tabIcon.rel = 'icon';
tabIcon.type = 'image/png';
tabIcon.href = './Icons/' + encodeURIComponent('Smiling Red Arrow House Icon.png');
document.querySelectorAll('link[rel~="icon"]').forEach(link => link.remove());
document.head.append(tabIcon);

const $ = id => document.getElementById(id);
// V92: set to true to restore the branded startup loading screen.
const SHOW_LOADING_SCREEN = true;
if (!SHOW_LOADING_SCREEN && $('loadingScreen')) {
  $('loadingScreen').style.setProperty('display', 'none', 'important');
} else if (SHOW_LOADING_SCREEN && $('loadingScreen')) {
  // V93: keep the original loading screen and improve its progress indicator.
  const loadingStyle = document.createElement('style');
  loadingStyle.textContent = `
    #loadingScreen #loadingTrack {left:50%;bottom:10%;transform:translateX(-50%);width:min(70vw,720px);height:clamp(10px,1.6vh,17px);box-sizing:border-box;background:transparent;border:2px solid #fffef2;border-radius:999px;padding:2px;overflow:hidden;}
    #loadingScreen #loadingFill {background:#fffef2;border-radius:999px;transition:width .25s ease-out;}
    #loadingPercent {position:absolute;bottom:calc(10% - 30px);left:50%;transform:translateX(-50%);color:#fffef2;font:800 13px 'DM Sans',Arial,sans-serif;letter-spacing:2px;font-variant-numeric:tabular-nums;}
  `;
  document.head.append(loadingStyle);
  const percent = document.createElement('div');
  percent.id = 'loadingPercent';
  percent.setAttribute('aria-hidden','true');
  const track = $('loadingTrack');
  percent.textContent = (track?.getAttribute('aria-valuenow') || '0') + '%';
  $('loadingScreen').append(percent);
  const originalProgress = window.gumLoadingProgress;
  window.gumLoadingProgress = n => {
    originalProgress?.(n);
    percent.textContent = (track?.getAttribute('aria-valuenow') || Math.round(n*100)) + '%';
  };
}

function powerupBonusPoints(currentFloor) {
  return currentFloor <= 5 ? 100 : currentFloor <= 10 ? 250 : currentFloor <= 15 ? 500 : 1000;
}
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;

const ease = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

// ============================================================
// SCENE
// ============================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color('#f2e8d2');
scene.fog = new THREE.Fog('#f2e8d2', 115, 245);

const camera = new THREE.PerspectiveCamera(
  74, innerWidth / innerHeight, .04, 1800
);

camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
let lastShadowUpdate = -Infinity;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

$('game').prepend(renderer.domElement);

scene.add(
  new THREE.HemisphereLight(
    0xfff8e8, 0x9ca88b, 2.2
  )
);

const sun = new THREE.DirectionalLight(
  0xffefd5, 3
);

sun.position.set(-45, 85, -30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);

Object.assign(sun.shadow.camera, {
  left: -100,
  right: 100,
  top: 100,
  bottom: -100,
  near: 1,
  far: 400
});

sun.shadow.bias = -.0002;
sun.shadow.normalBias = .04;
sun.shadow.radius = 3;

scene.add(sun);

// ============================================================
// MATERIALS
// ============================================================

const mat = (color, roughness = .9) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness
  });

const M = {
  grass: mat('#b3cea5'),
  grass2: mat('#b3cea5'),
  road: mat('#a6a395'),
  walk: mat('#dedbca'),
  curb: mat('#b7b9a9'),
  line: mat('#eee6d5'),
  cream: mat('#f4dfb9'),
  white: mat('#fff0d5'),
  sand: mat('#dcb18b'),
  peach: mat('#e9a77f'),
  coral: mat('#dc826b'),
  orange: mat('#d98c50'),
  red: mat('#c95f5b'),
  mint: mat('#a9cdb7'),
  teal: mat('#4d9c9a'),
  blue: mat('#6c99ae'),
  navy: mat('#405f73'),
  lavender: mat('#afa2bd'),
  brown: mat('#98725d'),
  dark: mat('#30454b'),
  glass: mat('#829f91', .35),
  lit: mat('#f5d99e'),
  leaf: mat('#5c9b63'),
  leaf2: mat('#85b96d'),
  leaf3: mat('#397b60'),
  wood: mat('#8d7657'),
  metal: mat('#788c89'),
  skin: mat('#e9b18c'),
  gum: mat('#f3a0af'),
  black: mat('#344147')
};

const shirts = [
  M.coral,
  M.blue,
  M.orange,
  M.leaf,
  M.lavender,
  M.cream
];

const world = new THREE.Group();
const city = new THREE.Group();
const balcony = new THREE.Group();
const bin = new THREE.Group();
const peopleGroup = new THREE.Group();
const hands = new THREE.Group();

scene.add(
  world,
  city,
  balcony,
  bin,
  peopleGroup,
  camera
);

camera.add(hands);

// ============================================================
// GEOMETRY HELPERS
// ============================================================

const geoCache = new Map();

function shape(w, h, d, r = .08) {
  r = Math.min(r, w * .45, h * .45, d * .45);

  const key = [w, h, d, r].join(',');

  if (!geoCache.has(key)) {
    geoCache.set(
      key,
      new RoundedBoxGeometry(w, h, d, 2, r)
    );
  }

  return geoCache.get(key);
}

function box(
  parent, w, h, d, m,
  x = 0, y = 0, z = 0, r = .08
) {
  const o = new THREE.Mesh(
    shape(w, h, d, r), m
  );

  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;

  parent.add(o);

  return o;
}

function cyl(
  parent, top, bottom, h, m,
  x = 0, y = 0, z = 0, n = 10
) {
  const o = new THREE.Mesh(
    new THREE.CylinderGeometry(
      top, bottom, h, n
    ),
    m
  );

  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;

  parent.add(o);

  return o;
}

function ball(
  parent, r, m,
  x = 0, y = 0, z = 0
) {
  const o = new THREE.Mesh(
    new THREE.IcosahedronGeometry(r, 1),
    m
  );

  o.position.set(x, y, z);
  o.castShadow = true;

  parent.add(o);

  return o;
}

// ============================================================
// RANDOM GENERATORS
// ============================================================

function rng(seed) {
  let n = seed >>> 0;

  return () => {
    n = (
      Math.imul(n, 1664525) + 1013904223
    ) >>> 0;

    return n / 4294967296;
  };
}

// V67: fresh procedural world seed for each complete run.
function newRunSeed() {
  return globalThis.crypto?.getRandomValues
    ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random() * 4294967296);
}
let runSeed = newRunSeed();
function worldRng(seed) { return rng((seed ^ runSeed) >>> 0); }

let rand = Math.random;
let colorRand = Math.random;
let adRand = Math.random;

const pick = a =>
  a[Math.floor(rand() * a.length)];

// ============================================================
// BUILDING HEIGHT SETTINGS
// ============================================================

// Change these values to adjust how quickly
// the surrounding city grows.

const SIDE_BUILDING_GROWTH = 6;
const FRONT_BUILDING_GROWTH = 2.4;
const DISTANT_BUILDING_GROWTH = 1.6;

// ============================================================
// WRIGLEY'S ADVERTISEMENT FILES
// ============================================================

const advertisementFiles = [
  "A Famous Flavor Vintage Gum Poster (1)",
  "Crisp Wrigley’s Royal Gum Poster",
  "Juicy Fruit Retro Ski Poster",
  "Juicy Fruit Sailboat Retro Poster",
  "Polka-Dot Hats and Doublemint Smiles",
  "Retro Spearmint Gum Advertisement",
  "Vintage Doublemint Advertisement",
  "Vintage Doublemint and Spearmint Mascots",
  "Vintage Doublemint Gum Advertisement (1)",
  "Vintage Doublemint Gum Advertisement (2)",
  "Vintage Doublemint Gum Advertisement",
  "Vintage Doublemint Gum Floral Poster",
  "Vintage Doublemint Gum Twins Advertisement",
  "Vintage Doublemint Winter Advertisement",
  "Vintage Juicy Fruit Advertisement (1)",
  "Vintage Juicy Fruit Advertisement",
  "Vintage Juicy Fruit Advertising Poster (1)",
  "Vintage Juicy Fruit Advertising Poster",
  "Vintage Juicy Fruit Beach Advertisement",
  "Vintage Juicy Fruit Candy Shop Advertisement",
  "Vintage Juicy Fruit Dance Advertisement",
  "Vintage Juicy Fruit Poolside Advertisement",
  "Vintage Juicy Fruit Snow Day Ad",
  "Vintage Juicy Fruit Tennis Advertisement",
  "Vintage Skiing Juicy Fruit Advertisement",
  "Vintage Spearmint Gum Wedding Poster",
  "Vintage Wrigley’s Double Mint Sign",
  "Vintage Wrigley’s Flavor Circus Poster",
  "Vintage Wrigley’s Gum Advertisement",
  "Vintage Wrigley’s Gum Art Deco Poster",
  "Vintage Wrigley’s Gum Poster",
  "Vintage Wrigley’s Gum Royal Advertisement (1)",
  "Vintage Wrigley’s Gum Sign Collection",
  "Vintage Wrigley’s Juicy Fruit Poster (2)",
  "Vintage Wrigley’s Nips Gum Sign",
  "Vintage Wrigley’s Spearmint Advertisement (2)",
  "Vintage Wrigley’s Spearmint Gum Advertisement (1)",
  "Vintage Wrigley’s Spearmint Gum Advertisement (2)",
  "Vintage Wrigley’s Spearmint Gum Advertisement",
  "Vintage Wrigley’s Spearmint Gum Poster",
  "Vintage Wrigley’s Spearmint Schoolhouse Advertisement",
  "Vintage Wrigley’s Spearmint Sign",
  "Vintage Wrigley’s Spearmint Time Poster",
  "Vintage Wrigley’s Storefront Singalong",
  "Wrigley’s Spearmint Leads the Way"
];

let texturePending = 0, textureStarted = 0, textureFinished = 0;
const textureLoader = new THREE.TextureLoader();
const originalTextureLoad = textureLoader.load.bind(textureLoader);
textureLoader.load = (url, onLoad, onProgress, onError) => {
  texturePending++; textureStarted++;
  const finish = callback => value => { try { callback?.(value); } finally { texturePending--; textureFinished++; } };
  return originalTextureLoad(url, finish(onLoad), onProgress, finish(onError));
};
const advertisementTextures = [];

let advertisementsReady = false;
let advertisementBag = [];

const advertisementGroup = new THREE.Group();

city.add(advertisementGroup);

function loadAdvertisement(name) {
  return new Promise(resolve => {

    const variants = [...new Set([
      name,
      name.replace(/’/g, "'"),
      name.replace(/'/g, "’")
    ])];

    function attempt(index) {
      if (index >= variants.length) {
        console.warn(
          'Advertisement not found:', name
        );

        resolve(null);
        return;
      }

      const url =
        './links/' +
        encodeURIComponent(
          variants[index] + '.png'
        );

      textureLoader.load(
        url,

        texture => {
          texture.colorSpace =
            THREE.SRGBColorSpace;

          texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy()
          );

          const image = texture.image;

          resolve({
            name,
            texture,
            aspect: image.width / image.height,

            material:
              new THREE.MeshBasicMaterial({
                map: texture,
                toneMapped: false,
                side: THREE.FrontSide
              })
          });
        },

        undefined,

        () => attempt(index + 1)
      );
    }

    attempt(0);
  });
}

async function preloadAdvertisements() {
  const results = await Promise.all(
    advertisementFiles.map(loadAdvertisement)
  );

  advertisementTextures.push(
    ...results.filter(Boolean)
  );

  advertisementsReady = true;

  console.log(
    'Loaded Wrigley’s advertisements:',
    advertisementTextures.length,
    '/',
    advertisementFiles.length
  );

  populateAdvertisements();
  pedestrianRoutesDirty = true;
}

function randomAdvertisement() {
  if (!advertisementTextures.length) {
    return null;
  }

  if (!advertisementBag.length) {
    advertisementBag = [
      ...advertisementTextures
    ];

    for (
      let i = advertisementBag.length - 1;
      i > 0;
      i--
    ) {
      const j = Math.floor(
        adRand() * (i + 1)
      );

      [
        advertisementBag[i],
        advertisementBag[j]
      ] = [
        advertisementBag[j],
        advertisementBag[i]
      ];
    }
  }

  return advertisementBag.pop();
}

const adFrameMaterial = mat('#30454b');
const adSupportMaterial = mat('#788c89');

function advertisementPanel(
  parent,
  ad,
  maxWidth,
  maxHeight,
  x,
  y,
  z,
  rotation = 0
) {
  if (!ad) return null;

  let width = maxWidth;
  let height = width / ad.aspect;

  if (height > maxHeight) {
    height = maxHeight;
    width = height * ad.aspect;
  }

  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.rotation.y = rotation;

  parent.add(group);

  box(
    group,
    width + .18,
    height + .18,
    .13,
    adFrameMaterial,
    0, 0, 0,
    .035
  );

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(
      width, height
    ),
    ad.material
  );

  poster.position.z = .076;

  group.add(poster);

  return {
    group,
    width,
    height
  };
}

function rooftopBillboard(b) {
  const { x, z, w, d, h } = b;

  const ad = randomAdvertisement();

  if (!ad) return;

  const maxWidth = Math.min(
    w * .92, 12
  );

  const maxHeight = 5;

  const panelHeight = Math.min(
    maxHeight,
    maxWidth / ad.aspect
  );

  const bottom = h + 1.65;
  const roofZ = z + d * .28;

  const panel = advertisementPanel(
    advertisementGroup,
    ad,
    maxWidth,
    maxHeight,
    x,
    bottom + panelHeight / 2,
    roofZ,
    0
  );

  if (!panel) return;

  for (const side of [-1, 1]) {
    box(
      advertisementGroup,
      .18,
      1.5,
      .18,
      adSupportMaterial,
      x + side * panel.width * .34,
      h + .95,
      roofZ - .12
    );
  }
}

// Clear facade windows under a poster, retaining original matrices for ad refreshes.
function wallAdvertisement(b) {
  const {x,z,w,d,h}=b;
  const ad=randomAdvertisement();
  if(!ad || !b.wallGroup)return;
  const side=b.nearPlayer?(x<0?1:-1):0;
  const maxW=side?Math.min(d*.65,11):Math.min(w-1.3,9.5);
  const maxH=side?Math.min(h*.4,5.5):Math.min(h*.5,5.5,h-3.8);
  const width=Math.min(maxW,maxH*ad.aspect), height=width/ad.aspect;
  const y=side?clamp(12+(floor-1)*6-2,4,h-3):Math.min(h-maxH/2-.25,Math.max(h*.58,3.35+maxH/2))+.38;
  const center=side?-d*.18:0;
  const g=b.wallGroup;
  const matrix=new THREE.Matrix4(), pos=new THREE.Vector3();
  for(const mesh of g.children){
    if(!mesh.userData.windowInstances)continue;
    mesh.geometry.computeBoundingBox();
    const bounds=mesh.geometry.boundingBox;
    const halfU=side?Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z)):Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x));
    const halfY=Math.max(Math.abs(bounds.min.y),Math.abs(bounds.max.y));
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);
      const onFace=side?side*pos.x>=w/2:pos.z>=d/2;
      if(!onFace||Math.abs((side?pos.z:pos.x)-center)>width/2+halfU+.12||Math.abs(pos.y-(y-g.position.y))>height/2+halfY+.18)continue;
      (mesh.userData.adHidden||(mesh.userData.adHidden=[])).push([i,matrix.clone()]);
      matrix.makeScale(0,0,0);mesh.setMatrixAt(i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  // A matching solid facade backing also conceals residual sill/trim details.
  const rotation=side* Math.PI/2;
  const backing=new THREE.Group();
  backing.position.set(side?x+side*(w/2+.29):x,y,side?z+center:z+d/2+.29);
  backing.rotation.y=rotation;advertisementGroup.add(backing);
  box(backing,width+.24,height+.24,.62,b.wallMaterial,0,0,0);
  advertisementPanel(advertisementGroup,ad,maxW,maxH,side?x+side*(w/2+.68):x,y,side?z+center:z+d/2+.68,rotation);
}

function streetBillboard(
  x, z, rotation = 0
) {
  const ad = randomAdvertisement();

  if (!ad) return;

  const panel = advertisementPanel(
    advertisementGroup,
    ad,
    4.4,
    2.4,
    x,
    3.2,
    z,
    rotation
  );

  if (!panel) return;

  for (const side of [-1, 1]) {
    box(
      panel.group,
      .13,
      2.8,
      .13,
      adSupportMaterial,
      side * panel.width * .35,
      -1.5,
      -.13
    );
  }
}

function clearAdvertisements() {
  for(const b of placedBuildings){
    if(!b.wallGroup)continue;
    for(const mesh of b.wallGroup.children){
      if(!mesh.userData.adHidden)continue;
      for(const [i,m] of mesh.userData.adHidden)mesh.setMatrixAt(i,m);
      mesh.instanceMatrix.needsUpdate=true;delete mesh.userData.adHidden;
    }
  }
  advertisementGroup.traverse(object => {
    if (
      object.isMesh &&
      object.geometry.type === 'PlaneGeometry'
    ) {
      object.geometry.dispose();
    }
  });

  advertisementGroup.clear();
}

function selectStorefrontSigns(level) {
  const rng=worldRng(51931+level*137);
  const candidates=placedBuildings.filter(b=>b.storefrontCandidate&&!b.nearPlayer&&!b.spawnBuilding&&b.z>-70&&Math.abs(b.x)<85).map(b=>({b,r:Math.abs(b.x)*.65+rng()*12})).sort((a,b)=>a.r-b.r);
  const chosen=[]; const limit=2+Math.floor(rng()*2);
  const availablePhraseIndices=[0,1,2,3,4];
  for(const {b} of candidates){
    if(chosen.length>=limit) break;
    if(chosen.some(o=>Math.abs(o.z-b.z)<Math.max(o.d,b.d)+3&&Math.abs(o.x-b.x)<(o.w+b.w)/2+5))continue;
    const phraseIndex=availablePhraseIndices.splice(Math.floor(rng()*availablePhraseIndices.length),1)[0];
    const paletteIndex=chosen.length%2;
    const {g,w,h,face}=b.storefrontCandidate;
    // V54: large, high-contrast stacked storefront advertisements.
    const storefrontSignText = [["WRIGLEY’S","GUM SOLD HERE"],["CHEW","WRIGLEY’S"],["FRESHEN UP","WITH WRIGLEY’S"],["WRIGLEY’S","SPEARMINT GUM"],["GET YOUR","WRIGLEY’S HERE"]];
    const adIndex=phraseIndex;
    const adWidth=w-.65, adHeight=Math.max(.8,Math.min(h-.65,5.65)-3.12);
    const adY=3.12+adHeight/2;
    const adKey='v69-fascia-'+adIndex+'-'+paletteIndex+'-'+Math.round(adWidth/adHeight*10);
    if(!signCache.has(adKey)){
      const c=document.createElement('canvas');c.width=1536;c.height=Math.round(1536*adHeight/adWidth);
      const ctx=c.getContext('2d'), H=c.height;
      ctx.fillStyle=paletteIndex%2?'#174b45':'#fffef2';ctx.fillRect(0,0,c.width,H);
      ctx.strokeStyle=paletteIndex%2?'#fffef2':'#174b45';ctx.lineWidth=9;ctx.strokeRect(14,14,c.width-28,H-28);
      ctx.fillStyle=paletteIndex%2?'#fffef2':'#ee4145';ctx.textAlign='center';ctx.textBaseline='middle';
      storefrontSignText[adIndex].forEach((line,i)=>{let size=H*.39;ctx.font=`900 ${size}px Arial`;while(ctx.measureText(line).width>c.width*.91){size*=.96;ctx.font=`900 ${size}px Arial`;}ctx.fillText(line,c.width/2,H*(i?.73:.27));});
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      signCache.set(adKey,new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide}));
    }
    box(g,adWidth+.08,adHeight+.08,.12,M.cream,0,adY,face+.24);
    const fascia=new THREE.Mesh(new THREE.PlaneGeometry(adWidth,adHeight),signCache.get(adKey));fascia.position.set(0,adY,face+.32);g.add(fascia);
    b.hasStorefrontSign=true; chosen.push(b);
  }
}

function populateAdvertisements() {
  if (!advertisementsReady) return;
  if (!advertisementTextures.length) return;

  clearAdvertisements();

  adRand = worldRng(
    71827 + floor * 9187
  );

  advertisementBag = [];

  // V81: reserve most advertisements for the first row across the street.
  // Use the run/floor RNG for both placement and artwork; never pin a poster
  // to the same central street slot simply because it is closest.
  const occupied = [];
  const front = [], other = [];
  const signs = placedBuildings.filter(b=>b.hasStorefrontSign);
  for (const b of placedBuildings) {
    if (b.spawnBuilding || b.hasStorefrontSign || !b.wallGroup) continue;
    if (Math.abs(b.x)>105 || b.z < -115 || b.z>22) continue;
    const isFront = !b.nearPlayer && Math.abs(b.z+58)<4;
    const c={x:b.x,z:b.z,b,priority:adRand()*100+Math.abs(b.x)*.25};
    (isFront?front:other).push(c);
  }
  const sort = list=>list.sort((a,b)=>a.priority-b.priority);
  sort(front); sort(other);
  const limit=8+Math.floor(adRand()*2);
  const frontGoal=5+Math.floor(adRand()*2);
  function fits(c){
    return !occupied.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<(c.b&&o.b?18:23)) &&
      !signs.some(b=>Math.abs(c.z-b.z)<14 && Math.abs(c.x-b.x)<((c.b?.w||4.4)+b.w)/2+3);
  }
  function place(c){
    if(!fits(c))return false;
    if(c.b) wallAdvertisement(c.b);
    else streetBillboard(c.x,c.z,(adRand()-.5)*.2);
    occupied.push(c); return true;
  }
  for(const c of front){if(occupied.length>=frontGoal)break;place(c);}
  // Fill remaining slots with nearby facades, with occasional street posters.
  // Street posters no longer automatically occupy the two closest positions.
  const street=[];
  for(const x of [-48,-23,23,48])street.push({x,z:-23,priority:adRand()*100+35});
  for(const x of [-35,35])street.push({x,z:-45,priority:adRand()*100+35});
  let streetCount=0;
  for(const c of sort([...other,...street])){
    if(occupied.length>=limit)break;
    if(!c.b&&streetCount>=2)continue;
    if(place(c)&&!c.b)streetCount++;
  }
  // If other locations are blocked, use any remaining well-spaced front facade.
  for(const c of front){if(occupied.length>=limit)break;place(c);}
}

// ============================================================
// WRIGLEY'S BUILDING COLORS
// ============================================================

const buildingPalette = [
  '#174b45',
  '#d8e2c8',
  '#4a7567',
  '#fffdf1',
  '#ee4145',
  '#90192a'
].map(color => ({
  wall: mat(color),

  trim: mat(
    new THREE.Color(color)
      .multiplyScalar(.75)
  )
}));

const placedBuildings = [];

function chooseBuildingColor(
  x, z, w, d, h, options = {}
) {
  const excluded = new Set(
    placedBuildings.filter(b =>
      Math.abs(x - b.x) -
        (w + b.w) / 2 < 4 &&

      Math.abs(z - b.z) -
        (d + b.d) / 2 < 4
    ).map(b => b.colorIndex)
  );

  const available = buildingPalette
    .map((_, i) => i)
    .filter(i => !excluded.has(i));

  if (!available.length) {
    throw new Error(
      'No available building color'
    );
  }

  const colorIndex = available[
    Math.floor(
      colorRand() * available.length
    )
  ];

  placedBuildings.push({
    x,
    z,
    w,
    d,
    h,
    colorIndex,
    ...options
  });

  return buildingPalette[colorIndex];
}

// ============================================================
// SHOP SIGNS
// ============================================================

function textTexture(
  t,
  bg = '#f6e9cf',
  fg = '#30454b'
) {
  const c = document.createElement('canvas');

  c.width = 512;
  c.height = 128;

  const a = c.getContext('2d');

  a.fillStyle = bg;
  a.fillRect(0, 0, 512, 128);

  a.fillStyle = fg;
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.font = '900 65px Arial';

  a.fillText(t, 256, 65, 485);

  const tex = new THREE.CanvasTexture(c);

  tex.colorSpace = THREE.SRGBColorSpace;

  return tex;
}

const signCache = new Map();

function sign(parent, t, w, x, y, z) {
  if (!signCache.has(t)) {
    signCache.set(
      t,
      new THREE.MeshBasicMaterial({
        map: textTexture(t),
        side: THREE.DoubleSide
      })
    );
  }

  const s = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w / 4),
    signCache.get(t)
  );

  s.position.set(x, y, z);

  parent.add(s);
}

// ============================================================
// TREES AND STREET DECORATIONS
// ============================================================

// V33: foliage families refined to match the preferred references.
const botanicalMaterials = ['#174b45','#4a7567','#668a70','#8ea987','#b3cea5']
  .map(c => new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));
const botanicalBark = new THREE.MeshStandardMaterial({color:'#786b50',roughness:1,flatShading:true});
const botanicalGeo = {
  ico: new THREE.IcosahedronGeometry(1,0),
  round: new THREE.IcosahedronGeometry(1,1),
  box: new THREE.BoxGeometry(1,1,1),
  cone: new THREE.CylinderGeometry(.035,1,1,7,1),
  tier: new THREE.CylinderGeometry(.44,1,1,7,1),
  trunk: new THREE.CylinderGeometry(.72,1,1,7,1)
};
const TREE_STYLE = {
  CHRISTMAS: 0,
  ROUND: 2,
  SPREADING: 3,
  EVERGREEN: 4
};
const SHRUB_STYLE = {
  FACETED: 0,
  HEDGE: 1,
  UPRIGHT: 2,
  MOUND: 3
};
const botanicalSites = [];
function botanicalRandom(x,z,salt=0) {
  return worldRng((Math.imul(Math.round(x*103),73856093)^Math.imul(Math.round(z*107),19349663)^salt)>>>0);
}
function botanicalPart(g,geometry,material,x,y,z,sx,sy,sz,angle=0) {
  const m=new THREE.Mesh(geometry,material);
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=angle;
  m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
function botanicalBranch(g,a,b,r) {
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
  const delta=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5);
  const m=botanicalPart(g,botanicalGeo.trunk,botanicalBark,mid.x,mid.y,mid.z,r,delta.length(),r);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
}
function pickTreeStyle(r,family='mixed') {
  return family === 'park' ? (r() < .58 ? TREE_STYLE.ROUND : TREE_STYLE.SPREADING) : TREE_STYLE.CHRISTMAS;
}
function pickShrubStyle(r,family='mixed') {
  if (family === 'lush') {
    return r() < .5 ? SHRUB_STYLE.MOUND : SHRUB_STYLE.FACETED;
  }
  if (family === 'planter') {
    return r() < .5 ? SHRUB_STYLE.FACETED : SHRUB_STYLE.UPRIGHT;
  }
  return Math.floor(r() * 4);
}
function botanicalTree(g,r,style) {
  const p=botanicalMaterials, q=botanicalGeo;
  const shade=1+Math.floor(r()*3), light=Math.min(4,shade+1), dark=Math.max(0,shade-1);
  const turn=r()*Math.PI*2;
  const leaf=(geo,c,x,y,z,sx,sy,sz,rot=turn)=>botanicalPart(g,geo,p[c],x,y,z,sx,sy,sz,rot);
  const trunk=(h,w=.16)=>botanicalPart(g,q.trunk,botanicalBark,0,h/2,0,w,h,w);
  if(style!==TREE_STYLE.ROUND && style!==TREE_STYLE.SPREADING) {
    trunk(3.05,.18);
    leaf(q.tier,dark,0,1.72,0,1.28,1.36,1.28);
    leaf(q.tier,shade,0,2.52,0,1.02,1.24,1.02,turn+.18);
    leaf(q.cone,light,0,3.34,0,.76,1.32,.76,turn+.10);
  } else if(style===TREE_STYLE.ROUND) {
    trunk(2.12,.19);
    leaf(q.round,shade,0,2.74,0,1.55,1.30,1.34);
    leaf(q.ico,light,-.62,2.96,.14,.82,.78,.77,turn+.32);
    leaf(q.ico,dark,.72,2.78,-.08,.72,.70,.68,turn-.22);
  } else if(style===TREE_STYLE.SPREADING) {
    trunk(1.85,.20);
    botanicalBranch(g,[0,1.18,0],[-1.02,2.56,.08],.12);
    botanicalBranch(g,[0,1.24,0],[1.00,2.74,.02],.125);
    leaf(q.ico,shade,-1.00,2.88,.04,1.02,.90,.92);
    leaf(q.round,light,.02,3.16,0,1.28,1.02,1.06);
    leaf(q.ico,dark,1.07,2.86,.06,.96,.82,.88,turn+.25);
  }
}
function botanicalShrub(g,r,style) {
  const q=botanicalGeo,p=botanicalMaterials;
  const c=1+Math.floor(r()*3),angle=r()*Math.PI*2;
  const leaf=(geo,color,x,y,z,sx,sy,sz,rot=angle)=>botanicalPart(g,geo,p[color],x,y,z,sx,sy,sz,rot);
  if(style===SHRUB_STYLE.FACETED) {
    leaf(q.ico,c,0,.54,0,1.02,.78,.86);
    leaf(q.ico,Math.max(0,c-1),-.52,.42,.10,.58,.52,.56,angle+.28);
    leaf(q.ico,Math.min(4,c+1),.52,.36,-.08,.54,.48,.50,angle-.35);
  } else if(style===SHRUB_STYLE.HEDGE) {
    leaf(q.box,c,0,.44,0,1.42,.74,.98,angle);
    leaf(q.box,Math.min(4,c+1),-.26,.82,.04,.98,.42,.74,angle+.1);
    leaf(q.box,Math.max(0,c-1),.34,.70,-.02,.84,.36,.62,angle-.08);
  } else if(style===SHRUB_STYLE.UPRIGHT) {
    leaf(q.round,c,-.28,.56,0,.54,.88,.53);
    leaf(q.ico,Math.min(4,c+1),.28,.46,.12,.44,.62,.43);
    leaf(q.ico,Math.max(0,c-1),.00,.82,-.06,.40,.44,.38,angle+.2);
  } else {
    leaf(q.round,c,0,.48,0,1.08,.64,.84);
    leaf(q.ico,Math.max(0,c-1),-.56,.34,.08,.54,.44,.48);
    leaf(q.ico,Math.min(4,c+1),.48,.30,-.04,.46,.38,.40,angle-.28);
  }
}
function lawnBush(g,r) {
  const q=botanicalGeo,p=botanicalMaterials;
  const shade=1+Math.floor(r()*3);
  const lobes=[[-.58,.43,.04,.78,.58,.67],[.53,.48,.02,.79,.66,.72],[0,.67,-.18,.91,.84,.82],[.05,.36,.55,.77,.47,.62]];
  for(let i=0;i<lobes.length;i++) {
    const [x,y,z,a,b,c]=lobes[i];
    botanicalPart(g,i===2?q.round:q.ico,p[Math.max(0,Math.min(4,shade+(i===2?1:i===0?-1:0)))],x,y,z,a,b,c,r()*6.28);
  }
  if(r()<.38) {
    const berryMaterials=botanicalBerryMaterials();
    for(let i=0;i<5;i++) {
      const a=r()*6.28, y=.65+r()*.48, radius=.78*Math.sqrt(Math.max(.15,1-((y-.67)/.84)**2));
      const size=.075+r()*.035;
      botanicalPart(g,q.ico,berryMaterials[i%2],Math.cos(a)*radius,y,Math.sin(a)*radius-.18,size,size,size,r()*6.28);
    }
  }
}
function botanicalBerryMaterials(){
  return botanicalBerryMaterials.cache ||= ['#ee4145','#90192a'].map(color=>new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));
}
function roadClear(x,z,r) {
  return !city.children.some(o=>{
    if(!o.isMesh||o.material!==M.road)return false;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    const b=o.geometry.boundingBox;
    return x+r>o.position.x+b.min.x&&x-r<o.position.x+b.max.x&&z+r>o.position.z+b.min.z&&z-r<o.position.z+b.max.z;
  });
}
function furnitureClear(x,z,r) {
  return roadClear(x,z,r)&&!botanicalSites.some(b=>Math.hypot(x-b.x,z-b.z)<r+b.r+.25)&&!placedBuildings.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
}
function botanicalSurface(x,z) {
  // Correct planted height on the pre-existing city sidewalks and park lawns.
  let y=-.1;
  for(const o of city.children) {
    if(!o.isMesh||![M.walk,M.grass2,M.grass].includes(o.material)) continue;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    const b=o.geometry.boundingBox;
    if(x>=o.position.x+b.min.x&&x<=o.position.x+b.max.x&&z>=o.position.z+b.min.z&&z<=o.position.z+b.max.z)
      y=Math.max(y,o.position.y+b.max.y);
  }
  return y;
}
function decorativePlanter(parent,x,y,z,{width=2.3,depth=1.15,height=.65,kind='shrub',count=3,scale=.42,register=false,footprint=1.4,salt=5303}={}) {
  const g = new THREE.Group();
  g.position.set(x,y,z);
  parent.add(g);
  box(g,width,height,depth,M.cream,0,height/2,0,.08);
  box(g,width-.24,.10,Math.max(.08,depth-.16),M.brown,0,height-.01,0,.04);
  const r=botanicalRandom(x,z,salt);
  for(let i=0;i<count;i++) {
    const child = new THREE.Group();
    const t = count === 1 ? 0 : i / (count - 1) - .5;
    child.position.set(
      count === 1 ? 0 : t * width * .52,
      height + .02,
      (r() - .5) * depth * .22
    );
    child.scale.setScalar(scale * (.88 + r() * .34));
    g.add(child);
    if (kind === 'evergreen') {
      botanicalTree(child,r,pickTreeStyle(r,'evergreen'));
    } else {
      botanicalShrub(child,r,pickShrubStyle(r,'planter'));
    }
  }
  if(floor>5){
    const world=g.getWorldPosition(new THREE.Vector3());
    const distance=Math.hypot(world.x,world.z+4.66,12+(floor-1)*6-world.y);
    const lod=sceneryLOD(distance);
    if(lod){
      const plants=g.children.filter(o=>o.isGroup);
      for(const child of plants){
        if(lod>=2 && kind!=='evergreen'){
          const leaves=child.children.filter(o=>o.isMesh);
          const main=leaves.reduce((a,b)=>!a||b.scale.lengthSq()>a.scale.lengthSq()?b:a,null);
          if(main){child.clear();botanicalPart(child,botanicalGeo.ico,main.material,0,.48,0,.95,.70,.78);}
        }else simplifyDistantPlant(child,kind==='evergreen',distance);
      }
      g.traverse(o=>{if(o.isMesh)o.castShadow=false;});
    }
  }
  if (register) botanicalSites.push({x,z,r:footprint});
  return g;
}
function windowPlanter(parent,x,y,z,width=.95,depth=.40) {
  decorativePlanter(parent,x,y,z,{
    width,
    depth,
    height:.20,
    kind:'shrub',
    count: width < .85 ? 1 : width < 1.35 ? 2 : 3,
    scale:.18,
    register:false,
    salt: 9803
  });
}
// V86: progressively reduce static prop geometry using balcony distance.
// The camera rotates in place during play, so select LOD once per floor.
function sceneryLOD(distance){return distance<38?0:distance<72?1:distance<125?2:3;}
function simplifyDistantPlant(g,isTree,distance){
  const lod=sceneryLOD(distance);if(!lod)return;
  const q=botanicalGeo;
  const leaves=g.children.filter(o=>o.isMesh&&botanicalMaterials.includes(o.material));
  if(!leaves.length)return;
  const main=leaves.reduce((a,b)=>a.scale.lengthSq()>b.scale.lengthSq()?a:b);
  const evergreen=leaves.some(o=>o.geometry===q.tier||o.geometry===q.cone);
  const bark=g.children.find(o=>o.isMesh&&o.material===botanicalBark);
  q.lowTier ||= new THREE.CylinderGeometry(.44,1,1,5,1);
  q.lowCone ||= new THREE.CylinderGeometry(.035,1,1,5,1);
  q.lowTrunk ||= new THREE.CylinderGeometry(.72,1,1,4,1);
  if(lod===3){
    g.clear();
    if(isTree){
      if(bark) {bark.geometry=q.lowTrunk;g.add(bark);}
      if(evergreen){
        botanicalPart(g,q.lowCone,main.material,0,2.32,0,1.28,2.85,1.28,main.rotation.y);
      }else{
        botanicalPart(g,q.ico,main.material,0,2.88,0,1.85,1.22,1.35,main.rotation.y);
      }
    }else{
      botanicalPart(g,q.ico,main.material,0,.56,0,1.42,.84,1.04,main.rotation.y);
    }
  }else{
    for(const o of [...g.children]){
      if(!o.isMesh)continue;
      if(!isTree&&!botanicalMaterials.includes(o.material)){g.remove(o);continue;}
      if(o.geometry===q.round)o.geometry=q.ico;
      if(o.material===botanicalBark){
        if(lod>=2&&o!==bark){g.remove(o);continue;}
        o.geometry=q.lowTrunk;
      }
      if(lod>=2&&o.geometry===q.tier)o.geometry=q.lowTier;
      if(lod>=2&&o.geometry===q.cone)o.geometry=q.lowCone;
    }
    if(!isTree&&lod>=2){
      // Preserve the broad bush silhouette without tiny individual lobes.
      const other=leaves.find(o=>o!==main);g.clear();
      botanicalPart(g,q.ico,main.material,0,.60,0,1.30,.83,1.02,main.rotation.y);
      if(other)botanicalPart(g,q.ico,other.material,-.65,.40,.12,.65,.52,.65);
    }
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;if(lod>=2)o.receiveShadow=false;}});
}
// Shared primitives keep distant street furniture inexpensive and batchable.
function sceneryBox(g,w,h,d,m,x,y,z){
  const o=new THREE.Mesh(botanicalGeo.box,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;
}
function sceneryCylinder(g,top,bottom,h,m,y,n=5){
  const key=`scenery:${top}:${bottom}:${n}`;
  if(!geoCache.has(key))geoCache.set(key,new THREE.CylinderGeometry(top,bottom,1,n));
  const o=new THREE.Mesh(geoCache.get(key),m);o.position.y=y;o.scale.y=h;g.add(o);return o;
}
function plantViewDistance(x,z,level){
  return Math.hypot(x,z+4.66,12+(level-1)*6);
}
function tree(x,z,size=1,family='mixed') {
  if(!furnitureClear(x,z,1.85*size))return;
  const r=botanicalRandom(x,z,1031),g=new THREE.Group();
  g.position.set(x,botanicalSurface(x,z),z);g.scale.setScalar(size);
  g.rotation.y=r()*Math.PI*2;city.add(g);
  botanicalTree(g,r,pickTreeStyle(r,family));
  if(floor>5)simplifyDistantPlant(g,true,plantViewDistance(x,z,floor));
  botanicalSites.push({x,z,r:1.8*size});
}
function shrub(x,z,size=.95,family='mixed') {
  if(!furnitureClear(x,z,1.9*size))return;
  const r=botanicalRandom(x,z,7103),g=new THREE.Group();
  g.position.set(x,botanicalSurface(x,z),z);g.scale.set(size*1.35,size*.9,size*1.35);city.add(g);
  lawnBush(g,r);
  if(floor>5)simplifyDistantPlant(g,false,plantViewDistance(x,z,floor));
  botanicalSites.push({x,z,r:1.65*size});
}
function planter(x,z,kind='shrub') {
  if(!furnitureClear(x,z,1.55))return;
  decorativePlanter(city,x,botanicalSurface(x,z),z,{
    kind,
    count: kind === 'evergreen' ? 2 : 4,
    scale: kind === 'evergreen' ? .30 : .44,
    register:true,
    footprint:1.55,
    salt: kind === 'evergreen' ? 6103 : 5303
  });
}

function bench(x,z,rot=0) {
  if(!furnitureClear(x,z,1.45))return;
  const g=new THREE.Group();g.position.set(x,botanicalSurface(x,z),z);g.rotation.y=rot;city.add(g);
  const lod=floor>5?sceneryLOD(plantViewDistance(x,z,floor)):0;
  if(lod){
    sceneryBox(g,2.35,.12,.66,M.wood,0,.65,0);
    sceneryBox(g,2.35,.56,.10,M.wood,0,1.06,.32);
    for(const a of [-.86,.86]){
      sceneryBox(g,.12,.65,.13,M.metal,a,.32,-.23);
      sceneryBox(g,.12,1.28,.13,M.metal,a,.64,.32);
      if(lod===1)sceneryBox(g,.15,.10,.63,M.metal,a,.98,.02);
    }
    botanicalSites.push({x,z,r:1.45});return;
  }
  for(let i=0;i<3;i++)box(g,2.35,.12,.20,M.wood,0,.65,-.23+i*.23);
  for(let i=0;i<3;i++)box(g,2.35,.17,.10,M.wood,0,.86+i*.20,.32);
  for(const a of [-.86,.86]) {
    box(g,.12,.65,.13,M.metal,a,.32,-.23);
    box(g,.12,1.28,.13,M.metal,a,.64,.32);
    box(g,.13,.10,.64,M.metal,a,.58,0);
    box(g,.12,.30,.12,M.metal,a,.81,-.22);
    box(g,.15,.10,.63,M.metal,a,.98,.02);
  }
  botanicalSites.push({x,z,r:1.45});
}
function lamp(x,z) {
  if(!furnitureClear(x,z,.65))return;
  const g=new THREE.Group();g.position.set(x,botanicalSurface(x,z),z);city.add(g);
  const metal=M.metal;
  const lod=floor>5?sceneryLOD(plantViewDistance(x,z,floor)):0;
  if(lod){
    const n=lod===1?6:4;
    sceneryCylinder(g,.14,.40,1.65,metal,.825,n);
    sceneryCylinder(g,.075,.095,2.58,metal,2.91,n);
    sceneryCylinder(g,.43,.23,.76,M.lit,4.60,n);
    sceneryCylinder(g,.035,.49,.38,metal,5.17,n);
    if(lod===1){
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        const bar=sceneryBox(g,.055,.80,.055,metal,Math.sin(a)*.33,4.60,Math.cos(a)*.33);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a)*.20,.76,Math.cos(a)*.20).normalize());
      }
    }
    botanicalSites.push({x,z,r:.65});return;
  }
  cyl(g,.32,.43,.25,metal,0,.125,0,8);
  cyl(g,.22,.32,.28,metal,0,.39,0,8);
  cyl(g,.13,.22,1.05,metal,0,1.05,0,8);
  cyl(g,.21,.21,.15,metal,0,1.62,0,8);
  cyl(g,.075,.095,2.35,metal,0,2.85,0,8);
  cyl(g,.24,.12,.22,metal,0,4.13,0,6);
  cyl(g,.43,.23,.76,M.lit,0,4.60,0,6);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    const bar=box(g,.055,.80,.055,metal,Math.sin(a)*.33,4.60,Math.cos(a)*.33);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a)*.20,.76,Math.cos(a)*.20).normalize());
  }
  cyl(g,.46,.46,.10,metal,0,5.03,0,6);
  cyl(g,.07,.49,.27,metal,0,5.20,0,6);
  cyl(g,0,.075,.20,metal,0,5.43,0,6);
  botanicalSites.push({x,z,r:.65});
}

// ============================================================
// BUILDING WINDOW INSTANCING
// Improves performance as buildings get taller.
// ============================================================

function addWindowInstances(
  parent,
  geometry,
  material,
  positions
) {
  if (!positions.length) return;

  const mesh = new THREE.InstancedMesh(
    geometry,
    material,
    positions.length
  );

  const dummy = new THREE.Object3D();

  positions.forEach((p, i) => {
    dummy.position.set(
      p[0], p[1], p[2]
    );

    dummy.updateMatrix();

    mesh.setMatrixAt(
      i,
      dummy.matrix
    );
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;

  mesh.userData.windowInstances = true;
  parent.add(mesh);
}

// ============================================================
// BUILDINGS
// ============================================================

function building(
  x, z, w, d, h, kind,
  options = {}
) {
  const g = new THREE.Group();

  g.position.set(x, .38, z);

  city.add(g);

  rand();
  rand();

  const { wall, trim } =
    chooseBuildingColor(
      x, z, w, d, h, options
    );

  const buildingRecord = placedBuildings[placedBuildings.length-1];
  buildingRecord.wallGroup = g;
  buildingRecord.wallMaterial = wall;
  box(
    g,
    w, h, d,
    wall,
    0, h / 2, 0,
    .17
  );

  box(
    g,
    w + .5, .42, d + .5,
    trim,
    0, h + .17, 0,
    .1
  );

  box(
    g,
    w + .15, .14, d + .15,
    M.cream,
    0, h - .4, 0
  );

  const floors = Math.max(
    1,
    Math.floor((h - 2.5) / 3.2)
  );

  const cols = Math.max(
    2,
    Math.floor((w - 2) / 2.55)
  );

  const sideCols = Math.max(
    2,
    Math.floor((d - 2) / 2.8)
  );

  const frontGlass = [];
  const frontLit = [];
  const frontSills = [];
  const frontBars = [];

  const sideGlass = [];
  const sideLit = [];
  const sideSills = [];

  // Windows grow with the building height.

  for (let f = 0; f < floors; f++) {
    const yy = 3.3 + f * 3.2;

    if (yy > h - 1.1) break;

    for (let j = 0; j < cols; j++) {
      const xx =
        -w / 2 + (j + .5) * w / cols;

      const list =
        rand() < .15
          ? frontLit
          : frontGlass;

      list.push([
        xx,
        yy,
        -d / 2 - .09
      ]);

      frontSills.push([
        xx,
        yy - .83,
        -d / 2 - .16
      ]);

      frontBars.push([
        xx,
        yy,
        -d / 2 - .17
      ]);

      // Additional rear-facing windows on
      // buildings beside the player.

      {
        if (!(f === 0 && (kind === "shop" || kind === "cafe"))) frontGlass.push([
          xx,
          yy,
          d / 2 + .09
        ]);

        frontSills.push([
          xx,
          yy - .83,
          d / 2 + .16
        ]);

        frontBars.push([
          xx,
          yy,
          d / 2 + .17
        ]);
      }
    }

    for (let j = 0; j < sideCols; j++) {
      const zz =
        -d / 2 +
        (j + .5) * d / sideCols;

      for (const side of [-1, 1]) {
        const list =
          rand() < .12
            ? sideLit
            : sideGlass;

        list.push([
          side * (w / 2 + .09),
          yy,
          zz
        ]);

        sideSills.push([
          side * (w / 2 + .18),
          yy - .83,
          zz
        ]);
      }
    }
  }

  addWindowInstances(
    g,
    shape(1.15, 1.55, .13, .035),
    M.glass,
    frontGlass
  );

  addWindowInstances(
    g,
    shape(1.15, 1.55, .13, .035),
    M.lit,
    frontLit
  );

  addWindowInstances(
    g,
    shape(1.4, .13, .31),
    M.cream,
    frontSills
  );

  addWindowInstances(
    g,
    shape(.07, 1.53, .15, .015),
    M.navy,
    frontBars
  );

  addWindowInstances(
    g,
    shape(.13, 1.55, 1.15, .035),
    M.glass,
    sideGlass
  );

  addWindowInstances(
    g,
    shape(.13, 1.55, 1.15, .035),
    M.lit,
    sideLit
  );

  addWindowInstances(
    g,
    shape(.3, .12, 1.38),
    M.cream,
    sideSills
  );

  // Place selected upper-floor boxes directly on existing sill tops.
  const sillRandom = botanicalRandom(x,z,7731);
  for (const [xx,yy,zz] of frontSills) {
    if (sillRandom() > .24) continue;
    // Avoid the central billboard area and keep the box inside the sill.
    if (Math.abs(xx) < Math.min(w-1.3,9.5)/2 && Math.abs(yy-h*.58)<4) continue;
    windowPlanter(g,xx,yy+.065,zz,.98,.26);
  }
  for (const [xx,yy,zz] of sideSills) {
    if (sillRandom() > .16) continue;
    const holder = new THREE.Group();
    holder.position.set(xx,yy+.06,zz);
    holder.rotation.y=Math.PI/2;
    g.add(holder);
    windowPlanter(holder,0,0,0,.98,.26);
  }

  // Ground-floor shops and cafes.

  if (
    kind === 'shop' ||
    kind === 'cafe'
  ) {
    box(
      g,
      w - .8, 2.35, .18,
      M.glass,
      0, 1.35, -d / 2 - .13
    );

    box(
      g,
      1.45, 2.3, .22,
      M.navy,
      0, 1.25, -d / 2 - .25
    );

    box(
      g,
      w + .4, .18, 2.2,
      M.cream,
      0, 3.05, -d / 2 - 1.1
    );

    const n = Math.max(
      5,
      Math.round(w / 1.1)
    );

    for (let i = 0; i < n; i += 2) {
      box(
        g,
        w / n, .2, 2.23,
        trim,
        -w / 2 + (i + .5) * w / n,
        3.08,
        -d / 2 - 1.1
      );
    }

    box(
      g,
      w - .8, .75, .17,
      trim,
      0, 4.1, -d / 2 - .17
    );

    sign(
      g,
      kind === 'cafe'
        ? 'CAFE'
        : pick([
          'MARKET',
          'BAKERY',
          'SHOP',
          'DINER'
        ]),
      Math.min(w - 1, 7),
      0,
      4.1,
      -d / 2 - .28
    );

    if (kind === 'cafe') {
      for (const a of [-w * .27, w * .27]) {
        cyl(
          g,
          .62, .62, .09,
          M.cream,
          a, .9, -d / 2 - 2.3
        );

        cyl(
          g,
          .06, .07, .82,
          M.metal,
          a, .5, -d / 2 - 2.3
        );
      }
    }

  } else {
    box(
      g,
      1.7, 2.5, .16,
      M.navy,
      0, 1.25, -d / 2 - .16
    );

    box(
      g,
      2.3, .17, .5,
      M.cream,
      0, 2.55, -d / 2 - .3
    );

    if (kind === 'apartment') {
      for (let f = 1; f < floors; f += 2) {
        const yy = 3.3 + f * 3.2;

        box(
          g,
          3, .13, 1,
          M.cream,
          -w * .22,
          yy - .95,
          -d / 2 - .65
        );

        box(
          g,
          3, .08, .08,
          M.metal,
          -w * .22,
          yy + .05,
          -d / 2 - 1.08
        );

        for (const a of [-1.2, 0, 1.2]) {
          cyl(
            g,
            .035, .035, .95,
            M.metal,
            -w * .22 + a,
            yy - .45,
            -d / 2 - 1.08
          );
        }
      }
    }
  }

  // Player-facing street facade (+Z). Preserve the original opposite facade.
  const face = d / 2;
  const storefront = kind === 'shop' || kind === 'cafe';
  const doorWidth = storefront ? 1.5 : 1.65;
  const doorMat = M.navy;
  box(g, doorWidth + .25, 2.65, .16, M.cream, 0, 1.33, face + .10);
  box(g, doorWidth, 2.42, .17, doorMat, 0, 1.22, face + .20);
  box(g, doorWidth - .28, 1.25, .06, M.glass, 0, 1.68, face + .30);
  box(g, .08, .24, .09, M.metal, doorWidth * .34, 1.08, face + .33);
  if (storefront) {
    const pane = (w - doorWidth - 1.2) / 2;
    for (const side of [-1, 1]) {
      const px = side * (doorWidth / 2 + .22 + pane / 2);
      box(g, pane + .12, 2.15, .15, M.cream, px, 1.28, face + .11);
      box(g, pane - .12, 1.88, .16, M.glass, px, 1.28, face + .21);
      box(g, .08, 1.88, .08, trim, px, 1.28, face + .31);
      // Street-level pots remain on the ground.
    }
    const record=placedBuildings[placedBuildings.length-1];
    if(record) record.storefrontCandidate={g,w,h,face};
    // The opposite facade already has its own shop sign.
    const aw = w - .35, stripes = Math.max(6, Math.round(aw / .8));
    for (let i = 0; i < stripes; i++) {
      const px = -aw / 2 + (i + .5) * aw / stripes;
      const cloth = i % 2 ? trim : M.white;
      const canopy = box(g, aw / stripes + .015, .12, 1.65, cloth, px, 2.91, face + .82, .015);
      canopy.rotation.x = .17;
      box(g, aw / stripes + .015, .22, .09, cloth, px, 2.67, face + 1.63, .015);
    }
    decorativePlanter(g, -w * .30, 0, face + .48, {
      width: .72,
      depth: .72,
      height: .46,
      kind: rand() < .25 ? 'evergreen' : 'shrub',
      count: 2,
      scale: .24,
      register: false,
      salt: 10021
    });
    decorativePlanter(g, w * .30, 0, face + .48, {
      width: .72,
      depth: .72,
      height: .46,
      kind: rand() < .25 ? 'evergreen' : 'shrub',
      count: 2,
      scale: .24,
      register: false,
      salt: 10039
    });
  } else {
    box(g, 2.35, .17, .65, M.cream, 0, 2.72, face + .32);
    for (const side of [-1, 1]) {
      const px = side * w * .29;
      box(g, 1.15, 1.45, .13, M.glass, px, 1.55, face + .10);
      box(g, 1.4, .12, .28, M.cream, px, .77, face + .16);
      if (rand() < .55) {
        windowPlanter(g, px, .83, face + .16, .92, .25);
      }
    }
    if (kind === 'apartment') {
      // Keep balconies outside the central billboard zone.
      const bw = Math.min(2.5, w * .25);
      for (let f = 1; f < floors; f += 2) {
        const yy = 3.3 + f * 3.2;
        if (yy + .3 > h) break;
        for (const side of [-1, 1]) {
          const px = side * (w / 2 - bw / 2 - .25);
          if (Math.abs(px) - bw / 2 < Math.min(w - 1.3, 9.5) / 2 + .15 && Math.abs(yy - h * .58) < 4) continue;
          box(g, bw, .14, .95, M.cream, px, yy - .95, face + .48);
          box(g, bw, .08, .08, M.metal, px, yy + .02, face + .92);
          for (const a of [-.43, 0, .43]) box(g, .065, .92, .065, M.metal, px + a * bw, yy - .46, face + .92);
        }
      }
    }
  }

  // Rooftop architectural details.

  if (h > 10) {
    box(
      g,
      2.5, .8, 2.2,
      M.cream,
      w * .18,
      h + .72,
      d * .15
    );

    cyl(
      g,
      .55, .55, .7,
      M.metal,
      -w * .2,
      h + .75,
      d * .12
    );
  }

  return g;
}

// ============================================================
// NEW BUILDINGS BESIDE THE PLAYER
// ============================================================

function createNeighborBuildings(level) {
  const growth =
    (level - 1) * SIDE_BUILDING_GROWTH;

  // Continuous sidewalk beneath both sides.

  box(
    city,
    300, .34, 26,
    M.walk,
    0, .17, 10
  );

  for (const side of [-1, 1]) {

    // The closest building on each side.
    // Front edges remain behind the balcony.

    building(
      side * 23.5,
      9,
      17,
      18,
      17 + growth + rand() * 5,
      'office',
      {
        nearPlayer: true,
        primaryNeighbor: true
      }
    );

    // Second building beside the player.

    building(
      side * 42,
      8,
      17,
      19,
      13 + growth + rand() * 8,
      'apartment',
      {
        nearPlayer: true
      }
    );

    // Additional buildings extending outward.

    building(
      side * 61,
      9,
      17,
      20,
      15 + growth + rand() * 7,
      'shop',
      {
        nearPlayer: true
      }
    );

    building(
      side * 80,
      10,
      17,
      18,
      12 + growth + rand() * 8,
      'office',
      {
        nearPlayer: true
      }
    );

    building(
      side * 100,
      10,
      18,
      19,
      17 + growth + rand() * 6,
      'apartment',
      {
        nearPlayer: true
      }
    );

    building(
      side * 121,
      10,
      19,
      20,
      11 + growth + rand() * 8,
      'office',
      {
        nearPlayer: true
      }
    );

    // Buildings behind the neighboring row.

    for (let i = 0; i < 4; i++) {
      building(
        side * (24 + i * 23),
        35,
        20,
        21,
        15 +
          growth * .8 +
          rand() * 12,
        'office',
        {
          nearPlayer: true
        }
      );
    }
  }

  // Street decorations around the new buildings.

  for (let x = -125; x <= 125; x += 13) {
    if (Math.abs(x) < 15) continue;

    const slot = Math.round((x + 125) / 13);
    if (slot % 4 === 2) {
      rand(); // facade pots replace free-standing sidewalk pots
    } else {
      tree(
        x,
        -3,
        .78 + rand() * .42,
        'evergreen'
      );
    }
  }

  for (let x=-130;x<=130;x+=12) {
    if(Math.abs(x)<16)continue;
    lamp(x, -8.6);
    if(Math.round((x+130)/12)%2===0)bench(x + 3, -8.6);
  }
}

// ============================================================
// PARKS
// ============================================================

function park(x, z, w, d, type) {
  box(
    city,
    w, .35, d,
    M.grass2,
    x, .34, z
  );

  const treeCount = type === 'plaza' ? 7 : 11;
  for (let i = 0; i < treeCount; i++) {
    const xx =
      x - w / 2 + 2 +
      rand() * (w - 4);

    const zz =
      z - d / 2 + 2 +
      rand() * (d - 4);

    if (
      type === 'plaza' &&
      Math.abs(xx - x) < 4.5 &&
      Math.abs(zz - z) < 4.5
    ) continue;

    tree(
      xx,
      zz,
      .78 + rand() * .72,
      'park'
    );
  }

  const shrubCount = type === 'plaza' ? 5 : 9;
  for (let i = 0; i < shrubCount; i++) {
    const xx = x - w / 2 + 1.6 + rand() * (w - 3.2);
    const zz = z - d / 2 + 1.6 + rand() * (d - 3.2);
    if (type === 'plaza' && Math.abs(xx - x) < 4.8 && Math.abs(zz - z) < 4.8) continue;
    shrub(xx, zz, .9 + rand() * .55, 'lush');
  }

  if (type === 'plaza') {
    box(
      city,
      6, 1, 6,
      M.cream,
      x, .85, z
    );

    box(
      city,
      4.7, .08, 4.7,
      M.teal,
      x, 1.4, z
    );

    cyl(
      city,
      .4, .65, 1.5,
      M.white,
      x, 2.1, z
    );

    ball(
      city,
      .5,
      M.blue,
      x, 3, z
    );
  } else {
    bench(x, z);
    planter(x + 3, z + 2);
    planter(x - 3.5, z - 2.4, 'evergreen');
  }
}

// ============================================================
// CARS
// ============================================================

const cars = [];
const carPaints = ['#174b45','#4a7567','#d8e2c8','#ee4145','#fffdf1','#90192a'].map(c=>mat(c,.65));
const carGlass = mat('#344e50',.35);
const carRubber = mat('#292e2e');
const carChrome = mat('#a5aaa0',.55);
const carLights = mat('#fff2bd');
const carTail = mat('#ee4145');
const trafficLength = 280;
const trafficGap = 2.4;

// A tapered, flat-shaded prism along the vehicle's X axis.
function carPrism(g, bottom, top, y0, y1, material) {
  const vertices = [...bottom.map(([x,z])=>[x,y0,z]),...top.map(([x,z])=>[x,y1,z])].flat();
  const indices = [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  const flat = geo.toNonIndexed(); geo.dispose(); flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat,material); mesh.castShadow=true; mesh.receiveShadow=true; g.add(mesh);
  return mesh;
}
function carQuad(g, points, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([points[0],points[1],points[2],points[0],points[2],points[3]].flat(),3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo,material); g.add(mesh); return mesh;
}
carGlass.side = THREE.DoubleSide;
// V88: eliminate clipping and self-shadow artifacts on all road vehicles.
function disableVehicleShadows(group) {
  group.traverse(object => {
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
}
function car(x,z,m,dir=1,powerup=null) {
  const g = new THREE.Group(); city.add(g);
  const randomType = Math.floor(rand()*3), randomPaint=carPaints[Math.floor(rand()*carPaints.length)];
  const type=powerup?2:randomType, paint=powerup?mat("#ee4145"):randomPaint;
  const truck=type===2, suv=type===0;
  const L=truck?4.8:suv?4.1:3.8, W=truck?2.05:1.85, half=L/2, w=W/2;
  const radius=powerup?.51:truck?.43:.38, axle=half-.85;
  const rect=(a,b,c)=>[[a,-c],[b,-c],[b,c],[a,c]];
  const part=(l,h,d,material,x=0,y=0,z=0)=>box(g,l,h,d,material,x,y,z,.005);
  carPrism(g,rect(-half+.12,half-.12,w-.06),rect(-half,half,w),.43,1.04,paint);
  const rear=truck?-.62:-half+.16, front=half-.88;
  const roofRear=truck?-.48:rear+.20, roofFront=front-(powerup?.12:suv?.20:.48), roofY=powerup?2.30:suv?2.20:truck?2.04:1.88;
  carPrism(g,rect(rear,front,w-.06),rect(roofRear,roofFront,w-.20),1.04,roofY,paint);
  // Windows sit on the actual sloping cabin surfaces.
  const low=1.13, high=roofY-.09;
  const t0=(low-1.04)/(roofY-1.04), t1=(high-1.04)/(roofY-1.04);
  const mix=(a,b,t)=>a+(b-a)*t;
  for(const end of [0,1]) {
    const a=end?front:rear,b=end?roofFront:roofRear, sign=end?1:-1;
    const x0=mix(a,b,t0)+sign*.015,x1=mix(a,b,t1)+sign*.015;
    const z0=mix(w-.06,w-.20,t0)-.08,z1=mix(w-.06,w-.20,t1)-.08;
    carQuad(g,[[x0,low,-z0],[x0,low,z0],[x1,high,z1],[x1,high,-z1]],carGlass);
  }
  for(const side of [-1,1]) {
    const z0=side*(mix(w-.06,w-.20,t0)+.014),z1=side*(mix(w-.06,w-.20,t1)+.014);
    const a0=mix(rear,roofRear,t0)+.09,b0=mix(front,roofFront,t0)-.09;
    const a1=mix(rear,roofRear,t1)+.09,b1=mix(front,roofFront,t1)-.09;
    const sections=truck?1:2;
    for(let i=0;i<sections;i++) {
      const u=i/sections+.025,v=(i+1)/sections-.025;
      carQuad(g,[[mix(a0,b0,u),low,z0],[mix(a0,b0,v),low,z0],[mix(a1,b1,v),high,z1],[mix(a1,b1,u),high,z1]],carGlass);
    }
    part(.23,.055,.035,carRubber,front-.65,.96,side*(w+.015));
    part(.23,.16,.20,paint,front-.08,1.19,side*(w+.09));
    if(truck) {
      part(half+rear,.27,.12,paint,(-half+rear)/2,1.17,side*(w-.06));
      if(!powerup)part(L-.16,.13,.025,M.white,0,.83,side*(w+.012));
    }
  }
  if(truck) {part(.13,.27,W,paint,-half+.065,1.17);part(half+rear,.045,W-.28,carRubber,(-half+rear)/2,1.065);}
  for(const end of [-1,1]) part(.16,.20,W+.06,carRubber,end*(half+.025),.49);
  part(.035,.18,W*.43,carRubber,half+.018,.79);
  for(const side of [-1,1]) {
    if(suv) {const lamp=cyl(g,.16,.16,.055,carLights,half+.035,.80,side*w*.68,10);lamp.rotation.z=Math.PI/2;}
    else part(.055,.18,.35,carLights,half+.025,.80,side*w*.68);
    part(.055,.19,.34,carTail,-half-.025,.82,side*w*.68);
  }
  const wheels=[];
  for(const xx of [-axle,axle]) for(const side of [-1,1]) {
    const pivot=new THREE.Group(); pivot.position.set(xx,radius,side*(w-.025));g.add(pivot);
    const tire=cyl(pivot,radius,radius,.25,carRubber,0,0,0,12);tire.rotation.x=Math.PI/2;
    if(powerup){const whitewall=cyl(pivot,radius*.78,radius*.78,.025,M.white,0,0,side*.135,16);whitewall.rotation.x=Math.PI/2;}
    const hub=cyl(pivot,radius*.57,radius*.57,.028,carChrome,0,0,side*.14,10);hub.rotation.x=Math.PI/2;
    wheels.push(pivot);
  }
  // Even initial spacing prevents overlap before the first animation frame.
  const laneIndex=cars.filter(c=>c.dir===dir).length;
  const count=dir===1?6:7;
  const u=(laneIndex+.5)*trafficLength/count;
  g.position.set(dir*(u-trafficLength/2),.10,z);
  g.rotation.y=dir<0?Math.PI:0;
  const cruise=2.6+rand()*1.95;
  const c={g,dir,u,length:L+.42,wheels,radius,cruise,speed:cruise};
  if(powerup){
    c.powerup=powerup;c.previousX=g.position.x;
    const wood=mat('#8c6245');
    for(const side of [-1,1]){
      for(const xx of [-2.15,-.85])part(.10,.48,.10,wood,xx,1.48,side*.91);
      for(const yy of [1.43,1.68])part(1.72,.14,.10,wood,-1.48,yy,side*.91);
      for(const xx of [-axle,axle]){
        const f=new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,.29,12,1,false,0,Math.PI),paint);
        f.rotation.x=Math.PI/2;f.rotation.y=Math.PI/2;f.position.set(xx,radius,side*w);g.add(f);
      }
    }
    const logoMat=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.08,depthWrite:false});
    const logos=[];
    for(const side of [-1,1]){const logo=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.34),logoMat);logo.position.set(-1.45,.82,side*(w+.025));logo.rotation.y=side===1?0:Math.PI;g.add(logo);logos.push(logo);}
    const loadLogo=(name,fallback)=>textureLoader.load('./Icons/'+encodeURIComponent(name),tex=>{tex.colorSpace=THREE.SRGBColorSpace;logoMat.map=tex;logoMat.needsUpdate=true;for(const logo of logos)logo.scale.y=Math.min(.34,1.65*tex.image.height/tex.image.width)/.34;},undefined,()=>{if(fallback)loadLogo(fallback);});
    loadLogo('Bold Cream WRIGLEY’S Logo Text (1).png',"Bold Cream WRIGLEY'S Logo Text (1).png");
    c.rim=new THREE.Group();c.rim.position.set(-1.5,1.88,0);g.add(c.rim);
    c.rimMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9});
    for(const side of [-1,1]){box(c.rim,1.55,.055,.055,c.rimMat,0,0,side*.82);box(c.rim,.055,.055,1.64,c.rimMat,side*.775,0,0);}
    c.glowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.65});
    box(g,1.55,.025,1.64,c.glowMat,-1.5,1.10,0);
    c.glowLight=new THREE.PointLight(0xee4145,4,3);c.glowLight.position.set(-1.5,1.45,0);g.add(c.glowLight);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const ctx=canvas.getContext('2d');ctx.font='900 176px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#fffef2';ctx.lineWidth=13;ctx.strokeText(powerup,256,128);ctx.fillStyle='#ee4145';ctx.fillText(powerup,256,128);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    c.label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false}));c.label.scale.set(3.5,1.75,1);c.label.position.set(-1.5,3.0,0);g.add(c.label);
  }
  if(!powerup && floor>5){
    const detail=new THREE.Group(); for(const child of [...g.children])detail.add(child);g.add(detail);
    const simple=new THREE.Group();g.add(simple);simple.visible=false;
    const slab=(a,b,d,material,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),material);o.position.set(x,y,z);simple.add(o);};
    slab(L,.62,W,paint,0,.74,0);
    carPrism(simple,rect(rear,front,w-.06),rect(roofRear,roofFront,w-.20),1.04,roofY,carGlass);
    slab(Math.max(.2,roofFront-roofRear),.09,W-.4,paint,(roofRear+roofFront)/2,roofY,0);
    for(const xx of [-axle,axle])for(const side of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.25,8),carRubber);wheel.rotation.x=Math.PI/2;wheel.position.set(xx,radius,side*w);simple.add(wheel);}
    simple.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
    Object.assign(c,{detail,simple,lowDetail:false});
  }
  disableVehicleShadows(g);
  cars.push(c);
}

// ============================================================
// V47: open-top municipal garbage truck, integrated with traffic.
function garbageTruck(z, dir) {
  const g = new THREE.Group(); city.add(g);
  const paint = mat('#92a58f'), inside = mat('#596b58');
  const L=7.1, W=2.45, w=W/2, radius=.53;
  const part=(l,h,d,m,x,y,z,r=.035)=>box(g,l,h,d,m,x,y,z,r);
  const rect=(a,b,c)=>[[a,-c],[b,-c],[b,c],[a,c]];
  part(6.85,.38,1.85,carRubber,0,.76,0);
  part(2.25,1.05,W,paint,2.28,1.35,0);
  carPrism(g,rect(1.15,3.39,w-.025),rect(1.25,3.02,w-.12),1.83,3.12,paint);
  carQuad(g,[[3.37,1.94,-1.04],[3.37,1.94,1.04],[3.05,3.02,1.04],[3.05,3.02,-1.04]],carGlass);
  for(const side of [-1,1]) {
    carQuad(g,[[1.42,1.95,side*1.22],[3.23,1.95,side*1.22],[2.93,2.98,side*1.13],[1.42,2.98,side*1.13]],carGlass);
    part(.28,.09,.04,carRubber,1.5,1.75,side*1.24);
    part(.23,.28,.24,carRubber,3.05,2.15,side*1.35);
    // Separate walls leave the hopper genuinely open from above.
    part(4.30,2.15,.16,paint,-1.05,2.05,side*1.12);
    part(4.35,.13,.24,paint,-1.05,3.17,side*1.12);
    part(3.9,.10,.08,paint,-1.05,1.30,side*1.23);
    part(.07,.23,.43,carLights,3.43,1.12,side*.83);
    part(.07,.22,.35,carTail,-3.53,1.02,side*.85);
  }
  part(4.25,.20,2.15,inside,-1.05,1.05,0);
  part(.18,2.15,2.25,paint,1.05,2.05,0);
  const tail=part(.20,2.27,2.25,paint,-3.24,2.05,0); tail.rotation.z=-.20;
  part(.20,.16,2.42,paint,-3.01,3.17,0);
  part(.22,.30,2.48,carRubber,3.45,.77,0);
  part(.22,.30,2.48,carRubber,-3.48,.77,0);
  part(.06,.32,1.28,carRubber,3.43,1.48,0);
  for(let i=0;i<3;i++)part(.07,.045,1.19,carChrome,3.47,1.38+i*.10,0);
  const logoTexture=textureLoader.load('./Icons/' + encodeURIComponent('Bold Cream WRIGLEY’S Logo Text (1).png'), tex => {
    const aspect=tex.image.width/tex.image.height;
    for(const logo of logos) logo.scale.y = Math.min(.85,3.35/aspect)/.85;
  }, undefined, () => { logoTexture.image = null; const fallback=textureLoader.load("./Icons/"+encodeURIComponent("Bold Cream WRIGLEY'S Logo Text (1).png"), tex=>{tex.colorSpace=THREE.SRGBColorSpace;logoMat.map=tex;logoMat.needsUpdate=true;for(const logo of logos)logo.scale.y=Math.min(.85,3.35*tex.image.height/tex.image.width)/.85;}); });
  const logos=[];
  logoTexture.colorSpace=THREE.SRGBColorSpace;
  const logoMat=new THREE.MeshBasicMaterial({map:logoTexture,transparent:true,alphaTest:.08,depthWrite:false,side:THREE.FrontSide});
  for(const side of [-1,1]) {
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(3.35,.85),logoMat);
    logo.position.set(-1.05,2.13,side*1.207); logo.rotation.y=side===1?0:Math.PI; g.add(logo); logos.push(logo);
  }
  const wheels=[];
  for(const x of [-2.35,-1.32,2.35])for(const side of [-1,1]) {
    const pivot=new THREE.Group();pivot.position.set(x,radius,side*1.10);g.add(pivot);
    const tire=cyl(pivot,radius,radius,.34,carRubber,0,0,0,12);tire.rotation.x=Math.PI/2;
    const hub=cyl(pivot,.29,.29,.035,carChrome,0,0,side*.185,10);hub.rotation.x=Math.PI/2;
    wheels.push(pivot);
  }
  const glowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide});
  const glowFloor=new THREE.Mesh(new THREE.PlaneGeometry(3.95,1.95),glowMat);
  glowFloor.rotation.x=-Math.PI/2; glowFloor.position.set(-1,1.16,0);g.add(glowFloor);
  // Soft red illumination on the inside walls of the hopper.
  const innerGlowMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide});
  for(const side of [-1,1]) {
    const wallGlow=new THREE.Mesh(new THREE.PlaneGeometry(3.85,1.72),innerGlowMat);
    wallGlow.position.set(-1.05,2.08,side*1.035);g.add(wallGlow);
  }
  const glowLight=new THREE.PointLight(0xee4145,7.0,4.5,2);glowLight.position.set(-1,2.15,0);g.add(glowLight);
  const rim=new THREE.Group();rim.position.set(-1,3.48,0);g.add(rim);
  const rimMat=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9,depthWrite:false});
  for(const side of [-1,1]) {
    partRim(4.12,.075,.075,0,side*1.04);
    partRim(.075,.075,2.08,side*2.06,0);
  }
  function partRim(w,h,d,x,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),rimMat);m.position.set(x,0,z);rim.add(m);}
  // Replace a regular car's lane slot, keeping the same traffic density.
  const laneIndex=cars.filter(c=>c.dir===dir).length;
  const count=dir===1?6:7;
  const u=(laneIndex+.5)*trafficLength/count;
  g.position.set(dir*(u-trafficLength/2),.10,z);g.rotation.y=dir<0?Math.PI:0;
  const cruise=3.35;
  disableVehicleShadows(g);
  cars.push({g,dir,u,length:L+.42,wheels,radius,cruise,speed:cruise,bonusTruck:true,rim,rimMat,glowMat,glowLight,previousX:g.position.x});
}

// FULL CITY GENERATION
// ============================================================

function createCity(level) {
  botanicalSites.length = 0;
  placedBuildings.length = 0;

  colorRand = worldRng(
    8719 + level * 7919
  );

  clearAdvertisements();

  city.traverse(object => {
    if (object.isInstancedMesh) {
      object.dispose();
    }
  });

  city.clear();

  city.add(advertisementGroup);

  cars.length = 0;

  peopleGroup.clear();
  pedestrians.length = 0;
  pedestrianRoutesDirty = true;

  rand = worldRng(
    2026 + level * 9173
  );

  // Expanded ground behind the player.

  box(
    city,
    340, .4, 360,
    M.grass,
    0, -.3, -70
  );

  // Horizontal streets.

  for (const z of [-34, -82, -130, 55]) {
    box(
      city,
      300, .12, 14,
      M.road,
      0, .02, z
    );
  }

  // Vertical streets.

  for (const x of [-96, -48, 0, 48, 96]) {
    box(
      city,
      13, .12, 245,
      M.road,
      x, .025, -100
    );
  }

  // Main sidewalk.

  box(
    city,
    300, .28, 14,
    M.walk,
    0, .15, -17
  );

  // Road markings: keep intersection boxes clear.
  const junctionXs = [-96, -48, 0, 48, 96];
  const junctionZs = [-34, -82, -130];
  for (const z of [...junctionZs, 55]) {
    for (let x = -140; x <= 140; x += 9) {
      if (z !== 55 && junctionXs.some(j => Math.abs(x-j) < 10.5)) continue;
      box(city, 3.6, .02, .28, M.line, x, .12, z, .005);
    }
  }
  for (const x of junctionXs) {
    for (let z = -216; z <= 17; z += 9) {
      // V81: no center stripes on the short road approaches on the player's
      // side of the main street. Keep all other road markings and crossings.
      if (z > -27 || junctionZs.some(j => Math.abs(z-j) < 11)) continue;
      box(city, .28, .02, 3.6, M.line, x, .12, z, .005);
    }
  }
  // Zebra crossings sit outside the junction, across each approach.
  for (const x of junctionXs) for (const z of junctionZs) {
    for (const side of [-1, 1]) for (let i = -4; i <= 4; i++) {
      box(city, .82, .025, 2.4, M.line, x+i*1.35, .13, z+side*8.6, .005);
      box(city, 2.4, .025, .82, M.line, x+side*8.1, .13, z+i*1.45, .005);
    }
  }

  // Reserve the player's building color.
  // Neighboring buildings cannot match it.

  placedBuildings.push({
    x: 0,
    z: 9.4,
    w: 28,
    d: 10,
    h: 18 + (level - 1) * 6,
    colorIndex:
      (level - 1) % buildingPalette.length,
    spawnBuilding: true
  });

  // Original city across the street.

  const xs = [
    -120, -72, -24,
    24, 72, 120
  ];

  const zs = [
    -58, -106, -154, -194
  ];

  for (
    let row = 0;
    row < zs.length;
    row++
  ) {
    for (
      let col = 0;
      col < xs.length;
      col++
    ) {
      const x = xs[col];
      const z = zs[row];

      box(
        city,
        32, .34, 27,
        M.walk,
        x, .18, z
      );

      const parkChance =
        row === 0 && col >= 1 && col <= 4
          ? 0
          : .13;

      if (rand() < parkChance) {
        park(
          x,
          z,
          28,
          23,
          rand() < .5
            ? 'plaza'
            : 'garden'
        );

        continue;
      }

      const count =
        rand() < .5 ? 2 : 3;

      for (let k = 0; k < count; k++) {
        const w =
          count === 2 ? 12.5 : 8.3;

        const px =
          x +
          (k - (count - 1) / 2) *
          (count === 2 ? 14 : 9.4);

        // Front buildings grow slower than
        // the buildings directly beside you.

        const growthRate =
          row <= 1
            ? FRONT_BUILDING_GROWTH
            : DISTANT_BUILDING_GROWTH;

        const h =
          7 +
          Math.floor(rand() * 4) * 3.2 +
          (level - 1) * growthRate;

        let kind =
          rand() < .27 ? 'shop' :
          rand() < .22 ? 'cafe' :
          rand() < .45 ? 'apartment' :
          'office';
        // Reserve visible shops in separate central blocks every floor.
        if(row===0 && col>=1 && col<=4 && k===Math.floor(count/2)) kind='shop';

        building(
          px,
          z + (rand() - .5) * 2,
          w,
          16 + rand() * 2,
          h,
          kind
        );
      }

      if (rand() < .9) {
        tree(x - 14, z + 10, .86 + rand() * .35, 'park');
        tree(x + 14, z - 10, .82 + rand() * .38, 'park');
      }

      if (rand() < .75) {
        rand(); rand(); // pots now attached to building fronts
      }
    }
  }

  // Original sidewalk trees.

  for (
    let x = -138;
    x <= 138;
    x += 10
  ) {
    if (Math.abs(x) < 9) continue;

    const slot = Math.round((x + 138) / 10);
    if (slot % 5 === 3) {
      rand(); // leave pedestrian route open
    } else {
      tree(
        x,
        -11,
        .76 + rand() * .36,
        'evergreen'
      );
    }
  }

  for(let x=-138;x<=138;x+=12) {
    if(Math.abs(x)<15)continue;
    lamp(x,-23);
    if(Math.round((x+138)/12)%2===0)bench(x+4,-22.5);
  }
  for(const z of [-58,-106,-154,-194])for(const x of [-120,-72,-24,24,72,120]) {
    lamp(x-10,z+11.5); bench(x+7,z+11.5);
  }

  // Original moving traffic.
  const kinds=level>=10?["X4","PED"]:["2X","BIG","GUM","PED"];
  const garbageSlot = rand()<.5 ? 7 : 6;
  const powerSlots=new Map();
  if(Math.random()<.78){const slot=Math.random()<.5?4:9;powerSlots.set(slot,kinds[Math.floor(Math.random()*kinds.length)]);if(Math.random()<.16)powerSlots.set(slot===4?9:4,kinds[Math.floor(Math.random()*kinds.length)]);}

  for (let i = 0; i < 13; i++) {
    if ((level - 1) % 3 === 0 && i === garbageSlot) {
      for (let k=0;k<5;k++) rand();
      garbageTruck(i % 2 ? -30 : -38, i % 2 ? 1 : -1);
      continue;
    }
    car(
      -135 + rand() * 270,
      i % 2 ? -30 : -38,
      pick([
        M.red,
        M.blue,
        M.cream,
        M.orange,
        M.teal
      ]),
      i % 2 ? 1 : -1,
      powerSlots.get(i)||null
    );
  }

  // Shift the entire near lane together, preserving safe vehicle spacing.
  for(const dir of [-1,1]){
    const bonus=cars.find(c=>c.dir===dir&&c.bonusTruck)||cars.find(c=>c.dir===dir&&c.powerup);
    if(!bonus)continue;
    const shift=trafficLength/2-(bonus.bonusTruck?32+Math.min(12,level*.6)+rand()*6:20+Math.random()*18)-bonus.u;
    for(const c of cars.filter(c=>c.dir===dir)){c.u=((c.u+shift)%trafficLength+trafficLength)%trafficLength;c.g.position.x=dir*(c.u-trafficLength/2);c.previousX=c.g.position.x;}
  }

  // Original pedestrians.

  for (let i = 0; i < 28; i++) {
    const near = i < 18;

    // V87: redistribute existing pedestrians toward the current bin.
    // Keep the original random draws and population count.
    const rx=rand(), rz=rand();
    const binPatrol=i<10;
    const binX=target.x, binZ=target.z<=-10?target.z:-13;
    pedestrian(
      binPatrol ? binX+(rx-.5)*18 : -110+rx*220,
      binPatrol ? clamp(binZ+(rz-.5)*8,-22.5,-11.5) : near ? -13-rz*8 : -47-rz*6,
      rand() < .5 ? -1 : 1,
      .7 + rand() * 1.1,
      i
    );
    pedestrians[pedestrians.length-1].binPatrol=binPatrol;
  }

  // Independent generation for the new
  // buildings surrounding the player.

  rand = worldRng(
    51827 + level * 6719
  );

  createNeighborBuildings(level);

  // Additional pedestrians near side buildings.

  for (let i = 0; i < 8; i++) {
    pedestrian(
      -125 + rand() * 250,
      -4 - rand() * 2,
      rand() < .5 ? -1 : 1,
      .7 + rand() * .8,
      i + 28
    );
  }

  rand = Math.random;

  selectStorefrontSigns(level);
  populateAdvertisements();
}

// ============================================================
// PEDESTRIANS
// ============================================================

const pedestrians = [];

// Shared low-poly clothing and anatomical mesh profiles.
const winterColors = ['#174b45','#4a7567','#d8e2c8','#ee4145','#fffdf1','#90192a'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));
const winterSkin = ['#f0c4a1','#d8a17b','#a96e50','#70452f','#e5b18d'].map(c=>mat(c));
const winterHair = ['#332820','#654332','#b68c50','#211e1b'].map(c=>mat(c));
const winterBoot = mat('#293c36');
const winterMeshCache = new Map();
// Each ring specifies height, half width, half depth and optional depth offset.
function winterForm(parent, rings, material, x=0,y=0,z=0) {
  const key=JSON.stringify(rings);
  if(!winterMeshCache.has(key)) {
    const vertices=[], indices=[], n=8;
    for(const [h,w,d,offset=0] of rings) for(let j=0;j<n;j++) {
      const a=(j+.5)*Math.PI*2/n;
      vertices.push(Math.cos(a)*w,h,Math.sin(a)*d+offset);
    }
    for(let k=0;k<rings.length-1;k++) for(let j=0;j<n;j++) {
      const a=k*n+j,b=k*n+(j+1)%n,c=a+n,e=b+n;
      indices.push(a,c,b,b,c,e);
    }
    for(let j=1;j<n-1;j++) {indices.push(0,j,j+1);const a=(rings.length-1)*n;indices.push(a,a+j+1,a+j);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);
    const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();winterMeshCache.set(key,flat);
  }
  const mesh=new THREE.Mesh(winterMeshCache.get(key),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function pedestrian(x,z,dir,speed,i) {
  const g=new THREE.Group();g.position.set(x,.4,z);g.visible=false;peopleGroup.add(g);
  // Independent random stream preserves the existing city layout.
  const r=worldRng(83219+floor*9173+i*7919), choose=a=>a[Math.floor(r()*a.length)];
  const female=i%2===0, coat=choose(winterColors), pants=choose(winterColors), hat=choose(winterColors), scarf=choose(winterColors), skin=choose(winterSkin), hair=choose(winterHair);
  const shoulder=female?.32:.38, hip=female?.32:.29, waist=female?.24:.29;
  const longCoat=r()<.35, puffer=!longCoat&&r()<.55;
  winterForm(g,[[.89,hip,.19],[1.05,hip,.20],[1.28,waist,.18],[1.48,shoulder,.22],[1.61,shoulder*.82,.19],[1.69,.15,.13]],coat);
  if(longCoat) winterForm(g,[[.94,hip+.065,.245],[1.02,hip+.04,.23],[1.08,hip,.20]],coat);
  if(puffer) for(const y of [1.08,1.25,1.42]) winterForm(g,[[y,waist+.035,.205],[y+.035,waist+.035,.205]],coat);
  box(g,.025,.54,.025,winterBoot,0,1.36,-.205,.004);
  for(const side of [-1,1]) {const pocket=box(g,.12,.025,.025,winterBoot,side*.16,1.13,-.195,.005);pocket.rotation.z=side*.35;}
  winterForm(g,[[1.60,.105,.105],[1.80,.10,.10]],skin);
  winterForm(g,[[1.73,.10,.12,-.025],[1.80,.17,.16,-.02],[1.96,.205,.185],[2.10,.19,.17],[2.19,.11,.11]],skin);
  // Hair behind the face, with longer hair on some characters.
  const longHair=female&&r()<.65;
  winterForm(g,[[longHair?1.55:1.88,.18,.09,.12],[2.06,.21,.12,.09],[2.18,.15,.13,.03]],hair);
  // Continuous scalp cap, with a raised front hairline.
  winterForm(g,[[2.065,.204,.183,.008],[2.13,.191,.175],[2.20,.135,.125],[2.235,.055,.055]],hair);
  if(r()<.78) {
    winterForm(g,[[2.02,.216,.19],[2.10,.22,.195],[2.23,.19,.17],[2.30,.10,.10]],hat);
    winterForm(g,[[2.01,.225,.20],[2.075,.225,.20]],hat);
    if(r()<.35) winterForm(g,[[2.28,.06,.06],[2.34,.075,.075],[2.40,.025,.025]],hat);
  }
  if(r()<.65) {winterForm(g,[[1.63,.16,.15],[1.73,.17,.16],[1.78,.14,.14]],scarf);box(g,.13,.32,.045,scarf,.09,1.50,-.19,.012);}
  const arms=[],legs=[],knees=[],elbows=[],feet=[];
  winterForm(g,[[.805,hip*.88,.16],[.89,hip,.18],[.99,hip,.19]],pants);
  for(const side of [-1,1]) {
    const a=new THREE.Group();a.position.set(side*(shoulder+.045),1.53,0);g.add(a);a.rotation.z=side*.16;
    winterForm(a,[[-.32,.095,.10],[-.18,.12,.12],[.04,.135,.135]],coat);
    const e=new THREE.Group();e.position.y=-.30;a.add(e);
    winterForm(e,[[-.30,.075,.085],[-.12,.10,.105],[.035,.10,.105]],coat);
    winterForm(e,[[-.43,.065,.075],[-.37,.09,.085],[-.28,.075,.075]],r()<.7?hat:skin);
    arms.push(a);elbows.push(e);
    const l=new THREE.Group();l.position.set(side*.155,.93,0);g.add(l);
    winterForm(l,[[-.43,.115,.115],[-.20,.14,.145],[.035,.15,.15]],pants);
    const k=new THREE.Group();k.position.y=-.40;l.add(k);
    winterForm(k,[[-.40,.09,.10],[-.19,.105,.115],[.04,.115,.115]],pants);
    const foot=new THREE.Group();foot.position.y=-.40;k.add(foot);
    winterForm(foot,[[-.14,.12,.19,-.07],[-.03,.125,.20,-.07],[.05,.10,.105]],winterBoot);
    feet.push(foot);
    legs.push(l);knees.push(k);
  }
  g.rotation.y=dir>0?-Math.PI/2:Math.PI/2;
  const scale=.85+rand()*.25;g.scale.setScalar(scale*(female?.95:1));
  const detail=new THREE.Group();
  for(const child of [...g.children]) detail.add(child);
  g.add(detail);
  const simple=new THREE.Group();g.add(simple);simple.visible=false;
  const simplePart=(w,h,d,m,x,y,z)=>{const mesh=box(simple,w,h,d,m,x,y,z,0);mesh.castShadow=false;mesh.receiveShadow=false;return mesh;};
  simplePart(.65,.80,.40,coat,0,1.29,0);
  simplePart(.36,.40,.34,skin,0,1.96,0);
  simplePart(.38,.14,.36,hat,0,2.20,0);
  const simpleLegs=[simplePart(.23,.80,.25,pants,-.16,.48,0),simplePart(.23,.80,.25,pants,.16,.48,0)];
  // Low-detail pedestrians only draw these arms during a hit reaction.
  const simpleArms=[-1,1].map(side=>{
    const pivot=new THREE.Group();pivot.position.set(side*.34,1.55,0);simple.add(pivot);pivot.visible=false;
    sceneryBox(pivot,.19,.58,.19,coat,0,-.25,0);
    sceneryBox(pivot,.16,.16,.17,skin,0,-.61,0);
    return pivot;
  });
  // V89: disable shadows on every pedestrian mesh, including reaction arms.
  disableVehicleShadows(g);
  pedestrians.push({detail,simple,simpleLegs,simpleArms,lowDetail:false,g,dir,speed:clamp(speed*.83,.65,1.48),arms,legs,knees,elbows,feet,phase:rand(),reaction:0,walkSpeed:0,gaitBlend:0,stride:.84+r()*.08,homeZ:z,spawnX:x,scale:scale*(female?.95:1)});
}

// V30: sidewalk patrol corridors and distance-driven, planted-foot gait.
// The four walk-cycle poses are contact, down, passing and up.
// Each stance foot travels backwards relative to the root at exactly the
// root's forward speed. Two-link IK keeps the ankle at pavement height.
let pedestrianRoutesDirty = true;
const PED_CLEARANCE = .66;
const PED_ROUTE_GAP = 1.55;
const pedBox = new THREE.Box3();

function pedestrianBounds(mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  return pedBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
}

function rebuildPedestrianRoutes() {
  pedestrianRoutesDirty = false;
  city.updateMatrixWorld(true);
  const pavement = [];
  const obstacles = [];
  const trafficRoots = new Set(cars.map(c => c.g));
  for (const mesh of city.children) {
    if (!mesh.isMesh || mesh.material !== M.walk) continue;
    const b = pedestrianBounds(mesh);
    if (b.max.x-b.min.x < 5 || b.max.z-b.min.z < 2 || b.max.y > .6) continue;
    // All routes stay inside the original concrete surfaces, not grass.
    if (b.min.z < -72 || b.max.z > 24) continue;
    pavement.push({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y:b.max.y});
  }
  function scan(obj) {
    if (trafficRoots.has(obj)) return;
    if (obj.isMesh && !obj.isInstancedMesh && ![M.walk,M.road,M.line,M.grass].includes(obj.material)) {
      const b = pedestrianBounds(obj);
      if (b.max.y > .52 && b.min.y < 2.55 && b.max.x-b.min.x > .025 && b.max.z-b.min.z > .025) {
        obstacles.push({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z});
      }
    }
    for (const child of obj.children) scan(child);
  }
  scan(city);
  // The spawn building is not a child of city; reserve its footprint too.
  for (const b of placedBuildings) {
    if (b.spawnBuilding) obstacles.push({x0:b.x-b.w/2,x1:b.x+b.w/2,z0:b.z-b.d/2,z1:b.z+b.d/2});
  }
  // Conservative footprint for the bin, including its rim.
  // Reserve the larger footprint too, including possible BIG upgrades.
  obstacles.push({x0:target.x-1.85,x1:target.x+1.85,z0:target.z-1.30,z1:target.z+1.30});
  const routes = [];
  for (const s of pavement) {
    const group = s.z1 <= -40 ? 'far' : s.z0 >= -5 ? 'side' : 'near';
    // Use the street-facing edge of the across-street blocks first.
    // On broad sidewalks use spaced parallel lanes.
    const zs = group === 'far' ? [s.z1-.85,s.z1-3.15,s.z0+.85] : group === 'side' ? [s.z0+.85,s.z0+3.15,s.z1-.85] : [s.z0+1.1,s.z0+4.0,s.z0+6.9,s.z0+9.8,s.z0+12.7];
    for (const z of zs) {
      if(z<s.z0+PED_CLEARANCE || z>s.z1-PED_CLEARANCE) continue;
      let spans = [[s.x0+PED_CLEARANCE,s.x1-PED_CLEARANCE]];
      for (const b of obstacles) {
        if(z<b.z0-PED_CLEARANCE || z>b.z1+PED_CLEARANCE) continue;
        const lo=b.x0-PED_CLEARANCE, hi=b.x1+PED_CLEARANCE;
        const next=[];
        for(const [a,c] of spans) {
          if(hi<=a || lo>=c) next.push([a,c]);
          else {if(lo>a) next.push([a,lo]); if(hi<c) next.push([hi,c]);}
        }
        spans=next;
      }
      for(const [a,b] of spans) {
        const length=b-a;
        if(length<5.5) continue;
        // Private patrol intervals: adjacent pedestrians cannot meet head-on.
        const count=Math.max(1,Math.floor((length+PED_ROUTE_GAP)/(22+PED_ROUTE_GAP)));
        const size=(length-(count-1)*PED_ROUTE_GAP)/count;
        for(let j=0;j<count;j++) {
          const x0=a+j*(size+PED_ROUTE_GAP), x1=x0+size;
          // Disallow overlapping patrols even if two pavement meshes overlap.
          if(routes.some(r=>Math.abs(r.z-z)<PED_ROUTE_GAP && x0<r.x1+PED_ROUTE_GAP && x1>r.x0-PED_ROUTE_GAP)) continue;
          routes.push({x0,x1,z,y:s.y,group,used:false});
        }
      }
    }
  }
  for (const p of pedestrians) {
    const preferred=p.homeZ<-40?'far':p.homeZ<-10?'near':'side';
    const available=routes.filter(r=>!r.used);
    // Prefer a nearby sidewalk on the original side of the street.
    available.sort((a,b)=>{
      const score=r=>{
        if(p.binPatrol){
          const dx=Math.max(r.x0-target.x,0,target.x-r.x1);
          return (r.group==='near'?0:1000)+Math.hypot(dx,r.z-target.z)*3
            +Math.abs(clamp(p.spawnX,r.x0,r.x1)-p.spawnX)*.25
            +Math.abs(r.z-p.homeZ)*.35;
        }
        return (r.group===preferred?0:1000)+Math.abs((r.x0+r.x1)/2-p.spawnX)+Math.abs(r.z-p.homeZ)*.5;
      };
      return score(a)-score(b);
    });
    const reserved=available[0];
    // Shorten target-side patrols when possible so walkers stay relevant
    // throughout a round, without sharing or crossing another patrol.
    let route=reserved;
    if(reserved && p.binPatrol && reserved.group==='near'){
      const x0=Math.max(reserved.x0,target.x-12), x1=Math.min(reserved.x1,target.x+12);
      if(x1-x0>=5.5) route={...reserved,x0,x1};
    }
    p.route=route||null;
    p.g.visible=!!route;
    if(!route) continue;
    reserved.used=true;
    const sameRoute=Math.abs(p.g.position.z-route.z)<.01 && p.g.position.x>=route.x0 && p.g.position.x<=route.x1;
    p.g.position.x=sameRoute?p.g.position.x:clamp(p.spawnX,route.x0+.4,route.x1-.4);
    p.g.position.z=route.z;
    p.g.position.y=route.y;
    if(!sameRoute) {p.walkSpeed=0;p.gaitBlend=0;p.turning=false;}
    if(p.g.position.x>route.x1-.5) p.dir=-1;
    if(p.g.position.x<route.x0+.5) p.dir=1;
    if(!sameRoute) p.g.rotation.y=p.dir>0?-Math.PI/2:Math.PI/2;
  }
}

const PED_HIT_DURATION=1.15;
function pedestrianHitPose(p){
  if(p.reaction<=0)return 0;
  const elapsed=PED_HIT_DURATION-p.reaction;
  const t=clamp(Math.min(elapsed/.18,p.reaction/.30),0,1);
  return t*t*(3-2*t);
}
function updatePedestrianPose(p,dt) {
  // One cycle = two steps. Speed controls distance along the cycle,
  // rather than exaggerating the animation independently of movement.
  const blend=p.gaitBlend;
  const cycle=p.phase;
  const stride=p.stride;
  const stance=.62;
  const bob=(-.025-.035*Math.cos(cycle*4*Math.PI-.55))*blend;
  p.g.position.y=p.route.y+bob*p.scale;
  p.g.rotation.z=0;
  const hipHeight=.93;
  const upper=.40, lower=.40;
  for(let i=0;i<2;i++) {
    const side=i===0?-1:1;
    const t=(cycle+i*.5)%1;
    const reach=stride*stance*.5;
    let forward,lift,footPitch=0;
    if(t<stance) {
      // Contact -> down -> passing -> toe off. The shoe stays on pavement.
      forward=reach-stride*t;
      lift=0;
    } else {
      const u=(t-stance)/(1-stance);
      const smooth=u*u*(3-2*u);
      // Cubic Hermite: match the stance velocity at both boundaries.
      forward=lerp(-reach,reach,smooth)-stride*(1-stance)*(2*u*u*u-3*u*u+u);
      lift=.105*Math.pow(Math.sin(Math.PI*u),1.35);
      footPitch=-.17*Math.sin(2*Math.PI*u);
    }
    forward*=blend;lift*=blend;footPitch*=blend;
    // Account for shoe thickness and the root's subtle vertical motion.
    const ankle=.14+lift+Math.abs(Math.sin(footPitch))*.26-bob;
    const drop=hipHeight-ankle;
    const distance=clamp(Math.hypot(drop,forward),.05,upper+lower-.001);
    const knee=-Math.acos(clamp((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1));
    const hip=Math.atan2(forward,drop)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
    p.legs[i].rotation.x=hip;
    p.knees[i].rotation.x=knee;
    p.feet[i].rotation.x=footPitch-hip-knee;
    // Opposite arm swing, relaxed elbows, and restrained shoulders.
    const swing=-Math.cos((t-.07)*2*Math.PI);
    p.arms[i].rotation.x=swing*.23*blend;
    const raise=pedestrianHitPose(p);
    p.arms[i].rotation.x=lerp(p.arms[i].rotation.x,-.12,raise);
    p.arms[i].rotation.z=side*lerp(.19,2.62,raise);
    p.elbows[i].rotation.x=lerp(.13+Math.max(0,swing)*.12*blend,.35,raise);
  }
}

function updatePeople(dt, pose=true) {
  dt=clamp(dt,0,.05);
  if(pedestrianRoutesDirty) rebuildPedestrianRoutes();
  for(const p of pedestrians) {
    if(!p.g.visible || !p.route) continue;
    const pos=p.g.position,r=p.route;
    let moved=0;
    if(p.reaction>0) p.reaction=Math.max(0,p.reaction-dt);
    const end=p.dir>0?r.x1:r.x0;
    const remaining=Math.max(0,(end-pos.x)*p.dir);
    if(remaining<.025&&!p.turning&&p.reaction<=0) {
      p.dir*=-1;p.turning=true;p.walkSpeed=0;
    }
    const heading=p.dir>0?-Math.PI/2:Math.PI/2;
    const delta=Math.atan2(Math.sin(heading-p.g.rotation.y),Math.cos(heading-p.g.rotation.y));
    p.g.rotation.y+=delta*(1-Math.exp(-dt*7));
    if(p.turning && Math.abs(delta)<.12) p.turning=false;
    const desired=p.turning||p.reaction>0?0:Math.min(p.speed,Math.sqrt(2*1.8*remaining));
    p.walkSpeed+=clamp(desired-p.walkSpeed,-dt*3.0,dt*1.8);
    if(!p.turning&&p.reaction<=0) {
      moved=Math.min(remaining,p.walkSpeed*dt);
      pos.x=clamp(pos.x+p.dir*moved,r.x0,r.x1);
    }
    // Each stride is expressed in character-local units; scale to world units.
    p.phase=(p.phase+moved/(p.stride*p.scale))%1;
    const targetBlend=p.turning||p.reaction>0?0:clamp(p.walkSpeed/.48,0,1);
    p.gaitBlend=lerp(p.gaitBlend,targetBlend,1-Math.exp(-dt*8));
    if(pose) {
      const distance=p.g.position.distanceTo(camera.position);
      const low=floor>5 && (p.lowDetail?distance>32:distance>40);
      if(low!==p.lowDetail){p.lowDetail=low;p.detail.visible=!low;p.simple.visible=low;}
      if(low){
        p.g.position.y=r.y;
        const swing=Math.sin(p.phase*Math.PI*2)*.12*p.gaitBlend;
        p.simpleLegs[0].position.z=swing;p.simpleLegs[1].position.z=-swing;
        const raise=pedestrianHitPose(p);
        for(let i=0;i<2;i++){
          const arm=p.simpleArms[i];arm.visible=p.reaction>0;
          arm.rotation.z=(i===0?-1:1)*lerp(.19,2.62,raise);
          arm.rotation.x=-.12*raise;
        }
      } else updatePedestrianPose(p,dt);
    }
  }
}

function updateCars(dt) {
  dt=Math.max(0,Math.min(dt,.1));
  const wave=Math.sin(performance.now()*Math.PI*2/2800);
  for(const dir of [-1,1]) {
    const lane=cars.filter(c=>c.dir===dir).sort((a,b)=>a.u-b.u);
    const moves=lane.map((c,i)=>{
      const next=lane[(i+1)%lane.length];
      const distance=lane.length===1?trafficLength:(next.u-c.u+trafficLength)%trafficLength;
      const gap=distance-(c.length+next.length)/2-trafficGap;
      const desired=Math.min(c.cruise,Math.max(0,gap*.8));
      const speed=desired<c.speed?desired:Math.min(desired,c.speed+dt*.9);
      return Math.min(speed*dt,Math.max(0,gap));
    });
    lane.forEach((c,i)=>{
      const move=moves[i]; c.speed=dt>0?move/dt:c.speed;
      if(c.bonusTruck || (c.powerup && !c.collected)){
        c.previousX=c.g.position.x;
        c.rim.scale.set(1+wave*.12,1,1+wave*.12);
        c.rimMat.opacity=.78+wave*.20;
        c.glowMat.opacity=.52+wave*.10;
        c.glowLight.intensity=3.5+wave*.6;
      }
      c.u=(c.u+move)%trafficLength;
      c.g.position.x=dir*(c.u-trafficLength/2);
      if(c.simple){const distance=c.g.position.distanceTo(camera.position);const low=floor>5&&(c.lowDetail?distance>64:distance>78);if(low!==c.lowDetail){c.lowDetail=low;c.detail.visible=!low;c.simple.visible=low;}}
      if(!c.lowDetail)for(const wheel of c.wheels) wheel.rotation.z-=move/c.radius;
    });
  }
}

// ============================================================
// GAME STATE
// ============================================================

let floor = 1;
let score = 0;
let shots = 3;
let gumCapacity=3, shotsTaken=0, roundMultiplier=1, bigTarget=false;
let power = 10;
let wind = 0;
let height = 12;
let state = 'idle';
let intro = 0;
const INTRO_DURATION = 2500;
const INTRO_GIF_DURATION = 2500;
const INTRO_GIF = './videos/Wrigleys_lighting_corrected.gif';
// Remove GIF loop application extensions without re-encoding any frames.
function singlePlayGif(buffer) {
  const b = new Uint8Array(buffer);
  if (b.length < 13 || String.fromCharCode(...b.subarray(0,3)) !== 'GIF') throw new Error('Invalid GIF');
  let i = 13 + ((b[10] & 128) ? 3 * (2 << (b[10] & 7)) : 0);
  const chunks = [b.subarray(0,i)];
  function blocks() {
    while (i < b.length) { const n = b[i++]; if (!n) return; i += n; }
    throw new Error('Incomplete GIF');
  }
  while (i < b.length) {
    const start = i, tag = b[i++];
    let omit = false;
    if (tag === 0x21) {
      const label = b[i++];
      if (label === 0xff) {
        const n = b[i];
        const id = String.fromCharCode(...b.subarray(i+1,i+1+n));
        omit = id === 'NETSCAPE2.0' || id === 'ANIMEXTS1.0';
      }
      blocks();
    } else if (tag === 0x2c) {
      const flags = b[i+8]; i += 9;
      if (flags & 128) i += 3 * (2 << (flags & 7));
      i++; blocks();
    } else if (tag === 0x3b) { chunks.push(b.subarray(start,i)); break; }
    else throw new Error('Unexpected GIF block');
    if (!omit) chunks.push(b.subarray(start,i));
  }
  return new Blob(chunks, {type:'image/gif'});
}
const introGifReady = fetch(INTRO_GIF).then(r => {
  if (!r.ok) throw new Error('Intro GIF unavailable');
  return r.arrayBuffer();
}).then(singlePlayGif).catch(e => { console.warn(e); return null; });
let introStartedAt = null;
let introImage = null;
function showIntroGif() {
  hideIntroGif();
  const img = document.createElement('img');
  img.alt = '';
  img.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(85vw,920px);height:auto;max-height:88%;object-fit:contain;z-index:4;pointer-events:none;';
  introStartedAt = null;
  introImage = img;
  img.style.visibility = 'hidden';
  const begin = () => {
    if (introImage !== img || state !== 'intro' || introStartedAt !== null) return;
    img.style.visibility = 'visible';
    introStartedAt = performance.now();
  };
  img.onload = () => requestAnimationFrame(begin);
  img.onerror = () => { img.remove(); begin(); };
  $('game').appendChild(img);
  introGifReady.then(blob => {
    if (introImage !== img || introStartedAt !== null) return;
    if (!blob) { img.remove(); begin(); return; }
    img.dataset.objectUrl = URL.createObjectURL(blob);
    img.src = img.dataset.objectUrl;
  });
  setTimeout(() => {
    if (introImage === img && introStartedAt === null) { img.remove(); begin(); }
  }, 5000);

}
function hideIntroGif() {
  if (introImage?.dataset.objectUrl) URL.revokeObjectURL(introImage.dataset.objectUrl);
  introImage?.remove();
  introImage = null;
}
// Only the first Start button press triggers the balcony walk.
let firstWalkPending = true;
let yaw = 0;
let pitch = -.16;
let locked = false;
let projectile = null;
let flight = 0;
let wait = 0;
let popupTime = 0;

const difficulty = 'normal';
let aimGuideEnabled = false;
let startupPreparing = true;
let charging = false;
let chargeDirection = 1;
let aimLocked = false;
let swivelTime = 0;
let swivelCenter = 0;
let swivelRange = .5;
let swivelSpeed = .9;

let perfectStreak = 0;
let comboMultiplier = 1;
let scoreboardPaused = false;
let restartPending = false;
const gameTimers = new Map();
let nextGameTimer = 0;
function gameTimeout(fn, ms) { const id=++nextGameTimer; gameTimers.set(id,{fn,left:ms}); return id; }
function clearGameTimeout(id) { gameTimers.delete(id); }
function tickGameTimers(dt) { for(const [id,t] of [...gameTimers]) { if(!gameTimers.has(id)) continue; t.left-=dt*1000; if(t.left<=0){gameTimers.delete(id);t.fn();} } }
let resultTimer = null;
let comboTimer = null;
let previousTarget = null;

const MIN_POWER = 10;
const MAX_POWER = 100;
const CHARGE_SPEED = 75;

const target = new THREE.Vector3();
const velocity = new THREE.Vector3();
const previous = new THREE.Vector3();

const START = 1.35;
const EDGE = -4.66;

let pack;
let flap;
let stick;
let rightHand;
let chew;

// ============================================================
// RED TRAJECTORY GUIDE
// ============================================================

const guideMaterial =
  new THREE.MeshBasicMaterial({
    color: 0xee4145,
    transparent: true,
    opacity: .72,
    depthTest: true,
    depthWrite: false
  });

const guideLine = new THREE.Mesh(
  new THREE.BufferGeometry(),
  guideMaterial
);

const landingRing = new THREE.Mesh(
  new THREE.RingGeometry(
    .40, .48, 48
  ),

  new THREE.MeshBasicMaterial({
    color: 0xe84646,
    transparent: true,
    opacity: .78,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);

landingRing.rotation.x =
  -Math.PI / 2;

guideLine.visible = false;
landingRing.visible = false;

scene.add(
  guideLine,
  landingRing
);

// ============================================================
// PLAYER'S BUILDING AND BALCONY
// ============================================================

function makeBalcony() {
  balcony.clear();

  const ground = height - 1.65;

  const buildingHeight =
    height + 6;

  const palette =
    buildingPalette[
      (floor - 1) %
      buildingPalette.length
    ];

  // Player's building extends down to ground
  // level and grows with the current floor.

  box(
    balcony,
    28,
    buildingHeight,
    10,
    palette.wall,
    0,
    buildingHeight / 2,
    9.4
  );

  box(
    balcony,
    28.5, .42, 10.5,
    palette.trim,
    0,
    buildingHeight + .17,
    9.4
  );

  // Windows on the player's building.

  const playerWindows = [];
  const playerSills = [];

  for (
    let y = 3.3;
    y < buildingHeight - 1;
    y += 3.2
  ) {
    for (
      let x = -11;
      x <= 11;
      x += 3.2
    ) {
      // Leave space for the balcony doorway.

      if (
        Math.abs(x) < 2.5 &&
        Math.abs(y - ground - 2) < 3
      ) continue;

      playerWindows.push([
        x, y, 4.31
      ]);

      playerSills.push([
        x, y - .83, 4.2
      ]);
    }
  }

  addWindowInstances(
    balcony,
    shape(1.4, 1.65, .13, .035),
    M.glass,
    playerWindows
  );

  addWindowInstances(
    balcony,
    shape(1.65, .13, .31),
    M.cream,
    playerSills
  );

  // Balcony platform.

  box(
    balcony,
    8.6, .32, 6.3,
    M.walk,
    0, ground - .2, -1.05
  );

  box(
    balcony,
    8.8, .15, .3,
    M.cream,
    0, ground - .08, -4.12
  );

  // Slim painted steel balustrade with a warm cream cap.
  const rail = M.dark;
  const railY = ground + 1.08;
  box(balcony, 8.6, .12, .18, M.cream, 0, railY, -4.02, .035);
  box(balcony, 8.5, .09, .09, rail, 0, ground+.20, -4.02, .015);
  for (let i=0; i<=16; i++) {
    const x=-4.25+i*8.5/16;
    const post=i%4===0;
    box(balcony, post?.13:.065, 1.04, post?.13:.065, rail, x, ground+.52, -4.02, .012);
  }
  for (const side of [-1,1]) {
    const x=side*4.25;
    box(balcony,.18,.12,6.1,M.cream,x,railY,-.97,.035);
    box(balcony,.09,.09,6.1,rail,x,ground+.20,-.97,.015);
    for(let i=1;i<=12;i++) {
      const z=-4.02+i*6.1/12;
      const post=i%4===0;
      box(balcony,post?.13:.065,1.04,post?.13:.065,rail,x,ground+.52,z,.012);
    }
  }

  // Balcony doorway.

  box(
    balcony,
    3.5, 4.5, .25,
    M.cream,
    0, ground + 2.15, 3.6
  );

  box(
    balcony,
    2.7, 3.9, .08,
    M.glass,
    0, ground + 2.1, 3.4
  );

  // Balcony plant.

  cyl(
    balcony,
    .43, .35, .6,
    M.coral,
    3.1, ground + .3, .5
  );

  ball(
    balcony,
    .6,
    M.leaf2,
    3.1, ground + 1, .5
  );
}

// ============================================================
// TRASH CAN
// ============================================================

// V97: continuous opaque interior glow with baked vertex-color falloff.
// No transparent overlapping walls or additional dynamic lights.
function addBinInteriorGlow(isDumpster) {
  const group = new THREE.Group();
  group.name = 'binInteriorGlow';
  bin.add(group);
  const bright = new THREE.Color(0xee4145);
  const hot = new THREE.Color(0xff7775);
  const upper = new THREE.Color(0x8c292d);
  const wallMat = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const floorMat = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  function surface(geometry, material, x,y,z, rx=0,ry=0, floor=false, halfHeight=1) {
    const pos=geometry.attributes.position;
    const colors=new Float32Array(pos.count*3);
    const c=new THREE.Color();
    for(let i=0;i<pos.count;i++){
      if(floor){
        const r=isDumpster?Math.hypot(pos.getX(i)/1.72,pos.getY(i)/1.17):Math.hypot(pos.getX(i),pos.getY(i))/.53;
        c.copy(hot).lerp(bright,Math.min(1,r));
      }else{
        const t=THREE.MathUtils.clamp((pos.getY(i)+halfHeight)/(2*halfHeight),0,1);
        c.copy(bright).lerp(upper,t*t*(3-2*t));
      }
      c.toArray(colors,i*3);
    }
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);
    mesh.castShadow=false;mesh.receiveShadow=false;
    group.add(mesh);return mesh;
  }
  if(isDumpster){
    surface(new THREE.PlaneGeometry(3.44,2.34,8,6),floorMat,0,.344,0,-Math.PI/2,0,true);
    for(const side of [-1,1]){
      surface(new THREE.PlaneGeometry(3.44,1.04,1,8),wallMat,0,.864,side*1.17,0,side===1?Math.PI:0,false,.52);
      surface(new THREE.PlaneGeometry(2.34,1.04,1,8),wallMat,side*1.72,.864,0,0,-side*Math.PI/2,false,.52);
    }
  }else{
    wallMat.side=THREE.BackSide;
    surface(new THREE.CylinderGeometry(.685,.525,1.24,24,8,true),wallMat,0,.72,0,0,0,false,.62);
    surface(new THREE.CircleGeometry(.53,32),floorMat,0,.112,0,-Math.PI/2,0,true);
  }
}

function makeBin() {
  // Dispose only V96-owned resources; the rest of the model uses shared assets.
  const previousInterior=bin.getObjectByName('binInteriorGlow');
  if(previousInterior){
    const materials=new Set();
    previousInterior.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material);}});
    materials.forEach(m=>m.dispose());
  }
  const previousShell=bin.getObjectByName('openBinShell');
  if(previousShell)previousShell.geometry.dispose();
  const previousInner=bin.getObjectByName('openBinInner');
  if(previousInner)previousInner.geometry.dispose();
  const previousBase=bin.getObjectByName('openBinBase');
  if(previousBase)previousBase.geometry.dispose();
  bin.clear();

  bin.position.copy(target);
  if(bigTarget){
    // V60: ribbed commercial dumpster, with the lid folded open behind it.
    // Keep the original opening and scoring dimensions (3.3 x 2.2 at y=1.5).
    const w=3.6,d=2.5,h=1.5;
    const panel=(ww,hh,dd,mat,x,y,z,parent=bin)=>box(parent,ww,hh,dd,mat,x,y,z,.025);
    panel(w,.16,d,M.dark,0,.25,0);
    for(const side of [-1,1]){
      panel(w,1.17,.15,M.teal,0,.835,side*d/2);
      panel(.15,1.17,d,M.teal,side*w/2,.835,0);
      // Horizontal pressed-steel ribs and reinforced upper lip.
      for(const y of [.43,.79,1.13]){
        panel(w-.16,.10,.11,M.teal,0,y,side*(d/2+.085));
        panel(.11,.10,d-.16,M.teal,side*(w/2+.085),y,0);
      }
      panel(w+.19,.15,.23,M.teal,0,1.425,side*d/2);
      panel(.23,.15,d+.19,M.teal,side*w/2,1.425,0);
      // Forklift pockets on the short ends.
      panel(.18,.29,.83,M.teal,side*(w/2+.12),.77,0);
      panel(.19,.12,.59,M.dark,side*(w/2+.15),.77,0);
      for(const z of [-.88,.88]){
        panel(.16,.17,.16,M.dark,side*1.38,.25,z);
        const wheel=cyl(bin,.16,.16,.12,M.dark,side*1.38,.16,z,12);
        wheel.rotation.z=Math.PI/2;
      }
    }
    // Two ribbed dark lids folded down against the outside rear wall.
    // Nothing covers the opening or the existing target collision area.
    for(const side of [-1,1]){
      const lid=new THREE.Group();lid.position.set(side*.88,1.48,-1.40);bin.add(lid);
      panel(1.70,.96,.10,M.dark,0,-.48,0,lid);
      for(let i=0;i<5;i++)panel(.065,.85,.065,M.dark,-.64+i*.32,-.48,-.065,lid);
      panel(1.62,.09,.15,M.dark,0,-.04,0,lid);
    }
    const glow=new THREE.Group();glow.name='glow';glow.position.y=1.73;bin.add(glow);
    glow.material=new THREE.MeshBasicMaterial({color:0xee4145,transparent:true,opacity:.9});
    for(const side of [-1,1]){
      const a=box(glow,w,.055,.055,glow.material,0,0,side*d/2);
      const b=box(glow,.055,.055,d,glow.material,side*w/2,0,0);
      a.castShadow=b.castShadow=false;
    }
    addBinInteriorGlow(true);
    return;
  }

  // Keep the same exterior dimensions, but open the top to reveal the glow.
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.73,.56,1.35,24,1,true),M.teal);
  shell.name='openBinShell'; shell.position.y=.675;
  shell.castShadow=true; shell.receiveShadow=true; bin.add(shell);
  cyl(bin,.55,.55,.035,M.dark,0,.085,0,24).name='openBinBase';
  addBinInteriorGlow(false);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(
      .68, .07, 10, 32
    ),
    M.cream
  );

  ring.rotation.x =
    Math.PI / 2;

  ring.position.y = 1.4;

  bin.add(ring);

  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(
      .87, .035, 8, 32
    ),

    new THREE.MeshBasicMaterial({
      color: 0xffd886,
      transparent: true,
      opacity: 0.9
    })
  );

  glow.rotation.x =
    Math.PI / 2;

  glow.position.y = 1.73;
  glow.name = 'glow';

  bin.add(glow);

  // V97: omit the old vertical ribs that protruded into the open interior.
}

// ============================================================
// FACETED LOW-POLY HANDS
// ============================================================

let leftHand;
let foilStick;

const handSkin =
  new THREE.MeshStandardMaterial({
    color: '#edc19e',
    roughness: 1,
    flatShading: true
  });

const wrapperWhite =
  new THREE.MeshStandardMaterial({
    color: '#fffdf5',
    roughness: .64
  });

const wrapperRed =
  new THREE.MeshStandardMaterial({
    color: '#ae2339',
    roughness: .7
  });

const wrapperGreen =
  new THREE.MeshStandardMaterial({
    color: '#075844',
    roughness: .68
  });

const foilMat =
  new THREE.MeshStandardMaterial({
    color: '#e3e6d9',
    metalness: .24,
    roughness: .42
  });

function facetedMitten(
  parent,
  rings,
  material,
  sides = 7
) {
  const vertices = [];
  const indices = [];

  for (const ring of rings) {
    for (let j = 0; j < sides; j++) {
      const a =
        2 * Math.PI * j / sides;

      vertices.push(
        ring.x +
          Math.cos(a) * ring.rx,
        ring.y,
        ring.z +
          Math.sin(a) * ring.rz
      );
    }
  }

  for (
    let i = 0;
    i < rings.length - 1;
    i++
  ) {
    for (let j = 0; j < sides; j++) {
      const n = (j + 1) % sides;

      const a = i * sides + j;
      const b = i * sides + n;

      const c =
        (i + 1) * sides + j;

      const d =
        (i + 1) * sides + n;

      indices.push(
        a, b, c,
        b, d, c
      );
    }
  }

  for (
    let j = 1;
    j < sides - 1;
    j++
  ) {
    indices.push(
      0, j + 1, j
    );

    const last =
      (rings.length - 1) * sides;

    indices.push(
      last,
      last + j,
      last + j + 1
    );
  }

  const geometry =
    new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      vertices, 3
    )
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(
    geometry,
    material
  );

  mesh.castShadow = true;

  parent.add(mesh);

  return mesh;
}

function createHand(side) {
  const g = new THREE.Group();

  hands.add(g);

  g.position.set(
    side * .66,
    -.44,
    -1.19
  );

  g.rotation.z =
    -side * .075;

  facetedMitten(g, [
    {
      x: side * .018,
      y: -.56,
      z: -.025,
      rx: .091,
      rz: .075
    },
    {
      x: side * .014,
      y: -.37,
      z: -.02,
      rx: .103,
      rz: .077
    },
    {
      x: 0,
      y: -.23,
      z: 0,
      rx: .09,
      rz: .066
    }
  ], M.blue, 8);

  facetedMitten(g, [
    {
      x: 0,
      y: -.27,
      z: 0,
      rx: .071,
      rz: .053
    },
    {
      x: 0,
      y: -.16,
      z: 0,
      rx: .096,
      rz: .068
    },
    {
      x: side * .012,
      y: .005,
      z: 0,
      rx: .142,
      rz: .087
    },
    {
      x: side * .006,
      y: .17,
      z: -.004,
      rx: .151,
      rz: .085
    },
    {
      x: -side * .004,
      y: .29,
      z: -.014,
      rx: .133,
      rz: .074
    },
    {
      x: -side * .009,
      y: .345,
      z: -.023,
      rx: .105,
      rz: .058
    },
    {
      x: -side * .01,
      y: .37,
      z: -.027,
      rx: .073,
      rz: .043
    }
  ], handSkin, 7);

  const thumbBase =
    new THREE.Group();

  thumbBase.position.set(
    -side * .105,
    .035,
    .012
  );

  thumbBase.rotation.z =
    side * .54;

  g.add(thumbBase);

  facetedMitten(thumbBase, [
    {
      x: 0,
      y: 0,
      z: 0,
      rx: .065,
      rz: .055
    },
    {
      x: 0,
      y: .095,
      z: .004,
      rx: .062,
      rz: .052
    },
    {
      x: -side * .008,
      y: .18,
      z: .002,
      rx: .047,
      rz: .041
    },
    {
      x: -side * .015,
      y: .235,
      z: -.008,
      rx: .029,
      rz: .029
    }
  ], handSkin, 6);

  return {
    g,
    fingers: [],
    thumbBase,
    thumbTip: thumbBase
  };
}

// ============================================================
// WRIGLEY'S SPEARMINT GUM PACK
// ============================================================

function gumPackTexture() {
  const c =
    document.createElement('canvas');

  c.width = 1536;
  c.height = 640;

  const a = c.getContext('2d');

  a.fillStyle = '#fffdf8';

  a.fillRect(
    0, 0,
    c.width,
    c.height
  );

  a.fillStyle = '#ae2035';

  a.fillRect(0, 0, 175, 640);
  a.fillRect(1375, 0, 161, 640);

  a.fillStyle = '#fffdf8';

  a.beginPath();
  a.moveTo(105, 0);
  a.lineTo(1425, 0);
  a.lineTo(1320, 640);
  a.lineTo(180, 640);
  a.closePath();
  a.fill();

  a.fillStyle = '#ad2637';
  a.font = '900 104px Arial';
  a.textAlign = 'center';

  a.fillText(
    "WRIGLEY'S",
    790,
    175
  );

  a.fillStyle = '#065740';

  a.beginPath();
  a.moveTo(275, 235);
  a.lineTo(1160, 235);
  a.lineTo(1300, 332);
  a.lineTo(1160, 430);
  a.lineTo(275, 430);
  a.lineTo(195, 332);
  a.closePath();
  a.fill();

  a.strokeStyle = '#ffffff';
  a.lineWidth = 15;
  a.stroke();

  a.fillStyle = '#fff';
  a.font = '900 105px Arial';

  a.fillText(
    'SPEARMINT',
    770,
    363
  );

  a.fillStyle = '#ad2637';
  a.font = '800 54px Arial';

  a.fillText(
    'CHEWING GUM',
    780,
    512
  );

  a.font = '800 36px Arial';

  a.fillText(
    '7 STICKS',
    1320,
    570
  );

  a.fillStyle = '#176b4e';

  a.beginPath();

  a.ellipse(
    1350, 140,
    38, 25,
    -.3,
    0,
    Math.PI * 2
  );

  a.fill();

  const t = new THREE.CanvasTexture(c);

  t.colorSpace =
    THREE.SRGBColorSpace;

  t.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy()
  );

  return t;
}

function makeHands() {
  hands.clear();

  leftHand = createHand(-1);
  rightHand = createHand(1);

  for (const h of [leftHand, rightHand]) {
    h.fingers.forEach(f => {
      f.root.rotation.x = -.12;
      f.tip.rotation.x = -.28;
    });

    h.thumbBase.rotation.x = 0;
  }

  pack = new THREE.Group();

  hands.add(pack);

  pack.position.set(
    0, -.23, -1.03
  );

  pack.rotation.set(
    -.045, 0, 0
  );

  box(
    pack,
    1.02, .405, .18,
    wrapperWhite,
    0, 0, 0,
    .025
  );

  box(
    pack,
    .12, .407, .184,
    wrapperRed,
    -.46, 0, 0,
    .018
  );

  box(
    pack,
    .12, .407, .184,
    wrapperRed,
    .46, 0, 0,
    .018
  );

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(
      .965, .37
    ),

    new THREE.MeshBasicMaterial({
      map: gumPackTexture()
    })
  );

  label.position.z = .093;

  pack.add(label);

  box(
    pack,
    .96, .022, .185,
    wrapperWhite,
    0, .204, 0,
    .009
  );

  box(
    pack,
    .96, .022, .185,
    wrapperRed,
    0, -.204, 0,
    .009
  );

  box(
    pack,
    .74, .009, .014,
    wrapperGreen,
    0, .212, .03,
    .003
  );

  flap = new THREE.Group();

  flap.position.set(
    0, .204, -.01
  );

  pack.add(flap);

  box(
    flap,
    1, .145, .024,
    wrapperWhite,
    0, .072, 0,
    .008
  );

  box(
    flap,
    .13, .145, .026,
    wrapperRed,
    -.435, .072, 0,
    .006
  );

  box(
    flap,
    .13, .145, .026,
    wrapperRed,
    .435, .072, 0,
    .006
  );

  stick = new THREE.Group();

  pack.add(stick);

  stick.position.set(
    .16, .025, -.12
  );

  foilStick = box(
    stick,
    .145, .315, .055,
    foilMat,
    0, 0, 0,
    .012
  );

  for (let i = 0; i < 3; i++) {
    box(
      stick,
      .13, .009, .058,
      wrapperWhite,
      0,
      -.095 + i * .095,
      .004,
      .002
    );
  }

  chew = ball(
    hands,
    .052,
    M.gum,
    0, -.05, -.68
  );

  chew.visible = false;

  leftHand.g.position.set(
    -.66, -.44, -1.19
  );

  rightHand.g.position.set(
    .66, -.44, -1.19
  );
}

// ============================================================
// HUD AND WIND
// ============================================================

function hud() {
  $('floor').textContent = floor;

  $('score').textContent =
    score.toLocaleString();

  // Project the existing world-X wind onto the horizontal view plane.
  const magnitude = Math.abs(wind);
  const horizontal = wind * Math.cos(yaw);
  const forward = -wind * Math.sin(yaw);
  const direction = magnitude < .05 ? 'calm' :
    Math.abs(horizontal) >= Math.abs(forward)
      ? (horizontal > 0 ? 'right' : 'left')
      : (forward > 0 ? 'up' : 'down');
  $('wind').innerHTML = (direction === 'calm'
    ? '<span class="wind-calm" aria-label="No wind"></span>'
    : `<img class="wind-icon" src="./Icons/arrow_${direction}.png" alt="${direction}">`)
    + `<span>${magnitude.toFixed(1)}</span>`;

  $('powerText').textContent =
    Math.round(power) + '%';

  $('powerFill').style.width =
    power + '%';

  $('shots').innerHTML =
    '<div>GUM LEFT</div>' +
    '<div class="pieces">' +

    Array.from(
      { length: gumCapacity },

      (_, i) =>
        `<div class="piece ${
          i >= shots ? 'used' : ''
        }"></div>`
    ).join('') +

    '</div>';
}

// ============================================================
// DIFFICULTY AND AIMING
// ============================================================

function isHard() {
  return difficulty === 'hard';
}

function updateAimStatus() {
  const status = $('aimStatus');

  if (state !== 'aiming') {
    status.classList.add('hidden');
    return;
  }

  status.classList.remove('hidden');

  if (isHard()) {
    status.textContent =
      aimLocked
        ? charging
          ? 'RELEASE TO SPIT'
          : 'AIM LOCKED · HOLD TO CHARGE'
        : 'CLICK TO LOCK AIM';

    $('aimHint').textContent =
      aimLocked
        ? 'HOLD CLICK TO CHARGE · RELEASE TO SPIT'
        : 'TIME THE SWIVEL · CLICK TO LOCK';

    $('crosshair').classList.toggle(
      'aimLocked',
      aimLocked
    );
  } else {
    status.textContent =
      charging
        ? 'RELEASE TO SPIT'
        : aimGuideEnabled
          ? 'RED TRAJECTORY · FREE AIM'
          : 'NORMAL · FREE AIM';

    $('aimHint').textContent =
      charging
        ? 'RELEASE AT YOUR DESIRED POWER'
        : 'MOUSE TO AIM · HOLD CLICK TO CHARGE';

    $('crosshair').classList.remove(
      'aimLocked'
    );
  }
}

function suggestedPitch() {
  const dx =
    target.x - camera.position.x;

  const dz =
    target.z - camera.position.z;

  const distance =
    Math.hypot(dx, dz);

  const dy =
    target.y + (bigTarget?1.5:1.38) -
    (camera.position.y - .12);

  const speed = 5 + 65 * .24;
  const g = 9.81;

  const discriminant =
    speed ** 4 -
    g * (
      g * distance ** 2 +
      2 * dy * speed ** 2
    );

  if (discriminant < 0) {
    return aimAngles().pitch;
  }

  return clamp(
    Math.atan(
      (
        speed ** 2 -
        Math.sqrt(discriminant)
      ) /
      (g * distance)
    ),
    -1.52,
    .25
  );
}

function prepareAim(preserveView = false) {
  charging = false;
  power = MIN_POWER;
  chargeDirection = 1;
  aimLocked = !isHard();
  swivelTime = 0;

  const a = aimAngles();

  swivelCenter = a.yaw;

  swivelRange =
    floor <= 5 ? .48 :
    floor <= 8 ? .55 :
    .65;

  swivelSpeed =
    floor <= 5 ? .85 :
    floor <= 8 ? 1.25 :
    Math.min(
      2.1,
      1.55 + (floor - 9) * .07
    );

  if (!preserveView) {
    pitch = suggestedPitch();
    yaw = isHard() ? swivelCenter - swivelRange : a.yaw;
  }

  angles();

  state = 'aiming';

  $('crosshair').classList.remove(
    'hidden'
  );

  $('powerHud').classList.remove(
    'hidden'
  );

  updateAimStatus();
  hud();
}

function updateSwivel(dt) {
  if (
    state !== 'aiming' ||
    !isHard() ||
    aimLocked
  ) return;

  swivelTime +=
    dt * swivelSpeed;

  yaw =
    swivelCenter +
    Math.sin(
      swivelTime - Math.PI / 2
    ) * swivelRange;

  angles();
}

function startCharge() {
  if (
    state !== 'aiming' ||
    (isHard() && !aimLocked) ||
    charging
  ) return;

  charging = true;
  power = MIN_POWER;
  chargeDirection = 1;

  updateAimStatus();
  hud();
}

function updateCharge(dt) {
  if (
    state !== 'aiming' ||
    !charging
  ) return;

  power +=
    chargeDirection *
    CHARGE_SPEED *
    dt;

  if (power >= MAX_POWER) {
    power = MAX_POWER;
    chargeDirection = -1;
  }

  if (power <= MIN_POWER) {
    power = MIN_POWER;
    chargeDirection = 1;
  }

  hud();
}

function releaseCharge() {
  if (
    state !== 'aiming' ||
    !charging
  ) return;

  charging = false;

  spit();
}

// ============================================================
// FIRST-SHOT COMBO SYSTEM
// ============================================================

function resetStreak() {
  perfectStreak = 0;
  comboMultiplier = 1;
}

function hideCombo() {
  if (comboTimer !== null) {
    clearGameTimeout(comboTimer);
    comboTimer = null;
  }

  $('comboPopup').classList.add(
    'hidden'
  );

  $('comboPopup').classList.remove(
    'comboAnimate'
  );
}

function showCombo(points) {
  const el = $('comboPopup');
  $('comboMultiplier').classList.remove('truckCombo');

  $('comboLabel').textContent =
    perfectStreak === 1
      ? 'PERFECT SHOT!'
      : 'PERFECT COMBO!';

  $('comboMultiplier').textContent =
    comboMultiplier.toLocaleString() +
    '× COMBO';

  $('comboPoints').textContent =
    '+' +
    points.toLocaleString() +
    ' POINTS';

  $('comboStreak').textContent =
    perfectStreak === 1
      ? 'FIRST-SHOT BONUS!'
      : perfectStreak +
        ' PERFECT ROUNDS IN A ROW';

  el.classList.remove(
    'hidden',
    'comboAnimate'
  );

  void el.offsetWidth;

  el.classList.add(
    'comboAnimate'
  );

  if (comboTimer !== null) {
    clearGameTimeout(comboTimer);
  }

  comboTimer = gameTimeout(() => {
    el.classList.add('hidden');

    el.classList.remove(
      'comboAnimate'
    );

    comboTimer = null;
  }, 2800);
}

// ============================================================
// TRAJECTORY PREDICTION
// ============================================================

let guideLastKey = "", guideLastBuild = -Infinity;
function updateGuide() {
  const show =
    aimGuideEnabled &&
    state === 'aiming';

  guideLine.visible = show;
  landingRing.visible = show;

  if (!show) { guideLastKey = ""; return; }
  const key = [yaw,pitch,power,wind,height,target.x,target.y,target.z,bigTarget].join("|");
  const now = performance.now();
  if (key === guideLastKey || now-guideLastBuild < 33) return;
  guideLastKey=key; guideLastBuild=now;

  const direction =
    new THREE.Vector3();

  camera.getWorldDirection(
    direction
  );

  const origin =
    camera.position.clone()
      .addScaledVector(
        direction, .75
      );

  origin.y -= .12;

  const v =
    direction.multiplyScalar(
      5 + power * .24
    );

  const a = -.5 * 9.81;
  const b = v.y;
  const c = origin.y - .34;

  const disc =
    b * b - 4 * a * c;

  if (disc < 0) {
    guideLine.visible = false;
    landingRing.visible = false;
    return;
  }

  const t =
    (-b - Math.sqrt(disc)) /
    (2 * a);

  if (
    !Number.isFinite(t) ||
    t <= 0
  ) {
    guideLine.visible = false;
    landingRing.visible = false;
    return;
  }

  const points = [origin.clone()];
  const step=1/120, pos=origin.clone(), vel=v.clone();
  let landingY=.36;
  for(let sec=0;sec<12;sec+=step){
    const old=pos.clone();vel.y-=9.81*step;vel.x+=wind*step;pos.addScaledVector(vel,step);
    const top=target.y+(bigTarget?1.5:1.38);
    if(old.y>top&&pos.y<=top){const f=(old.y-top)/(old.y-pos.y);const q=old.clone().lerp(pos,f);if(bigTarget?Math.abs(q.x-target.x)<1.65&&Math.abs(q.z-target.z)<1.10:Math.hypot(q.x-target.x,q.z-target.z)<.55){points.push(q);landingY=top+.025;break;}}
    if(pos.y<=.34){points.push(old.lerp(pos,(old.y-.34)/(old.y-pos.y)));break;}
    if(points.length===1||sec%(.05)<step)points.push(pos.clone());
  }
  if(points.length<2){guideLine.visible=false;landingRing.visible=false;return;}
  guideLine.geometry.dispose();
  guideLine.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.min(96,points.length*2),.035,5,false);
  const landing=points[points.length-1];landingRing.position.set(landing.x,landingY,landing.z);

}

// ============================================================
// CAMERA AND LEVEL RESET
// ============================================================

function message(s) {
  $('message').textContent = s;
}

function angles() {
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

function aimAngles() {
  const d =
    target.clone()
      .add(
        new THREE.Vector3(
          0, 1.38, 0
        )
      )
      .sub(camera.position)
      .normalize();

  return {
    yaw: Math.atan2(-d.x, -d.z),
    pitch: Math.asin(d.y)
  };
}

function removeGum() {
  if (projectile) {
    scene.remove(projectile);

    projectile.geometry.dispose();

    projectile = null;
  }
}

function resetLevel() {
  renderer.shadowMap.needsUpdate = true;
  hideIntroGif();
  hideCombo();

  if (resultTimer !== null) {
    clearGameTimeout(resultTimer);
    resultTimer = null;
  }

  height =
    12 + (floor - 1) * 6;

  // Maintain visibility as the city grows.

  camera.far = Math.max(
    1000,
    height + 400
  );

  camera.updateProjectionMatrix();

  scene.fog.near =
    115 + (floor - 1) * 2;

  scene.fog.far =
    245 + (floor - 1) * 6;

  sun.position.set(
    -45,
    85 + (floor - 1) * 6,
    -30
  );

  sun.shadow.camera.far =
    400 + height;

  sun.shadow.camera.updateProjectionMatrix();

  gumCapacity=3+Math.floor(floor/5); shots= gumCapacity; shotsTaken=0; roundMultiplier=1; bigTarget=floor>=10;
  power = MIN_POWER;
  charging = false;

  wind =
    (Math.random() - .5) *
    Math.min(.5 * floor, 3);

  let x, z;

  for (let i = 0; i < 30; i++) {
    x =
      -8 + Math.random() * 16;

    z =
      -13 - Math.random() * 7;

    if (
      !previousTarget ||
      Math.hypot(
        x - previousTarget.x,
        z - previousTarget.z
      ) > 4
    ) break;
  }

  previousTarget = { x, z };

  target.set(x, .34, z);

  createCity(floor);
  makeBalcony();
  makeBin();
  makeHands();

  hands.visible = true;

  removeGum();

  hands.visible = false;
  intro = 0;
  if (!firstWalkPending) {
    camera.position.set(0, height, EDGE);
    prepareAim();
    message(isHard() ? 'CLICK TO LOCK YOUR AIM' : 'HOLD CLICK TO CHARGE');
    return;
  }
  firstWalkPending = false;
  camera.position.set(0, height, START);
  yaw = 0;
  pitch = -.16;
  angles();
  state = 'intro';
  if (!startupPreparing) showIntroGif();
  for (const id of ['crosshair','powerHud','aimStatus','message']) $(id).classList.add('hidden');
  hud();
}

// ============================================================
// INTRO ANIMATION
// ============================================================

function updateIntro(dt) {
  if (state !== 'intro') return;
  if (introStartedAt === null) return;
  intro = (performance.now() - introStartedAt) / 1000;
  if (introImage && intro * 1000 >= INTRO_GIF_DURATION) hideIntroGif();
  const p = Math.min(1, intro * 1000 / INTRO_DURATION);
  const t = ease(p);
  camera.position.set(0, height + Math.sin(p*Math.PI*6)*.025*Math.sin(p*Math.PI), lerp(START, EDGE, t));
  pitch = lerp(-.16, -.48, t);
  yaw = 0;
  angles();
  if (p >= 1) {
    hideIntroGif();
    camera.position.set(0,height,EDGE);
    prepareAim();
    $('message').classList.remove('hidden');
    message(isHard() ? 'CLICK TO LOCK YOUR AIM' : 'HOLD CLICK TO CHARGE');
  }
}

// ============================================================
// MOUSE AND KEYBOARD CONTROLS
// ============================================================

function lockMouse() {
  const p =
    renderer.domElement
      .requestPointerLock?.();

  p?.catch?.(() => {});
}

document.addEventListener(
  'pointerlockchange',
  () => {
    locked =
      document.pointerLockElement ===
      renderer.domElement;

    if (!locked && charging) {
      charging = false;
      power = MIN_POWER;

      hud();
      updateAimStatus();
    }

    if (
      state === 'aiming' &&
      !locked
    ) {
      message('FREE AIM · HOLD CLICK TO CHARGE');
    }
  }
);

document.addEventListener(
  'mousemove',
  e => {
    if (
      scoreboardPaused || restartPending || state !== 'aiming' ||
      (!locked && e.target !== renderer.domElement) ||
      !skinMenu.hidden ||
      isHard()
    ) return;

    yaw = clamp(
      yaw - e.movementX * .0022,
      -1.35,
      1.35
    );

    pitch = clamp(
      pitch - e.movementY * .0022,
      -1.54,
      .35
    );

    angles();
  }
);

document.addEventListener(
  'keydown',
  e => {
    if (scoreboardPaused || restartPending || state !== 'aiming') return;

    if ([
      'Space',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight'
    ].includes(e.code)) {
      e.preventDefault();
    }

    if (
      e.code === 'Space' &&
      !e.repeat
    ) {
      if (
        isHard() &&
        !aimLocked
      ) {
        aimLocked = true;

        updateAimStatus();

        message(
          'AIM LOCKED · HOLD TO CHARGE'
        );
      } else {
        startCharge();
      }
    }

    if (!isHard()) {
      if (e.code === 'ArrowLeft') {
        yaw += .035;
      }

      if (e.code === 'ArrowRight') {
        yaw -= .035;
      }

      if (e.code === 'ArrowUp') {
        pitch += .035;
      }

      if (e.code === 'ArrowDown') {
        pitch -= .035;
      }

      yaw = clamp(
        yaw,
        -1.35,
        1.35
      );

      pitch = clamp(
        pitch,
        -1.54,
        .35
      );

      angles();
    }
  }
);

document.addEventListener(
  'keyup',
  e => {
    if (
      e.code === 'Space' &&
      charging
    ) {
      releaseCharge();
    }
  }
);

renderer.domElement.addEventListener(
  'mousedown',
  e => {
    if (
      e.button !== 0 || scoreboardPaused || restartPending ||
      state !== 'aiming'
    ) return;

    if (!skinMenu.hidden) { setSkinMenu(false); return; }

    if (!locked) {
      lockMouse();
    }

    if (
      isHard() &&
      !aimLocked
    ) {
      aimLocked = true;

      updateAimStatus();

      message(
        'AIM LOCKED · HOLD TO CHARGE'
      );

      return;
    }

    startCharge();
  }
);

document.addEventListener(
  'mouseup',
  e => {
    if (
      e.button === 0 &&
      charging
    ) {
      releaseCharge();
    }
  }
);

// ============================================================
// SHOOTING
// ============================================================

function spit() {
  if (
    state !== 'aiming' ||
    shots <= 0
  ) return;

  shots--; shotsTaken++;

  hud();

  state = 'flying';
  flight = 0;

  updateAimStatus();

  guideLine.visible = false;
  landingRing.visible = false;

  const d =
    new THREE.Vector3();

  camera.getWorldDirection(d);

  velocity.copy(d)
    .multiplyScalar(
      5 + power * .24
    );

  projectile = new THREE.Mesh(
    new THREE.SphereGeometry(
      .14, 12, 10
    ),
    M.gum
  );

  projectile.scale.set(
    1.2, .65, .95
  );

  projectile.position
    .copy(camera.position)
    .addScaledVector(d, .75);

  projectile.position.y -= .12;

  projectile.castShadow = true;

  scene.add(projectile);

  message(
    'BON VOYAGE, GUM!'
  );
}

// ============================================================
// COLLISION DETECTION
// ============================================================

function segmentHit(a, b, c, r) {
  const v =
    b.clone().sub(a);

  const len =
    v.lengthSq();

  const t =
    len < 1e-8
      ? 0
      : clamp(
        c.clone()
          .sub(a)
          .dot(v) / len,
        0,
        1
      );

  return a.clone()
    .addScaledVector(v, t)
    .distanceTo(c) < r;
}

function popup(s, description = '') {
  const el = $('popup');
  el.textContent = s;
  if (description) {
    const subtitle = document.createElement('span');
    subtitle.textContent = description;
    Object.assign(subtitle.style, {
      display: 'block',
      fontSize: '0.45em',
      lineHeight: '1.2',
      marginTop: '0.35em',
      letterSpacing: '0.04em',
      textAlign: 'center'
    });
    el.appendChild(subtitle);
  }
  el.classList.add('show');
  popupTime = description ? 1.8 : 1.2;
}

// ============================================================
// SCORING
// ============================================================

function complete(hit) {
  if (state !== 'flying') return;

  if (hit) {
    const perfect =
      shotsTaken === 1;

    let points =
      floor * 100 * roundMultiplier;

    if (perfect) {
      perfectStreak++;

      comboMultiplier =
        2 ** perfectStreak;

      points *= comboMultiplier;

      showCombo(points);

    } else {
      resetStreak();

      popup(
        '+' +
        points.toLocaleString()
      );
    }

    score += points;

    hud();

    result(
      true,
      points,
      perfect
    );

    return;
  }

  if (shotsTaken === 1) {
    resetStreak();
  }

  state = 'between';
  wait = .7;

  message(
    shots
      ? 'SHOT MISSED · ' +
        shots + ' LEFT'
      : 'OUT OF GUM!'
  );
}

// ============================================================
// PROJECTILE PHYSICS
// ============================================================

function completeTruckBonus(){
  if(state!=='flying')return;
  state='truckBonus';
  charging=false;
  guideLine.visible=false;
  removeGum();
  const perfect=shotsTaken===1;
  if(perfect){perfectStreak++;comboMultiplier=2**perfectStreak;}else resetStreak();
  const bonusPoints=500*Math.ceil(floor/5);
  const points=floor*100*roundMultiplier*(perfect?comboMultiplier:1)+bonusPoints;
  const nextFloor=Math.min(20,floor+2);
  score+=points;
  hud();
  for(const id of ['crosshair','powerHud','aimStatus']) $(id).classList.add('hidden');
  message('SPECIAL DELIVERY!');
  showCombo(points);
  $('comboLabel').textContent='SPECIAL DELIVERY!';
  $('comboMultiplier').textContent='+'+bonusPoints.toLocaleString()+' BONUS';
  $('comboMultiplier').classList.add('truckCombo');
  $('comboStreak').textContent=nextFloor===floor+2?'SKIPPING TO FLOOR '+nextFloor:'FINAL FLOOR NEXT';
  resultTimer=gameTimeout(()=>{resultTimer=null;if(state!=='truckBonus')return;floor=nextFloor;resetLevel();},2800);
}
function updateFlight(dt) {
  if (
    state !== 'flying' ||
    !projectile
  ) return;

  flight += dt;

  previous.copy(
    projectile.position
  );

  velocity.y -= 9.81 * dt;
  velocity.x += wind * dt;

  projectile.position
    .addScaledVector(
      velocity, dt
    );

  projectile.rotation.x += dt * 6;
  projectile.rotation.z += dt * 4;

  // Swept collision in the moving vehicle's local frame, including its floating label.
  if(Math.min(previous.y,projectile.position.y)<=5) for(const c of cars){
    if((!c.bonusTruck&&!c.powerup)||c.collected)continue;
    if(Math.min(previous.y,projectile.position.y)>c.g.position.y+4.1 || Math.max(previous.y,projectile.position.y)<c.g.position.y-.2 || Math.min(previous.z,projectile.position.z)>c.g.position.z+2 || Math.max(previous.z,projectile.position.z)<c.g.position.z-2)continue;
    const oldX=Math.abs(c.g.position.x-c.previousX)>trafficLength/2?c.g.position.x:c.previousX;
    const a=new THREE.Vector3((previous.x-oldX)*c.dir,previous.y-c.g.position.y,previous.z-c.g.position.z);
    const b=new THREE.Vector3((projectile.position.x-c.g.position.x)*c.dir,projectile.position.y-c.g.position.y,projectile.position.z-c.g.position.z);
    const hit=(min,max)=>{let lo=0,hi=1;for(const k of ['x','y','z']){const d=b[k]-a[k];if(Math.abs(d)<1e-8){if(a[k]<min[k]||a[k]>max[k])return false;continue;}let t=(min[k]-a[k])/d,u=(max[k]-a[k])/d;if(t>u)[t,u]=[u,t];lo=Math.max(lo,t);hi=Math.min(hi,u);if(lo>hi)return false;}return true;};
    const bounds=(x0,y0,z0,x1,y1,z1)=>hit(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1));
    if(c.powerup?(bounds(-2.65,-.1,-1.35,2.65,1.35,1.35)||bounds(-.8,1.2,-1.1,1.65,2.45,1.1)||bounds(-2.45,1.2,-1.1,-.65,2.0,1.1)||bounds(-3.25,2.1,-1.75,.25,3.9,1.75)):bounds(-3.75,-.1,-1.5,3.65,3.4,1.5)){
        if(c.powerup){
          c.collected=true;c.rim.visible=false;c.label.visible=false;c.glowLight.visible=false;c.glowMat.opacity=0;
          shots=Math.min(gumCapacity,shots+1);shotsTaken--;
          if(c.powerup==='2X')roundMultiplier=2;
          if(c.powerup==='X4')roundMultiplier=4;
          if(c.powerup==='BIG'){bigTarget=true;makeBin();}
          if(c.powerup==='GUM'){gumCapacity++;shots=gumCapacity;}
          if(c.powerup==='PED'){peopleGroup.clear();pedestrians.length=0;}
          const bonus = powerupBonusPoints(floor);
          score += bonus;
          const description = ({'2X':'DOUBLE POINTS','X4':'QUADRUPLE POINTS','PED':'PEDESTRIANS REMOVED','GUM':'GUM RESTORED + EXTRA SLOT','BIG':'BIGGER TRASHCAN'})[c.powerup] || '';
          removeGum();prepareAim(true);
          popup(c.powerup+' POWER-UP!', description+' · +'+bonus.toLocaleString()+' POINTS');
          message(c.powerup+' POWER-UP · GUM REFUNDED');return;
        }
        completeTruckBonus();return;
    }
  }
  const opening =
    target.y + (bigTarget?1.5:1.38);

  if (
    previous.y > opening &&
    projectile.position.y <= opening &&
    velocity.y < 0
  ) {
    const t =
      (previous.y - opening) /
      (
        previous.y -
        projectile.position.y
      );

    const x = lerp(
      previous.x,
      projectile.position.x,
      t
    );

    const z = lerp(
      previous.z,
      projectile.position.z,
      t
    );

    if (
      (bigTarget ? Math.abs(x-target.x)<1.65 && Math.abs(z-target.z)<1.10 : Math.hypot(x-target.x,z-target.z)<.55)
    ) {
      complete(true);
      return;
    }
  }

  if(Math.min(previous.y,projectile.position.y)<=5) for (const p of pedestrians) {
    if (!p.g.visible) continue;
    const r = .7 * p.scale;
    const pp = p.g.position;
    if (Math.min(previous.y,projectile.position.y)>pp.y+1.3*p.scale+r || Math.max(previous.y,projectile.position.y)<pp.y-r || Math.min(previous.x,projectile.position.x)>pp.x+r || Math.max(previous.x,projectile.position.x)<pp.x-r || Math.min(previous.z,projectile.position.z)>pp.z+r || Math.max(previous.z,projectile.position.z)<pp.z-r) continue;
    const center =
      p.g.localToWorld(
        new THREE.Vector3(
          0, 1.3, 0
        )
      );

    if (
      segmentHit(
        previous,
        projectile.position,
        center,
        .7 * p.scale
      )
    ) {
      p.reaction = PED_HIT_DURATION;

      const penaltyRate = .50;
      const lost = Math.min(score, Math.round(score * penaltyRate));
      score -= lost;

      hud();

      popup(`-${lost.toLocaleString()} POINTS (${penaltyRate * 100}%)`);

      complete(false);

      message(
        'WATCH WHERE YOU SPIT!'
      );

      return;
    }
  }

  if (
    projectile.position.y <= .34 ||
    flight > 12
  ) {
    complete(false);
  }
}

function updateBetween(dt) {
  if (state !== 'between') return;

  wait -= dt;

  if (wait > 0) return;

  removeGum();

  if (shots <= 0) {
    result(false);
    return;
  }

  prepareAim(true);

  message(
    isHard()
      ? 'NEW SHOT · CLICK TO LOCK AIM'
      : shots +
        ' SHOTS LEFT · HOLD TO CHARGE'
  );
}

// ============================================================
// RESULT SCREEN
// ============================================================

function result(
  hit,
  points = 0,
  perfect = false
) {
  state =
    hit ? 'success' : 'out';

  charging = false;

  guideLine.visible = false;
  landingRing.visible = false;

  if (
    !hit && document.pointerLockElement ===
    renderer.domElement
  ) {
    document.exitPointerLock();
  }

  if (hit) {
    removeGum();
    for (const id of ['crosshair', 'powerHud', 'aimStatus']) $(id).classList.add('hidden');
    message('NEXT FLOOR · ' + (floor + 1));
    resultTimer = gameTimeout(() => {
      resultTimer = null;
      if (state !== 'success') return;
      if(floor>=20){showVictoryBonus();return;}
      floor++;
      resetLevel();
    }, perfect ? 2800 : 1200);
    return;
  }

  showArcadeResults();
}

// V80: award the fixed victory bonus once, after the final round popup.
function showVictoryBonus(){
  if(state!=='success' || floor!==20)return;
  state='victory';
  score+=5000;
  hud();
  popupTime=0;
  $('popup').classList.remove('show');
  showCombo(5000);
  $('comboLabel').textContent='ALL 20 FLOORS COMPLETE!';
  $('comboMultiplier').textContent='YOU WON!';
  $('comboPoints').textContent='+5,000 POINTS';
  $('comboStreak').textContent='VICTORY BONUS!';
  resultTimer=gameTimeout(()=>{
    resultTimer=null;
    if(state!=='victory')return;
    state='out';
    if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();
    showArcadeResults(true);
  },2800);
}

// V64: local arcade leaderboard and full-run restart.
// Public Supabase URL and publishable (or anon) key only. Never use a service-role key.
const leaderboardURL = '';
const leaderboardKey = '';
const sharedEnabled = Boolean(leaderboardURL && leaderboardKey);
let sharedScores = [];
async function leaderboardRequest(method='GET', entry=null){
 const base=leaderboardURL.replace(/\/$/,'')+'/rest/v1/gum_scores';
 const headers={apikey:leaderboardKey,Authorization:'Bearer '+leaderboardKey,'Content-Type':'application/json'};
 if(method==='POST'){
  const response=await fetch(base+'?select=id,initials,score,floor',{method,headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(entry)});
  if(!response.ok)throw Error('Leaderboard request failed: '+response.status);
  const result=await response.json();return result[0];
 }
 const response=await fetch(base+'?select=id,initials,score,floor&order=score.desc,floor.desc,id.asc&limit=10',{headers});
 if(!response.ok)throw Error('Leaderboard request failed: '+response.status);
 return await response.json();
}
function renderSharedRows(rows,entries,selected=null,pending=null){
 rows.replaceChildren();
 entries.slice(0,10).forEach((r,i)=>{
  const tr=document.createElement('tr');
  if(r===pending)tr.classList.add('arcadePendingScore');
  if(selected && (r===selected || (selected.id!=null && r.id!=null && String(r.id)===String(selected.id))))tr.classList.add('arcadeNewScore');
  [i+1,r.initials,Number(r.score).toLocaleString(),r.floor].forEach((v,col)=>{
    const td=document.createElement('td');td.textContent=v;
    if(col===1){
      td.style.position='relative';
      const name=document.createElement('span');name.style.cssText='position:relative;display:inline-block;min-width:3ch;';
      const nameText=document.createElement('span');nameText.className='arcadeInitialsText';nameText.textContent=v || '\u00a0';name.append(nameText);
      if(i===0){
      const crown=document.createElement('span');crown.style.cssText='position:absolute;right:calc(100% + 7px);top:50%;transform:translateY(-50%);width:23px;height:20px;display:block;';
      crown.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 52" width="100%" height="100%" role="img" aria-label="First place"><path fill="#ee4145" d="M5 14 Q2 12 3 17 L7 39 Q8 47 30 47 Q52 47 53 39 L57 17 Q58 12 54 14 L41 21 L32 3 Q30 0 28 3 L19 21 Z"/><ellipse cx="30" cy="40" rx="23" ry="8" fill="#ee4145"/></svg>';
      name.prepend(crown);
      }
      td.replaceChildren(name);
    }
    tr.append(td);
  });rows.append(tr);
 });
 if(!entries.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=4;td.textContent='NO SCORES YET';tr.append(td);rows.append(tr);}
 const resetRow=document.createElement('tr');resetRow.className='arcadeResetRow';const resetCell=document.createElement('td');resetCell.colSpan=4;const resetButton=document.createElement('button');resetButton.type='button';resetButton.className='arcadeResetScores';resetButton.textContent='RESET SCORES';resetCell.append(resetButton);resetRow.append(resetCell);rows.append(resetRow);
}
async function refreshShared(rows,note,render=entries=>renderSharedRows(rows,entries)){
 if(!sharedEnabled)return;
 note.textContent='LOADING GLOBAL SCORES…';
 try{sharedScores=await leaderboardRequest();if(rows.dataset.submitting)return;render(sharedScores);note.textContent='GLOBAL HIGH SCORES';}
 catch(e){if(rows.dataset.submitting)return;note.hidden=false;note.textContent='GLOBAL SCORES UNAVAILABLE · SHOWING LOCAL RANK';render(rankedScores());}
}
const arcadeKey='wrigleys-gum-drop-high-scores-v1';
let arcadeScores=[];
try { const data=JSON.parse(localStorage.getItem(arcadeKey)||'[]'); if(Array.isArray(data)) arcadeScores=data.filter(r=>r&&/^[A-Z]{3}$/.test(r.initials)&&Number.isFinite(r.score)&&Number.isFinite(r.floor)); } catch(e) { console.warn('Leaderboard storage unavailable',e); }
function rankedScores(){return arcadeScores.slice().sort((a,b)=>b.score-a.score||b.floor-a.floor).slice(0,10);}
arcadeScores=rankedScores();
// V95: reset the local leaderboard, never grant public global deletion.
function bindArcadeReset(panel,render,canReset=()=>true){
 const note=panel.querySelector('.arcadeNote');
 panel.onclick=e=>{
  if(!e.target.closest('.arcadeResetScores')||!canReset())return;
  if(sharedEnabled){note.hidden=false;note.textContent='GLOBAL SCORES CAN ONLY BE RESET BY AN ADMINISTRATOR';return;}
  if(!window.confirm('Reset all saved high scores on this device? This cannot be undone.'))return;
  try{localStorage.removeItem(arcadeKey);}catch(err){note.hidden=false;note.textContent='COULD NOT RESET SAVED SCORES · TRY AGAIN';return;}
  arcadeScores=[];
  note.hidden=true;
  render();
 };
}

// V91: preview the unsaved score at its estimated rank without persisting it.
function previewScoreEntries(entries,pending){
 return [...entries,pending].sort((a,b)=>b.score-a.score||b.floor-a.floor).slice(0,10);
}
// V98: exact points needed to qualify for the top ten, including tie rules.
function arcadePointsShort(entries,pending){
 const tenth=entries.slice().sort((a,b)=>b.score-a.score||b.floor-a.floor)[9];
 if(!tenth)return 0;
 return Math.max(0,Math.ceil(tenth.score-pending.score+(pending.floor>tenth.floor?0:1)));
}
function scrollArcadeRow(rows,selector){
 const row=rows.querySelector(selector),scroller=rows.closest('.arcadeTable');
 if(row&&scroller){const r=row.getBoundingClientRect(),c=scroller.getBoundingClientRect();scroller.scrollTop+=r.top-c.top-(scroller.clientHeight-r.height)/2;}
}
function showArcadeResults(won=false){
  hideCombo();
  for(const id of ['crosshair','powerHud','aimStatus','message']) $(id).classList.add('hidden');
  const screen=$('resultScreen');
  const panel=screen.querySelector('.panel');
  panel.classList.add('arcadePanel');
  panel.innerHTML=`<h2>${won?'YOU WIN!':'GAME OVER!'}</h2>${won?'<div class="arcadeEyebrow">FINAL FLOOR COMPLETE</div>':''}<div class="arcadeStats"><div>FINAL SCORE<strong id="arcadeScore"></strong></div><div>FLOOR REACHED<strong id="arcadeFloor"></strong></div></div><div class="arcadeEyebrow">HIGH SCORES</div><div class="arcadeTable"><table><thead><tr><th>RANK</th><th>NAME</th><th>SCORE</th><th>FLOOR</th></tr></thead><tbody id="arcadeRows"></tbody></table></div><form id="arcadeForm"><label for="arcadeInitials">ENTER YOUR INITIALS</label><input id="arcadeInitials" maxlength="3" minlength="3" pattern="[A-Z]{3}" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="AAA"><div class="arcadePointsShort" role="status" hidden></div><button type="submit">SAVE SCORE</button></form><div class="arcadeNote" role="status" hidden></div>`;
  $('arcadeScore').textContent=score.toLocaleString(); $('arcadeFloor').textContent=floor;
  const rows=$('arcadeRows');
  const pending={initials:'',score,floor};
  const input=$('arcadeInitials');
  const form=$('arcadeForm');
  const note=panel.querySelector('.arcadeNote');
  const shortMessage=form.querySelector('.arcadePointsShort');
  let saved=false,qualifies=false;
  const renderPreview=entries=>{
    const preview=previewScoreEntries(entries,pending);
    qualifies=preview.includes(pending);
    renderSharedRows(rows,preview,null,pending);
    form.querySelector('label').hidden=!qualifies;input.hidden=!qualifies;input.style.display=qualifies?'':'none';input.required=qualifies;
    form.querySelector('button').textContent=qualifies?'SAVE SCORE':'PLAY AGAIN';
    const short=qualifies?0:arcadePointsShort(entries,pending);
    shortMessage.hidden=qualifies||short===0;
    shortMessage.textContent=shortMessage.hidden?'':`You were ${short.toLocaleString()} ${short===1?'point':'points'} away from the leaderboard!`;
    if(qualifies)scrollArcadeRow(rows,'.arcadePendingScore');
  };
  renderPreview(rankedScores());
  input.addEventListener('input',()=>{
    input.value=input.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
    pending.initials=input.value;
    const liveName=rows.querySelector('.arcadePendingScore .arcadeInitialsText');
    if(liveName)liveName.textContent=pending.initials || '\u00a0';
  });
  bindArcadeReset(panel,()=>{if(saved)renderSharedRows(rows,[]);else renderPreview([]);},()=>!form.querySelector('button').disabled);
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(state!=='out')return;
    if(saved||!qualifies){
      screen.classList.add('hidden');runSeed=newRunSeed();floor=1;score=0;resetStreak();previousTarget=null;firstWalkPending=true;popupTime=0;$('popup').classList.remove('show');resetLevel();return;
    }
    if(!/^[A-Z]{3}$/.test(input.value))return;
    const submit=form.querySelector('button');if(submit.disabled)return;submit.disabled=true;input.disabled=true;rows.dataset.submitting='true';
    const localEntry={initials:input.value,score,floor};let remoteEntry=null;
    if(sharedEnabled){try{sharedScores=await leaderboardRequest();if(!previewScoreEntries(sharedScores,pending).includes(pending)){submit.disabled=false;input.disabled=false;delete rows.dataset.submitting;renderPreview(sharedScores);return;}remoteEntry=await leaderboardRequest('POST',localEntry);}catch(err){note.hidden=false;note.textContent='COULD NOT SAVE GLOBAL SCORE · TRY AGAIN';submit.disabled=false;input.disabled=false;delete rows.dataset.submitting;return;}}
    arcadeScores.push(localEntry);arcadeScores=rankedScores();
    try{localStorage.setItem(arcadeKey,JSON.stringify(arcadeScores));}catch(err){console.warn('Leaderboard could not be saved persistently',err);}
    saved=true;
    if(sharedEnabled){
      try{sharedScores=await leaderboardRequest();if(!remoteEntry)throw Error('Saved score not returned');renderSharedRows(rows,sharedScores,remoteEntry);note.textContent='GLOBAL HIGH SCORES · YOUR SCORE HIGHLIGHTED';}
      catch(err){renderSharedRows(rows,rankedScores(),localEntry);note.hidden=false;note.textContent='SCORE SAVED · GLOBAL RANK UNAVAILABLE · SHOWING LOCAL RANK';}
    }else{renderSharedRows(rows,rankedScores(),localEntry);note.textContent='YOUR SCORE HIGHLIGHTED · SCORES SAVED ON THIS DEVICE';}
    form.querySelector('label').hidden=true;input.hidden=true;input.style.display='none';submit.textContent='PLAY AGAIN';submit.disabled=false;
    submit.focus({preventScroll:true});
    scrollArcadeRow(rows,'.arcadeNewScore');
  });
  screen.classList.remove('hidden');(qualifies?input:form.querySelector('button')).focus({preventScroll:true});scrollArcadeRow(rows,'.arcadePendingScore');refreshShared(rows,note,renderPreview);
}

// ============================================================
// MAIN ANIMATION LOOP
// ============================================================

// ============================================================
// V18: VINTAGE WRIGLEY'S ATMOSPHERE
// ============================================================
const vintageSky = new THREE.Mesh(
  new THREE.SphereGeometry(1200, 32, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      upper: { value: new THREE.Color('#c1d4bc') },
      horizon: { value: new THREE.Color('#f2e8d2') }
    },
    vertexShader: `varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform vec3 upper;
      uniform vec3 horizon;
      varying vec3 vDirection;
      void main() {
        float h = smoothstep(0.0, 0.65, normalize(vDirection).y);
        gl_FragColor = vec4(mix(horizon, upper, h), 1.0);
        #include <colorspace_fragment>
      }`
  })
);
vintageSky.frustumCulled = false;
vintageSky.renderOrder = -100;
scene.add(vintageSky);

// V20: soft atmospheric cloud sprites, without solid geometry.
const vintageClouds = new THREE.Group();
scene.add(vintageClouds);
const cloudRandom = rng(38172);
const cloudOrbits = [];
for (let i = 0; i < 12; i++) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 192;
  const ctx = canvas.getContext('2d');
  for (let j = 0; j < 26; j++) {
    const x = 85 + cloudRandom() * 342;
    const y = 96 + (cloudRandom() - .5) * 55;
    const r = 35 + cloudRandom() * 45;
    ctx.save(); ctx.translate(x,y); ctx.scale(1.25,.65);
    const g = ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'rgba(255,253,241,0.25)');
    g.addColorStop(.45,'rgba(255,253,241,0.16)');
    g.addColorStop(1,'rgba(255,253,241,0)');
    ctx.fillStyle=g; ctx.fillRect(-r,-r,r*2,r*2); ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const cloud = new THREE.Sprite(new THREE.SpriteMaterial({
    map:texture, transparent:true, opacity:.88, depthWrite:false,
    fog:false, toneMapped:false
  }));
  const size = 2.24 * (85 + cloudRandom()*100);
  cloud.scale.set(size,size*(.22+cloudRandom()*.12),1);
  vintageClouds.add(cloud);
  cloudOrbits.push({cloud, angle:i*Math.PI*2/12+cloudRandom()*.3,
    radius:330+cloudRandom()*260, altitude:85+cloudRandom()*155,
    speed:.0056+cloudRandom()*.0084});
}

// V31: restore V21 angular mountains and snowcaps at V30 peak heights.
const mountainGroup = new THREE.Group();
scene.add(mountainGroup);
function alpineRange(radius, phase, amplitude, baseColor, haze, snowy) {
  const profile = [0.10,.18,.35,.25,.53,1,.62,.42,.51,.22,.14,.09];
  const summits = [1,.72,.91,.63,1.08,.81];
  const count = profile.length * summits.length;
  const positions=[], colors=[];
  const rock=new THREE.Color(baseColor), snow=new THREE.Color('#fffdf1');
  const mist=new THREE.Color('#f2e8d2');
  const rows=[];
  for(let i=0;i<=count;i++) {
    const k=i%count, sector=Math.floor(k/profile.length), j=k%profile.length;
    const t=k/count*Math.PI*2+phase;
    const h=22+amplitude*summits[sector]*profile[j];
    const snowFraction=.68+.08*Math.sin(k*2.7);
    const ridgeR=radius+25*Math.sin(k*1.7);
    const point=(r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];
    rows.push([point(radius-190,-5),point(radius-105,h*.35),
      point(ridgeR-35,h*snowFraction),point(ridgeR,h)]);
  }
  function tri(a,b,c,color){
    for(const v of [a,b,c]){positions.push(...v);colors.push(color.r,color.g,color.b);}
  }
  for(let i=0;i<count;i++) for(let j=0;j<3;j++) {
    const a=rows[i][j], b=rows[i+1][j], c=rows[i][j+1], d=rows[i+1][j+1];
    const isSnow=snowy && j===2 && Math.min(c[1],d[1])>amplitude*.48;
    const color=(isSnow?snow:rock).clone();
    const shade=.91+.10*Math.sin(i*2.1+j);
    const c1=color.clone().multiplyScalar(isSnow?1:shade).lerp(mist,haze+(j===0?.13:0));
    const c2=color.clone().multiplyScalar(isSnow?.98:shade*.90).lerp(mist,haze+(j===0?.13:0));
    tri(a,b,c,c1);tri(b,d,c,c2);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  mountainGroup.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,fog:false,toneMapped:false
  })));
}
alpineRange(1050,.10,460*1.04/1.08,'#a9bfae',.32,true);
alpineRange(850,.17,145*1.04/1.08,'#78978a',.28,false);

// Static, very faint print grain; affects the 3D canvas only.
const grainCanvas = document.createElement('canvas');
grainCanvas.width = grainCanvas.height = 128;
const grainContext = grainCanvas.getContext('2d');
const grainPixels = grainContext.createImageData(128, 128);
for (let i = 0; i < grainPixels.data.length; i += 4) {
  const shade = cloudRandom() < .5 ? 0 : 255;
  grainPixels.data[i] = grainPixels.data[i + 1] = grainPixels.data[i + 2] = shade;
  grainPixels.data[i + 3] = Math.floor(cloudRandom() * 100);
}
grainContext.putImageData(grainPixels, 0, 0);
const grainOverlay = document.createElement('div');
Object.assign(grainOverlay.style, {
  position: 'absolute', inset: '0', pointerEvents: 'none',
  zIndex: '1', opacity: '0.045',
  backgroundImage: `url(${grainCanvas.toDataURL()})`,
  backgroundRepeat: 'repeat'
});
$('game').appendChild(grainOverlay);

function updateVintageAtmosphere(dt) {
  vintageSky.position.copy(camera.position);
  for (const orbit of cloudOrbits) {
    orbit.angle += dt * orbit.speed;
    orbit.cloud.position.set(
      Math.cos(orbit.angle) * orbit.radius,
      camera.position.y + orbit.altitude,
      Math.sin(orbit.angle) * orbit.radius
    );
    // Sprites face the camera automatically.
  }
}

// V65: preserve original full rendering resolution; no adaptive downsampling.
function batchStaticCity() {
  city.updateMatrixWorld(true);
  const excluded=new Set([advertisementGroup,...cars.map(c=>c.g)]);
  const batches=new Map(), world=new THREE.Vector3();
  function visit(o) {
    if(excluded.has(o)||!o.visible)return;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.layers.mask===1&&
       !Array.isArray(o.material)&&!o.material.transparent&&!o.material.map&&
       !o.material.alphaTest&&o.geometry&&o.children.length===0) {
      world.setFromMatrixPosition(o.matrixWorld);
      const key=[o.geometry.id,o.material.id,o.castShadow,o.receiveShadow,Math.floor(world.x/32),Math.floor(world.z/32)].join(':');
      if(!batches.has(key))batches.set(key,[]);
      batches.get(key).push(o);
    }
    for(const child of o.children)visit(child);
  }
  visit(city);
  const inverse=city.matrixWorld.clone().invert(), matrix=new THREE.Matrix4();
  for(const list of batches.values()) {
    if(list.length<3)continue;
    const first=list[0], batch=new THREE.InstancedMesh(first.geometry,first.material,list.length);
    batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
    list.forEach((o,i)=>{matrix.multiplyMatrices(inverse,o.matrixWorld);batch.setMatrixAt(i,matrix);o.layers.set(31);});
    batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();city.add(batch);
    // Freeze original static mesh local matrices; retain originals for city queries.
    for(const o of list) o.matrixAutoUpdate=false;
  }
}
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const rawDt=clock.getDelta();
  const dt=Math.min(rawDt,.10);

  if (startupPreparing || scoreboardPaused || restartPending) return;
  refreshRunControls();
  tickGameTimers(dt);
  if (typeof updateAdPlane === "function" && adPlaneReady) updateAdPlane(dt);
  updateIntro(dt);
  updateVintageAtmosphere(dt);
  updateSwivel(dt);
  updateCharge(dt);
  updateGuide();
  const steps=Math.max(1,Math.ceil(dt/(1/60)));
  for(let i=0;i<steps;i++){const step=dt/steps;updateCars(step);updateFlight(step);updatePeople(step,i===steps-1);}
  updateBetween(dt);

  if (popupTime > 0) {
    popupTime -= dt;

    if (popupTime <= 0) {
      $('popup').classList.remove(
        'show'
      );
    }
  }

  const glow =
    bin.getObjectByName('glow');

  if (glow) {
    const pulse = 1 + Math.sin(clock.elapsedTime * Math.PI * 2 / 2.8) * .12;
    glow.scale.set(pulse, bigTarget?1:pulse, bigTarget?pulse:1);
    glow.position.y = 1.73;
    glow.material.opacity = .82 + .16 * Math.sin(clock.elapsedTime * Math.PI * 2 / 2.8);
  }

  const shadowNow=performance.now();
  if(shadowNow-lastShadowUpdate>=(state==='flying'?500:180)){renderer.shadowMap.needsUpdate=true;lastShadowUpdate=shadowNow;}
  renderer.render(
    scene,
    camera
  );
}

// ============================================================
// WINDOW RESIZE
// ============================================================

addEventListener(
  'resize',
  () => {
    camera.aspect =
      innerWidth / innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      innerWidth,
      innerHeight
    );
  }
);

// ============================================================
// INITIALIZE GAME
// ============================================================

createCity(1);

target.set(
  0, .34, -13
);

camera.position.set(
  0, 12, START
);

makeBalcony();
makeBin();
makeHands();

hands.visible = false;

angles();
hud();
animate();

const startupAds = preloadAdvertisements();


// ============================================================
// GUM SPIT V17
// EXTENDED CITY, CONNECTED ROADS AND UPDATED COLORS
// ============================================================

const V17_GRASS = '#b3cea5';
const V17_RED = '#ee4145';

// ============================================================
// UPDATED MATERIALS
// ============================================================

M.grass.color.set(V17_GRASS);
M.grass2.color.set(V17_GRASS);

const v17BinRed = new THREE.MeshStandardMaterial({
  color: V17_RED,
  roughness: .8
});

const v17BinDarkRed = new THREE.MeshStandardMaterial({
  color: V17_RED,
  roughness: .9
});

// ============================================================
// EXTENDED CITY GROUP
// ============================================================

const v17Outskirts = new THREE.Group();

scene.add(v17Outskirts);

const v17Ground = new THREE.Mesh(
  new THREE.PlaneGeometry(6000, 6000),
  M.grass
);

v17Ground.rotation.x = -Math.PI / 2;
v17Ground.position.y = -.53;
v17Ground.receiveShadow = true;

scene.add(v17Ground);

// ============================================================
// DISTANT BUILDING MATERIALS
// ============================================================

const v17Palette = [
  '#174b45',
  '#d8e2c8',
  '#4a7567',
  '#fffdf1',
  '#ee4145',
  '#90192a'
];

const v17DistantMaterials = v17Palette.map(color =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 1
  })
);

const v17RoofMaterials = v17Palette.map(color =>
  new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(.78),
    roughness: 1
  })
);

const v17WindowMaterial =
  new THREE.MeshStandardMaterial({
    color: '#829f91',
    roughness: .8
  });

const v17LitWindowMaterial =
  new THREE.MeshStandardMaterial({
    color: '#e8d7a5',
    roughness: 1
  });

// ============================================================
// SHARED GEOMETRY
// ============================================================

const v17CubeGeometry = new THREE.BoxGeometry(1, 1, 1);

const v17BuildingRecords = [];

function v17AddBox(
  parent,
  w, h, d,
  material,
  x, y, z
) {
  const mesh = new THREE.Mesh(
    v17CubeGeometry,
    material
  );

  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);

  mesh.castShadow = false;
  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

// ============================================================
// CLEAN UP PREVIOUS OUTSKIRTS
// ============================================================

function v17ClearOutskirts() {
  v17Outskirts.traverse(object => {
    if (object.isInstancedMesh) {
      object.dispose();
    }
  });

  v17Outskirts.clear();
  v17BuildingRecords.length = 0;
}

// ============================================================
// OUTER ROAD NETWORK
// ============================================================

function v17HorizontalRoad(z, startX, endX) {
  const length = endX - startX;

  v17AddBox(
    v17Outskirts,
    length, .12, 14,
    M.road,
    (startX + endX) / 2,
    .025,
    z
  );
}

function v17VerticalRoad(x, startZ, endZ) {
  const length = endZ - startZ;

  v17AddBox(
    v17Outskirts,
    13, .12, length,
    M.road,
    x,
    .027,
    (startZ + endZ) / 2
  );
}

// ============================================================
// INSTANCED MESH HELPER
// ============================================================

function v17Instances(material, records) {
  if (!records.length) return;

  const mesh = new THREE.InstancedMesh(
    v17CubeGeometry,
    material,
    records.length
  );

  const dummy = new THREE.Object3D();

  records.forEach((record, i) => {
    dummy.position.set(
      record.x,
      record.y,
      record.z
    );

    dummy.scale.set(
      record.w,
      record.h,
      record.d
    );

    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();

    mesh.setMatrixAt(i, dummy.matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;

  mesh.castShadow = false;
  mesh.receiveShadow = true;

  v17Outskirts.add(mesh);
}

// ============================================================
// BUILDING COLOR SELECTION
// ============================================================

function v17ChooseColor(x, z, w, d, random) {
  const excluded = new Set();

  const allBuildings = [
    ...placedBuildings,
    ...v17BuildingRecords
  ];

  for (const b of allBuildings) {
    const gapX =
      Math.abs(x - b.x) -
      (w + b.w) / 2;

    const gapZ =
      Math.abs(z - b.z) -
      (d + b.d) / 2;

    if (gapX < 4 && gapZ < 4) {
      excluded.add(b.colorIndex);
    }
  }

  const available = v17Palette
    .map((_, i) => i)
    .filter(i => !excluded.has(i));

  if (!available.length) {
    return null;
  }

  return available[
    Math.floor(random() * available.length)
  ];
}

// ============================================================
// PREVENT BUILDINGS FROM OVERLAPPING
// ============================================================

function v17CanPlaceBuilding(x, z, w, d) {
  const allBuildings = [
    ...placedBuildings,
    ...v17BuildingRecords
  ];

  for (const b of allBuildings) {
    const overlapX =
      Math.abs(x - b.x) <
      (w + b.w) / 2 + 1;

    const overlapZ =
      Math.abs(z - b.z) <
      (d + b.d) / 2 + 1;

    if (overlapX && overlapZ) {
      return false;
    }
  }

  return true;
}

// ============================================================
// DISTANT BUILDING GENERATION
// ============================================================

function v17CreateSkyline(level) {
  const random = worldRng(816271 + level * 8191);

  const walls = Array.from(
    { length: 6 },
    () => []
  );

  const roofs = Array.from(
    { length: 6 },
    () => []
  );

  const windows = [];
  const litWindows = [];
  const sidewalks = [];

  function addBuilding(x, z, w, d, h, detailed) {
    if (!v17CanPlaceBuilding(x, z, w, d)) {
      return;
    }

    const colorIndex = v17ChooseColor(
      x, z, w, d, random
    );

    if (colorIndex === null) return;

    v17BuildingRecords.push({
      x,
      z,
      w,
      d,
      h,
      colorIndex
    });

    walls[colorIndex].push({
      x,
      y: .38 + h / 2,
      z,
      w,
      h,
      d
    });

    roofs[colorIndex].push({
      x,
      y: h + .58,
      z,
      w: w + .5,
      h: .4,
      d: d + .5
    });

    // Rooftop utility structures.

    if (random() < .6) {
      roofs[colorIndex].push({
        x: x + w * .18,
        y: h + 1.2,
        z: z + d * .15,
        w: 2.8,
        h: 1.2,
        d: 2.6
      });
    }

    // Preserve detailed windows on the nearer outskirts.
    // Faraway buildings use fewer windows for performance.

    const floorSpacing = 3.2;
    const windowSpacing = 2.7;

    const rows = Math.max(
      1,
      Math.floor((h - 2) / floorSpacing)
    );

    const columns = Math.max(
      2,
      Math.floor(w / windowSpacing)
    );

    const sideColumns = Math.max(
      2,
      Math.floor(d / windowSpacing)
    );

    for (let row = 0; row < rows; row++) {
      const y = 3.2 + row * floorSpacing;

      if (y > h - .7) break;

      for (let col = 0; col < columns; col++) {
        const xx =
          x - w / 2 +
          (col + .5) * w / columns;

        for (const side of [-1, 1]) {
          const list =
            random() < .12
              ? litWindows
              : windows;

          list.push({
            x: xx,
            y,
            z: z + side * (d / 2 + .065),
            w: 1.25,
            h: 1.55,
            d: .13
          });
        }
      }

      for (let col = 0; col < sideColumns; col++) {
        const zz =
          z - d / 2 +
          (col + .5) * d / sideColumns;

        for (const side of [-1, 1]) {
          const list =
            random() < .12
              ? litWindows
              : windows;

          list.push({
            x: x + side * (w / 2 + .065),
            y,
            z: zz,
            w: .13,
            h: 1.55,
            d: 1.25
          });
        }
      }
    }
  }

  // ==========================================================
  // OUTER CITY GRID
  // ==========================================================

  const xBlocks = [
    -408, -360, -312, -264,
    -216, -168, -120, -72,
    -24, 24, 72, 120,
    168, 216, 264, 312,
    360, 408
  ];

  const zBlocks = [
    320, 272, 224, 176,
    128, 80, 32,
    -10, -58, -106,
    -154, -202, -250,
    -298, -346, -394,
    -442, -490
  ];

  for (const x of xBlocks) {
    for (const z of zBlocks) {

      // Do not replace or cover the original playable city.

      const insideOriginalCity =
        Math.abs(x) <= 145 &&
        z >= -215 &&
        z <= 65;

      if (insideOriginalCity) continue;

      const distance = Math.hypot(x, z);

      const detailed = distance < (level>5?180:290);

      // Occasional open areas prevent a monotonous skyline.

      if (random() < .045) continue;

      sidewalks.push({
        x,
        y: .17,
        z,
        w: 33,
        h: .34,
        d: 33
      });

      const growth =
        (level - 1) *
        (detailed ? 1.6 : 1.15);

      const count =
        detailed && random() < .65
          ? 2
          : 1;

      for (let i = 0; i < count; i++) {
        const w =
          count === 2
            ? 13
            : 22 + random() * 6;

        const d = 20 + random() * 8;

        const px =
          x +
          (i - (count - 1) / 2) * 15;

        const h =
          10 +
          random() * 23 +
          growth;

        addBuilding(
          px,
          z,
          w,
          d,
          h,
          detailed
        );
      }
    }
  }

  // Fill the empty spaces immediately outside the
  // original left and right edges.

  for (const side of [-1, 1]) {
    for (let z = -190; z <= 50; z += 48) {
      addBuilding(
        side * 147,
        z,
        14,
        22,
        12 +
          random() * 15 +
          (level - 1) * 2.4,
        true
      );
    }
  }

  // Build all distant structures using instancing.
  // This reduces the number of rendering draw calls.

  for (let i = 0; i < 6; i++) {
    v17Instances(
      v17DistantMaterials[i],
      walls[i]
    );

    v17Instances(
      v17RoofMaterials[i],
      roofs[i]
    );
  }

  v17Instances(
    M.walk,
    sidewalks
  );

  v17Instances(
    v17WindowMaterial,
    windows
  );

  v17Instances(
    v17LitWindowMaterial,
    litWindows
  );
}

// ============================================================
// CONNECT THE ORIGINAL STREETS TO THE OUTSKIRTS
// ============================================================

function v17CreateRoadNetwork() {
  const left = -432;
  const right = 432;

  const front = -514;
  const back = 344;

  // Extend the existing horizontal streets.

  for (const z of [-34, -82, -130, 55]) {
    v17HorizontalRoad(z, left, -149);
    v17HorizontalRoad(z, 149, right);
  }

  // Continue the original vertical streets.

  for (const x of [-96, -48, 0, 48, 96]) {
    v17VerticalRoad(x, front, -222);
  }

  // Outer streets running vertically.

  for (let x = -432; x <= 432; x += 48) {
    if (Math.abs(x) >= 144) {
      v17VerticalRoad(x, front, back);
    } else {
      v17VerticalRoad(x, front, -222);
      v17VerticalRoad(x, 65, back);
    }
  }

  // Outer streets running horizontally.

  const horizontalRoads = [
    -514, -466, -418,
    -370, -322, -274,
    -226, 104, 152,
    200, 248, 296, 344
  ];

  for (const z of horizontalRoads) {
    v17HorizontalRoad(z, left, right);
  }

  // Additional connecting streets on the outer edges.

  for (const z of [-178, -130, -82, -34, 55]) {
    v17HorizontalRoad(z, left, -144);
    v17HorizontalRoad(z, 144, right);
  }

  // Outer perimeter streets connect into a continuous loop.

  v17HorizontalRoad(front, left, right);
  v17HorizontalRoad(back, left, right);

  v17VerticalRoad(left, front, back);
  v17VerticalRoad(right, front, back);

  // Road markings are instanced for performance.

  const markings = [];

  for (const z of horizontalRoads) {
    for (let x = left + 9; x < right; x += 12) {
      if (Math.abs(x % 48) < 7) continue;

      markings.push({
        x,
        y: .105,
        z,
        w: 3.6,
        h: .02,
        d: .28
      });
    }
  }

  for (let x = -432; x <= 432; x += 48) {
    for (let z = front + 9; z < back; z += 12) {
      if (
        Math.abs(x) < 144 &&
        z > -222 &&
        z < 65
      ) continue;

      markings.push({
        x,
        y: .105,
        z,
        w: .28,
        h: .02,
        d: 3.6
      });
    }
  }

  v17Instances(
    M.line,
    markings
  );
}

// ============================================================
// RED TRASH CAN
// ============================================================

function v17RecolorTrashCan() {
  bin.traverse(object => {
    if (!object.isMesh) return;

    // Preserve the dark interior and cream rim.

    if (object.material === M.teal) {
      object.material = v17BinRed;
    }

    if (object.material === M.leaf3) {
      object.material = v17BinDarkRed;
    }

    if (object.name === 'glow') {
      object.material.color.set(V17_RED);
    }
  });
}

// ============================================================
// ATMOSPHERIC DISTANCE
// ============================================================

function v17UpdateAtmosphere(level) {
  const elevation = 12 + (level - 1) * 6;

  // Distant buildings gradually blend into the sky.
  // The far clipping plane stays beyond the visible skyline.

  scene.fog = new THREE.Fog(
    '#f2e8d2',
    150 + elevation * .25,
    490 + elevation * .7
  );

  camera.far = Math.max(
    1800,
    elevation + 1400
  );

  camera.updateProjectionMatrix();
}

// ============================================================
// GENERATE THE COMPLETE EXTENDED CITY
// ============================================================

// V32: landscape only exposed lawns/verges, not paved routes or building footprints.
function v32Landscape(level) {
  const random=worldRng(320329+level*8731);
  const cellSize=16,grid=new Map(),bounds=new THREE.Box3(),instance=new THREE.Matrix4();
  const worldMatrix=new THREE.Matrix4();
  const cell=(x,z)=>`${x},${z}`;
  function insert(b,kind) {
    const item={x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y:b.max.y,kind};
    for(let i=Math.floor(item.x0/cellSize);i<=Math.floor(item.x1/cellSize);i++)
      for(let j=Math.floor(item.z0/cellSize);j<=Math.floor(item.z1/cellSize);j++) {
        const key=cell(i,j);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(item);
      }
  }
  function reserve(x,z,r,kind='solid') {
    bounds.min.set(x-r,0,z-r);bounds.max.set(x+r,3,z+r);insert(bounds,kind);
  }
  function nearby(x,z,r) {
    const set=new Set();
    for(let i=Math.floor((x-r)/cellSize);i<=Math.floor((x+r)/cellSize);i++)
      for(let j=Math.floor((z-r)/cellSize);j<=Math.floor((z+r)/cellSize);j++)
        for(const b of grid.get(cell(i,j))||[])set.add(b);
    return [...set];
  }
  city.updateMatrixWorld(true);v17Outskirts.updateMatrixWorld(true);
  const traffic=new Set(cars.map(c=>c.g));
  function scan(o) {
    if(traffic.has(o))return;
    if(o.isMesh) {
      const material=o.material;
      // Grass2 is a raised lawn in a park. Grass is the large underlying ground.
      if(material!==M.grass&&material!==M.line) {
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
        const kind=material===M.grass2?'lawn':material===M.walk?'pavement':material===M.road?'road':'solid';
        if(o.isInstancedMesh) {
          // Distant windows and roofs do not require individual reservations.
          if(kind!=='solid')for(let i=0;i<o.count;i++) {
            o.getMatrixAt(i,instance);worldMatrix.multiplyMatrices(o.matrixWorld,instance);
            bounds.copy(o.geometry.boundingBox).applyMatrix4(worldMatrix);insert(bounds,kind);
          }
        } else {
          bounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          if(kind!=='solid'||(bounds.min.y<4.3&&bounds.max.y>.05))insert(bounds,kind);
        }
      }
    }
    for(const child of o.children)scan(child);
  }
  scan(city);scan(v17Outskirts);
  // Existing distant buildings are instanced; reserve their actual footprints.
  for(const b of [...placedBuildings,...v17BuildingRecords]) {
    bounds.min.set(b.x-b.w/2-1,0,b.z-b.d/2-1);
    bounds.max.set(b.x+b.w/2+1,b.h,b.z+b.d/2+1);insert(bounds,'solid');
  }
  for(const site of botanicalSites)reserve(site.x,site.z,site.r);
  // Keep the entire aiming/target area open, including the balcony and bin.
  bounds.min.set(-13,0,-25);bounds.max.set(13,4,4);insert(bounds,'solid');
  function overlaps(b,x,z,r) {
    const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);
    return dx*dx+dz*dz<r*r;
  }
  function plantingHeight(x,z,r) {
    const list=nearby(x,z,r+.8);
    // A raised park lawn can sit over a paved base. Stay within its edges.
    const lawn=list.find(b=>b.kind==='lawn'&&x-r>b.x0&&x+r<b.x1&&z-r>b.z0&&z+r<b.z1);
    for(const b of list) {
      if(!overlaps(b,x,z,r))continue;
      if(b.kind==='lawn') {if(!lawn)return null;continue;}
      if(b.kind==='pavement'&&lawn&&b.y<lawn.y-.02)continue;
      return null;
    }
    return lawn?lawn.y:(Math.abs(x)<170&&z>-250&&z<110?-.1:-.53);
  }
  const batches=new Map(),temp=new THREE.Group();
  let nearCount=0,farCount=0;
  function plant(x,z,size,isTree,near) {
    const radius=(isTree?1.85:1.95)*size+.25;
    const y=plantingHeight(x,z,radius);if(y===null)return false;
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(size);
    g.rotation.y=random()*Math.PI*2;temp.add(g);
    if(isTree) {
      const inPark=nearby(x,z,0).some(b=>b.kind==='lawn'&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);
      botanicalTree(g,random,pickTreeStyle(random,inPark?'park':'evergreen'));
    } else {
      g.scale.set(size*1.35,size*.9,size*1.35);
      lawnBush(g,random);
    }
    if(level>5) simplifyDistantPlant(g,isTree,plantViewDistance(x,z,level));
    g.updateMatrixWorld(true);
    g.traverse(o=>{
      if(!o.isMesh)return;
      const shadow=near && (level<=5 || plantViewDistance(x,z,level)<48);
      const receive=o.receiveShadow;
      const key=`${o.geometry.id}:${o.material.id}:${shadow}:${receive}`;
      if(!batches.has(key))batches.set(key,{geo:o.geometry,mat:o.material,near:shadow,receive,matrices:[]});
      batches.get(key).matrices.push(o.matrixWorld.clone());
    });
    temp.remove(g);reserve(x,z,radius+.35);
    if(near)nearCount++;else farCount++;
    return true;
  }
  // Small grass verges and parks near the player get more dense, mixed landscaping.
  // Shuffle candidates to avoid obvious repeated rows and spatial bias.
  const nearCandidates=[],farCandidates=[];
  for(let z=-224;z<=66;z+=4.8)for(let x=-143;x<=143;x+=4.8)
    nearCandidates.push([x+(random()-.5)*3.5,z+(random()-.5)*3.5]);
  for(let z=-490;z<=320;z+=13)for(let x=-408;x<=408;x+=13) {
    if(Math.abs(x)<=145&&z>=-225&&z<=66)continue;
    if(Math.hypot(x,z)>440)continue;
    farCandidates.push([x+(random()-.5)*9,z+(random()-.5)*9]);
  }
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}
  shuffle(nearCandidates);shuffle(farCandidates);
  // Give the narrow main-road verge priority before filling other lawns.
  for (let x=-135;x<=135;x+=5.5) {
    const xx=x+(random()-.5)*1.8;
    const z=-25.5+(random()-.5)*.15;
    const isTree=random()<.27;
    if (!plant(xx,z,isTree?.55+random()*.08:.55+random()*.07,isTree,true))
      plant(xx,z,.55+random()*.06,false,true);
  }
  for(const [x,z] of nearCandidates) {
    if(nearCount>=340)break;
    const isTree=random()<.30;
    if(!plant(x,z,isTree?.67+random()*.43:.78+random()*.42,isTree,true)&&isTree)
      plant(x,z,.72+random()*.30,false,true);
  }
  for(const [x,z] of farCandidates) {
    if(farCount>=170)break;
    const isTree=random()<.70;
    plant(x,z,isTree?1.0+random()*.55:.65+random()*.38,isTree,false);
  }
  // Instance all additional vegetation by geometry/material, rather than adding
  // hundreds of separate draw calls. Nearby plants cast shadows; far ones don't.
  for(const {geo,mat,near,receive,matrices} of batches.values()) {
    const mesh=new THREE.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
    mesh.castShadow=near;mesh.receiveShadow=receive;mesh.computeBoundingSphere();
    v17Outskirts.add(mesh);
  }
  console.log(`V32 landscaping: ${nearCount} near and ${farCount} distant additional plants.`);
}

function v17BuildOutskirts(level) {
  v17ClearOutskirts();

  v17CreateRoadNetwork();
  v17CreateSkyline(level);
  v32Landscape(level);

  v17UpdateAtmosphere(level);
}

// ============================================================
// CONNECT V17 TO THE EXISTING GAME
// ============================================================

const v17OriginalCreateCity = createCity;
const v17OriginalMakeBin = makeBin;

createCity = function(level) {
  v17OriginalCreateCity(level);

  v17BuildOutskirts(level);
  batchStaticCity();
};

makeBin = function() {
  v17OriginalMakeBin();

  v17RecolorTrashCan();
};

// ============================================================
// APPLY V17 TO THE CURRENT START SCREEN
// ============================================================

v17BuildOutskirts(floor);
v17RecolorTrashCan();

console.log(
  'GUM SPIT V17 loaded: extended city, connected streets, red accents and updated grass.'
);

// V22: distant mountain tunnel portals aligned with major streets.
const tunnelGroup = new THREE.Group();
scene.add(tunnelGroup);
const tunnelRay = new THREE.Raycaster();
mountainGroup.updateMatrixWorld(true);
const tunnelMat = color => new THREE.MeshBasicMaterial({color, fog:false, toneMapped:false, side:THREE.DoubleSide});
const tunnelTrim = tunnelMat('#a9bfae');
const tunnelIvory = tunnelMat('#fffdf1');
const tunnelDark = tunnelMat('#174b45');
const tunnelRoad = tunnelMat('#c8c6b7');
function tunnelArch(r, spring) {
  const s = new THREE.Shape();
  s.moveTo(-r,0); s.lineTo(r,0); s.lineTo(r,spring);
  s.absarc(0,spring,r,0,Math.PI,false); s.lineTo(-r,0);
  return s;
}
function tunnelRing(outer, inner, spring) {
  const s = tunnelArch(outer,spring);
  const h = new THREE.Path();
  h.moveTo(-inner,-.1); h.lineTo(-inner,spring);
  h.absarc(0,spring,inner,Math.PI,0,true);
  h.lineTo(inner,-.1); h.lineTo(-inner,-.1);
  // Use a closed arch ring above a shared ground line.
  const ring = new THREE.Shape();
  ring.moveTo(-outer,0); ring.lineTo(-outer,spring);
  ring.absarc(0,spring,outer,Math.PI,0,true);
  ring.lineTo(outer,0); ring.lineTo(inner,0); ring.lineTo(inner,spring);
  ring.absarc(0,spring,inner,0,Math.PI,false);
  ring.lineTo(-inner,0); ring.closePath();
  return ring;
}
function addMountainTunnel(x,z,dx,dz) {
  const dir = new THREE.Vector3(dx,0,dz);
  tunnelRay.set(new THREE.Vector3(x,18,z),dir);
  const hit = tunnelRay.intersectObjects(mountainGroup.children,false)[0];
  if (!hit) return;
  const end = hit.point.clone().addScaledVector(dir,-38);
  const g = new THREE.Group();
  g.position.set(end.x,.12,end.z);
  g.rotation.y = Math.atan2(-dx,-dz);
  tunnelGroup.add(g);
  function archMesh(shape,material,depth,zOffset) {
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16}),material);
    mesh.position.z=zOffset; g.add(mesh);
  }
  archMesh(tunnelArch(9.5,7),tunnelDark,.15,-.1);
  archMesh(tunnelRing(12,9.5,7),tunnelTrim,2,-1.9);
  archMesh(tunnelRing(11,9.5,7),tunnelIvory,.45,.2);
  const length = Math.hypot(end.x-x,end.z-z)+3;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13,length),tunnelRoad);
  road.rotation.x=-Math.PI/2;
  road.rotation.z=Math.atan2(dx,dz);
  road.position.set((x+end.x)/2,.09,(z+end.z)/2);
  tunnelGroup.add(road);
}
for (const x of [-96,0,96]) addMountainTunnel(x,-514,0,-1);
addMountainTunnel(0,344,0,1);
for (const side of [-1,1]) {
  for (const z of [-82,55]) addMountainTunnel(side*432,z,side,0);
}
// V37 HUD style overrides
{
  const hudStyle = document.createElement("style");
  hudStyle.textContent = `/* V37 — custom Wrigley's HUD icons */
#hud .stat b { color: #ee4145; }
#wind { display: flex; align-items: center; gap: 7px; }
#wind .wind-icon { width: 21px; height: 21px; object-fit: contain; display: block; }
#wind .wind-calm { width: 10px; height: 10px; border-radius: 50%; background: #ee4145; margin: 0 5.5px; flex-shrink: 0; }
#shots .piece { width: 31px; height: 23px; background: url('./Icons/Red%20Diagonal%20Rounded%20Tag.png') center / contain no-repeat; border: 0; border-radius: 0; transform: none; }
#shots .piece.used { opacity: .2; transform: none; }
@media(max-width:650px) { #shots .piece { width: 22px; height: 17px; } #wind .wind-icon { width: 16px; height: 16px; } #wind .wind-calm { width: 8px; height: 8px; margin: 0 4px; } }
`;
  document.head.appendChild(hudStyle);
}



// V44: reference-matched menu geometry; gameplay remains unchanged.
{
 const ns='http://www.w3.org/2000/svg';
 const result=document.querySelector('#resultScreen .panel');
 function badge(panel,view,d){
   const svg=document.createElementNS(ns,'svg'); svg.setAttribute('viewBox',view); svg.setAttribute('aria-hidden','true'); svg.classList.add('menu44badge');
   svg.innerHTML=`<path d="${d}" fill="#174b45" stroke="#174b45" stroke-width="12" transform="translate(4 9)"/><path d="${d}" fill="#d8e2c8" stroke="#174b45" stroke-width="9" stroke-linejoin="round"/>`; panel.prepend(svg); return svg;
 }
 document.title="Wrigley's Gum Drop";
 badge(result,'0 0 700 520','M 190 12 H 510 Q 550 12 550 52 V 62 Q 550 78 570 78 H 630 Q 690 78 690 138 V 245 Q 690 285 655 302 Q 650 305 650 320 V 370 Q 650 410 605 410 H 575 Q 550 410 550 435 V 465 Q 550 500 510 500 H 190 Q 150 500 150 465 V 435 Q 150 410 125 410 H 95 Q 50 410 50 370 V 320 Q 50 305 45 302 Q 10 285 10 245 V 138 Q 10 78 70 78 H 130 Q 150 78 150 62 V 52 Q 150 12 190 12 Z');
 const style=document.createElement('style');style.textContent=`
 #startScreen .panel,#resultScreen .panel{position:relative;isolation:isolate;background:transparent;border:0;box-shadow:none;padding:0;overflow:visible;container-type:inline-size;filter:none;}
 #startScreen .panel{width:min(580px,92vw,76dvh);aspect-ratio:900/1080;}
 #resultScreen .panel{width:min(570px,92vw,115dvh);aspect-ratio:700/520;}
 #startScreen .panel::before,#resultScreen .panel::before{content:none;}
 .menu44badge,.menu44logo{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;}
 .menu44badge{z-index:-1;}
 #startScreen h1{position:absolute;inset:0;margin:0;line-height:0;pointer-events:none;}
 #startScreen .difficulty{position:absolute;top:67.5%;left:6%;width:88%;max-width:none;margin:0;}
 #startScreen .difficultyTitle{color:#174b45;font-size:2.7cqw;letter-spacing:.15em;margin-bottom:3.1cqw;}
 #startScreen .difficultyChoices{gap:2.1cqw;}
 #startScreen .difficultyChoice span{min-height:0;height:10cqw;padding:1cqw .3cqw;gap:.6cqw;border:2px solid #174b45;border-radius:2.5cqw;}
 #startScreen .difficultyChoice strong{font-size:2.65cqw;} #startScreen .difficultyChoice small{font-size:2cqw;}
 #startScreen .difficultyChoice input:not(:checked)+span{background:#fffdf1;border-color:#174b45;} #startScreen .difficultyChoice input:not(:checked)+span strong{color:#184b45;} #startScreen .difficultyChoice input:not(:checked)+span small{color:#4a7567;}
 #startScreen .difficultyChoice input:checked+span{background:#ee4145;border-color:#174b45;box-shadow:2px 3px 0 #174b45;}
 #startScreen #startButton,#resultScreen #resultButton{position:absolute;left:50%;transform:translateX(-50%);margin:0;padding:0;background:#ee4145;color:#fffdf1;border:3px solid #174b45;border-radius:2.8cqw;box-shadow:1px 1px 0 #174b45,2px 2px 0 #174b45,3px 4px 0 #174b45;white-space:nowrap;}
 #startScreen #startButton{top:86%;width:52%;height:10cqw;font-size:3.4cqw;}
 #resultScreen .eyebrow{position:absolute;top:7%;left:20%;width:60%;margin:0;color:#174b45;font-size:3.5cqw;letter-spacing:.14em;}
 #resultScreen h2{position:absolute;top:22%;left:5%;width:90%;margin:0;color:#ee4145;font-size:12cqw;line-height:1;letter-spacing:-.045em;font-weight:900;white-space:nowrap;}
 #resultScreen p{position:absolute;top:48%;left:9%;width:82%;margin:0;color:#174b45;font-size:3.8cqw;line-height:1.25;font-weight:800;}
 #resultScreen #resultButton{top:75%;width:49%;height:12cqw;font-size:4.4cqw;}
 #startScreen #startButton:hover:not(:disabled),#resultScreen #resultButton:hover:not(:disabled){transform:translate(-50%,-2px);}
 `;document.head.append(style);
}

var adPlaneReady;

// V52: independent skyline advertising aircraft.
const adPlane = new THREE.Group();
scene.add(adPlane);
const planeRed = new THREE.MeshStandardMaterial({color:0xee4145,roughness:.85,flatShading:true});
const planeGlass = new THREE.MeshStandardMaterial({color:0x315e65,roughness:.35,flatShading:true});
const planeMetal = new THREE.MeshStandardMaterial({color:0x92a58f,flatShading:true});
const planeRubber = new THREE.MeshStandardMaterial({color:0x263c43,flatShading:true});
function planePart(geo,material,x,y,z,parent=adPlane){
 const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
}
// Nose points along +X; wings extend along Z.
const fuselage=planePart(new THREE.CylinderGeometry(.65,.32,4.7,8),planeRed,0,0,0);
fuselage.rotation.z=-Math.PI/2;
const nose=planePart(new THREE.CylinderGeometry(.36,.65,.75,8),planeRed,2.65,0,0);nose.rotation.z=-Math.PI/2;
const canopy=planePart(new THREE.IcosahedronGeometry(1,0),planeGlass,.35,.49,0);canopy.scale.set(1.05,.43,.56);
function planeWing(points,depth,material){
 const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false});const m=planePart(g,material,0,0,0);m.rotation.x=Math.PI/2;return m;
}
planeWing([[1.25,-.35],[.45,-4.1],[-.65,-4.1],[-.95,-.35],[-.95,.35],[-.65,4.1],[.45,4.1],[1.25,.35]],.18,planeRed);
planeWing([[-1.65,-.2],[-2.1,-1.65],[-2.85,-1.65],[-2.8,1.65],[-2.1,1.65],[-1.65,.2]],.12,planeRed);
const finShape=new THREE.Shape();finShape.moveTo(-1.65,.2);finShape.lineTo(-2.35,1.75);finShape.lineTo(-2.95,1.75);finShape.lineTo(-2.85,.2);finShape.closePath();
planePart(new THREE.ExtrudeGeometry(finShape,{depth:.13,bevelEnabled:false}),planeRed,0,0,-.065);
for(const z of [-1.15,1.15]){
 planePart(new THREE.BoxGeometry(.11,.55,.11),planeMetal,.5,-.51,z);
 const wheel=planePart(new THREE.CylinderGeometry(.25,.25,.19,10),planeRubber,.5,-.80,z);wheel.rotation.x=Math.PI/2;
}
const propeller=new THREE.Group();propeller.position.x=3.13;adPlane.add(propeller);
planePart(new THREE.BoxGeometry(.11,2.55,.18),planeMetal,0,0,0,propeller);
const hub=planePart(new THREE.CylinderGeometry(.24,.24,.25,8),planeMetal,0,0,0,propeller);hub.rotation.z=Math.PI/2;
// Canvas preserves the supplied logo's aspect ratio on the fabric.
const bannerCanvas=document.createElement('canvas');bannerCanvas.width=1536;bannerCanvas.height=384;
const bannerCtx=bannerCanvas.getContext('2d');bannerCtx.fillStyle='#fffef2';bannerCtx.fillRect(0,0,1536,384);
const bannerTex=new THREE.CanvasTexture(bannerCanvas);bannerTex.colorSpace=THREE.SRGBColorSpace;bannerTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const bannerLogo=new Image();
const startupBanner = new Promise(resolve => { bannerLogo.addEventListener("load",resolve,{once:true}); bannerLogo.addEventListener("error",resolve,{once:true}); });bannerLogo.onload=()=>{const s=Math.min(1320/bannerLogo.width,290/bannerLogo.height);const w=bannerLogo.width*s,h=bannerLogo.height*s;bannerCtx.drawImage(bannerLogo,(1536-w)/2,(384-h)/2,w,h);bannerTex.needsUpdate=true;};
bannerLogo.onerror=()=>{bannerCtx.fillStyle='#ee4145';bannerCtx.font='900 150px Arial';bannerCtx.textAlign='center';bannerCtx.textBaseline='middle';bannerCtx.fillText('WRIGLEY’S',768,192);bannerTex.needsUpdate=true;};
bannerLogo.src='./Icons/'+encodeURIComponent('Bold Red WRIGLEY’S Text.png');
const bannerGeo=new THREE.PlaneGeometry(16,4,40,10);
const banner=planePart(bannerGeo,new THREE.MeshBasicMaterial({map:bannerTex,side:THREE.DoubleSide,toneMapped:false,fog:false}),-15,0,0);
// Keep the advertising readable from either side of the orbit.
banner.material.side=THREE.FrontSide;
const bannerBackTex=bannerTex.clone();
bannerBackTex.repeat.x=-1; bannerBackTex.offset.x=1; bannerBackTex.needsUpdate=true;
const bannerBack=planePart(bannerGeo,new THREE.MeshBasicMaterial({map:bannerBackTex,side:THREE.BackSide,toneMapped:false,fog:false}),-15,0,0);
bannerLogo.addEventListener('load',()=>{bannerBackTex.needsUpdate=true;});
bannerLogo.addEventListener('error',()=>{bannerBackTex.needsUpdate=true;});
const bannerBase=bannerGeo.attributes.position.array.slice();
const towGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3,0,0),new THREE.Vector3(-7,2,0),new THREE.Vector3(-3,0,0),new THREE.Vector3(-7,-2,0)]);
adPlane.add(new THREE.LineSegments(towGeo,new THREE.LineBasicMaterial({color:0x4a7567})));
let planeTravel=0, planeBannerLastUpdate=-Infinity;
function updateAdPlane(dt){
 planeTravel+=dt;
 const t=planeTravel;
 const orbit = -t * .075 + Math.PI / 6;
 const rx = 108, rz = 46;
 adPlane.position.set(rx*Math.sin(orbit),Math.max(43,camera.position.y+14),-91-rz*Math.cos(orbit));
 const vx = -rx*Math.cos(orbit), vz = -rz*Math.sin(orbit);
 adPlane.rotation.y = -Math.atan2(vz,vx);
 adPlane.position.y+=Math.sin(t*.8)*.55;
 adPlane.rotation.z=Math.sin(t*.8)*.018;
 propeller.rotation.x+=dt*35;
 const a=bannerGeo.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=bannerBase[i*3],y=bannerBase[i*3+1],u=(8-x)/16;
  a.setXYZ(i,x,y+u*.13*Math.sin(x*.85+t*4),u*(.28*Math.sin(x*.9+t*5)+.12*Math.sin(y*1.8+t*3)));
 }
 a.needsUpdate=true;
}

adPlaneReady = true;

const v54Style=document.createElement("style");v54Style.textContent="#shots{width:max-content;max-width:none} #shots .pieces{flex-wrap:nowrap;max-width:none;justify-content:flex-end} #shots .piece{flex:0 0 auto}";document.head.appendChild(v54Style);

// V55: difficulty-based score penalties and automatic successful-floor progression.

// V56: automatic startup and independent aim assist.
const guideToggle = document.createElement('button');
guideToggle.id = 'guideToggle';
guideToggle.type = 'button';
const guideIcon = '<span class="hudAssetIcon hudGuideIcon" aria-hidden="true"></span>';
function renderGuideLabel(){guideToggle.innerHTML=guideIcon+'<span>AIM GUIDE: '+(aimGuideEnabled?'ON':'OFF')+' [1]</span>';}
renderGuideLabel();
guideToggle.setAttribute('aria-pressed','false');
guideToggle.style.cssText = 'position:absolute;bottom:20px;left:20px;z-index:3;margin:0;padding:10px 13px;font-size:11px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;pointer-events:auto;';
$('hud').append(guideToggle);
function toggleGuide(){
 if(restartPending)return;
 aimGuideEnabled = !aimGuideEnabled;
 renderGuideLabel();
 guideToggle.setAttribute('aria-pressed',String(aimGuideEnabled));
 guideToggle.style.background = aimGuideEnabled?'#ee4145':'#fffdf1';
 guideToggle.style.color = aimGuideEnabled?'#fffdf1':'#174b45';
 updateAimStatus(); updateGuide();
}
guideToggle.addEventListener('click',toggleGuide);
document.addEventListener('keydown',e=>{if((e.code==='Digit1'||e.code==='Numpad1'||e.code==='KeyG')&&!e.repeat&&!scoreboardPaused&&state==='aiming'){toggleGuide();}});
const guideVisibility = new MutationObserver(()=>{guideToggle.hidden = $('crosshair').classList.contains('hidden');});
guideVisibility.observe($('crosshair'),{attributes:true,attributeFilter:['class']});
guideToggle.hidden=true;
// V62: cosmetic gum skins, independent of scoring and physics.
const gumSkins = [
 {name:'NORMAL', color:'#f3a0af', key:'3'},
 {name:'SPEARMINT', color:'#d8e4c9', key:'4'},
 {name:'DOUBLEMINT', color:'#fffef2', key:'5'},
 {name:'JUICY FRUIT', color:'#FFF380', key:'6'}
];
let selectedGumSkin = 0;
const skinUI = document.createElement('div');
skinUI.id='skinUI';
skinUI.hidden=true;
skinUI.style.cssText='position:absolute;bottom:20px;right:20px;z-index:4;pointer-events:auto;';
const skinButton=document.createElement('button');
skinButton.type='button'; skinButton.innerHTML='<span class="skinButtonTag" aria-hidden="true"></span><span>SKINS [2]</span>';
skinButton.setAttribute('aria-expanded','false');
skinButton.style.cssText='display:flex;align-items:center;gap:7px;margin:0 0 0 auto;padding:10px 13px;font-size:11px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;pointer-events:auto;';
const skinMenu=document.createElement('div');
skinMenu.hidden=true; skinMenu.id='skinMenu';
skinButton.setAttribute('aria-controls','skinMenu');
skinMenu.style.cssText='position:absolute;right:0;bottom:48px;width:max-content;max-width:calc(100vw - 40px);padding:8px;background:#d8e2c8;border:2px solid #174b45;border-radius:12px;box-shadow:4px 5px 0 #174b45;';
const skinOptions=gumSkins.map((skin,i)=>{
 const b=document.createElement('button'); b.type='button';
 b.style.cssText='display:flex;align-items:center;gap:9px;width:100%;margin:0 0 5px;padding:9px;border:2px solid #174b45;border-radius:8px;box-shadow:none;font-size:11px;text-align:left;';
 const swatch=document.createElement('span'); swatch.style.cssText='width:31px;height:23px;flex:none;background:'+skin.color+';mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;-webkit-mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;';
 const iconWrap=document.createElement('span');iconWrap.style.cssText='display:flex;align-items:center;flex:none;filter:drop-shadow(0 0 1px #174b45) drop-shadow(0 1px 0 #174b45);';iconWrap.append(swatch);
 const name=document.createElement('span');name.textContent=skin.name+' ['+skin.key+']';name.style.whiteSpace='nowrap';
 b.append(iconWrap,name); b.addEventListener('click',()=>selectGumSkin(i));skinMenu.append(b);return b;
});
let skinCloseTimer;
function setSkinMenu(open){
 clearTimeout(skinCloseTimer);
 skinMenu.hidden=!open;skinButton.setAttribute('aria-expanded',String(open));
 skinButton.style.background=open?'#ee4145':'#fffdf1';skinButton.style.color=open?'#fffdf1':'#174b45';
 if(open && document.pointerLockElement===renderer.domElement) document.exitPointerLock?.();
}
function selectGumSkin(i, preview=true){
 if(restartPending || scoreboardPaused)return;
 selectedGumSkin=i; M.gum.color.set(gumSkins[i].color);
 skinOptions.forEach((b,j)=>{b.style.background=j===i?'#174b45':'#fffdf1';b.style.color=j===i?'#fffdf1':'#174b45';b.setAttribute('aria-pressed',String(j===i));});
 if(preview){
   setSkinMenu(true);
   skinCloseTimer=setTimeout(()=>setSkinMenu(false),350);
 }else setSkinMenu(false);
}
skinButton.addEventListener('click',()=>setSkinMenu(skinMenu.hidden));
skinUI.append(skinMenu,skinButton);$('hud').append(skinUI);selectGumSkin(0,false);
const skinVisibility=new MutationObserver(()=>{skinUI.hidden=$('crosshair').classList.contains('hidden');if(skinUI.hidden)setSkinMenu(false);});
skinVisibility.observe($('crosshair'),{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{
 if(e.repeat||scoreboardPaused||restartPending||state!=='aiming'||charging)return;
 const key=e.code.replace(/^(Digit|Numpad)/,'');
 if(key==='2'){e.preventDefault();setSkinMenu(skinMenu.hidden);}
 else if(/^[3-6]$/.test(key)){e.preventDefault();selectGumSkin(Number(key)-3);}
 else if(e.code==='Escape')setSkinMenu(false);
});

const arcadeStyle=document.createElement('style');arcadeStyle.textContent=`
#comboMultiplier.truckCombo{font-size:clamp(28px,6vw,76px);}
:is(#resultScreen,#scoreboardScreen) .panel.arcadePanel{width:min(520px,92vw);max-height:92dvh;aspect-ratio:auto;overflow:auto;background:#d8e2c8;border:3px solid #174b45;border-radius:22px;box-shadow:3px 3px 0 #174b45,6px 7px 0 #174b45;padding:22px;color:#174b45;container-type:normal;}
:is(#resultScreen,#scoreboardScreen) .arcadePanel h2{position:static;width:auto;margin:8px 0 15px;font-size:clamp(34px,7vw,58px);color:#ee4145;letter-spacing:-2px;}
.arcadeEyebrow{font-size:12px;font-weight:900;letter-spacing:2px;}
.arcadeStats{display:flex;justify-content:space-around;background:#fffdf1;border:2px solid #174b45;border-radius:12px;padding:10px;margin-bottom:18px;font-size:11px;font-weight:900;}
.arcadeStats strong{display:block;color:#ee4145;font-size:30px;}
.arcadeTable{max-height:24dvh;overflow:auto;margin:8px 0 16px;}
.arcadeTable table{width:100%;border-collapse:collapse;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;}
.arcadeTable th,.arcadeTable td{padding:6px 4px;border-bottom:1px solid #92a58f;text-align:center;}
.arcadeTable th{font-size:10px;letter-spacing:1px;}
.arcadeTable tr:is(.arcadePendingScore,.arcadeNewScore) td{background:#ee4145!important;color:#fffdf1!important;}
.arcadeTable tr:is(.arcadePendingScore,.arcadeNewScore) svg :is(path,ellipse){fill:#fffdf1!important;}
#arcadeForm{display:grid;justify-items:center;gap:9px;font-size:12px;font-weight:900;letter-spacing:1px;}
#arcadeInitials{width:150px;background:#fffdf1;color:#ee4145;border:2px solid #174b45;border-radius:9px;text-align:center;font:900 32px 'DM Sans',sans-serif;letter-spacing:8px;padding:7px 0 7px 8px;text-transform:uppercase;}
.arcadePointsShort{font-size:12px;font-weight:700;letter-spacing:0;color:#174b45;text-align:center;line-height:1.4;}
.arcadePointsShort[hidden]{display:none!important;}
#arcadeForm button{margin:4px 0 0;background:#ee4145;color:#fffdf1;border-color:#174b45;box-shadow:3px 4px 0 #174b45;font-size:15px;}
.arcadeNote{font-size:9px;letter-spacing:1px;margin-top:12px;color:#4a7567;font-weight:800;}
:is(#resultScreen,#scoreboardScreen) .arcadeResetScores{display:block;width:100%;box-sizing:border-box;margin:3px 0 5px!important;padding:10px 12px;border:2px solid #174b45;border-radius:10px;background:#fffdf1;color:#174b45;box-shadow:3px 4px 0 #174b45;font:900 12px 'DM Sans',sans-serif;letter-spacing:1px;cursor:pointer;}
:is(#resultScreen,#scoreboardScreen) .arcadeResetScores:is(:hover,:active,:focus-visible){background:#ee4145;color:#fffdf1;outline:none;}
.arcadeResetRow td{padding:5px 5px 7px!important;border-bottom:0!important;}
.arcadeNote[hidden]{display:none!important;}

`;document.head.append(arcadeStyle);


// V66: pauseable scoreboard, restart control, and cleaner HUD.
const v66Style=document.createElement('style');
v66Style.textContent=`#hud #message,#hud #aimStatus{display:none!important} #guideToggle{bottom:64px!important} #scoreboardScreen .panel{max-height:92dvh;overflow:auto} #scoreboardScreen button{margin:10px 0 0} #scoreboardScreen .arcadePanel h2{font-weight:900;letter-spacing:0;transform:scaleX(1.06);font-size:clamp(30px,6.5vw,58px);margin:8px 0 20px} .pauseActions{display:grid;grid-template-columns:1fr 1fr;gap:12px} #scoreboardScreen .pauseActions button{font-size:clamp(11px,2.7vw,15px);padding:12px 6px;border-color:#174b45;box-shadow:3px 4px 0 #174b45} #pauseRestart{background:#fffdf1;color:#174b45} #resumeGame{background:#ee4145;color:#fffdf1} #comboPopup.pausedCombo{animation-play-state:paused!important}`;
document.head.append(v66Style);
const scoreScreen=document.createElement('div');scoreScreen.id='scoreboardScreen';scoreScreen.className='overlay hidden';scoreScreen.setAttribute('role','dialog');scoreScreen.setAttribute('aria-modal','true');scoreScreen.setAttribute('aria-label','Scoreboard');
scoreScreen.innerHTML=`<div class="panel arcadePanel"><h2>HIGH SCORES</h2><div class="arcadeStats"><div>CURRENT SCORE<strong id="pauseScore"></strong></div><div>CURRENT FLOOR<strong id="pauseFloor"></strong></div></div><div class="arcadeTable"><table><thead><tr><th>RANK</th><th>NAME</th><th>SCORE</th><th>FLOOR</th></tr></thead><tbody id="pauseRows"></tbody></table></div><div class="pauseActions"><button type="button" id="resumeGame">RESUME GAME</button><button type="button" id="pauseRestart">RESTART GAME</button></div><div class="arcadeNote" role="status" hidden></div></div>`;
$('game').append(scoreScreen);
bindArcadeReset(scoreScreen,()=>renderSharedRows($('pauseRows'),rankedScores()));
function activeRun(){return !startupPreparing && !['idle','intro','out'].includes(state);}
function makeHudButton(id,label){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.style.cssText=guideToggle.style.cssText;b.style.bottom='20px';$('hud').append(b);return b;}
const scoreButton=makeHudButton('scoreboardToggle','SCOREBOARD [ESC]');
scoreButton.innerHTML='<svg aria-hidden="true" width="19" height="17" viewBox="0 0 60 52"><path fill="#ee4145" d="M5 14 Q2 12 3 17 L7 39 Q8 47 30 47 Q52 47 53 39 L57 17 Q58 12 54 14 L41 21 L32 3 Q30 0 28 3 L19 21 Z"/><ellipse cx="30" cy="40" rx="23" ry="8" fill="#ee4145"/></svg><span>SCOREBOARD [ESC]</span>';
const v77Style=document.createElement('style');v77Style.textContent=`
#guideToggle:not([hidden]){display:flex;align-items:center;justify-content:center;gap:7px;}
#scoreboardToggle{display:flex;align-items:center;justify-content:center;gap:7px;}
#scoreboardToggle[hidden]{display:none!important;}
#scoreboardToggle:focus,#scoreboardScreen .pauseActions button:focus{outline:none!important;box-shadow:3px 4px 0 #174b45!important;}
#scoreboardScreen .pauseActions button:not(.pauseSelected){background:#fffdf1;color:#174b45;}
#scoreboardScreen .pauseActions button.pauseSelected{background:#ee4145;color:#fffdf1;}
#scoreboardToggle:focus-visible{border-color:#174b45!important;}
.skinButtonTag{display:block;width:23px;height:16px;flex:none;background:#ee4145;mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;-webkit-mask:url("./Icons/Minimal%20Red%20Angled%20Label%20Tag.png") center/contain no-repeat;filter:drop-shadow(0 0 1px #174b45);}
#skinUI button[aria-expanded="true"] .skinButtonTag{background:#fffdf1;}
`;document.head.append(v77Style);
const pauseButtons=[$('resumeGame'),$('pauseRestart')];
let pauseSelection=0;
function selectPauseAction(i){pauseSelection=i;pauseButtons.forEach((b,j)=>b.classList.toggle('pauseSelected',i===j));pauseButtons[i].focus({preventScroll:true});}
pauseButtons.forEach((b,i)=>b.addEventListener('focus',()=>{pauseSelection=i;pauseButtons.forEach((x,j)=>x.classList.toggle('pauseSelected',i===j));}));
const restartButton=makeHudButton('restartToggle','');
restartButton.innerHTML='<span class="hudAssetIcon hudRestartIcon" aria-hidden="true"></span><span>RESTART [9]</span>';
restartButton.style.cssText+=';left:auto;right:20px;bottom:auto;display:flex;align-items:center;gap:7px;';
function positionRestart(){const r=$('shots').getBoundingClientRect(),h=$('hud').getBoundingClientRect();restartButton.style.top=(r.bottom-h.top+12)+'px';restartButton.style.right=(h.right-r.right)+'px';}
new ResizeObserver(positionRestart).observe($('shots'));addEventListener('resize',positionRestart);positionRestart();
function refreshRunControls(){const visible=activeRun();scoreButton.hidden=!visible;restartButton.style.display=visible?'flex':'none';}
function toggleScoreboard(){
 if(restartPending)return;
 if(scoreboardPaused){scoreboardPaused=false;scoreScreen.classList.add('hidden');$('comboPopup').classList.remove('pausedCombo');scoreButton.blur();return;}
 if(!activeRun())return;
 scoreboardPaused=true;charging=false;power=MIN_POWER;hud();setSkinMenu(false);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();
 $('comboPopup').classList.add('pausedCombo');$('pauseScore').textContent=score.toLocaleString();$('pauseFloor').textContent=floor;
 const rows=$('pauseRows');rows.replaceChildren();renderSharedRows(rows,rankedScores());
 if(!rows.children.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=4;td.textContent='NO SCORES YET';tr.append(td);rows.append(tr);}
 scoreScreen.classList.remove('hidden');selectPauseAction(0);refreshShared(rows,scoreScreen.querySelector('.arcadeNote'));
}
function restartRun(){
 if(restartPending||(!activeRun()&&!scoreboardPaused))return;
 restartPending=true;charging=false;power=MIN_POWER;hud();setSkinMenu(false);
 if(scoreboardPaused)selectPauseAction(1);
 restartButton.classList.add('hudKeyFlash');
 // Allow the red/white state to paint before resetting the city.
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
 restartPending=false;restartButton.classList.remove('hudKeyFlash');restartButton.blur();
 finishRestartRun();
 },300)));
}
function finishRestartRun(){if(!activeRun()&&!scoreboardPaused)return;scoreboardPaused=false;scoreScreen.classList.add('hidden');$('comboPopup').classList.remove('pausedCombo');setSkinMenu(false);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();runSeed=newRunSeed();floor=1;score=0;resetStreak();previousTarget=null;firstWalkPending=true;popupTime=0;$('popup').classList.remove('show');resetLevel();refreshRunControls();}
scoreButton.addEventListener('click',toggleScoreboard);$('resumeGame').addEventListener('click',toggleScoreboard);restartButton.addEventListener('click',restartRun);$('pauseRestart').addEventListener('click',restartRun);
document.addEventListener('keydown',e=>{if(e.repeat||e.target.matches?.('input,textarea,select'))return;if(restartPending){e.preventDefault();e.stopImmediatePropagation();return;}const key=e.code.replace(/^(Digit|Numpad)/,'');if(scoreboardPaused && e.code==='Enter' && e.target.matches?.('.arcadeResetScores'))return;if(scoreboardPaused && ['ArrowLeft','ArrowRight','Enter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Enter')pauseButtons[pauseSelection].click();else selectPauseAction(e.code==='ArrowLeft'?0:1);return;}if(e.code==='Escape'){e.preventDefault();toggleScoreboard();}else if(key==='9'){e.preventDefault();restartRun();}},true);
refreshRunControls();

// V83: shared red/white hover, press and selected states for HUD controls.
const hudIconStyle = document.createElement('style');
hudIconStyle.textContent = `
.hudAssetIcon{display:block;width:17px;height:17px;flex:none;background:#ee4145;mask-position:center;mask-size:contain;mask-repeat:no-repeat;-webkit-mask-position:center;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;}
.hudGuideIcon{mask-image:url("./Icons/Bright%20Red%20Target%20Crosshair%20Icon.png");-webkit-mask-image:url("./Icons/Bright%20Red%20Target%20Crosshair%20Icon.png");}
.hudRestartIcon{mask-image:url("./Icons/Red%20Circular%20Refresh%20Arrow%20Icon.png");-webkit-mask-image:url("./Icons/Red%20Circular%20Refresh%20Arrow%20Icon.png");}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):is(:hover,:active,[aria-pressed="true"],[aria-expanded="true"],.hudKeyFlash){background:#ee4145!important;color:#fffdf1!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):is(:hover,:active,[aria-pressed="true"],[aria-expanded="true"],.hudKeyFlash) :is(.hudAssetIcon,.skinButtonTag){background:#fffdf1!important;}
#scoreboardToggle:is(:hover,:active,[aria-expanded="true"]) svg :is(path,ellipse){fill:#fffdf1!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):focus{outline:none!important;box-shadow:3px 4px 0 #174b45!important;}
:is(#guideToggle,#scoreboardToggle,#restartToggle,#skinUI > button):focus-visible{outline:2px solid #174b45!important;outline-offset:3px;}
#skinUI > button .skinButtonTag{filter:none;}
`;
document.head.append(hudIconStyle);
scoreButton.setAttribute('aria-controls','scoreboardScreen');
scoreButton.setAttribute('aria-expanded','false');
new MutationObserver(()=>scoreButton.setAttribute('aria-expanded',String(!scoreScreen.classList.contains('hidden')))).observe(scoreScreen,{attributes:true,attributeFilter:['class']});
// V89: keep a single clean scoreboard border even after keyboard focus.
const v89Style=document.createElement('style');
v89Style.textContent=`#scoreboardToggle:is(:focus,:focus-visible){outline:none!important;outline-offset:0!important;border-color:#174b45!important;box-shadow:3px 4px 0 #174b45!important;} #scoreboardToggle:focus-visible:not(:hover):not([aria-expanded="true"]){text-decoration:underline;text-underline-offset:3px;}`;
document.head.append(v89Style);

// V85: smaller centered Wrigley's wordmark in the gameplay HUD.
const gameplayLogo = document.createElement('img');
gameplayLogo.id = 'gameplayBrandLogo';
gameplayLogo.alt = "Wrigley's";
gameplayLogo.draggable = false;
gameplayLogo.src = './Icons/' + encodeURIComponent('Bold Red WRIGLEY’S Text.png');
gameplayLogo.addEventListener('error', () => {
  if (!gameplayLogo.dataset.retried) {
    gameplayLogo.dataset.retried = '1';
    gameplayLogo.src = './Icons/' + encodeURIComponent("Bold Red WRIGLEY'S Text.png");
  } else gameplayLogo.hidden = true;
});
const gameplayLogoStyle = document.createElement('style');
gameplayLogoStyle.textContent = `
#gameplayBrandLogo {
  position:absolute; top:18px; left:50%; transform:translateX(-50%);
  width:clamp(75px,8vw,120px); height:auto; max-height:28px;
  object-fit:contain; pointer-events:none; user-select:none; z-index:2;
}
@media (max-width:800px) {
  #gameplayBrandLogo {top:88px; width:clamp(65px,12vw,95px); max-height:23px;}
}
`;
document.head.append(gameplayLogoStyle);
$('hud').append(gameplayLogo);

// V106: desktop feedback typography only; retain original desktop HUD and sizing.
const desktopFeedbackStyle = document.createElement('style');
desktopFeedbackStyle.textContent = `
html[data-gum-layout="desktop"] :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup),
html[data-gum-layout="desktop"] #popup span {
  font-family:Arial,Helvetica,sans-serif!important;
  font-style:normal!important;font-weight:900!important;
  letter-spacing:.015em!important;line-height:1.2!important;
  color:#ee4145!important;-webkit-text-fill-color:#ee4145!important;
  -webkit-text-stroke:0!important;
  text-shadow:0 1px 2px #174b45,0 0 4px #fffdf1!important;
  filter:none!important;
}
html[data-gum-layout="desktop"] :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup)::before,
html[data-gum-layout="desktop"] :is(#comboLabel,#comboMultiplier,#comboPoints,#comboStreak,#popup)::after {content:none!important;}
`;
document.head.append(desktopFeedbackStyle);

const startupFrame = () => new Promise(resolve=>requestAnimationFrame(resolve));
async function launchV56(){
 const setProgress = n => { if (SHOW_LOADING_SCREEN) window.gumLoadingProgress?.(n); };
 setProgress(.12);
 $('hud').classList.remove('hidden');
 resetLevel();
 setProgress(.28);
 let ready=false;
 const logoReady = SHOW_LOADING_SCREEN ? (window.gumLoadingLogoReady || Promise.resolve()) : Promise.resolve();
 if (!SHOW_LOADING_SCREEN) renderer.render(scene,camera);
 Promise.allSettled([startupAds,introGifReady,startupBanner,logoReady,document.fonts?.ready]).then(()=>{ready=true;});
 while(!ready || texturePending>0){
   setProgress(Math.min(.92,.28+.64*textureFinished/Math.max(1,textureStarted)));
   await startupFrame();
 }
 // Render and compile the initial city before revealing the intro.
 if(renderer.compileAsync) await renderer.compileAsync(scene,camera); else renderer.compile(scene,camera);
 renderer.render(scene,camera);
 setProgress(1);
 if (SHOW_LOADING_SCREEN) await new Promise(resolve=>setTimeout(resolve,350));
 startupPreparing=false;
 $('loadingScreen')?.remove();
 showIntroGif();
}
launchV56().catch(e=>{console.error(e);$('loadingScreen')?.remove();$('errorText').textContent=e.message;$('errorScreen').classList.remove('hidden');});

}



