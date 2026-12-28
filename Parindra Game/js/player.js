(() => {
  'use strict';

  const WORLD = { width: 1920, height: 1080 };
  const SIZE = { width: 191, height: 256, speed: 300 };
  const CELL = { width: 448, height: 600 };

  // Lompatan tunggal 145 px agar ritme lompatan seragam di semua bab (cukup tinggi untuk naik panggung).
  const JUMP = { peak: 145, gravity: 2400 };
  JUMP.velocity = Math.sqrt(2 * JUMP.gravity * JUMP.peak);

  // Indeks 0 pada tiap arah adalah pose berdiri tegak (idle); indeks 1 adalah langkah (dipakai saat melompat).
  const ANIMATION = {
    down:  { row: 0, frames: [1, 0, 3, 2], flip: false },
    right: { row: 1, frames: [1, 2, 3, 2], flip: false },
    left:  { row: 1, frames: [1, 2, 3, 2], flip: true },
    up:    { row: 3, frames: [1, 0, 3, 2], flip: false },
  };

  const KEY_MAP = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', a: 'left', s: 'down', d: 'right', W: 'up', A: 'left', S: 'down', D: 'right',
  };

  function create({
    x = WORLD.width / 2,
    footY = 1014,
    direction = 'right',
    spriteSrc = '../../assets/character/drsoetomo_char.png',
    onLoad = null,
  } = {}) {
    const sprite = new Image();
    sprite.src = spriteSrc;
    if (onLoad) sprite.addEventListener('load', onLoad);

    const pressed = new Set();
    let boundButtons = [];
    let lockCheck = () => false;

    const player = {
      x,
      footY,
      direction,
      frame: 0,
      frameElapsed: 0,
      moving: false,
      jumpHeight: 0,
      jumpVelocity: 0,
      scale: 1,
      speedScale: 1,
      pressed,
      sprite,

      isAirborne() {
        return player.jumpHeight > 0 || player.jumpVelocity > 0;
      },

      jump(locked = false) {
        if (locked || player.isAirborne()) return;
        player.jumpVelocity = JUMP.velocity;
      },

      updateJump(dt) {
        if (!player.isAirborne()) return;
        player.jumpHeight += player.jumpVelocity * dt;
        player.jumpVelocity -= JUMP.gravity * dt;
        if (player.jumpHeight <= 0) {
          player.jumpHeight = 0;
          player.jumpVelocity = 0;
        }
      },

      getMovement() {
        let dx = 0;
        let dy = 0;
        if (pressed.has('left')) dx -= 1;
        if (pressed.has('right')) dx += 1;
        if (pressed.has('up')) dy -= 1;
        if (pressed.has('down')) dy += 1;
        const length = Math.hypot(dx, dy);
        return length ? { x: dx / length, y: dy / length } : { x: 0, y: 0 };
      },

      stepMove(dt, { locked = false, isWalkable = null, moveStep = null } = {}) {
        const movement = player.getMovement();
        player.moving = !locked && (movement.x !== 0 || movement.y !== 0);

        if (!player.moving) {
          player.frame = 0;
          player.frameElapsed = 0;
          return movement;
        }

        if (Math.abs(movement.x) > Math.abs(movement.y)) player.direction = movement.x > 0 ? 'right' : 'left';
        else player.direction = movement.y > 0 ? 'down' : 'up';

        const amount = SIZE.speed * player.speedScale * dt;
        // Langkah kecil 4 px menjaga tepi rintangan tipis tetap terdeteksi saat frame rate rendah.
        const steps = Math.max(1, Math.ceil(amount / 4));
        const stepX = movement.x * amount / steps;
        const stepY = movement.y * amount / steps;

        for (let step = 0; step < steps; step += 1) {
          if (moveStep) {
            if (moveStep(stepX, stepY, movement) === false) break;
          } else if (isWalkable) {
            if (isWalkable(player.x + stepX, player.footY)) player.x += stepX;
            if (isWalkable(player.x, player.footY + stepY)) player.footY += stepY;
          } else {
            player.x += stepX;
            player.footY += stepY;
          }
        }

        if (!player.isAirborne()) {
          player.frameElapsed += dt;
          if (player.frameElapsed >= .12) {
            player.frame = (player.frame + 1) % 4;
            player.frameElapsed = 0;
          }
        }

        return movement;
      },

      drawShadow(ctx) {
        const s = player.scale;
        const lift = Math.min(player.jumpHeight / JUMP.peak, 1);
        drawGroundShadow(ctx, player.x, player.footY, SIZE.height * s, lift);
      },

      draw(ctx) {
        if (!sprite.complete || !sprite.naturalWidth) return;
        const s = player.scale;
        const drawW = Math.round(SIZE.width * s);
        const drawH = Math.round(SIZE.height * s);
        player.drawShadow(ctx);
        const pose = ANIMATION[player.direction];
        // Di udara, tahan pose langkah (indeks 1) agar tidak tampak berjalan di udara.
        const frameIndex = player.isAirborne() ? 1 : player.frame;
        const col = player.isAirborne()
          ? 1
          : (player.moving ? pose.frames[frameIndex] : (pose.row === 3 ? 1 : 0));
        const sourceX = col * CELL.width;
        const sourceY = pose.row * CELL.height;
        // Kompensasi padding transparan di bawah sepatu pada Row 0 & Row 1 agar sepatu selalu menapak tepat di bayangan!
        const shoeOffset = pose.row <= 1 ? Math.round(drawH * 0.038) : 0;
        const drawY = Math.round(player.footY - drawH - player.jumpHeight * s + shoeOffset);

        ctx.save();
        if (pose.flip) {
          ctx.translate(Math.round(player.x), 0);
          ctx.scale(-1, 1);
          ctx.drawImage(sprite, sourceX, sourceY, CELL.width, CELL.height, -drawW / 2, drawY, drawW, drawH);
        } else {
          ctx.drawImage(sprite, sourceX, sourceY, CELL.width, CELL.height, Math.round(player.x - drawW / 2), drawY, drawW, drawH);
        }
        ctx.restore();
      },

      updateButtons() {
        boundButtons.forEach((button) => button.classList.toggle('active', pressed.has(button.dataset.direction)));
      },

      press(direction) {
        if (lockCheck()) return;
        pressed.add(direction);
        player.updateButtons();
      },

      release(direction) {
        pressed.delete(direction);
        player.updateButtons();
      },

      clear() {
        pressed.clear();
        player.updateButtons();
      },

      bindControls(buttons, { isLocked = () => false } = {}) {
        boundButtons = buttons;
        lockCheck = isLocked;
        boundButtons.forEach((button) => {
          const direction = button.dataset.direction;
          button.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            button.setPointerCapture?.(event.pointerId);
            player.press(direction);
          });
          ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => button.addEventListener(type, () => player.release(direction)));
        });
      },
    };

    return player;
  }

  const INVENTORY_KEY = 'parindra_inventory_v1';
  const INVENTORY_SLOTS = 5;

  function loadInventory() {
    try {
      const raw = window.localStorage.getItem(INVENTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, INVENTORY_SLOTS) : [];
    } catch {
      return [];
    }
  }

  function saveInventory(items) {
    try {
      window.localStorage.setItem(INVENTORY_KEY, JSON.stringify(items.slice(0, INVENTORY_SLOTS)));
    } catch {
      // Abaikan jika penyimpanan lokal diblokir browser.
    }
  }

  function createInventory() {
    let items = loadInventory();
    let open = false;
    let panel = null;
    let slotsEl = null;
    let detailEl = null;
    let toastEl = null;
    let toastTimer = null;
    let assetPrefix = '../../assets/';
    let onItemClick = null;
    let isDisabled = null;
    let mounted = false;

    function injectStyles() {
      if (document.getElementById('parindra-inventory-styles')) return;
      const style = document.createElement('style');
      style.id = 'parindra-inventory-styles';
      style.textContent = `
        .parindra-inv {
          position: fixed;
          top: 50%;
          right: clamp(14px, 2.5vw, 32px);
          z-index: 8;
          transform: translate(16px, -50%);
          padding: 10px 12px;
          border: 3px solid #1d1715;
          background: rgba(29, 23, 21, .94);
          box-shadow: 4px 4px 0 rgba(0, 0, 0, .48);
          color: #f0dfb3;
          font-family: "PixelOperator", monospace;
          opacity: 0;
          pointer-events: none;
          transition: opacity .15s ease, transform .15s ease;
        }
        .parindra-inv.open {
          opacity: 1;
          pointer-events: auto;
          transform: translate(0, -50%);
        }
        .parindra-inv-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: #f5c65a;
        }
        .parindra-inv-slots {
          display: flex;
          flex-direction: row;
          gap: 6px;
        }
        .parindra-inv-slot {
          width: 60px;
          height: 60px;
          padding: 3px;
          display: grid;
          place-items: center;
          border: 2px solid #594436;
          background: rgba(54, 40, 32, .85);
          color: #9e8a72;
          cursor: default;
          position: relative;
        }
        .parindra-inv-slot.filled {
          border-color: #f5c65a;
          background: #3a2a21;
          cursor: pointer;
        }
        .parindra-inv-slot.filled:hover,
        .parindra-inv-slot.filled:focus-visible {
          background: #543b2c;
          outline: 2px solid #f0dfb3;
          outline-offset: 1px;
        }
        .parindra-inv-slot img,
        .parindra-inv-slot canvas {
          width: 100%;
          height: 100%;
          object-fit: contain;
          image-rendering: pixelated;
        }
        .parindra-inv-num {
          position: absolute;
          top: 2px;
          left: 4px;
          font-size: 10px;
          color: #8c7862;
        }
        .parindra-inv-detail {
          margin-top: 8px;
          min-height: 16px;
          font-size: 12px;
          color: #f0dfb3;
          letter-spacing: .03em;
        }
        .parindra-inv-toast {
          position: fixed;
          top: clamp(16px, 3vw, 34px);
          right: clamp(14px, 2.5vw, 32px);
          z-index: 9;
          padding: 8px 12px;
          border: 3px solid #1d1715;
          background: rgba(29, 23, 21, .94);
          box-shadow: 4px 4px 0 rgba(0, 0, 0, .42);
          color: #f5c65a;
          font-family: "PixelOperator", monospace;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
          opacity: 0;
          pointer-events: none;
          transition: opacity .2s ease;
        }
        .parindra-inv-toast.visible { opacity: 1; }
      `;
      document.head.appendChild(style);
    }

    function render() {
      if (!slotsEl) return;
      slotsEl.innerHTML = '';
      const isEn = window.ParindraI18n && window.ParindraI18n.getLang() === 'en';
      for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
        const item = items[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'parindra-inv-slot' + (item ? ' filled' : '');
        btn.setAttribute('aria-label', item ? item.name : (isEn ? `Slot ${i + 1} empty` : `Slot ${i + 1} kosong`));

        const num = document.createElement('span');
        num.className = 'parindra-inv-num';
        num.textContent = String(i + 1);
        btn.appendChild(num);

        if (item) {
          // Kompatibel dengan data lama book-album.png yang belum menyimpan crop (khususnya saat dibuka lewat file://).
          const crop = item.crop || (item.id === 'album-solo' && item.icon === 'background/book-album.png'
            ? { sx: 708, sy: 788, sw: 328, sh: 374 }
            : null);
          if (item.icon && crop) {
            const c = document.createElement('canvas');
            c.width = 54;
            c.height = 54;
            c.setAttribute('aria-label', item.name);
            const src = item.icon.startsWith('http') || item.icon.startsWith('data:') || item.icon.startsWith('.')
              ? item.icon
              : assetPrefix + item.icon;
            const img = new Image();
            img.addEventListener('load', () => {
              const cctx = c.getContext('2d');
              cctx.imageSmoothingEnabled = false;
              const scale = Math.min(c.width / crop.sw, c.height / crop.sh);
              const dw = Math.round(crop.sw * scale);
              const dh = Math.round(crop.sh * scale);
              const dx = Math.round((c.width - dw) / 2);
              const dy = Math.round((c.height - dh) / 2);
              cctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, dx, dy, dw, dh);
            });
            img.src = src;
            btn.appendChild(c);
          } else if (item.icon) {
            const img = document.createElement('img');
            img.src = item.icon.startsWith('http') || item.icon.startsWith('data:') || item.icon.startsWith('.')
              ? item.icon
              : assetPrefix + item.icon;
            img.alt = item.name;
            btn.appendChild(img);
          } else {
            btn.textContent = item.name.slice(0, 4);
          }
          btn.title = item.name;
          btn.addEventListener('mouseenter', () => {
            if (detailEl) detailEl.textContent = item.name;
          });
          btn.addEventListener('click', () => {
            if (detailEl) detailEl.textContent = item.name;
            if (onItemClick) onItemClick(item);
          });
        }
        slotsEl.appendChild(btn);
      }
      if (detailEl) {
        const isEn = window.ParindraI18n && window.ParindraI18n.getLang() === 'en';
        detailEl.textContent = items.length
          ? (isEn ? `${items.length} / ${INVENTORY_SLOTS} items collected` : `${items.length} / ${INVENTORY_SLOTS} item terkumpul`)
          : (isEn ? `Inventory empty (0 / ${INVENTORY_SLOTS})` : `Inventaris masih kosong (0 / ${INVENTORY_SLOTS})`);
      }
    }

    function showToast(text) {
      if (!toastEl) return;
      toastEl.textContent = text;
      toastEl.classList.add('visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toastEl.classList.remove('visible'), 2600);
    }

    const api = {
      getItems() { return items.slice(); },
      has(id) { return items.some((it) => it.id === id); },
      clear() {
        items = [];
        saveInventory(items);
        render();
      },
      add(item) {
        if (!item || !item.id || api.has(item.id) || items.length >= INVENTORY_SLOTS) return false;
        items.push(item);
        saveInventory(items);
        render();
        const isEn = window.ParindraI18n && window.ParindraI18n.getLang() === 'en';
        showToast(isEn ? `${item.name} added to inventory [I]` : `${item.name} masuk inventaris [I]`);
        return true;
      },
      upsert(item, { silent = false } = {}) {
        if (!item || !item.id) return false;
        const idx = items.findIndex((it) => it.id === item.id);
        if (idx >= 0) {
          items[idx] = { ...items[idx], ...item };
        } else {
          if (items.length >= INVENTORY_SLOTS) return false;
          items.push(item);
        }
        saveInventory(items);
        render();
        if (!silent) {
          const isEn = window.ParindraI18n && window.ParindraI18n.getLang() === 'en';
          showToast(isEn ? `${item.name} added to inventory [I]` : `${item.name} masuk inventaris [I]`);
        }
        return true;
      },
      isOpen() { return open; },
      open() {
        if (!panel) return;
        items = loadInventory();
        render();
        open = true;
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
      },
      close() {
        if (!panel) return;
        open = false;
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
      },
      toggle() {
        if (open) api.close();
        else api.open();
      },
      mount(options = {}) {
        if (options.assetPrefix) assetPrefix = options.assetPrefix;
        if (options.onItemClick) onItemClick = options.onItemClick;
        if (options.isDisabled) isDisabled = options.isDisabled;
        if (mounted) { render(); return api; }
        mounted = true;
        injectStyles();

        const isEn = window.ParindraI18n && window.ParindraI18n.getLang() === 'en';
        panel = document.createElement('aside');
        panel.className = 'parindra-inv';
        panel.setAttribute('aria-label', isEn ? 'Inventory' : 'Inventaris');
        panel.setAttribute('aria-hidden', 'true');

        const head = document.createElement('div');
        head.className = 'parindra-inv-head';
        head.innerHTML = `<span>${isEn ? 'Inventory' : 'Inventaris'}</span><span>[I]</span>`;
        panel.appendChild(head);

        slotsEl = document.createElement('div');
        slotsEl.className = 'parindra-inv-slots';
        panel.appendChild(slotsEl);

        detailEl = document.createElement('div');
        detailEl.className = 'parindra-inv-detail';
        panel.appendChild(detailEl);

        toastEl = document.createElement('div');
        toastEl.className = 'parindra-inv-toast';
        toastEl.setAttribute('aria-live', 'polite');

        document.body.appendChild(panel);
        document.body.appendChild(toastEl);
        render();

        window.addEventListener('keydown', (event) => {
          if (event.key.toLowerCase() === 'i' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey) {
            if (isDisabled && isDisabled()) return;
            event.preventDefault();
            api.toggle();
          } else if (event.key === 'Escape' && open) {
            api.close();
          }
        });
        return api;
      },
    };

    return api;
  }

  // Unified grounded oval foot shadow shared across Arc 1..5 for Dr. Soetomo & all NPCs
  function drawGroundShadow(ctx, x, footY, charHeight, liftRatio = 0) {
    const lift = Math.max(0, Math.min(1, liftRatio));
    const rx = Math.max(8, Math.round(charHeight * 0.23 * (1 - lift * 0.42)));
    const ry = Math.max(3, Math.round(charHeight * 0.052 * (1 - lift * 0.35)));
    const alpha = 0.34 * (1 - lift * 0.48);
    ctx.save();
    ctx.fillStyle = `rgba(20, 16, 12, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(footY - Math.max(1, ry * 0.25)), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Inventory UI removed across the game; safe no-op shim kept so all chapters stay error-free.
  const inventory = {
    getItems() { return []; },
    has() { return false; },
    clear() {},
    add() { return false; },
    addItem() { return false; },
    upsert() { return false; },
    isOpen() { return false; },
    open() {},
    close() {},
    toggle() {},
    mount() { return this; },
  };

  window.ParindraPlayer = { WORLD, SIZE, CELL, JUMP, ANIMATION, KEY_MAP, create, drawGroundShadow, inventory };
})();
