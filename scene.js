import * as THREE from "three"; // 繁體中文註解：從 importmap 匯入 three.js 0.160 模組。
const scene = new THREE.Scene(); // 繁體中文註解：建立 3D 場景。
scene.background = new THREE.Color("#b9e5ee"); // 繁體中文註解：設定淡藍色場景背景。
scene.fog = new THREE.Fog("#b9e5ee", 24, 70); // 繁體中文註解：加入柔和的遠景霧氣。
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); // 繁體中文註解：建立具抗鋸齒效果的 WebGL 畫布。
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); // 繁體中文註解：限制渲染像素密度以維持效能。
renderer.setSize(window.innerWidth, window.innerHeight); // 繁體中文註解：讓渲染畫布符合目前視窗尺寸。
renderer.shadowMap.enabled = true; // 繁體中文註解：啟用場景陰影。
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 繁體中文註解：使用柔和的陰影濾鏡。
renderer.outputColorSpace = THREE.SRGBColorSpace; // 繁體中文註解：使用標準 sRGB 色彩空間。
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 繁體中文註解：使用柔和的電影色調映射。
renderer.toneMappingExposure = 1.05; // 繁體中文註解：微調整體場景曝光。
renderer.domElement.className = "three-canvas"; // 繁體中文註解：套用 3D 畫布專用樣式。
document.body.appendChild(renderer.domElement); // 繁體中文註解：將 3D 畫布加入頁面。
const camera = new THREE.OrthographicCamera(-14, 14, 11.5, -11.5, 0.1, 120); // 繁體中文註解：建立放大取景範圍的正交攝影機。
const target = new THREE.Vector3(0, 2.4, 0); // 繁體中文註解：調整攝影機觀看中心以避開上方主題島遮擋。
let cameraRadius = 30; // 繁體中文註解：設定攝影機環繞擴大園區的初始距離。
let cameraAzimuth = 0.7; // 繁體中文註解：設定攝影機從右上方觀看的水平角度。
let cameraElevation = 0.68; // 繁體中文註解：設定攝影機俯視角度。
let autoRotate = false; // 繁體中文註解：記錄場景是否啟用自動環視。
let nightMode = false; // 繁體中文註解：記錄場景目前的日夜光線模式。
let previousTime = 0; // 繁體中文註解：保存上一次動畫影格的時間。
const floaters = []; // 繁體中文註解：保存需要輕微浮動的平台群組。
const walkSurfaces = []; // 繁體中文註解：保存角色可以行走與滑鼠可以點選的平台表面。
const walkRegions = []; // 繁體中文註解：保存平台與橋面的可行走矩形範圍。
const obstacles = []; // 繁體中文註解：保存樹木與建築的角色碰撞範圍。
const stampSites = []; // 繁體中文註解：保存五個集章地點與說明。
const platforms = []; // 繁體中文註解：保存五個主題平台以供集章點與路面配置使用。
const raycaster = new THREE.Raycaster(); // 繁體中文註解：建立滑鼠點擊地面的射線投射器。
const pointerNdc = new THREE.Vector2(); // 繁體中文註解：保存滑鼠在攝影機正規化座標中的位置。
const playerPosition = new THREE.Vector3(); // 繁體中文註解：保存主角目前的世界座標。
const desiredCameraTarget = new THREE.Vector3(); // 繁體中文註解：保存平滑跟隨攝影機的目標座標。
let player = null; // 繁體中文註解：保存玩家操作的公仔角色。
let movementTarget = null; // 繁體中文註解：保存滑鼠點擊後的角色移動目的地。
let movementPath = []; // 繁體中文註解：保存跨島自動行走時依序通過的橋梁與中央樞紐。
let collectedCount = 0; // 繁體中文註解：記錄已完成的集章數量。
let elapsedTime = 0; // 繁體中文註解：記錄 p5.js 主迴圈累積的動畫時間。
const materials = { // 繁體中文註解：集中定義場景使用的材質。
  deck: new THREE.MeshStandardMaterial({ color: "#d8d2bd", roughness: 0.9 }), // 繁體中文註解：建立暖灰色平台地面材質。
  dark: new THREE.MeshStandardMaterial({ color: "#29343a", roughness: 0.86 }), // 繁體中文註解：建立平台深色底座材質。
  rail: new THREE.MeshStandardMaterial({ color: "#ffd15a", roughness: 0.4, metalness: 0.1 }), // 繁體中文註解：建立明亮的金黃色欄杆材質。
  wood: new THREE.MeshStandardMaterial({ color: "#a86e47", roughness: 0.86 }), // 繁體中文註解：建立長椅木質材質。
  trunk: new THREE.MeshStandardMaterial({ color: "#74503c", roughness: 1 }), // 繁體中文註解：建立樹幹材質。
  leafA: new THREE.MeshStandardMaterial({ color: "#4b8c70", flatShading: true, roughness: 1 }), // 繁體中文註解：建立深綠色低多邊形樹葉材質。
  leafB: new THREE.MeshStandardMaterial({ color: "#79ad76", flatShading: true, roughness: 1 }), // 繁體中文註解：建立淺綠色低多邊形樹葉材質。
  lamp: new THREE.MeshStandardMaterial({ color: "#ffe6a3", emissive: "#ffbd4b", emissiveIntensity: 1.5, roughness: 0.35 }), // 繁體中文註解：建立帶有暖光的路燈燈罩材質。
  path: new THREE.MeshStandardMaterial({ color: "#e5d9bb", roughness: 0.95 }), // 繁體中文註解：建立公園與城鎮的淺色步道材質。
  grass: new THREE.MeshStandardMaterial({ color: "#84b873", roughness: 1 }), // 繁體中文註解：建立鄉間草地材質。
  crop: new THREE.MeshStandardMaterial({ color: "#d4b653", roughness: 1 }), // 繁體中文註解：建立農田作物材質。
  glass: new THREE.MeshStandardMaterial({ color: "#a7e2ee", emissive: "#327f9b", emissiveIntensity: 0.16, roughness: 0.24, metalness: 0.12 }), // 繁體中文註解：建立城市玻璃窗材質。
  buildingA: new THREE.MeshStandardMaterial({ color: "#d7b79d", roughness: 0.8 }), // 繁體中文註解：建立暖色城市建築材質。
  buildingB: new THREE.MeshStandardMaterial({ color: "#9cb6c1", roughness: 0.7 }), // 繁體中文註解：建立冷色城市建築材質。
  buildingC: new THREE.MeshStandardMaterial({ color: "#d6cdb9", roughness: 0.85 }), // 繁體中文註解：建立淺色城市建築材質。
  tech: new THREE.MeshStandardMaterial({ color: "#476985", emissive: "#174f6c", emissiveIntensity: 0.32, metalness: 0.28, roughness: 0.38 }), // 繁體中文註解：建立科技城深藍色建築材質。
  roof: new THREE.MeshStandardMaterial({ color: "#b76c4c", roughness: 0.88 }), // 繁體中文註解：建立鄉間屋頂材質。
  skin: new THREE.MeshStandardMaterial({ color: "#f1c5a5", roughness: 0.82 }), // 繁體中文註解：建立人物膚色材質。
  helmet: new THREE.MeshStandardMaterial({ color: "#f2c94c", roughness: 0.45 }) // 繁體中文註解：建立安全帽材質。
}; // 繁體中文註解：結束場景材質定義。
const ambientLight = new THREE.HemisphereLight("#f4fcff", "#859e98", 2.1); // 繁體中文註解：建立柔和的天空與地面環境光。
scene.add(ambientLight); // 繁體中文註解：將環境光加入場景。
const sunLight = new THREE.DirectionalLight("#fff1d2", 3.2); // 繁體中文註解：建立模擬日光的方向光。
sunLight.position.set(-8, 15, 9); // 繁體中文註解：設定日光由左上方照射。
sunLight.castShadow = true; // 繁體中文註解：啟用方向光投射陰影。
sunLight.shadow.mapSize.set(2048, 2048); // 繁體中文註解：提高陰影貼圖解析度。
sunLight.shadow.camera.left = -18; // 繁體中文註解：設定陰影攝影機左側範圍。
sunLight.shadow.camera.right = 18; // 繁體中文註解：設定陰影攝影機右側範圍。
sunLight.shadow.camera.top = 18; // 繁體中文註解：設定陰影攝影機上側範圍。
sunLight.shadow.camera.bottom = -18; // 繁體中文註解：設定陰影攝影機下側範圍。
sunLight.shadow.bias = -0.0003; // 繁體中文註解：減少陰影表面的自遮蔽瑕疵。
scene.add(sunLight); // 繁體中文註解：將日光加入場景。
const waterMaterial = new THREE.MeshStandardMaterial({ color: "#8fcbd8", roughness: 0.31, metalness: 0.08 }); // 繁體中文註解：建立淡藍色水面材質。
const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), waterMaterial); // 繁體中文註解：建立覆蓋場景的大面積水面。
water.rotation.x = -Math.PI / 2; // 繁體中文註解：將水面旋轉為水平面。
water.position.y = -0.28; // 繁體中文註解：將水面放在平台下方。
water.receiveShadow = true; // 繁體中文註解：讓水面承接柔和的場景陰影。
scene.add(water); // 繁體中文註解：將水面加入場景。
const stripeCanvas = document.createElement("canvas"); // 繁體中文註解：建立用來繪製側面警示斜紋的畫布。
stripeCanvas.width = 128; // 繁體中文註解：設定斜紋材質畫布寬度。
stripeCanvas.height = 64; // 繁體中文註解：設定斜紋材質畫布高度。
const stripeContext = stripeCanvas.getContext("2d"); // 繁體中文註解：取得斜紋材質畫布的 2D 繪圖環境。
stripeContext.fillStyle = "#f4c33e"; // 繁體中文註解：設定斜紋底色為安全黃色。
stripeContext.fillRect(0, 0, 128, 64); // 繁體中文註解：填滿斜紋材質底色。
stripeContext.strokeStyle = "#252d31"; // 繁體中文註解：設定斜紋線條為深黑灰色。
stripeContext.lineWidth = 17; // 繁體中文註解：設定斜紋線條粗細。
for (let stripeX = -64; stripeX < 192; stripeX += 40) { // 繁體中文註解：逐條繪製重複斜紋。
  stripeContext.beginPath(); // 繁體中文註解：開始繪製單條斜紋。
  stripeContext.moveTo(stripeX, 64); // 繁體中文註解：設定斜紋的左下端點。
  stripeContext.lineTo(stripeX + 64, 0); // 繁體中文註解：設定斜紋的右上端點。
  stripeContext.stroke(); // 繁體中文註解：完成單條黑色斜紋。
} // 繁體中文註解：結束重複斜紋繪製。
const stripeTexture = new THREE.CanvasTexture(stripeCanvas); // 繁體中文註解：將斜紋畫布轉為 three.js 貼圖。
stripeTexture.colorSpace = THREE.SRGBColorSpace; // 繁體中文註解：讓斜紋貼圖使用標準 sRGB 色彩。
stripeTexture.wrapS = THREE.RepeatWrapping; // 繁體中文註解：允許斜紋貼圖沿水平方向重複。
stripeTexture.wrapT = THREE.RepeatWrapping; // 繁體中文註解：允許斜紋貼圖沿垂直方向重複。
stripeTexture.repeat.set(3.5, 1); // 繁體中文註解：調整平台側面斜紋的密度。
stripeTexture.anisotropy = renderer.capabilities.getMaxAnisotropy(); // 繁體中文註解：改善斜視角下的斜紋貼圖清晰度。
const stripeMaterial = new THREE.MeshStandardMaterial({ map: stripeTexture, roughness: 0.7, side: THREE.DoubleSide }); // 繁體中文註解：建立雙面可見的黃黑斜紋材質。
function addBox(parent, width, height, depth, material, x, y, z, castShadow) { // 繁體中文註解：建立可指定位置與尺寸的方塊物件。
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material); // 繁體中文註解：建立方塊幾何與指定材質。
  mesh.position.set(x, y, z); // 繁體中文註解：設定方塊在父群組中的位置。
  mesh.castShadow = castShadow !== false; // 繁體中文註解：讓方塊預設投射陰影。
  mesh.receiveShadow = true; // 繁體中文註解：讓方塊表面承接陰影。
  parent.add(mesh); // 繁體中文註解：將方塊加入父群組。
  return mesh; // 繁體中文註解：回傳新建立的方塊。
} // 繁體中文註解：結束方塊物件建立函式。
function addCylinder(parent, radiusTop, radiusBottom, height, material, x, y, z, segments) { // 繁體中文註解：建立可指定低多邊形細節的圓柱物件。
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments || 8), material); // 繁體中文註解：建立圓柱幾何與指定材質。
  mesh.position.set(x, y, z); // 繁體中文註解：設定圓柱在父群組中的位置。
  mesh.castShadow = true; // 繁體中文註解：讓圓柱投射陰影。
  mesh.receiveShadow = true; // 繁體中文註解：讓圓柱表面承接陰影。
  parent.add(mesh); // 繁體中文註解：將圓柱加入父群組。
  return mesh; // 繁體中文註解：回傳新建立的圓柱。
} // 繁體中文註解：結束圓柱物件建立函式。
function addTree(parent, x, z, scale) { // 繁體中文註解：以圓柱與低多邊形球組合一棵樹。
  const tree = new THREE.Group(); // 繁體中文註解：建立樹木專用群組。
  tree.position.set(x, 0.66, z); // 繁體中文註解：將樹木底部放在平台地面上。
  tree.scale.setScalar(scale); // 繁體中文註解：依平台配置縮放樹木。
  parent.add(tree); // 繁體中文註解：將樹木群組加入平台。
  addCylinder(tree, 0.14, 0.21, 0.9, materials.trunk, 0, 0.45, 0, 7); // 繁體中文註解：以多邊形圓柱建立樹幹。
  const lowerLeaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), materials.leafA); // 繁體中文註解：建立樹冠下層的低多邊形球體。
  lowerLeaves.position.set(0, 1.17, 0); // 繁體中文註解：設定下層樹冠的位置。
  lowerLeaves.castShadow = true; // 繁體中文註解：讓下層樹冠投射柔和陰影。
  tree.add(lowerLeaves); // 繁體中文註解：將下層樹冠加入樹木群組。
  const upperLeaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.39, 1), materials.leafB); // 繁體中文註解：建立樹冠上層的低多邊形球體。
  upperLeaves.position.set(0.08, 1.63, -0.04); // 繁體中文註解：設定上層樹冠的位置。
  upperLeaves.castShadow = true; // 繁體中文註解：讓上層樹冠投射柔和陰影。
  tree.add(upperLeaves); // 繁體中文註解：將上層樹冠加入樹木群組。
  obstacles.push({ type: "circle", x: parent.position.x + x, z: parent.position.z + z, radius: 0.39 * scale }); // 繁體中文註解：將樹幹與樹冠加入主角的圓形碰撞範圍。
} // 繁體中文註解：結束低多邊形樹木建立函式。
function addBench(parent, x, z) { // 繁體中文註解：以長方體組成一座簡約長椅。
  const bench = new THREE.Group(); // 繁體中文註解：建立長椅專用群組。
  bench.position.set(x, 0, z); // 繁體中文註解：設定長椅在平台上的位置。
  parent.add(bench); // 繁體中文註解：將長椅群組加入平台。
  addBox(bench, 0.09, 0.34, 0.09, materials.dark, -0.42, 0.81, 0, true); // 繁體中文註解：建立長椅左側支腳。
  addBox(bench, 0.09, 0.34, 0.09, materials.dark, 0.42, 0.81, 0, true); // 繁體中文註解：建立長椅右側支腳。
  addBox(bench, 1.08, 0.13, 0.38, materials.wood, 0, 1.02, 0, true); // 繁體中文註解：建立木質長椅座面。
  addBox(bench, 1.08, 0.48, 0.11, materials.wood, 0, 1.29, -0.15, true); // 繁體中文註解：建立木質長椅靠背。
  addBox(bench, 0.12, 0.38, 0.14, materials.dark, -0.42, 1.27, -0.1, true); // 繁體中文註解：建立長椅左側靠背支架。
  addBox(bench, 0.12, 0.38, 0.14, materials.dark, 0.42, 1.27, -0.1, true); // 繁體中文註解：建立長椅右側靠背支架。
} // 繁體中文註解：結束長椅建立函式。
function addLamp(parent, x, z) { // 繁體中文註解：以圓柱與發光球體組成一盞路燈。
  const lamp = new THREE.Group(); // 繁體中文註解：建立路燈專用群組。
  lamp.position.set(x, 0, z); // 繁體中文註解：設定路燈在平台上的位置。
  parent.add(lamp); // 繁體中文註解：將路燈群組加入平台。
  addCylinder(lamp, 0.15, 0.19, 0.12, materials.dark, 0, 0.7, 0, 8); // 繁體中文註解：建立路燈的深色底座。
  addCylinder(lamp, 0.045, 0.07, 1.34, materials.dark, 0, 1.42, 0, 8); // 繁體中文註解：建立路燈的細長燈柱。
  addCylinder(lamp, 0.2, 0.15, 0.12, materials.dark, 0, 2.13, 0, 8); // 繁體中文註解：建立路燈燈罩的深色帽沿。
  const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), materials.lamp); // 繁體中文註解：建立發出暖光的低多邊形燈罩。
  globe.position.set(0, 2.0, 0); // 繁體中文註解：設定燈罩位於燈柱頂端。
  globe.castShadow = true; // 繁體中文註解：讓燈罩投射柔和陰影。
  lamp.add(globe); // 繁體中文註解：將發光燈罩加入路燈群組。
  const glow = new THREE.PointLight("#ffc968", 0.38, 4.2, 2); // 繁體中文註解：建立微弱的暖色局部照明。
  glow.position.copy(globe.position); // 繁體中文註解：將局部照明放在燈罩位置。
  lamp.add(glow); // 繁體中文註解：將暖色局部照明加入路燈群組。
} // 繁體中文註解：結束路燈建立函式。
const walkers = []; // 繁體中文註解：保存所有需要沿著島上路線行走的人物。
function makeChibi({ shirtColor = "#4c8ed9", hairColor = "#49352b", helmet = false, backpack = false } = {}) { // 繁體中文註解：建立可自訂衣色、髮色、安全帽與背包的膠囊比例人物。
  const chibi = new THREE.Group(); // 繁體中文註解：建立人物根群組供定位與行走動畫使用。
  const shirt = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.78 }); // 繁體中文註解：依參數建立人物上衣材質。
  const hair = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 }); // 繁體中文註解：依參數建立人物頭髮材質。
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), materials.skin); // 繁體中文註解：使用球體建立人物頭部。
  head.position.set(0, 1.36, 0); // 繁體中文註解：將頭部放在身體上方。
  head.castShadow = true; // 繁體中文註解：讓人物頭部投射柔和陰影。
  chibi.add(head); // 繁體中文註解：將頭部加入人物群組。
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.34, 4, 10), shirt); // 繁體中文註解：使用膠囊體建立約為頭部一點五倍高的上衣身體。
  torso.position.y = 0.79; // 繁體中文註解：將身體置於人物軀幹位置。
  torso.castShadow = true; // 繁體中文註解：讓人物身體投射柔和陰影。
  chibi.add(torso); // 繁體中文註解：將身體加入人物群組。
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.225, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hair); // 繁體中文註解：以半球髮帽替人物球形頭部加上髮色。
  hairCap.position.set(0, 1.37, 0); // 繁體中文註解：將髮帽放在頭部上半部。
  chibi.add(hairCap); // 繁體中文註解：將頭髮加入人物群組。
  if (helmet) { // 繁體中文註解：依設定決定是否替人物加上安全帽。
    const hardHat = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), materials.helmet); // 繁體中文註解：使用半球建立安全帽帽殼。
    hardHat.position.set(0, 1.46, 0); // 繁體中文註解：將安全帽放在頭部頂端。
    chibi.add(hardHat); // 繁體中文註解：將安全帽帽殼加入人物群組。
    addCylinder(chibi, 0.27, 0.27, 0.045, materials.helmet, 0, 1.46, 0, 12); // 繁體中文註解：以扁圓柱補上安全帽帽簷。
  } // 繁體中文註解：結束安全帽選項處理。
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: "#29343a", roughness: 0.65 }); // 繁體中文註解：建立人物眼睛的深色材質。
  for (const eyeX of [-0.075, 0.075]) { // 繁體中文註解：在臉部左右兩側各放置一顆眼睛。
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), eyeMaterial); // 繁體中文註解：建立小型球狀眼睛。
    eye.position.set(eyeX, 1.37, 0.204); // 繁體中文註解：將眼睛放在頭部前側。
    chibi.add(eye); // 繁體中文註解：將眼睛加入人物群組。
  } // 繁體中文註解：結束雙眼配置。
  const armGeometry = new THREE.CapsuleGeometry(0.065, 0.3, 3, 8); // 繁體中文註解：以膠囊體建立人物手臂與手掌。
  const leftArm = new THREE.Mesh(armGeometry, shirt); // 繁體中文註解：建立人物左手臂。
  leftArm.position.set(-0.23, 0.83, 0); // 繁體中文註解：將左手臂連接在身體左側。
  leftArm.rotation.z = -0.2; // 繁體中文註解：讓左手臂自然向外傾斜。
  leftArm.castShadow = true; // 繁體中文註解：讓左手臂投射柔和陰影。
  chibi.add(leftArm); // 繁體中文註解：將左手臂加入人物群組。
  const rightArm = new THREE.Mesh(armGeometry, shirt); // 繁體中文註解：建立人物右手臂。
  rightArm.position.set(0.23, 0.83, 0); // 繁體中文註解：將右手臂連接在身體右側。
  rightArm.rotation.z = 0.2; // 繁體中文註解：讓右手臂自然向外傾斜。
  rightArm.castShadow = true; // 繁體中文註解：讓右手臂投射柔和陰影。
  chibi.add(rightArm); // 繁體中文註解：將右手臂加入人物群組。
  const legGeometry = new THREE.CapsuleGeometry(0.075, 0.3, 3, 8); // 繁體中文註解：以膠囊體建立人物雙腿。
  const leftLeg = new THREE.Mesh(legGeometry, materials.dark); // 繁體中文註解：建立人物左腿。
  leftLeg.position.set(-0.11, 0.23, 0); // 繁體中文註解：將左腿連接在身體下方。
  leftLeg.castShadow = true; // 繁體中文註解：讓左腿投射柔和陰影。
  chibi.add(leftLeg); // 繁體中文註解：將左腿加入人物群組。
  const rightLeg = new THREE.Mesh(legGeometry, materials.dark); // 繁體中文註解：建立人物右腿。
  rightLeg.position.set(0.11, 0.23, 0); // 繁體中文註解：將右腿連接在身體下方。
  rightLeg.castShadow = true; // 繁體中文註解：讓右腿投射柔和陰影。
  chibi.add(rightLeg); // 繁體中文註解：將右腿加入人物群組。
  if (backpack) { // 繁體中文註解：依設定決定是否替人物加上背包。
    addBox(chibi, 0.3, 0.34, 0.14, new THREE.MeshStandardMaterial({ color: "#c27a45", roughness: 0.88 }), 0, 0.84, -0.2, true); // 繁體中文註解：在人物背後加上橘棕色方形背包。
    addBox(chibi, 0.18, 0.1, 0.03, materials.rail, 0, 0.76, -0.28, false); // 繁體中文註解：在背包外側加上黃色口袋細節。
  } // 繁體中文註解：結束背包選項處理。
  chibi.userData.walkingParts = { leftArm, rightArm, leftLeg, rightLeg }; // 繁體中文註解：保存四肢供步行動畫交替擺動。
  return chibi; // 繁體中文註解：回傳完成的人物群組。
} // 繁體中文註解：結束 makeChibi 人物建立函式。
window.makeChibi = makeChibi; // 繁體中文註解：讓外部程式也能直接呼叫 makeChibi。
function addWalkers(parent, count, centerX, centerZ, radiusX, radiusZ, colors) { // 繁體中文註解：沿著指定路線建立並保存數名行人。
  for (let index = 0; index < count; index += 1) { // 繁體中文註解：逐一建立路線上的行人。
    const walker = makeChibi({ shirtColor: colors[index % colors.length], hairColor: index % 2 === 0 ? "#48342c" : "#292b36", helmet: index === 1, backpack: index === 2 }); // 繁體中文註解：替每位行人設定衣色、髮色與配件。
    walker.position.set(centerX + radiusX, 0.66, centerZ); // 繁體中文註解：將行人初始位置放在步道路線上。
    walker.userData.path = { centerX, centerZ, radiusX, radiusZ, phase: index * Math.PI * 2 / count, speed: 0.45 + index * 0.035 }; // 繁體中文註解：為行人設定互不相同的環形步行路線。
    parent.add(walker); // 繁體中文註解：將行人放入所屬平台群組。
    walkers.push(walker); // 繁體中文註解：保存行人以供動畫更新。
  } // 繁體中文註解：結束行人建立迴圈。
} // 繁體中文註解：結束平台行人配置函式。
function addBuilding(parent, x, z, width, depth, height, material, futuristic) { // 繁體中文註解：用方塊建造帶窗戶的城市住宅或科技大樓。
  const groundY = 0.66; // 繁體中文註解：設定建築與平台接觸的地面高度。
  const building = new THREE.Group(); // 繁體中文註解：建立建築專用群組。
  building.position.set(x, 0, z); // 繁體中文註解：設定建築在平台平面上的位置。
  parent.add(building); // 繁體中文註解：將建築群組加入所屬平台。
  addBox(building, width, height, depth, material, 0, groundY + height / 2, 0, true); // 繁體中文註解：以長方體建立建築主體。
  addBox(building, width + 0.1, 0.12, depth + 0.1, futuristic ? materials.tech : materials.buildingC, 0, groundY + height + 0.06, 0, true); // 繁體中文註解：建立平整屋頂或建築頂層飾條。
  const rows = Math.max(2, Math.floor(height / 0.55)); // 繁體中文註解：依樓高決定立面窗戶層數。
  const columns = Math.max(2, Math.floor(width / 0.34)); // 繁體中文註解：依樓寬決定立面窗戶數量。
  for (let row = 0; row < rows; row += 1) { // 繁體中文註解：逐樓層配置建築窗戶。
    for (let column = 0; column < columns; column += 1) { // 繁體中文註解：沿立面逐格配置窗戶。
      const windowX = (column - (columns - 1) / 2) * (width * 0.68 / columns); // 繁體中文註解：計算正面窗戶的水平位置。
      const windowY = groundY + 0.3 + row * (height - 0.42) / rows; // 繁體中文註解：計算各樓層窗戶的高度。
      addBox(building, width * 0.17, 0.13, 0.025, materials.glass, windowX, windowY, depth / 2 + 0.014, false); // 繁體中文註解：在建築正面加入玻璃窗格。
      const windowZ = (column - (columns - 1) / 2) * (depth * 0.58 / columns); // 繁體中文註解：計算側面窗戶的縱深位置。
      addBox(building, 0.025, 0.13, depth * 0.17, materials.glass, width / 2 + 0.014, windowY, windowZ, false); // 繁體中文註解：在建築右側加入玻璃窗格。
    } // 繁體中文註解：結束單層窗戶配置。
  } // 繁體中文註解：結束建築窗戶配置。
  if (futuristic) addBox(building, width * 0.08, height * 0.78, 0.035, materials.lamp, width * 0.31, groundY + height * 0.53, depth / 2 + 0.03, false); // 繁體中文註解：為科技大樓加上發光直線立面燈帶。
  obstacles.push({ type: "box", minX: parent.position.x + x - width / 2, maxX: parent.position.x + x + width / 2, minZ: parent.position.z + z - depth / 2, maxZ: parent.position.z + z + depth / 2 }); // 繁體中文註解：將建築外牆加入主角的矩形碰撞範圍。
} // 繁體中文註解：結束城市建築建立函式。
function addFarmhouse(parent, x, z, wallMaterial) { // 繁體中文註解：以方塊牆身與圓錐屋頂建立鄉間小屋。
  const house = new THREE.Group(); // 繁體中文註解：建立農舍專用群組。
  house.position.set(x, 0, z); // 繁體中文註解：設定農舍在鄉村平台上的位置。
  parent.add(house); // 繁體中文註解：將農舍群組加入平台。
  addBox(house, 0.95, 0.82, 0.88, wallMaterial, 0, 1.07, 0, true); // 繁體中文註解：以方塊建立農舍牆身。
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.72, 4), materials.roof); // 繁體中文註解：以四面圓錐幾何建立低多邊形屋頂。
  roof.position.set(0, 1.56, 0); // 繁體中文註解：將屋頂放在農舍牆身上方。
  roof.rotation.y = Math.PI / 4; // 繁體中文註解：將屋頂方錐旋轉成順著房屋邊線的屋脊。
  roof.castShadow = true; // 繁體中文註解：讓農舍屋頂投射柔和陰影。
  house.add(roof); // 繁體中文註解：將屋頂加入農舍群組。
  addBox(house, 0.22, 0.43, 0.035, materials.wood, 0, 0.86, 0.46, false); // 繁體中文註解：在農舍正面加上木門。
  addBox(house, 0.2, 0.18, 0.035, materials.glass, -0.29, 1.2, 0.46, false); // 繁體中文註解：在農舍正面加上左側窗戶。
  addBox(house, 0.2, 0.18, 0.035, materials.glass, 0.29, 1.2, 0.46, false); // 繁體中文註解：在農舍正面加上右側窗戶。
  obstacles.push({ type: "box", minX: parent.position.x + x - 0.5, maxX: parent.position.x + x + 0.5, minZ: parent.position.z + z - 0.46, maxZ: parent.position.z + z + 0.46 }); // 繁體中文註解：將農舍牆身加入主角的矩形碰撞範圍。
} // 繁體中文註解：結束鄉間農舍建立函式。
function addPlatform(x, z, index) { // 繁體中文註解：建立帶有黃黑側紋與不同主題配置的平台。
  const platform = new THREE.Group(); // 繁體中文註解：建立平台浮動群組。
  platform.position.set(x, 0, z); // 繁體中文註解：設定平台在水面上的位置。
  scene.add(platform); // 繁體中文註解：將平台加入主場景。
  floaters.push({ group: platform, phase: index * 1.25 }); // 繁體中文註解：保存平台以供後續輕微浮動動畫使用。
  addBox(platform, 4.9, 0.62, 4.9, materials.dark, 0, 0.28, 0, true); // 繁體中文註解：擴大平台並建立厚實的深色方形底座。
  const platformTop = addBox(platform, 4.78, 0.08, 4.78, materials.deck, 0, 0.62, 0, true); // 繁體中文註解：建立寬敞的淺色行走表面。
  platforms[index] = platform; // 繁體中文註解：依主題編號保存平台群組。
  walkSurfaces.push(platformTop); // 繁體中文註解：將平台頂面加入滑鼠 Raycaster 可選取的表面。
  walkRegions.push({ minX: x - 2.34, maxX: x + 2.34, minZ: z - 2.34, maxZ: z + 2.34 }); // 繁體中文註解：設定主角可行走的平台邊界。
  const frontStripe = new THREE.Mesh(new THREE.PlaneGeometry(4.84, 0.52), stripeMaterial); // 繁體中文註解：建立平台前側黃黑警示斜紋。
  frontStripe.position.set(0, 0.28, 2.456); // 繁體中文註解：將斜紋貼在平台前側面。
  platform.add(frontStripe); // 繁體中文註解：將前側警示斜紋加入平台。
  const backStripe = new THREE.Mesh(new THREE.PlaneGeometry(4.84, 0.52), stripeMaterial); // 繁體中文註解：建立平台後側黃黑警示斜紋。
  backStripe.position.set(0, 0.28, -2.456); // 繁體中文註解：將斜紋貼在平台後側面。
  backStripe.rotation.y = Math.PI; // 繁體中文註解：讓後側斜紋正面朝外。
  platform.add(backStripe); // 繁體中文註解：將後側警示斜紋加入平台。
  const leftStripe = new THREE.Mesh(new THREE.PlaneGeometry(4.84, 0.52), stripeMaterial); // 繁體中文註解：建立平台左側黃黑警示斜紋。
  leftStripe.position.set(-2.456, 0.28, 0); // 繁體中文註解：將斜紋貼在平台左側面。
  leftStripe.rotation.y = -Math.PI / 2; // 繁體中文註解：讓左側斜紋正面朝外。
  platform.add(leftStripe); // 繁體中文註解：將左側警示斜紋加入平台。
  const rightStripe = new THREE.Mesh(new THREE.PlaneGeometry(4.84, 0.52), stripeMaterial); // 繁體中文註解：建立平台右側黃黑警示斜紋。
  rightStripe.position.set(2.456, 0.28, 0); // 繁體中文註解：將斜紋貼在平台右側面。
  rightStripe.rotation.y = Math.PI / 2; // 繁體中文註解：讓右側斜紋正面朝外。
  platform.add(rightStripe); // 繁體中文註解：將右側警示斜紋加入平台。
  if (index === 0) { // 繁體中文註解：配置中央公園島的大量綠意與休憩設施。
    addBox(platform, 0.82, 0.025, 4.3, materials.path, 0, 0.69, 0, false); // 繁體中文註解：鋪設公園中央南北步道。
    addBox(platform, 4.3, 0.025, 0.82, materials.path, 0, 0.695, 0, false); // 繁體中文註解：鋪設公園中央東西步道。
    addTree(platform, -1.75, -1.7, 0.76); // 繁體中文註解：在公園西北角種植低多邊形樹木。
    addTree(platform, 1.72, -1.72, 0.78); // 繁體中文註解：在公園東北角種植低多邊形樹木。
    addTree(platform, -1.78, 1.72, 0.78); // 繁體中文註解：在公園西南角種植低多邊形樹木。
    addTree(platform, 1.75, 1.72, 0.78); // 繁體中文註解：在公園東南角種植低多邊形樹木。
    addBench(platform, -0.92, -0.78); // 繁體中文註解：在公園步道旁放置第一座長椅。
    addBench(platform, 0.92, 0.78); // 繁體中文註解：在公園步道旁放置第二座長椅。
    addBench(platform, -0.9, 0.82); // 繁體中文註解：在公園步道旁放置第三座長椅。
    addLamp(platform, -1.98, 0.18); // 繁體中文註解：在公園步道旁放置第一盞路燈。
    addLamp(platform, 1.98, -0.18); // 繁體中文註解：在公園步道旁放置第二盞路燈。
    addWalkers(platform, 5, 0, 0, 0.92, 0.78, ["#62a88c", "#e7a44f", "#6285c5"]); // 繁體中文註解：讓遊客沿著公園中央步道散步。
  } else if (index === 1 || index === 2) { // 繁體中文註解：配置兩座擁有密集住宅與街區的現代城市島。
    addBox(platform, 4.35, 0.025, 0.68, materials.path, 0, 0.69, 0, false); // 繁體中文註解：鋪設城市東西向主要街道。
    addBox(platform, 0.68, 0.03, 4.35, materials.path, 0, 0.695, 0, false); // 繁體中文註解：鋪設城市南北向交叉街道。
    const cityBlocks = [[-1.45, -1.52, 0.82, 0.74, 1.45], [-0.28, -1.62, 0.88, 0.72, 2.25], [1.35, -1.5, 0.82, 0.76, 1.8], [-1.42, 1.48, 0.84, 0.78, 2.05], [0.05, 1.58, 0.94, 0.72, 1.55], [1.4, 1.47, 0.82, 0.8, 2.35]]; // 繁體中文註解：排列六座錯落高低的住宅並保留街道入口。
    for (let blockIndex = 0; blockIndex < cityBlocks.length; blockIndex += 1) { // 繁體中文註解：逐一建立城市街區建築。
      const block = cityBlocks[blockIndex]; // 繁體中文註解：讀取目前街區的座標與尺寸資料。
      const palette = [materials.buildingA, materials.buildingB, materials.buildingC]; // 繁體中文註解：準備城市外牆的柔和色彩組合。
      addBuilding(platform, block[0], block[1], block[2], block[3], block[4] + (index === 2 && blockIndex % 2 === 0 ? 0.55 : 0), palette[(blockIndex + index) % palette.length], false); // 繁體中文註解：建立帶有窗戶的現代城市建築。
    } // 繁體中文註解：結束城市街區建築配置。
    addLamp(platform, -0.68, 0.12); // 繁體中文註解：在城市路口放置街燈。
    addLamp(platform, 0.7, -0.12); // 繁體中文註解：在城市街道另一端放置街燈。
    addWalkers(platform, 4, 0, 0, 0.43, 0.32, ["#e58c78", "#5488c7", "#d7a64e", "#6ca58e"]); // 繁體中文註解：讓居民沿著城市中央交叉路口行走。
  } else if (index === 3) { // 繁體中文註解：配置北側具有玻璃高樓與發光設施的科技城。
    addBox(platform, 4.35, 0.025, 0.62, materials.tech, 0, 0.69, 0, false); // 繁體中文註解：鋪設科技城東西向深藍色道路。
    addBox(platform, 0.62, 0.025, 4.35, materials.tech, 0, 0.695, 0, false); // 繁體中文註解：鋪設科技城南北向深藍色道路。
    addBox(platform, 0.035, 0.035, 4.2, materials.lamp, 0, 0.73, 0, false); // 繁體中文註解：在科技城道路中央加入發光導引線。
    addBox(platform, 4.2, 0.035, 0.035, materials.lamp, 0, 0.735, 0, false); // 繁體中文註解：在科技城橫向道路加入發光導引線。
    addBuilding(platform, -1.32, -1.3, 0.88, 0.86, 2.6, materials.tech, true); // 繁體中文註解：建立科技城西北側玻璃高樓。
    addBuilding(platform, 1.32, -1.3, 0.88, 0.86, 3.2, materials.buildingB, true); // 繁體中文註解：建立科技城東北側高樓。
    addBuilding(platform, -1.32, 1.3, 0.88, 0.86, 2.25, materials.buildingB, true); // 繁體中文註解：建立科技城西南側高樓。
    addBuilding(platform, 1.32, 1.3, 0.88, 0.86, 2.8, materials.tech, true); // 繁體中文註解：建立科技城東南側高樓。
    addCylinder(platform, 0.38, 0.38, 0.12, materials.dark, 0, 0.75, 0, 12); // 繁體中文註解：在科技城中央設置圓形智慧運輸站。
    addCylinder(platform, 0.28, 0.28, 0.04, materials.lamp, 0, 0.83, 0, 12); // 繁體中文註解：為智慧運輸站加上發光圓環。
    addWalkers(platform, 4, 0, 0, 0.5, 0.38, ["#49a6c5", "#e6ae4b", "#6687d0", "#72b18c"]); // 繁體中文註解：讓市民沿科技城中央道路行走。
  } else { // 繁體中文註解：配置南側的農田、小屋與鄉間景致。
    addBox(platform, 1.7, 0.05, 1.45, materials.grass, -1.25, 0.68, 1.28, false); // 繁體中文註解：建立鄉間西南側綠色農田。
    for (let row = 0; row < 5; row += 1) { // 繁體中文註解：逐列種植金黃色農作物。
      addBox(platform, 0.11, 0.28, 1.2, materials.crop, -1.88 + row * 0.31, 0.84, 1.28, true); // 繁體中文註解：以狹長方塊組成一列成熟作物。
    } // 繁體中文註解：結束農作物列配置。
    addFarmhouse(platform, -1.35, -1.38, materials.buildingC); // 繁體中文註解：在鄉村西北側放置第一間農舍。
    addFarmhouse(platform, 1.3, -1.42, materials.buildingA); // 繁體中文註解：在鄉村東北側放置第二間農舍。
    addCylinder(platform, 0.33, 0.37, 1.35, materials.buildingB, 1.57, 1.34, 1.48, 10); // 繁體中文註解：在鄉村東南側建立穀倉筒倉。
    const siloRoof = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), materials.roof); // 繁體中文註解：建立覆蓋筒倉的半球屋頂。
    siloRoof.position.set(1.57, 2.02, 1.48); // 繁體中文註解：將筒倉屋頂放在圓柱頂端。
    platform.add(siloRoof); // 繁體中文註解：將筒倉屋頂加入鄉村平台。
    addTree(platform, 1.9, -0.15, 0.63); // 繁體中文註解：在鄉村房舍旁種植一棵低多邊形樹。
    addWalkers(platform, 3, 0, 0.25, 0.52, 0.38, ["#d59355", "#6687c0", "#76a16d"]); // 繁體中文註解：讓村民沿著農舍與農田間的小路行走。
  } // 繁體中文註解：結束五種主題平台配置。
} // 繁體中文註解：結束平台建立函式。
function addStamp(index, localX, localZ, name, description) { // 繁體中文註解：在主題島上建立一個可收集的圓形集章點。
  const platform = platforms[index]; // 繁體中文註解：取得集章點所屬的主題平台。
  const ringMaterial = new THREE.MeshStandardMaterial({ color: "#f28a43", emissive: "#9b451c", emissiveIntensity: 0.18, roughness: 0.48 }); // 繁體中文註解：建立尚未收集時的橘色集章圈材質。
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.065, 8, 28), ringMaterial); // 繁體中文註解：建立醒目的橘色圓環。
  ring.rotation.x = Math.PI / 2; // 繁體中文註解：將圓環放平在地面上。
  ring.position.set(localX, 0.735, localZ); // 繁體中文註解：將圓環放在平台表面上方。
  ring.castShadow = true; // 繁體中文註解：讓集章圓環投射柔和陰影。
  platform.add(ring); // 繁體中文註解：將集章圓環加入所屬平台。
  stampSites.push({ index, name, description, x: platform.position.x + localX, z: platform.position.z + localZ, ring, material: ringMaterial, collected: false }); // 繁體中文註解：保存集章點的名稱、說明、世界座標與狀態。
} // 繁體中文註解：結束集章點建立函式。
function addBridge(x, z, alongX) { // 繁體中文註解：建立連接平台且帶有黃色欄杆的橋。
  const bridge = new THREE.Group(); // 繁體中文註解：建立橋梁專用群組。
  bridge.position.set(x, 0, z); // 繁體中文註解：設定橋梁在兩座平台之間的位置。
  scene.add(bridge); // 繁體中文註解：將橋梁加入主場景。
  if (alongX) { // 繁體中文註解：依橋梁沿水平方向延伸時設定尺寸。
    const bridgeDeck = addBox(bridge, 3.65, 0.2, 1.48, materials.deck, 0, 0.55, 0, true); // 繁體中文註解：建立加長加寬的橫向橋面。
    walkSurfaces.push(bridgeDeck); // 繁體中文註解：讓橫向橋面可供 Raycaster 點選。
    walkRegions.push({ minX: x - 1.825, maxX: x + 1.825, minZ: z - 0.52, maxZ: z + 0.52 }); // 繁體中文註解：設定避開黃色欄杆的橫向橋面行走範圍。
    for (const railZ of [-0.66, 0.66]) { // 繁體中文註解：逐側建立橫向橋面的欄杆。
      addBox(bridge, 3.55, 0.1, 0.1, materials.rail, 0, 1.31, railZ, true); // 繁體中文註解：建立橫向欄杆頂部扶手。
      for (const postX of [-1.48, 0, 1.48]) { // 繁體中文註解：逐一放置橫向橋欄杆立柱。
        addBox(bridge, 0.09, 0.72, 0.09, materials.rail, postX, 0.91, railZ, true); // 繁體中文註解：建立橫向橋欄杆立柱。
      } // 繁體中文註解：結束橫向欄杆立柱配置。
    } // 繁體中文註解：結束橫向橋面欄杆配置。
  } else { // 繁體中文註解：依橋梁沿垂直方向延伸時設定尺寸。
    const bridgeDeck = addBox(bridge, 1.48, 0.2, 3.65, materials.deck, 0, 0.55, 0, true); // 繁體中文註解：建立加長加寬的縱向橋面。
    walkSurfaces.push(bridgeDeck); // 繁體中文註解：讓縱向橋面可供 Raycaster 點選。
    walkRegions.push({ minX: x - 0.52, maxX: x + 0.52, minZ: z - 1.825, maxZ: z + 1.825 }); // 繁體中文註解：設定避開黃色欄杆的縱向橋面行走範圍。
    for (const railX of [-0.66, 0.66]) { // 繁體中文註解：逐側建立縱向橋面的欄杆。
      addBox(bridge, 0.1, 0.1, 3.55, materials.rail, railX, 1.31, 0, true); // 繁體中文註解：建立縱向欄杆頂部扶手。
      for (const postZ of [-1.48, 0, 1.48]) { // 繁體中文註解：逐一放置縱向橋欄杆立柱。
        addBox(bridge, 0.09, 0.72, 0.09, materials.rail, railX, 0.91, postZ, true); // 繁體中文註解：建立縱向橋欄杆立柱。
      } // 繁體中文註解：結束縱向欄杆立柱配置。
    } // 繁體中文註解：結束縱向橋面欄杆配置。
  } // 繁體中文註解：結束橋梁方向尺寸判斷。
} // 繁體中文註解：結束橋梁建立函式。
addPlatform(0, 0, 0); // 繁體中文註解：建立中央的大型公園主題平台。
addPlatform(-8.2, 0, 1); // 繁體中文註解：建立西側密集住宅城市平台。
addPlatform(8.2, 0, 2); // 繁體中文註解：建立東側高樓林立的城市平台。
addPlatform(0, -8.2, 3); // 繁體中文註解：建立北側科技城平台。
addPlatform(0, 8.2, 4); // 繁體中文註解：建立南側農田與農舍平台。
addStamp(0, 0, 0, "中央公園", "穿過林蔭與步道，看看漂浮公園裡的綠色綠洲。"); // 繁體中文註解：在中央公園步道交會處放置第一枚集章。
addStamp(1, 0, 0, "西岸街區", "漫步住宅街區，欣賞錯落的公寓與明亮窗景。"); // 繁體中文註解：在西側住宅城市的交叉路口放置第二枚集章。
addStamp(2, 0, 0, "東岸新城", "探索繁華新城，感受高樓住宅與城市街道的活力。"); // 繁體中文註解：在東側高樓城市的交叉路口放置第三枚集章。
addStamp(3, 0, -0.75, "未來科技城", "走進智慧運輸樞紐，發現發光道路與科技天際線。"); // 繁體中文註解：在科技城中央步道放置第四枚集章。
addStamp(4, 0, 0.35, "田園小村", "在農田和穀倉旁稍作停留，感受悠閒的鄉間生活。"); // 繁體中文註解：在鄉村步道上放置第五枚集章。
addBridge(-4.1, 0, true); // 繁體中文註解：以加寬黃色欄杆橋連接公園與西側城市。
addBridge(4.1, 0, true); // 繁體中文註解：以加寬黃色欄杆橋連接公園與東側城市。
addBridge(0, -4.1, false); // 繁體中文註解：以加寬黃色欄杆橋連接公園與北側科技城。
addBridge(0, 4.1, false); // 繁體中文註解：以加寬黃色欄杆橋連接公園與南側鄉村。
player = makeChibi({ shirtColor: "#ee765b", hairColor: "#49342a", helmet: false, backpack: true }); // 繁體中文註解：建立玩家公仔並替他穿上橘紅上衣與背包。
player.position.set(0, 0.66, 1.05); // 繁體中文註解：將玩家公仔放在中央公園步道且不預先踩到集章圈。
scene.add(player); // 繁體中文註解：將玩家公仔加入主場景。
desiredCameraTarget.set(player.position.x, 2.4, player.position.z); // 繁體中文註解：以玩家起始位置初始化跟隨攝影機。
function updateCamera() { // 繁體中文註解：依目前軌道角度更新正交攝影機位置。
  const horizontalRadius = cameraRadius * Math.cos(cameraElevation); // 繁體中文註解：計算攝影機水平投影距離。
  camera.position.set(horizontalRadius * Math.sin(cameraAzimuth), cameraRadius * Math.sin(cameraElevation), horizontalRadius * Math.cos(cameraAzimuth)); // 繁體中文註解：設定從右上方斜俯視的攝影機座標。
  camera.lookAt(target); // 繁體中文註解：讓攝影機持續朝向場景中心。
} // 繁體中文註解：結束攝影機位置更新。
function canOccupy(x, z) { // 繁體中文註解：檢查角色中心是否仍位於平台或橋面且未撞到障礙。
  const insideWalkway = walkRegions.some(region => x >= region.minX - 0.18 && x <= region.maxX + 0.18 && z >= region.minZ - 0.18 && z <= region.maxZ + 0.18); // 繁體中文註解：依角色碰撞半徑判斷平台與橋面的連續接縫範圍。
  if (!insideWalkway) return false; // 繁體中文註解：禁止角色走出平台或橋面。
  for (const obstacle of obstacles) { // 繁體中文註解：逐一檢查樹木與建築碰撞範圍。
    if (obstacle.type === "circle" && Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius + 0.2) return false; // 繁體中文註解：以圓形半徑避免角色穿過樹木。
    if (obstacle.type === "box" && x > obstacle.minX - 0.2 && x < obstacle.maxX + 0.2 && z > obstacle.minZ - 0.2 && z < obstacle.maxZ + 0.2) return false; // 繁體中文註解：擴張建築外牆邊界以避免角色穿牆。
  } // 繁體中文註解：結束障礙碰撞檢查。
  return true; // 繁體中文註解：確認新位置可安全通行。
} // 繁體中文註解：結束角色可通行位置檢查。
function nearestPlatformIndex(x, z) { // 繁體中文註解：依世界座標找出角色或目的地所在的最近平台。
  const centers = [[0, 0], [-8.2, 0], [8.2, 0], [0, -8.2], [0, 8.2]]; // 繁體中文註解：列出中央、公園周圍四座主題島的中心座標。
  let nearest = 0; // 繁體中文註解：預設將最近平台設為中央公園。
  let nearestDistance = Infinity; // 繁體中文註解：保存目前最短的平台中心距離。
  for (let index = 0; index < centers.length; index += 1) { // 繁體中文註解：逐一比較角色與五座島的距離。
    const distance = Math.hypot(x - centers[index][0], z - centers[index][1]); // 繁體中文註解：計算角色到目前平台中心的直線距離。
    if (distance < nearestDistance) { nearest = index; nearestDistance = distance; } // 繁體中文註解：更新距離最近的平台編號。
  } // 繁體中文註解：結束最近平台搜尋。
  return nearest; // 繁體中文註解：回傳最近的主題平台編號。
} // 繁體中文註解：結束最近平台搜尋函式。
function setMovementDestination(x, z) { // 繁體中文註解：建立目的地並規劃經過中央樞紐的跨島路線。
  movementTarget = new THREE.Vector3(x, player.position.y, z); // 繁體中文註解：保存角色最終要抵達的世界座標。
  movementPath = []; // 繁體中文註解：清除前一次路線的中繼航點。
  const sourceIndex = nearestPlatformIndex(player.position.x, player.position.z); // 繁體中文註解：找出角色目前所屬的平台。
  const destinationIndex = nearestPlatformIndex(x, z); // 繁體中文註解：找出最終目的地所屬的平台。
  const gates = [null, { x: -4.1, z: 0 }, { x: 4.1, z: 0 }, { x: 0, z: -4.1 }, { x: 0, z: 4.1 }]; // 繁體中文註解：設定四座外島通往公園的橋梁中心航點。
  if (sourceIndex === destinationIndex) return; // 繁體中文註解：同一座島上的移動不需要跨島航點。
  if (sourceIndex !== 0) movementPath.push(gates[sourceIndex]); // 繁體中文註解：先前往目前外島與公園相連的橋梁。
  if (sourceIndex !== 0 && destinationIndex !== 0) movementPath.push({ x: 0, z: 0 }); // 繁體中文註解：跨越兩座外島時先經過中央公園樞紐。
  if (destinationIndex !== 0) movementPath.push(gates[destinationIndex]); // 繁體中文註解：再從公園走上通往目的地的橋梁。
} // 繁體中文註解：結束跨島路線規劃。
function movePlayer(screenRight, screenForward, delta) { // 繁體中文註解：將螢幕方向輸入換算成世界方向並沿障礙邊緣滑行。
  if (!player) return; // 繁體中文註解：略過玩家角色尚未建立的情況。
  const hasKeyboardInput = Math.hypot(screenRight, screenForward) > 0.01; // 繁體中文註解：判斷目前是否有方向鍵輸入。
  if (hasKeyboardInput) { movementTarget = null; movementPath = []; } // 繁體中文註解：方向鍵輸入優先並取消滑鼠自動目的地與航點。
  let destinationIsWorldDirection = false; // 繁體中文註解：記錄輸入是否已是世界座標方向。
  if (!hasKeyboardInput && movementTarget) { // 繁體中文註解：沒有按方向鍵時才追蹤滑鼠目的地。
    while (movementPath.length && Math.hypot(movementPath[0].x - player.position.x, movementPath[0].z - player.position.z) < 0.24) movementPath.shift(); // 繁體中文註解：抵達橋梁或樞紐航點時切換到下一個路段。
    const destination = movementPath.length ? movementPath[0] : movementTarget; // 繁體中文註解：先追蹤最近航點，抵達後再前往最終目的地。
    const remainingX = destination.x - player.position.x; // 繁體中文註解：計算玩家與目前航點的水平距離。
    const remainingZ = destination.z - player.position.z; // 繁體中文註解：計算玩家與目前航點的縱深距離。
    const remainingDistance = Math.hypot(remainingX, remainingZ); // 繁體中文註解：計算玩家與目的地的平面距離。
    if (remainingDistance < 0.18 && movementPath.length === 0) movementTarget = null; // 繁體中文註解：抵達最終目的地時停止自動移動。
    else { screenRight = remainingX; screenForward = remainingZ; destinationIsWorldDirection = true; } // 繁體中文註解：保留滑鼠目的地的世界座標方向。
  } // 繁體中文註解：結束自動目的地處理。
  if (Math.hypot(screenRight, screenForward) < 0.01) return; // 繁體中文註解：沒有有效移動輸入時保留角色原位。
  let worldX = destinationIsWorldDirection ? screenRight : screenRight * Math.cos(cameraAzimuth) - screenForward * Math.sin(cameraAzimuth); // 繁體中文註解：將螢幕方向換算成世界 X 軸或沿用滑鼠目的地。
  let worldZ = destinationIsWorldDirection ? screenForward : -screenRight * Math.sin(cameraAzimuth) - screenForward * Math.cos(cameraAzimuth); // 繁體中文註解：將螢幕方向換算成世界 Z 軸或沿用滑鼠目的地。
  const movementLength = Math.hypot(worldX, worldZ); // 繁體中文註解：計算移動向量長度供斜向速度校正使用。
  worldX /= movementLength; // 繁體中文註解：正規化世界 X 軸移動速度。
  worldZ /= movementLength; // 繁體中文註解：正規化世界 Z 軸移動速度。
  const travel = Math.min(delta, 0.05) * 3.2; // 繁體中文註解：限制單影格步長並設定公仔步行速度。
  const nextX = player.position.x + worldX * travel; // 繁體中文註解：計算沿 X 軸移動後的位置。
  if (canOccupy(nextX, player.position.z)) player.position.x = nextX; // 繁體中文註解：X 軸被阻擋時保留 Z 軸以沿牆滑動。
  const nextZ = player.position.z + worldZ * travel; // 繁體中文註解：計算沿 Z 軸移動後的位置。
  if (canOccupy(player.position.x, nextZ)) player.position.z = nextZ; // 繁體中文註解：Z 軸被阻擋時保留 X 軸以沿牆滑動。
  player.rotation.y = Math.atan2(worldX, worldZ); // 繁體中文註解：讓玩家面向目前的行走方向。
  const stride = Math.sin(elapsedTime * 12) * 0.48; // 繁體中文註解：計算玩家行走時的交替步伐。
  const limbs = player.userData.walkingParts; // 繁體中文註解：取得玩家四肢以更新行走姿勢。
  limbs.leftLeg.rotation.x = stride; // 繁體中文註解：向前擺動玩家左腿。
  limbs.rightLeg.rotation.x = -stride; // 繁體中文註解：反向擺動玩家右腿。
  limbs.leftArm.rotation.x = -stride * 0.65; // 繁體中文註解：讓左手臂配合右腿擺動。
  limbs.rightArm.rotation.x = stride * 0.65; // 繁體中文註解：讓右手臂配合左腿擺動。
} // 繁體中文註解：結束玩家移動與步行動畫。
function updateWorld(delta) { // 繁體中文註解：由 p5.js 主迴圈呼叫以更新整個 3D 世界。
  elapsedTime += Math.min(delta, 0.05); // 繁體中文註解：累積經過時間並限制時間跳躍。
  if (autoRotate) cameraAzimuth += delta * 0.22; // 繁體中文註解：啟用環視時緩慢旋轉攝影機。
  for (const floater of floaters) floater.group.position.y = Math.sin(elapsedTime * 1.2 + floater.phase) * 0.055; // 繁體中文註解：讓每座平台以不同節奏輕輕漂浮。
  for (const walker of walkers) { // 繁體中文註解：逐一更新平台上所有行人的行走姿態。
    const path = walker.userData.path; // 繁體中文註解：讀取行人的步道路線與個人速度。
    const phase = elapsedTime * 0.66 * path.speed + path.phase; // 繁體中文註解：計算行人目前位於環形路線的相位。
    const directionX = -Math.sin(phase) * path.radiusX; // 繁體中文註解：計算行人目前的水平前進方向。
    const directionZ = Math.cos(phase) * path.radiusZ; // 繁體中文註解：計算行人目前的縱深前進方向。
    walker.position.set(path.centerX + Math.cos(phase) * path.radiusX, 0.66 + Math.abs(Math.sin(phase * 3)) * 0.035, path.centerZ + Math.sin(phase) * path.radiusZ); // 繁體中文註解：沿環形步道移動行人並加上輕微踏步起伏。
    walker.rotation.y = Math.atan2(directionX, directionZ); // 繁體中文註解：讓人物朝著目前的行走方向前進。
    const limbs = walker.userData.walkingParts; // 繁體中文註解：取得人物四肢供步行動畫使用。
    const stride = Math.sin(phase * 6) * 0.45; // 繁體中文註解：計算人物左右腳交替步伐。
    limbs.leftLeg.rotation.x = stride; // 繁體中文註解：向前擺動人物左腿。
    limbs.rightLeg.rotation.x = -stride; // 繁體中文註解：反向擺動人物右腿。
    limbs.leftArm.rotation.x = -stride * 0.65; // 繁體中文註解：讓左臂隨右腿交替擺動。
    limbs.rightArm.rotation.x = stride * 0.65; // 繁體中文註解：讓右臂隨左腿交替擺動。
  } // 繁體中文註解：結束全部行人的動畫更新。
  if (player) { // 繁體中文註解：角色存在時更新攝影機與集章狀態。
    desiredCameraTarget.set(player.position.x, 2.4, player.position.z); // 繁體中文註解：將攝影機目標平滑跟隨玩家所在位置。
    target.lerp(desiredCameraTarget, 1 - Math.exp(-delta * 3.8)); // 繁體中文註解：以指數插值讓攝影機平滑跟隨玩家。
    for (const stamp of stampSites) { // 繁體中文註解：逐一確認玩家是否走入尚未收集的集章圈。
      if (!stamp.collected && Math.hypot(player.position.x - stamp.x, player.position.z - stamp.z) < 0.58) { // 繁體中文註解：玩家靠近橘色圓圈時觸發集章。
        stamp.collected = true; // 繁體中文註解：將此集章點標記為已收集。
        stamp.material.color.set("#47b881"); // 繁體中文註解：將圓圈改為集章完成的綠色。
        stamp.material.emissive.set("#1a7d54"); // 繁體中文註解：為完成的集章圈加入綠色光澤。
        stampSites.lastCollected = stamp.index; // 繁體中文註解：記錄最新完成集章的地點供介面顯示說明。
        collectedCount += 1; // 繁體中文註解：增加集章進度。
        if (collectedCount === stampSites.length) movementTarget = null; // 繁體中文註解：五個地點全數完成後停止自動移動。
      } // 繁體中文註解：結束目前集章點的收集判斷。
    } // 繁體中文註解：結束五個集章點的檢查。
  } // 繁體中文註解：結束玩家相機與集章更新。
  updateCamera(); // 繁體中文註解：更新攝影機位置與朝向。
  renderer.render(scene, camera); // 繁體中文註解：由 p5.js 主迴圈觸發 three.js 畫面渲染。
} // 繁體中文註解：結束世界更新與渲染函式。
function zoom(amount) { // 繁體中文註解：依輸入幅度調整正交攝影機縮放。
  camera.zoom = THREE.MathUtils.clamp(camera.zoom + amount, 0.7, 1.8); // 繁體中文註解：將縮放限制在易於觀看的範圍內。
  camera.updateProjectionMatrix(); // 繁體中文註解：套用縮放後重新計算攝影機投影。
} // 繁體中文註解：結束攝影機縮放函式。
function setNightMode(enabled) { // 繁體中文註解：切換場景日光與夜景照明。
  nightMode = enabled; // 繁體中文註解：儲存目前的日夜模式。
  ambientLight.intensity = nightMode ? 0.8 : 2.1; // 繁體中文註解：依模式調整場景環境光強度。
  sunLight.intensity = nightMode ? 0.55 : 3.2; // 繁體中文註解：依模式調整場景日光強度。
  sunLight.color.set(nightMode ? "#8397d5" : "#fff1d2"); // 繁體中文註解：依模式切換冷色月光或溫暖日光。
  scene.background.set(nightMode ? "#263c5c" : "#b9e5ee"); // 繁體中文註解：依模式切換夜空或淡藍天空。
  scene.fog.color.set(nightMode ? "#263c5c" : "#b9e5ee"); // 繁體中文註解：同步切換遠景霧氣色彩。
  waterMaterial.color.set(nightMode ? "#426b88" : "#8fcbd8"); // 繁體中文註解：依模式切換水面的深淺色調。
} // 繁體中文註解：結束日夜照明切換。
function resize(width, height) { // 繁體中文註解：依視窗尺寸更新渲染器與正交攝影機。
  renderer.setSize(width, height); // 繁體中文註解：更新 three.js 畫布尺寸。
  const aspect = width / height; // 繁體中文註解：計算目前視窗的寬高比例。
  const viewHeight = 23; // 繁體中文註解：設定足以收納擴大後園區的垂直視野範圍。
  camera.left = -viewHeight * aspect / 2; // 繁體中文註解：設定正交攝影機左側邊界。
  camera.right = viewHeight * aspect / 2; // 繁體中文註解：設定正交攝影機右側邊界。
  camera.top = viewHeight / 2; // 繁體中文註解：設定正交攝影機上側邊界。
  camera.bottom = -viewHeight / 2; // 繁體中文註解：設定正交攝影機下側邊界。
  camera.updateProjectionMatrix(); // 繁體中文註解：更新尺寸變更後的攝影機投影。
} // 繁體中文註解：結束視窗尺寸更新函式。
window.parkScene = { // 繁體中文註解：提供 p5.js 介面使用的場景控制功能。
  updateWorld, // 繁體中文註解：交由 p5.js 主迴圈更新與繪製 three.js 場景。
  movePlayer, // 繁體中文註解：提供方向鍵與滑鼠目的地的角色移動功能。
  clickGround(screenX, screenY, width, height) { // 繁體中文註解：以 three.js Raycaster 將畫布點擊投射到可行走地面。
    pointerNdc.set((screenX / width) * 2 - 1, -(screenY / height) * 2 + 1); // 繁體中文註解：將畫布座標轉成攝影機正規化裝置座標。
    camera.updateMatrixWorld(); // 繁體中文註解：確保攝影機矩陣使用最新的跟隨位置。
    scene.updateMatrixWorld(true); // 繁體中文註解：確保所有平台與橋面矩陣皆已更新。
    raycaster.setFromCamera(pointerNdc, camera); // 繁體中文註解：從攝影機穿過滑鼠位置建立射線。
    const intersections = raycaster.intersectObjects(walkSurfaces, false); // 繁體中文註解：只檢查平台頂面與橋面是否被點到。
    if (intersections.length === 0) return false; // 繁體中文註解：點到水面或畫面空白時不設定移動目標。
    const point = intersections[0].point; // 繁體中文註解：讀取射線擊中可行走面的世界座標。
    if (!canOccupy(point.x, point.z)) return false; // 繁體中文註解：避免將角色目的地設在建築或樹木內。
    setMovementDestination(point.x, point.z); // 繁體中文註解：規劃沿平台與連接橋梁前往滑鼠目的地。
    return true; // 繁體中文註解：回報已成功設定滑鼠移動目的地。
  }, // 繁體中文註解：結束滑鼠地面 Raycaster 操作。
  setStampDestination(index) { // 繁體中文註解：設定前往指定集章點的自動行走目的地。
    const stamp = stampSites[index]; // 繁體中文註解：取得被點選的集章地點資料。
    if (!stamp || stamp.collected) return false; // 繁體中文註解：略過不存在或已完成的地點。
    setMovementDestination(stamp.x, stamp.z); // 繁體中文註解：規劃經過橋梁前往被點選的集章地點。
    return true; // 繁體中文註解：回報已成功設定集章地點目的地。
  }, // 繁體中文註解：結束集章點目的地設定。
  getStamps(width, height) { // 繁體中文註解：回傳五個集章地點在畫布上的標籤座標。
    camera.updateMatrixWorld(); // 繁體中文註解：更新攝影機矩陣以取得正確投影位置。
    const canvasWidth = width || window.innerWidth; // 繁體中文註解：使用 p5.js 畫布寬度或瀏覽器寬度。
    const canvasHeight = height || window.innerHeight; // 繁體中文註解：使用 p5.js 畫布高度或瀏覽器高度。
    return stampSites.map(stamp => { // 繁體中文註解：逐一計算集章點標籤的畫布投影座標。
      const labelPosition = new THREE.Vector3(stamp.x, platforms[stamp.index].position.y + 2.3, stamp.z); // 繁體中文註解：將標籤放在集章圓圈上方。
      labelPosition.project(camera); // 繁體中文註解：將世界座標轉換成攝影機正規化座標。
      return { index: stamp.index, name: stamp.name, x: (labelPosition.x + 1) * canvasWidth / 2, y: (1 - labelPosition.y) * canvasHeight / 2, visible: labelPosition.z >= -1 && labelPosition.z <= 1, collected: stamp.collected }; // 繁體中文註解：提供 p5.js 繪製與點選標籤所需資料。
    }); // 繁體中文註解：結束集章標籤投影資料轉換。
  }, // 繁體中文註解：結束集章標籤座標查詢。
  getState() { return { collected: collectedCount, total: stampSites.length, completed: collectedCount === stampSites.length, description: stampSites.lastCollected === undefined ? "" : stampSites[stampSites.lastCollected].description, playerX: player.position.x, playerZ: player.position.z }; }, // 繁體中文註解：提供集章進度、完成狀態、地點說明與玩家位置。
  rotate(horizontal, vertical) { cameraAzimuth += horizontal; cameraElevation = THREE.MathUtils.clamp(cameraElevation + vertical, 0.25, 1.25); }, // 繁體中文註解：依滑鼠拖曳旋轉並限制攝影機俯仰角度。
  zoom, // 繁體中文註解：提供縮放場景功能。
  resize, // 繁體中文註解：提供更新畫面尺寸功能。
  setAutoRotate(enabled) { autoRotate = enabled; }, // 繁體中文註解：提供切換自動環視功能。
  setNightMode, // 繁體中文註解：提供切換日夜照明功能。
  resetView() { cameraAzimuth = 0.7; cameraElevation = 0.68; camera.zoom = 1; camera.updateProjectionMatrix(); } // 繁體中文註解：提供回復預設斜俯視角度功能。
}; // 繁體中文註解：結束 p5.js 場景控制介面。
resize(window.innerWidth, window.innerHeight); // 繁體中文註解：以目前視窗尺寸初始化攝影機比例。
updateCamera(); // 繁體中文註解：初始化攝影機位置與觀看角度。
