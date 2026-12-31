(() => {
  'use strict';

  if (window.__PARINDRA_DEBUG_MOUNTED__) return;
  window.__PARINDRA_DEBUG_MOUNTED__ = true;

  const desktop = window.ParindraDesktop || null;
  const CAM_KEY = 'parindra_preferred_camera_id';
  const PRINTER_KEY = 'parindra_preferred_printer';

  const CHAPTERS = [
    { label: 'Homepage', path: 'chapters/Homepage/index.html', relFromChapter: '../Homepage/index.html' },
    { label: 'Arc 1',    path: 'chapters/arc 1/ARC-1.html',    relFromChapter: '../arc%201/ARC-1.html' },
    { label: 'Arc 2',    path: 'chapters/arc 2/ARC-2.html',    relFromChapter: '../arc%202/ARC-2.html' },
    { label: 'Arc 3',    path: 'chapters/arc 3/ARC-3.html',    relFromChapter: '../arc%203/ARC-3.html' },
    { label: 'Arc 4',    path: 'chapters/arc 4/ARC-4.html',    relFromChapter: '../arc%204/ARC-4.html' },
    { label: 'Arc 5',    path: 'chapters/arc 5/ARC-5.html',    relFromChapter: '../arc%205/ARC-5.html' },
    { label: 'Arc 6 (Cert)', path: 'chapters/arc 6/ARC-6.html', relFromChapter: '../arc%206/ARC-6.html' },
  ];

  const style = document.createElement('style');
  style.textContent = `
    #parindraDebugPanel {
      position: fixed;
      top: 14px;
      right: 14px;
      width: min(410px, calc(100vw - 28px));
      max-height: calc(100vh - 28px);
      overflow-y: auto;
      z-index: 2147483640;
      background: rgba(18, 15, 13, 0.96);
      color: #f5f0e6;
      border: 3px solid #e3b64e;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.78);
      font-family: "PixelOperator", "Consolas", monospace;
      font-size: 14px;
      padding: 14px 16px;
      display: none;
      flex-direction: column;
      gap: 12px;
    }
    #parindraDebugPanel.open { display: flex; }
    #parindraDebugPanel * { box-sizing: border-box; }
    .dbg-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid rgba(227, 182, 78, 0.45);
      padding-bottom: 8px;
    }
    .dbg-title {
      font-size: 16px;
      font-weight: 700;
      color: #f6d573;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .dbg-sec {
      border: 2px solid rgba(245, 240, 230, 0.16);
      background: rgba(255, 255, 255, 0.03);
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .dbg-sec-title {
      font-size: 13px;
      font-weight: 700;
      color: #e3b64e;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .dbg-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .dbg-btn {
      padding: 6px 10px;
      border: 2px solid #1d1b18;
      background: #f5f0e6;
      color: #1d1b18;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
    }
    .dbg-btn:hover { background: #f6d573; }
    .dbg-btn.primary { background: #e3b64e; }
    .dbg-btn.danger { background: #a8322c; color: #fff6e6; }
    .dbg-btn.small { padding: 4px 8px; font-size: 12px; }
    .dbg-select {
      width: 100%;
      padding: 6px 8px;
      background: #231d19;
      color: #f5f0e6;
      border: 2px solid #594b3e;
      font-family: inherit;
      font-size: 13px;
    }
    .dbg-status {
      font-size: 12px;
      line-height: 1.4;
      color: #d7ccb8;
      background: rgba(0, 0, 0, 0.35);
      padding: 6px 8px;
      border-left: 3px solid #e3b64e;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .dbg-status.ok { border-left-color: #5cd68d; color: #c7f7d8; }
    .dbg-status.err { border-left-color: #ff6b6b; color: #ffd0d0; }
    #dbgCamPreview {
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #0d0b0a;
      border: 2px solid #594b3e;
      object-fit: cover;
      transform: scaleX(-1);
      display: none;
    }
    #dbgCamPreview.active { display: block; }
    @media print {
      #parindraDebugPanel { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  const panel = document.createElement('aside');
  panel.id = 'parindraDebugPanel';
  panel.setAttribute('aria-label', 'Parindra Staff Debug Panel');
  panel.innerHTML = `
    <div class="dbg-head">
      <span class="dbg-title">⚙ STAFF DEBUG [Ctrl+Shift+D]</span>
      <button class="dbg-btn small" id="dbgCloseBtn" type="button">✕ Close</button>
    </div>

    <div class="dbg-sec">
      <div class="dbg-sec-title">1. Window & Quick Finish</div>
      <div class="dbg-grid">
        <button class="dbg-btn primary" id="dbgFinishArcBtn" type="button">⏭ Finish Current Arc</button>
        <button class="dbg-btn" id="dbgInstantFinishBtn" type="button">⚡ Jump to Arc 6 (Cert)</button>
        <button class="dbg-btn" id="dbgFullscreenBtn" type="button">⛶ Toggle Fullscreen</button>
        <button class="dbg-btn" id="dbgReloadBtn" type="button">↻ Reload</button>
        <button class="dbg-btn" id="dbgDevToolsBtn" type="button">DevTools</button>
        <button class="dbg-btn danger" id="dbgQuitBtn" type="button">Quit App</button>
      </div>
    </div>

    <div class="dbg-sec">
      <div class="dbg-sec-title">2. Jump to Chapter</div>
      <div class="dbg-grid" id="dbgChapterGrid"></div>
    </div>

    <div class="dbg-sec">
      <div class="dbg-sec-title">3. Webcam Diagnostics</div>
      <select class="dbg-select" id="dbgCamSelect"></select>
      <div class="dbg-grid">
        <button class="dbg-btn primary" id="dbgCamRefreshBtn" type="button">🔄 Scan Cameras</button>
        <button class="dbg-btn" id="dbgCamTestBtn" type="button">▶ Live Test</button>
        <button class="dbg-btn" id="dbgCamStopBtn" type="button">⏹ Stop</button>
      </div>
      <video id="dbgCamPreview" autoplay playsinline muted></video>
      <div class="dbg-status" id="dbgCamStatus">Click "Scan Cameras" or "Live Test" to verify webcam.</div>
    </div>

    <div class="dbg-sec">
      <div class="dbg-sec-title">4. Printer Diagnostics (A5 Silent)</div>
      <select class="dbg-select" id="dbgPrinterSelect"></select>
      <div class="dbg-grid">
        <button class="dbg-btn primary" id="dbgPrinterRefreshBtn" type="button">🔄 Scan Printers</button>
        <button class="dbg-btn" id="dbgPrinterTestBtn" type="button">🖨️ Send A5 Test Print</button>
      </div>
      <div class="dbg-status" id="dbgPrinterStatus">Click "Scan Printers" to inspect Windows printers.</div>
    </div>
  `;
  document.body.appendChild(panel);

  const chapterGrid = panel.querySelector('#dbgChapterGrid');
  const fsBtn = panel.querySelector('#dbgFullscreenBtn');
  const camSelect = panel.querySelector('#dbgCamSelect');
  const camPreview = panel.querySelector('#dbgCamPreview');
  const camStatus = panel.querySelector('#dbgCamStatus');
  const printerSelect = panel.querySelector('#dbgPrinterSelect');
  const printerStatus = panel.querySelector('#dbgPrinterStatus');

  let testStream = null;

  function setStatus(el, msg, kind = '') {
    el.textContent = msg;
    el.classList.remove('ok', 'err');
    if (kind) el.classList.add(kind);
  }

  function jumpTo(ch) {
    stopCameraTest();
    if (desktop && desktop.navigate) {
      desktop.navigate(ch.path);
    } else {
      window.location.href = ch.relFromChapter;
    }
  }

  CHAPTERS.forEach((ch) => {
    const btn = document.createElement('button');
    btn.className = 'dbg-btn small';
    btn.type = 'button';
    btn.textContent = ch.label;
    btn.addEventListener('click', () => jumpTo(ch));
    chapterGrid.appendChild(btn);
  });

  async function syncFullscreenLabel() {
    if (desktop && desktop.isFullscreen) {
      const isFs = await desktop.isFullscreen();
      fsBtn.textContent = isFs ? '🗗 Switch to Windowed' : '⛶ Switch to Fullscreen';
    } else {
      fsBtn.textContent = document.fullscreenElement ? '🗗 Switch to Windowed' : '⛶ Switch to Fullscreen';
    }
  }

  function stopCameraTest() {
    if (testStream) {
      testStream.getTracks().forEach((t) => t.stop());
      testStream = null;
    }
    camPreview.srcObject = null;
    camPreview.classList.remove('active');
  }

  async function scanCameras() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      setStatus(camStatus, 'MediaDevices API not available in this context.', 'err');
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      const saved = localStorage.getItem(CAM_KEY) || '';
      camSelect.innerHTML = '';
      const defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = 'Default System Webcam';
      camSelect.appendChild(defOpt);

      cams.forEach((c, idx) => {
        const opt = document.createElement('option');
        opt.value = c.deviceId;
        opt.textContent = c.label || `Camera #${idx + 1} (${c.deviceId.slice(0, 8)}...)`;
        if (c.deviceId === saved) opt.selected = true;
        camSelect.appendChild(opt);
      });

      if (cams.length === 0) {
        setStatus(camStatus, 'No webcams detected. Check USB connection.', 'err');
      } else {
        setStatus(camStatus, `Detected ${cams.length} camera(s). Selected camera is saved for Arc 6.`, 'ok');
      }
    } catch (err) {
      setStatus(camStatus, `Camera scan failed: ${err.message || err}`, 'err');
    }
  }

  async function startCameraTest() {
    stopCameraTest();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus(camStatus, 'getUserMedia unavailable.', 'err');
      return;
    }
    const deviceId = camSelect.value;
    try {
      setStatus(camStatus, 'Opening webcam stream...');
      const constraints = {
        video: deviceId ? { deviceId: { exact: deviceId }, width: { ideal: 960 }, height: { ideal: 720 } } : { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      };
      testStream = await navigator.mediaDevices.getUserMedia(constraints);
      camPreview.srcObject = testStream;
      camPreview.classList.add('active');
      await scanCameras(); // Refresh labels now that permission is active
      const track = testStream.getVideoTracks()[0];
      const settings = track && track.getSettings ? track.getSettings() : {};
      setStatus(
        camStatus,
        `LIVE OK ✓\nDevice: ${track ? track.label : 'Unknown'}\nResolution: ${settings.width || '?'}x${settings.height || '?'}`,
        'ok'
      );
    } catch (err) {
      setStatus(camStatus, `Webcam error: ${err.name || 'Error'} — ${err.message || err}`, 'err');
    }
  }

  async function scanPrinters() {
    printerSelect.innerHTML = '';
    const defOpt = document.createElement('option');
    defOpt.value = '';
    defOpt.textContent = 'Default Windows Printer';
    printerSelect.appendChild(defOpt);

    if (!desktop || !desktop.getPrinters) {
      setStatus(printerStatus, 'Running in browser mode (Electron printer list unavailable).', '');
      return;
    }
    const printers = await desktop.getPrinters();
    if (!Array.isArray(printers) || printers.length === 0) {
      setStatus(printerStatus, 'No printers found in Windows.', 'err');
      return;
    }
    if (printers[0] && printers[0].error) {
      setStatus(printerStatus, `Printer query error: ${printers[0].error}`, 'err');
      return;
    }

    const saved = localStorage.getItem(PRINTER_KEY) || '';
    let defName = 'None';
    printers.forEach((p) => {
      if (p.isDefault) defName = p.displayName || p.name;
      const opt = document.createElement('option');
      opt.value = p.name;
      opt.textContent = `${p.isDefault ? '★ ' : ''}${p.displayName || p.name}`;
      if (p.name === saved) opt.selected = true;
      printerSelect.appendChild(opt);
    });
    setStatus(printerStatus, `Found ${printers.length} printer(s).\nWindows Default: ${defName}`, 'ok');
  }

  async function sendTestPrint() {
    const deviceName = printerSelect.value || '';
    if (!desktop || !desktop.testPrint) {
      setStatus(printerStatus, 'Browser mode: opening standard print dialog...');
      window.print();
      return;
    }
    setStatus(printerStatus, `Sending silent A5 test print to ${deviceName || 'Default Printer'}...`);
    const res = await desktop.testPrint({ deviceName });
    if (res && res.ok) {
      setStatus(printerStatus, `Test print SENT OK ✓ (${deviceName || 'Default Printer'})`, 'ok');
    } else {
      setStatus(printerStatus, `Print failed: ${(res && res.reason) || 'Unknown error'}`, 'err');
    }
  }

  function togglePanel() {
    const willOpen = !panel.classList.contains('open');
    panel.classList.toggle('open', willOpen);
    if (willOpen) {
      syncFullscreenLabel();
      scanCameras();
      scanPrinters();
    } else {
      stopCameraTest();
    }
  }

  // Wire controls
  panel.querySelector('#dbgCloseBtn').addEventListener('click', togglePanel);
  panel.querySelector('#dbgFinishArcBtn').addEventListener('click', () => {
    if (typeof window.__PARINDRA_DEBUG_FINISH_ARC__ === 'function') {
      togglePanel();
      window.__PARINDRA_DEBUG_FINISH_ARC__();
    } else {
      jumpTo(CHAPTERS[1]); // If on Homepage, jump straight into Arc 1!
    }
  });
  panel.querySelector('#dbgInstantFinishBtn').addEventListener('click', () => jumpTo(CHAPTERS[CHAPTERS.length - 1]));
  panel.querySelector('#dbgReloadBtn').addEventListener('click', () => {
    stopCameraTest();
    if (desktop && desktop.reload) desktop.reload();
    else window.location.reload();
  });
  panel.querySelector('#dbgDevToolsBtn').addEventListener('click', () => {
    if (desktop && desktop.openDevTools) desktop.openDevTools();
  });
  panel.querySelector('#dbgQuitBtn').addEventListener('click', () => {
    stopCameraTest();
    if (desktop && desktop.quit) desktop.quit();
    else window.close();
  });
  fsBtn.addEventListener('click', async () => {
    if (desktop && desktop.toggleFullscreen) {
      await desktop.toggleFullscreen();
    } else if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await document.documentElement.requestFullscreen().catch(() => {});
    }
    syncFullscreenLabel();
  });

  camSelect.addEventListener('change', () => {
    localStorage.setItem(CAM_KEY, camSelect.value);
    setStatus(camStatus, `Saved preferred camera for Arc 6: ${camSelect.options[camSelect.selectedIndex]?.text || 'Default'}`, 'ok');
  });
  panel.querySelector('#dbgCamRefreshBtn').addEventListener('click', scanCameras);
  panel.querySelector('#dbgCamTestBtn').addEventListener('click', startCameraTest);
  panel.querySelector('#dbgCamStopBtn').addEventListener('click', () => {
    stopCameraTest();
    setStatus(camStatus, 'Webcam test stopped.');
  });

  printerSelect.addEventListener('change', () => {
    localStorage.setItem(PRINTER_KEY, printerSelect.value);
    setStatus(printerStatus, `Saved preferred printer for Arc 6: ${printerSelect.options[printerSelect.selectedIndex]?.text || 'Default'}`, 'ok');
  });
  panel.querySelector('#dbgPrinterRefreshBtn').addEventListener('click', scanPrinters);
  panel.querySelector('#dbgPrinterTestBtn').addEventListener('click', sendTestPrint);

  if (desktop && desktop.onToggleDebug) desktop.onToggleDebug(togglePanel);
  if (desktop && desktop.onFullscreenChanged) desktop.onFullscreenChanged(syncFullscreenLabel);

  // Also support Ctrl+Shift+D / Cmd+Shift+D in regular browser testing!
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
      if (desktop) return; // Handled by Electron main before-input-event
      e.preventDefault();
      togglePanel();
    }
  });
})();
