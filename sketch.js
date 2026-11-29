new p5((p) => { // 繁體中文註解：以 p5.js 實例模式建立介面與場景的唯一主迴圈。
  let autoRotate = false; // 繁體中文註解：記錄場景是否啟用自動環視。
  let isNight = false; // 繁體中文註解：記錄目前是否使用夜間光線。
  let dragging = false; // 繁體中文註解：記錄滑鼠是否正在拖曳攝影機。
  let dragDistance = 0; // 繁體中文註解：累積拖曳距離以區分點擊與旋轉。
  let previousPointerX = 0; // 繁體中文註解：記錄前一影格的滑鼠水平座標。
  let previousPointerY = 0; // 繁體中文註解：記錄前一影格的滑鼠垂直座標。
  let stampLabels = []; // 繁體中文註解：保存本影格顯示的白色集章標籤位置。
  p.setup = () => { // 繁體中文註解：初始化透明的 p5.js 介面畫布。
    const interfaceCanvas = p.createCanvas(p.windowWidth, p.windowHeight); // 繁體中文註解：建立覆蓋視窗的操作介面畫布。
    interfaceCanvas.elt.setAttribute("aria-label", "漂浮島嶼公園方向鍵與集章操作介面"); // 繁體中文註解：為介面畫布提供無障礙描述。
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2)); // 繁體中文註解：限制畫布像素密度以兼顧效能。
    p.textFont("Microsoft JhengHei, sans-serif"); // 繁體中文註解：設定繁體中文介面字型。
    p.noStroke(); // 繁體中文註解：移除介面圖形的預設外框。
  }; // 繁體中文註解：結束 p5.js 實例初始化。
  p.draw = () => { // 繁體中文註解：以 p5.js 主迴圈更新角色、3D 場景和操作介面。
    const delta = Math.min(p.deltaTime / 1000, 0.05); // 繁體中文註解：計算限制最大步長的影格時間。
    if (window.parkScene) { // 繁體中文註解：場景載入完成後才更新操作與渲染。
      const horizontal = (p.keyIsDown(p.RIGHT_ARROW) ? 1 : 0) - (p.keyIsDown(p.LEFT_ARROW) ? 1 : 0); // 繁體中文註解：讀取左右方向鍵並計算螢幕水平輸入。
      const vertical = (p.keyIsDown(p.UP_ARROW) ? 1 : 0) - (p.keyIsDown(p.DOWN_ARROW) ? 1 : 0); // 繁體中文註解：讀取上下方向鍵並計算螢幕垂直輸入。
      window.parkScene.movePlayer(horizontal, vertical, delta); // 繁體中文註解：將方向鍵輸入交給角色移動與碰撞系統。
      window.parkScene.updateWorld(delta); // 繁體中文註解：由 p5.js 主迴圈更新 three.js 並繪製場景。
    } // 繁體中文註解：結束場景更新條件。
    p.clear(); // 繁體中文註解：清除介面畫布並保留下方 three.js 場景。
    drawStampLabels(); // 繁體中文註解：繪製跟隨集章地點的白色膠囊標籤。
    drawHeader(); // 繁體中文註解：繪製左上角的標題與集章進度。
    drawControls(); // 繁體中文註解：繪製右上角場景控制按鈕。
    drawDescription(); // 繁體中文註解：繪製最近集章地點的說明或完成訊息。
    drawFooter(); // 繁體中文註解：繪製方向鍵與滑鼠操作提示。
  }; // 繁體中文註解：結束 p5.js 主繪圖迴圈。
  function drawStampLabels() { // 繁體中文註解：依 three.js 攝影機投影位置繪製可點選的白色標籤。
    stampLabels = []; // 繁體中文註解：清空上一影格的標籤點選區域。
    if (!window.parkScene) return; // 繁體中文註解：場景尚未初始化時略過標籤繪製。
    const labels = window.parkScene.getStamps(p.width, p.height); // 繁體中文註解：取得五個集章地點的目前畫布投影座標。
    for (const label of labels) { // 繁體中文註解：逐一繪製畫面內的集章地點標籤。
      const pillWidth = Math.max(106, p.textWidth(label.name) + 52); // 繁體中文註解：依地點名稱計算膠囊標籤寬度。
      const pillHeight = 32; // 繁體中文註解：設定白色膠囊標籤高度。
      const left = label.x - pillWidth / 2; // 繁體中文註解：計算膠囊標籤左側座標。
      const top = label.y - pillHeight / 2; // 繁體中文註解：計算膠囊標籤上側座標。
      const hiddenByHeader = top < 152 && left < 340; // 繁體中文註解：避免標籤被左上方進度面板遮住。
      const hiddenByControls = top < 150 && left + pillWidth > p.width - 222; // 繁體中文註解：避免標籤被右上方控制面板遮住。
      if (!label.visible || label.x < 0 || label.x > p.width || label.y < 0 || label.y > p.height || hiddenByHeader || hiddenByControls) continue; // 繁體中文註解：略過畫面外或被固定介面遮擋的標籤。
      p.fill(31, 65, 77, 45); // 繁體中文註解：設定標籤下方柔和的投影色。
      p.rect(left, top + 3, pillWidth, pillHeight, 18); // 繁體中文註解：繪製膠囊標籤的柔和陰影。
      p.fill(255, 255, 255, 244); // 繁體中文註解：設定標籤底色為白色。
      p.rect(left, top, pillWidth, pillHeight, 18); // 繁體中文註解：繪製白色膠囊標籤。
      p.fill(label.collected ? 71 : 242, label.collected ? 170 : 145, label.collected ? 129 : 82); // 繁體中文註解：依集章狀態設定編號圓章顏色。
      p.circle(left + 17, label.y, 22); // 繁體中文註解：繪製膠囊標籤左側的集章編號圓章。
      p.fill(255); // 繁體中文註解：設定編號文字為白色。
      p.textAlign(p.CENTER, p.CENTER); // 繁體中文註解：將編號文字置中對齊。
      p.textSize(11); // 繁體中文註解：設定集章編號字級。
      p.text(String(label.index + 1), left + 17, label.y + 0.5); // 繁體中文註解：繪製集章點編號。
      p.fill(45, 70, 79); // 繁體中文註解：設定地點名稱的深色文字。
      p.textAlign(p.LEFT, p.CENTER); // 繁體中文註解：將地點名稱靠左並垂直置中。
      p.textSize(11); // 繁體中文註解：設定地點名稱字級。
      p.text(label.name, left + 34, label.y + 0.5); // 繁體中文註解：繪製白色標籤上的地點名稱。
      stampLabels.push({ index: label.index, left, top, right: left + pillWidth, bottom: top + pillHeight }); // 繁體中文註解：保存此標籤的點選區域。
    } // 繁體中文註解：結束集章標籤繪製。
  } // 繁體中文註解：結束集章標籤繪製函式。
  function drawHeader() { // 繁體中文註解：繪製左上方標題卡片與集章進度條。
    const state = window.parkScene ? window.parkScene.getState() : { collected: 0, total: 5, completed: false }; // 繁體中文註解：讀取目前的集章進度。
    p.fill(255, 255, 255, 232); // 繁體中文註解：設定進度卡片的半透明白色。
    p.rect(24, 24, 300, 128, 18); // 繁體中文註解：繪製左上方標題與集章進度卡片。
    p.fill(31, 73, 88); // 繁體中文註解：設定主標題的深藍灰色。
    p.textAlign(p.LEFT, p.TOP); // 繁體中文註解：將標題文字靠左並靠上對齊。
    p.textSize(20); // 繁體中文註解：設定場景主標題字級。
    p.text("漂浮島嶼公園", 44, 37); // 繁體中文註解：繪製場景主標題。
    p.fill(81, 117, 127); // 繁體中文註解：設定主題島說明文字顏色。
    p.textSize(11); // 繁體中文註解：設定主題島說明字級。
    p.text("公園・城市 × 2・科技城・鄉村", 44, 66); // 繁體中文註解：標示五座主題島嶼內容。
    p.fill(230, 238, 239); // 繁體中文註解：設定集章進度條底色。
    p.rect(44, 96, 258, 8, 5); // 繁體中文註解：繪製集章進度條背景。
    p.fill(state.completed ? 72 : 54, state.completed ? 174 : 149, state.completed ? 124 : 151); // 繁體中文註解：依完成狀態設定進度條顏色。
    p.rect(44, 96, 258 * state.collected / state.total, 8, 5); // 繁體中文註解：依已完成數量填入集章進度。
    p.fill(73, 111, 119); // 繁體中文註解：設定集章數量文字顏色。
    p.textSize(11); // 繁體中文註解：設定集章數量字級。
    p.textAlign(p.LEFT, p.CENTER); // 繁體中文註解：將集章數量靠左置中。
    p.text("集章進度　" + state.collected + " / " + state.total, 44, 122); // 繁體中文註解：顯示已完成的集章數量。
    if (state.completed) { // 繁體中文註解：全部五個集章完成時顯示祝賀訊息。
      p.fill(36, 132, 91); // 繁體中文註解：設定完成祝賀文字的綠色。
      p.textAlign(p.RIGHT, p.CENTER); // 繁體中文註解：將完成祝賀文字靠右顯示。
      p.text("探險完成！", 300, 122); // 繁體中文註解：顯示全數集章完成訊息。
    } // 繁體中文註解：結束全數集章完成訊息顯示。
  } // 繁體中文註解：結束集章進度卡片繪製。
  function drawControls() { // 繁體中文註解：繪製視角、光線和縮放操作按鈕。
    const panelX = p.width - 210; // 繁體中文註解：計算右上控制面板的水平位置。
    p.fill(255, 255, 255, 232); // 繁體中文註解：設定控制面板的半透明白色。
    p.rect(panelX, 24, 186, 120, 18); // 繁體中文註解：繪製精簡圓角控制面板。
    drawButton(panelX + 14, 34, 158, 30, "重置視角", false); // 繁體中文註解：繪製重置視角按鈕。
    drawButton(panelX + 14, 70, 158, 30, autoRotate ? "停止環視" : "開始環視", autoRotate); // 繁體中文註解：繪製自動環視切換按鈕。
    drawButton(panelX + 14, 106, 158, 30, isNight ? "切換日光" : "切換夜景", isNight); // 繁體中文註解：繪製日夜光線切換按鈕。
    p.fill(255, 255, 255, 232); // 繁體中文註解：設定右下角縮放控制底板顏色。
    p.rect(p.width - 112, p.height - 76, 88, 52, 16); // 繁體中文註解：繪製右下角縮放控制底板。
    drawButton(p.width - 102, p.height - 66, 34, 32, "－", false); // 繁體中文註解：繪製縮小按鈕。
    drawButton(p.width - 58, p.height - 66, 34, 32, "＋", false); // 繁體中文註解：繪製放大按鈕。
  } // 繁體中文註解：結束場景控制面板繪製。
  function drawButton(x, y, buttonWidth, buttonHeight, label, active) { // 繁體中文註解：繪製單一圓角操作按鈕。
    const hovered = p.mouseX >= x && p.mouseX <= x + buttonWidth && p.mouseY >= y && p.mouseY <= y + buttonHeight; // 繁體中文註解：判斷滑鼠是否位於按鈕範圍內。
    p.fill(active ? 218 : hovered ? 232 : 242, active ? 239 : hovered ? 244 : 247, active ? 235 : hovered ? 246 : 248); // 繁體中文註解：依按鈕狀態設定柔和底色。
    p.rect(x, y, buttonWidth, buttonHeight, 10); // 繁體中文註解：繪製圓角按鈕底板。
    p.fill(active ? 44 : 58, active ? 120 : 83, active ? 108 : 91); // 繁體中文註解：依按鈕狀態設定文字顏色。
    p.textAlign(p.CENTER, p.CENTER); // 繁體中文註解：將按鈕文字置中對齊。
    p.textSize(12); // 繁體中文註解：設定按鈕文字字級。
    p.text(label, x + buttonWidth / 2, y + buttonHeight / 2 + 1); // 繁體中文註解：繪製按鈕標籤。
  } // 繁體中文註解：結束單一按鈕繪製。
  function drawDescription() { // 繁體中文註解：顯示最近完成的集章地點介紹。
    const state = window.parkScene ? window.parkScene.getState() : { description: "", completed: false }; // 繁體中文註解：讀取集章地點說明與完成狀態。
    const message = state.completed ? "恭喜完成五座浮島的集章探險！所有地點都已探索完成。" : state.description; // 繁體中文註解：依完成狀態選擇地點介紹或完成訊息。
    if (!message) return; // 繁體中文註解：尚未集章時不顯示空白說明面板。
    const panelWidth = Math.min(420, p.width - 48); // 繁體中文註解：依視窗寬度計算說明面板最大寬度。
    const panelX = 24; // 繁體中文註解：將說明面板靠左下角顯示。
    const panelY = p.height - 160; // 繁體中文註解：將說明面板放在操作提示上方並保留間距。
    p.fill(255, 255, 255, 236); // 繁體中文註解：設定說明面板的半透明白色。
    p.rect(panelX, panelY, panelWidth, 82, 16); // 繁體中文註解：繪製集章地點說明卡片。
    p.fill(37, 132, 93); // 繁體中文註解：設定說明卡片標題的綠色。
    p.textAlign(p.LEFT, p.TOP); // 繁體中文註解：將說明卡片文字靠左並靠上對齊。
    p.textSize(13); // 繁體中文註解：設定說明卡片標題字級。
    p.text(state.completed ? "五座浮島全部探索完成" : "集章完成", panelX + 18, panelY + 13); // 繁體中文註解：顯示集章完成狀態。
    p.fill(71, 105, 113); // 繁體中文註解：設定地點說明文字顏色。
    p.textSize(11); // 繁體中文註解：設定地點說明文字字級。
    p.text(message, panelX + 18, panelY + 39, panelWidth - 36, 36); // 繁體中文註解：顯示集章地點特色或全數完成訊息。
  } // 繁體中文註解：結束集章說明面板繪製。
  function drawFooter() { // 繁體中文註解：繪製方向鍵與滑鼠操作提示。
    p.fill(255, 255, 255, 218); // 繁體中文註解：設定提示卡片的半透明白色。
    p.rect(24, p.height - 66, 332, 42, 14); // 繁體中文註解：繪製左下角操作提示卡片。
    p.fill(71, 105, 113); // 繁體中文註解：設定提示文字顏色。
    p.textAlign(p.LEFT, p.CENTER); // 繁體中文註解：將提示文字靠左並垂直置中。
    p.textSize(11); // 繁體中文註解：設定提示文字字級。
    p.text("方向鍵移動　・　點地行走　・　拖曳旋轉視角", 40, p.height - 45); // 繁體中文註解：說明角色移動與攝影機操作方式。
  } // 繁體中文註解：結束方向鍵與滑鼠操作提示。
  p.mousePressed = () => { // 繁體中文註解：處理場景控制按鈕與集章標籤點擊。
    const panelX = p.width - 210; // 繁體中文註解：計算右上控制面板的水平位置。
    if (p.mouseX >= panelX + 14 && p.mouseX <= panelX + 172 && p.mouseY >= 34 && p.mouseY <= 64) { // 繁體中文註解：判斷是否點擊重置視角按鈕。
      window.parkScene.resetView(); // 繁體中文註解：將攝影機還原到初始斜俯視角度。
      autoRotate = false; // 繁體中文註解：重置視角時同步關閉自動環視。
      window.parkScene.setAutoRotate(false); // 繁體中文註解：同步更新 three.js 自動環視狀態。
      return false; // 繁體中文註解：停止後續場景點擊判斷。
    } // 繁體中文註解：結束重置視角按鈕判斷。
    if (p.mouseX >= panelX + 14 && p.mouseX <= panelX + 172 && p.mouseY >= 70 && p.mouseY <= 100) { // 繁體中文註解：判斷是否點擊自動環視按鈕。
      autoRotate = !autoRotate; // 繁體中文註解：切換自動環視狀態。
      window.parkScene.setAutoRotate(autoRotate); // 繁體中文註解：同步更新 three.js 攝影機旋轉狀態。
      return false; // 繁體中文註解：停止後續場景點擊判斷。
    } // 繁體中文註解：結束自動環視按鈕判斷。
    if (p.mouseX >= panelX + 14 && p.mouseX <= panelX + 172 && p.mouseY >= 106 && p.mouseY <= 136) { // 繁體中文註解：判斷是否點擊日夜切換按鈕。
      isNight = !isNight; // 繁體中文註解：切換日夜光線狀態。
      window.parkScene.setNightMode(isNight); // 繁體中文註解：同步更新 three.js 場景光線與水色。
      return false; // 繁體中文註解：停止後續場景點擊判斷。
    } // 繁體中文註解：結束日夜切換按鈕判斷。
    if (p.mouseY >= p.height - 66 && p.mouseY <= p.height - 34 && p.mouseX >= p.width - 102 && p.mouseX <= p.width - 68) { // 繁體中文註解：判斷是否點擊縮小按鈕。
      window.parkScene.zoom(-0.15); // 繁體中文註解：縮小正交攝影機視野。
      return false; // 繁體中文註解：停止後續場景點擊判斷。
    } // 繁體中文註解：結束縮小按鈕判斷。
    if (p.mouseY >= p.height - 66 && p.mouseY <= p.height - 34 && p.mouseX >= p.width - 58 && p.mouseX <= p.width - 24) { // 繁體中文註解：判斷是否點擊放大按鈕。
      window.parkScene.zoom(0.15); // 繁體中文註解：放大正交攝影機視野。
      return false; // 繁體中文註解：停止後續場景點擊判斷。
    } // 繁體中文註解：結束放大按鈕判斷。
    for (const label of stampLabels) { // 繁體中文註解：逐一檢查滑鼠是否點到集章地點標籤。
      if (p.mouseX >= label.left && p.mouseX <= label.right && p.mouseY >= label.top && p.mouseY <= label.bottom) { // 繁體中文註解：確認滑鼠座標位於標籤膠囊範圍內。
        window.parkScene.setStampDestination(label.index); // 繁體中文註解：讓角色自動走向被點選的集章地點。
        return false; // 繁體中文註解：停止後續場景點擊判斷。
      } // 繁體中文註解：結束目前標籤的點選檢查。
    } // 繁體中文註解：結束集章標籤點選檢查。
    dragging = true; // 繁體中文註解：開始記錄滑鼠拖曳視角操作。
    dragDistance = 0; // 繁體中文註解：重設本次拖曳的累積距離。
    previousPointerX = p.mouseX; // 繁體中文註解：保存拖曳起始的水平座標。
    previousPointerY = p.mouseY; // 繁體中文註解：保存拖曳起始的垂直座標。
    return false; // 繁體中文註解：避免瀏覽器執行畫布預設點擊行為。
  }; // 繁體中文註解：結束滑鼠按下事件處理。
  p.mouseDragged = () => { // 繁體中文註解：依滑鼠拖曳位移旋轉攝影機。
    if (!dragging) return false; // 繁體中文註解：略過未開始的視角拖曳操作。
    const movementX = p.mouseX - previousPointerX; // 繁體中文註解：計算本次拖曳的水平位移。
    const movementY = p.mouseY - previousPointerY; // 繁體中文註解：計算本次拖曳的垂直位移。
    dragDistance += Math.hypot(movementX, movementY); // 繁體中文註解：累積移動距離以判斷點擊或拖曳。
    window.parkScene.rotate(movementX * 0.008, movementY * 0.006); // 繁體中文註解：依滑鼠移動更新攝影機環繞角度。
    previousPointerX = p.mouseX; // 繁體中文註解：更新拖曳中的水平座標。
    previousPointerY = p.mouseY; // 繁體中文註解：更新拖曳中的垂直座標。
    return false; // 繁體中文註解：避免瀏覽器執行畫布預設拖曳行為。
  }; // 繁體中文註解：結束滑鼠拖曳事件處理。
  p.mouseReleased = () => { // 繁體中文註解：區分地面點擊與視角拖曳並結束拖曳狀態。
    if (!dragging) return; // 繁體中文註解：略過未在畫布按下滑鼠的情況。
    const wasClick = dragDistance < 6; // 繁體中文註解：判斷本次操作是否為地面單擊。
    dragging = false; // 繁體中文註解：結束視角拖曳狀態。
    if (wasClick && window.parkScene) window.parkScene.clickGround(p.mouseX, p.mouseY, p.width, p.height); // 繁體中文註解：以 Raycaster 將地面單擊轉為角色目的地。
    return false; // 繁體中文註解：避免瀏覽器執行滑鼠放開預設行為。
  }; // 繁體中文註解：結束滑鼠放開事件處理。
  p.mouseWheel = (event) => { // 繁體中文註解：使用滑鼠滾輪縮放攝影機。
    if (window.parkScene) window.parkScene.zoom(event.deltaY < 0 ? 0.12 : -0.12); // 繁體中文註解：依滾輪方向調整攝影機縮放。
    return false; // 繁體中文註解：避免頁面因滾輪而捲動。
  }; // 繁體中文註解：結束滑鼠滾輪事件處理。
  p.keyPressed = () => { // 繁體中文註解：攔截方向鍵以避免瀏覽器執行頁面捲動。
    if ([p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(p.keyCode)) return false; // 繁體中文註解：方向鍵交由公仔移動控制並阻止預設捲動。
  }; // 繁體中文註解：結束鍵盤按下事件處理。
  p.windowResized = () => { // 繁體中文註解：同步更新 p5.js 畫布與 three.js 攝影機尺寸。
    p.resizeCanvas(p.windowWidth, p.windowHeight); // 繁體中文註解：調整介面畫布至新的視窗尺寸。
    if (window.parkScene) window.parkScene.resize(p.windowWidth, p.windowHeight); // 繁體中文註解：更新場景攝影機的畫面比例。
  }; // 繁體中文註解：結束視窗尺寸更新事件處理。
}); // 繁體中文註解：結束 p5.js 實例模式主迴圈宣告。
