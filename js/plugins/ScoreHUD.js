/*:
 * @plugindesc HUD Skor Sederhana, Kontrol Pilihan, D-pad Touch & WASD - Menampilkan skor, menonaktifkan pembatalan pilihan, D-pad virtual (sembunyi saat dialog), dan pergerakan WASD.
 * @author ChatGPT & Antigravity
 * @target MZ
 * @help
 * Plugin ini akan menampilkan skor pemain (Variabel ID 1) di pojok kiri atas layar seperti semula.
 * Tombol ESC / pembatalan dinonaktifkan pada pilihan agar soal tidak terlewat/selesai tanpa poin.
 * Menambahkan D-pad Virtual (Cross Layout) di pojok kiri bawah layar agar mempermudah navigasi karakter di mobile/touch.
 * D-pad otomatis tersembunyi ketika dialog sedang berlangsung agar tidak menutupi wajah karakter.
 * Menambahkan dukungan keyboard WASD untuk bergerak.
 */

(() => {
  // Membuat jendela skor
  class Window_ScoreHUD extends Window_Base {
    initialize() {
      const width = 220;
      const height = this.fittingHeight(1);
      const rect = new Rectangle(10, 10, width, height);
      super.initialize(rect);
      this.opacity = 255; // solid pekat agar teks Skor sangat jelas
      this.refresh();
    }

    refresh() {
      this.contents.clear();
      const score = $gameVariables.value(1); // Variabel ID 1 = skor
      this.drawText(`Skor: ${score}`, 0, 0, this.width - 20, 'left');
    }

    update() {
      super.update();
      this.refresh();

      // Kontrol visibilitas D-pad secara dinamis setiap frame
      const dpad = document.getElementById("virtual-dpad-container");
      if (dpad) {
        if ($gameMessage.isBusy()) {
          dpad.style.display = "none";
          // Reset arah ketika disembunyikan agar karakter tidak jalan sendiri
          joystickDirection = 0;
          activeDir = 0;
        } else {
          dpad.style.display = "block";
        }
      }
    }
  }

  // Tambahkan ke Scene_Map
  const _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows;
  Scene_Map.prototype.createAllWindows = function () {
    _Scene_Map_createAllWindows.call(this);
    this._scoreHUD = new Window_ScoreHUD();
    this.addWindow(this._scoreHUD);
  };

  // Menonaktifkan pembatalan pilihan (ESC / klik luar / tombol cancel)
  Window_ChoiceList.prototype.isCancelEnabled = function() {
    return false;
  };

  Window_ChoiceList.prototype.needsCancelButton = function() {
    return false;
  };

  // Membuat jendela dialog lebih tinggi (6 baris) agar memuat teks deskripsi soal yang panjang dalam 1 kotak
  Window_Message.prototype.numVisibleRows = function() {
    return 6;
  };

  // ==========================================
  // PEMETAAN KEYBOARD WASD
  // ==========================================
  Input.keyMapper[87] = "up";     // Tombol W
  Input.keyMapper[65] = "left";   // Tombol A
  Input.keyMapper[83] = "down";   // Tombol S
  Input.keyMapper[68] = "right";  // Tombol D

  // ==========================================
  // VIRTUAL D-PAD (CROSS CONTROLLER) SYSTEM
  // ==========================================
  
  let joystickDirection = 0;
  let activeDir = 0;

  function createDpad() {
    if (document.getElementById("virtual-dpad-container")) return;

    // Membuat container utama D-pad
    const container = document.createElement("div");
    container.id = "virtual-dpad-container";
    container.style.position = "absolute";
    container.style.bottom = "40px";
    container.style.left = "40px";
    container.style.width = "120px";
    container.style.height = "120px";
    container.style.zIndex = "999";
    container.style.touchAction = "none";

    // Tombol-tombol D-pad (Atas, Bawah, Kiri, Kanan)
    const buttons = {
      8: { top: "0px", left: "40px", symbol: "▲", radius: "8px 8px 0 0", borderNo: "bottom" },
      2: { top: "80px", left: "40px", symbol: "▼", radius: "0 0 8px 8px", borderNo: "top" },
      4: { top: "40px", left: "0px", symbol: "◀", radius: "8px 0 0 8px", borderNo: "right" },
      6: { top: "40px", left: "80px", symbol: "▶", radius: "0 8px 8px 0", borderNo: "left" }
    };

    const btnElements = {};

    // Center pad (menghubungkan tombol menjadi bentuk cross/salib yang utuh)
    const center = document.createElement("div");
    center.style.position = "absolute";
    center.style.width = "40px";
    center.style.height = "40px";
    center.style.top = "40px";
    center.style.left = "40px";
    center.style.background = "rgba(0, 0, 0, 0.45)";
    center.style.backdropFilter = "blur(4px)";
    center.style.zIndex = "998";
    container.appendChild(center);

    for (const [dir, info] of Object.entries(buttons)) {
      const btn = document.createElement("div");
      btn.className = "dpad-btn";
      btn.dataset.dir = dir;
      btn.style.position = "absolute";
      btn.style.width = "40px";
      btn.style.height = "40px";
      btn.style.top = info.top;
      btn.style.left = info.left;
      btn.style.borderRadius = info.radius;
      btn.style.background = "rgba(0, 0, 0, 0.45)";
      btn.style.backdropFilter = "blur(4px)";
      
      // Memberi border luar saja agar membentuk salib/cross solid
      btn.style.border = "2px solid rgba(255, 255, 255, 0.35)";
      if (info.borderNo === "bottom") btn.style.borderBottom = "none";
      if (info.borderNo === "top") btn.style.borderTop = "none";
      if (info.borderNo === "left") btn.style.borderLeft = "none";
      if (info.borderNo === "right") btn.style.borderRight = "none";
      
      btn.style.boxShadow = "0 4px 10px rgba(0, 0, 0, 0.25)";
      btn.style.color = "rgba(255, 255, 255, 0.8)";
      btn.style.fontSize = "18px";
      btn.style.display = "flex";
      btn.style.justifyContent = "center";
      btn.style.alignItems = "center";
      btn.style.userSelect = "none";
      btn.style.zIndex = "999";
      btn.style.transition = "background-color 0.1s, transform 0.1s, border-color 0.1s";
      btn.innerText = info.symbol;

      container.appendChild(btn);
      btnElements[dir] = btn;
    }

    document.body.appendChild(container);

    function setDirection(dir) {
      activeDir = dir;
      joystickDirection = dir;
      
      // Update visual tombol aktif
      for (const [d, btn] of Object.entries(btnElements)) {
        if (parseInt(d) === dir) {
          btn.style.background = "rgba(255, 255, 255, 0.35)";
          btn.style.borderColor = "rgba(255, 255, 255, 0.8)";
          btn.style.color = "#fff";
          btn.style.transform = "scale(0.92)";
        } else {
          btn.style.background = "rgba(0, 0, 0, 0.45)";
          btn.style.borderColor = "rgba(255, 255, 255, 0.35)";
          btn.style.color = "rgba(255, 255, 255, 0.8)";
          btn.style.transform = "scale(1)";
        }
      }
    }

    function handleStart(e, dir) {
      e.preventDefault();
      e.stopPropagation();
      setDirection(dir);
    }

    function handleMove(e) {
      if (activeDir === 0) return;
      e.preventDefault();
      const touch = e.touches ? e.touches[0] : e;
      const element = document.elementFromPoint(touch.clientX, touch.clientY);
      if (element && element.classList.contains("dpad-btn")) {
        const dir = parseInt(element.dataset.dir);
        if (dir !== activeDir) {
          setDirection(dir);
        }
      } else {
        setDirection(0);
      }
    }

    function handleEnd(e) {
      if (activeDir !== 0) {
        e.preventDefault();
        handleEndAction();
      }
    }

    function handleEndAction() {
      setDirection(0);
    }

    // Bind event untuk masing-masing tombol
    for (const [dirStr, btn] of Object.entries(btnElements)) {
      const dir = parseInt(dirStr);
      
      // Mulai tekan
      btn.addEventListener("touchstart", (e) => handleStart(e, dir));
      btn.addEventListener("mousedown", (e) => handleStart(e, dir));
    }

    // Pindah jari (sliding) dan lepas tekan
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("mousemove", (e) => {
      if (e.buttons > 0 && activeDir !== 0) {
        handleMove(e);
      }
    });

    window.addEventListener("touchend", handleEnd);
    window.addEventListener("mouseup", handleEnd);
  }

  function removeDpad() {
    const container = document.getElementById("virtual-dpad-container");
    if (container) {
      container.remove();
    }
  }

  // Sinkronisasi nama pemain dari localStorage (vc_username) ke Actor 1
  function syncPlayerName() {
    try {
      const savedName = (localStorage.getItem("vc_username") || "").trim();
      if (savedName && typeof $gameActors !== "undefined" && $gameActors.actor(1)) {
        if ($gameActors.actor(1).name() !== savedName) {
          $gameActors.actor(1).setName(savedName);
        }
      }
    } catch (e) {
      console.warn("Gagal sinkronisasi nama pemain:", e);
    }
  }

  const _DataManager_setupNewGame = DataManager.setupNewGame;
  DataManager.setupNewGame = function() {
    _DataManager_setupNewGame.call(this);
    syncPlayerName();
  };

  const _Scene_Load_onLoadSuccess = Scene_Load.prototype.onLoadSuccess;
  Scene_Load.prototype.onLoadSuccess = function() {
    _Scene_Load_onLoadSuccess.call(this);
    syncPlayerName();
  };

  // ==========================================
  // TEMA AKSESIBILITAS KONTRAS TINGGI (WCAG AAA)
  // Kotak gelap pekat #101826 + teks putih BOLD 22px
  // ==========================================
  let _hcBackBitmap = null;
  let _hcFrameBitmap = null;
  let _hcCursorBitmap = null;

  function getHcBackBitmap() {
    if (!_hcBackBitmap) {
      const bmp = new Bitmap(96, 96);
      const ctx = bmp.context;
      ctx.fillStyle = "#101826";
      ctx.fillRect(0, 0, 96, 96);
      bmp._baseTexture.update();
      _hcBackBitmap = bmp;
    }
    return _hcBackBitmap;
  }

  function getHcFrameBitmap() {
    if (!_hcFrameBitmap) {
      const bmp = new Bitmap(96, 96);
      const ctx = bmp.context;
      const r = 10;
      const drawRoundRect = (x, y, w, h, rad) => {
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      };
      drawRoundRect(2, 2, 92, 92, r);
      ctx.strokeStyle = "#f5b942";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      drawRoundRect(5.5, 5.5, 85, 85, 7);
      ctx.strokeStyle = "#7a5210";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      bmp._baseTexture.update();
      _hcFrameBitmap = bmp;
    }
    return _hcFrameBitmap;
  }

  function getHcCursorBitmap() {
    if (!_hcCursorBitmap) {
      const bmp = new Bitmap(48, 48);
      const ctx = bmp.context;
      const grad = ctx.createLinearGradient(0, 0, 0, 48);
      grad.addColorStop(0, "#1e66b8");
      grad.addColorStop(1, "#13447c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 48, 48);
      ctx.strokeStyle = "#ffd269";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(1.25, 1.25, 45.5, 45.5);
      bmp._baseTexture.update();
      _hcCursorBitmap = bmp;
    }
    return _hcCursorBitmap;
  }

  const _HC_TEXT_COLORS = {
    0: "#ffffff",  // putih bersih (kontras 17.8:1 di atas #101826)
    3: "#5cf28c",  // hijau terang terbaca (Map013 \c[3])
    4: "#7ad1ff",  // biru langit terang terbaca (Map013 \c[4])
    16: "#ffd978", // systemColor emas hangat
    17: "#ffb347", // crisisColor oranye terang
    18: "#ff6b6b"  // deathColor merah terang
  };

  const _ColorManager_textColor = ColorManager.textColor;
  ColorManager.textColor = function(n) {
    if (Object.prototype.hasOwnProperty.call(_HC_TEXT_COLORS, n)) {
      return _HC_TEXT_COLORS[n];
    }
    return _ColorManager_textColor.call(this, n);
  };

  ColorManager.normalColor = function() {
    return "#ffffff";
  };

  ColorManager.outlineColor = function() {
    return "rgba(0, 0, 0, 0)";
  };

  ColorManager.dimColor1 = function() {
    return "rgba(16, 24, 38, 0.94)";
  };

  ColorManager.dimColor2 = function() {
    return "rgba(16, 24, 38, 0)";
  };

  ColorManager.itemBackColor1 = function() {
    return "rgba(255, 255, 255, 0.06)";
  };

  ColorManager.itemBackColor2 = function() {
    return "rgba(255, 255, 255, 0.02)";
  };

  Game_System.prototype.mainFontFace = function() {
    return '"Trebuchet MS", "Segoe UI", Arial, rmmz-mainfont, sans-serif';
  };

  Game_System.prototype.mainFontSize = function() {
    return 22;
  };

  Window_Base.prototype.updateBackOpacity = function() {
    this.backOpacity = 255;
  };

  const _Window_Base_resetFontSettings = Window_Base.prototype.resetFontSettings;
  Window_Base.prototype.resetFontSettings = function() {
    _Window_Base_resetFontSettings.call(this);
    if (this.contents) {
      this.contents.fontBold = true;
      this.contents.outlineWidth = 0;
    }
  };

  const _Scene_Title_drawGameTitle = Scene_Title.prototype.drawGameTitle;
  Scene_Title.prototype.drawGameTitle = function() {
    if (this._gameTitleSprite && this._gameTitleSprite.bitmap) {
      this._gameTitleSprite.bitmap.textColor = "#ffffff";
      this._gameTitleSprite.bitmap.fontBold = true;
    }
    _Scene_Title_drawGameTitle.call(this);
  };

  Sprite_Gauge.prototype.valueOutlineColor = function() {
    return "rgba(0, 0, 0, 0)";
  };
  Sprite_Gauge.prototype.valueOutlineWidth = function() {
    return 0;
  };

  const _Window_refreshBack = Window.prototype._refreshBack;
  Window.prototype._refreshBack = function() {
    const m = this._margin;
    const w = Math.max(0, this._width - m * 2);
    const h = Math.max(0, this._height - m * 2);
    if (w <= 0 || h <= 0 || typeof Bitmap === "undefined") {
      _Window_refreshBack.call(this);
      return;
    }
    const bmp = getHcBackBitmap();
    const sprite = this._backSprite;
    const tilingSprite = sprite.children[0];
    sprite.bitmap = bmp;
    sprite.setFrame(0, 0, 96, 96);
    sprite.move(m, m);
    sprite.scale.x = w / 96;
    sprite.scale.y = h / 96;
    tilingSprite.visible = false;
    sprite.setColorTone([0, 0, 0, 0]);
  };

  Window.prototype._refreshFrame = function() {
    const drect = { x: 0, y: 0, width: this._width, height: this._height };
    const srect = { x: 0, y: 0, width: 96, height: 96 };
    const m = 24;
    const bmp = getHcFrameBitmap();
    for (const child of this._frameSprite.children) {
      child.bitmap = bmp;
    }
    this._setRectPartsGeometry(this._frameSprite, srect, drect, m);
  };

  Window.prototype._refreshCursor = function() {
    const drect = this._cursorRect.clone();
    const srect = { x: 0, y: 0, width: 48, height: 48 };
    const m = 4;
    const bmp = getHcCursorBitmap();
    for (const child of this._cursorSprite.children) {
      child.bitmap = bmp;
    }
    this._setRectPartsGeometry(this._cursorSprite, srect, drect, m);
  };

  // Integrasikan pembuatan D-pad ke Scene_Map
  const _Scene_Map_start = Scene_Map.prototype.start;
  Scene_Map.prototype.start = function() {
    _Scene_Map_start.call(this);
    syncPlayerName();
    createDpad();
  };

  const _Scene_Map_terminate = Scene_Map.prototype.terminate;
  Scene_Map.prototype.terminate = function() {
    _Scene_Map_terminate.call(this);
    removeDpad();
  };

  // Override input arah agar merespons D-pad virtual
  const _Game_Player_getInputDirection = Game_Player.prototype.getInputDirection;
  Game_Player.prototype.getInputDirection = function() {
    if (joystickDirection > 0) {
      return joystickDirection;
    }
    return _Game_Player_getInputDirection.call(this);
  };
})();