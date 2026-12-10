/* Google Auth Hub — Interactive CDP Live Browser module */

let liveBrowserFetchInFlight = false;
let liveBrowserAbortController = null;

async function openLiveBrowser(target = 'google_login') {
  liveBrowserTarget = target;
  const modal = document.getElementById('live-browser-modal');
  if (!modal) return;
  modal.classList.add('active');
  try {
    await fetch(rootPath + '/api/v1/browser/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target }),
    });
  } catch (err) {
    console.warn('Could not open browser target:', err);
  }
  await refreshLiveScreenshot();
  if (liveBrowserTimer) clearInterval(liveBrowserTimer);
  liveBrowserTimer = setInterval(refreshLiveScreenshot, 1500);
}

function closeLiveBrowser() {
  const modal = document.getElementById('live-browser-modal');
  if (modal) modal.classList.remove('active');
  if (liveBrowserTimer) {
    clearInterval(liveBrowserTimer);
    liveBrowserTimer = null;
  }
  if (liveBrowserAbortController) {
    liveBrowserAbortController.abort();
    liveBrowserAbortController = null;
  }
  liveBrowserFetchInFlight = false;
}

async function refreshLiveScreenshot() {
  const img = document.getElementById('live-browser-canvas');
  const urlEl = document.getElementById('live-browser-url');
  if (!img || liveBrowserFetchInFlight) return;
  liveBrowserFetchInFlight = true;
  liveBrowserAbortController = new AbortController();
  try {
    const res = await fetch(rootPath + '/api/v1/browser/screenshot', {
      signal: liveBrowserAbortController.signal,
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data.width) liveBrowserWidth = data.width;
    if (data.height) liveBrowserHeight = data.height;
    if (data.image_b64) {
      img.src = 'data:image/jpeg;base64,' + data.image_b64;
    }
    if (urlEl) {
      urlEl.textContent = data.url || data.title || 'about:blank';
    }
    if (liveBrowserTarget === 'google_login' && data.is_logged_in) {
      closeLiveBrowser();
      showToast(currentDict.auth_success || '✓ Master Token captured!');
      setTimeout(() => window.location.reload(), 900);
    } else if (liveBrowserTarget === 'findmy_unlock' && data.has_shared_key) {
      closeLiveBrowser();
      showToast('✅ ' + (currentDict.toast_e2ee_extracted || 'E2EE Shared Key captured!'));
      await refreshFindMyReadiness();
    }
  } catch (err) {
    console.debug('Transient frame poll error:', err);
  } finally {
    liveBrowserFetchInFlight = false;
  }
}

async function handleLiveBrowserClick(evt) {
  const img = document.getElementById('live-browser-canvas');
  if (!img || !img.clientWidth || !img.clientHeight) return;
  const rect = img.getBoundingClientRect();
  const x = ((evt.clientX - rect.left) / rect.width) * liveBrowserWidth;
  const y = ((evt.clientY - rect.top) / rect.height) * liveBrowserHeight;
  await fetch(rootPath + '/api/v1/browser/click', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ x, y }),
  });
  setTimeout(refreshLiveScreenshot, 350);
}

async function sendLiveBrowserText(e) {
  if (e) e.preventDefault();
  const inp = document.getElementById('liveBrowserTextInput');
  if (!inp || !inp.value) return;
  const text = inp.value;
  inp.value = '';
  await fetch(rootPath + '/api/v1/browser/type', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  setTimeout(refreshLiveScreenshot, 350);
}

async function sendLiveBrowserKey(key) {
  await fetch(rootPath + '/api/v1/browser/key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  setTimeout(refreshLiveScreenshot, 350);
}

async function sendLiveBrowserScroll(deltaY) {
  await fetch(rootPath + '/api/v1/browser/scroll', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ x: liveBrowserWidth / 2, y: liveBrowserHeight / 2, delta_y: deltaY }),
  });
  setTimeout(refreshLiveScreenshot, 350);
}
