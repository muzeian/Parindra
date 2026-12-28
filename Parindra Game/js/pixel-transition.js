(() => {
  'use strict';

  // Shared 32x18 diagonal pixelated mosaic wipe transition across Homepage and all Arcs.

  function createTransitionController() {
    let mounted = false;
    let canvas = null;
    let ctx = null;
    let banner = null;
    let bannerText = null;
    let rafId = null;
    let lastTime = 0;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state = {
      active: false,
      phase: 'idle',
      progress: 0,
      cols: 32,
      rows: 18,
      holdLeft: 0,
      holdDuration: 0.22,
      onMidpoint: null,
      onDone: null,
      stayClosed: false,
    };

    function mount() {
      if (mounted) return;
      mounted = true;

      if (!document.getElementById('parindra-pixel-transition-style')) {
        const style = document.createElement('style');
        style.id = 'parindra-pixel-transition-style';
        style.textContent = `
          #parindraTransitionCanvas {
            position: fixed;
            inset: 0;
            z-index: 9998;
            display: block;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
          }
          #parindraTransitionBanner {
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: grid;
            place-items: center;
            padding: 24px;
            pointer-events: none;
            opacity: 0;
            font-family: "PixelOperator", monospace;
            transition: opacity 0.2s steps(3, end);
          }
          #parindraTransitionBanner.visible { opacity: 1; }
          #parindraTransitionBanner.visible p {
            animation: parindraBannerIn 0.45s steps(5, end) both;
          }
          @keyframes parindraBannerIn {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          #parindraTransitionBanner p {
            margin: 0;
            color: #e3b64e;
            font-size: clamp(20px, 3.2vw, 38px);
            font-weight: 700;
            letter-spacing: 0.12em;
            line-height: 1.4;
            text-align: center;
            text-transform: uppercase;
            text-shadow: 3px 3px 0 #000;
          }
          #parindraTransitionBanner span {
            display: block;
            margin-top: 8px;
            color: #f2ebdc;
            font-size: clamp(14px, 1.6vw, 20px);
            letter-spacing: 0.18em;
          }
        `;
        document.head.appendChild(style);
      }

      canvas = document.createElement('canvas');
      canvas.id = 'parindraTransitionCanvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');

      banner = document.createElement('div');
      banner.id = 'parindraTransitionBanner';
      banner.setAttribute('aria-live', 'polite');
      bannerText = document.createElement('p');
      banner.appendChild(bannerText);
      document.body.appendChild(banner);

      resize();
      window.addEventListener('resize', resize);
    }

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (state.active) renderFrame();
    }

    function setBanner(title, subtitle) {
      if (!banner || !bannerText) return;
      bannerText.textContent = '';
      if (!title) {
        banner.classList.remove('visible');
        return;
      }
      bannerText.appendChild(document.createTextNode(title));
      if (subtitle) {
        const span = document.createElement('span');
        span.textContent = subtitle;
        bannerText.appendChild(span);
      }
      banner.classList.add('visible');
    }

    function renderFrame() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!state.active) return;

      const { cols, rows } = state;
      const cellW = Math.ceil(canvas.width / cols);
      const cellH = Math.ceil(canvas.height / rows);
      const maxDiag = cols + rows - 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const diag = (c + r) / maxDiag;
          const checker = ((c + r) & 1) * 0.045;
          const threshold = diag * 0.78 + checker;

          let cover = 0;
          if (state.phase === 'in') {
            cover = (state.progress * 1.12 - threshold) / 0.24;
          } else if (state.phase === 'hold') {
            cover = 1;
          } else if (state.phase === 'out') {
            cover = 1 - ((state.progress * 1.12 - threshold) / 0.24);
          }

          if (cover <= 0) continue;

          const x = c * cellW;
          const y = r * cellH;
          if (cover >= 0.95) {
            ctx.fillStyle = '#1d1b18';
            ctx.fillRect(x, y, cellW, cellH);
          } else {
            const step = Math.ceil(cover * 4) / 4;
            const sw = Math.ceil(cellW * step);
            const sh = Math.ceil(cellH * step);
            const ox = Math.floor((cellW - sw) / 2);
            const oy = Math.floor((cellH - sh) / 2);
            ctx.fillStyle = cover < 0.38 ? '#e3b64e' : (cover < 0.72 ? '#9e4f32' : '#2e231c');
            ctx.fillRect(x + ox, y + oy, sw, sh);
          }
        }
      }
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const speed = reducedMotion ? 8 : 1.75;
      if (state.phase === 'in') {
        state.progress = Math.min(1, state.progress + dt * speed);
        if (state.progress >= 1) {
          state.phase = 'hold';
          state.holdLeft = state.holdDuration;
          if (state.onMidpoint) state.onMidpoint();
        }
      } else if (state.phase === 'hold') {
        state.holdLeft -= dt;
        if (state.holdLeft <= 0 && !state.stayClosed) {
          state.phase = 'out';
          state.progress = 0;
          setBanner('', '');
        }
      } else if (state.phase === 'out') {
        state.progress = Math.min(1, state.progress + dt * speed);
        if (state.progress >= 1) {
          state.active = false;
          state.phase = 'idle';
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const doneCb = state.onDone;
          state.onDone = null;
          rafId = null;
          if (typeof doneCb === 'function') doneCb();
          return;
        }
      }

      renderFrame();
      if (state.active) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      lastTime = performance.now();
      renderFrame();
      rafId = requestAnimationFrame(tick);
    }

    function play({
      holdDuration = 0.22,
      title = '',
      subtitle = '',
      onMidpoint = null,
      onDone = null,
      stayClosed = false,
      playSfx = true,
    } = {}) {
      mount();
      if (state.active) return false;
      if (playSfx && window.ParindraAudio && typeof window.ParindraAudio.playTransitionSfx === 'function') {
        window.ParindraAudio.playTransitionSfx();
      }
      state.active = true;
      state.phase = 'in';
      state.progress = 0;
      state.holdDuration = holdDuration;
      state.stayClosed = stayClosed;
      state.onMidpoint = () => {
        if (title) setBanner(title, subtitle);
        if (typeof onMidpoint === 'function') onMidpoint();
      };
      state.onDone = onDone;
      startLoop();
      return true;
    }

    function revealOnLoad({ holdDuration = 0.14, onDone = null } = {}) {
      mount();
      state.active = true;
      state.phase = 'hold';
      state.progress = 0;
      state.holdLeft = reducedMotion ? 0 : holdDuration;
      state.holdDuration = holdDuration;
      state.stayClosed = false;
      state.onMidpoint = null;
      state.onDone = onDone;
      setBanner('', '');
      startLoop();
    }

    function navigate(url, { title = '', subtitle = '', delayMs = 950, playStartSfx = false, params = {} } = {}) {
      mount();
      const targetUrl = window.ParindraI18n && typeof window.ParindraI18n.withLang === 'function'
        ? window.ParindraI18n.withLang(url, params)
        : url;
      if (playStartSfx && window.ParindraAudio && typeof window.ParindraAudio.playStartSfx === 'function') {
        window.ParindraAudio.playStartSfx();
      }
      return play({
        holdDuration: delayMs / 1000,
        title,
        subtitle,
        stayClosed: true,
        playSfx: !playStartSfx,
        onMidpoint: () => {
          try {
            window.sessionStorage.setItem('parindra_pixel_enter', '1');
          } catch {
            // Ignore storage restriction on strict file:// contexts.
          }
          window.setTimeout(() => {
            window.location.href = targetUrl;
          }, delayMs);
        },
      });
    }

    function isActive() {
      return state.active;
    }

    return {
      play,
      revealOnLoad,
      navigate,
      isActive,
    };
  }

  window.ParindraTransition = createTransitionController();
})();
