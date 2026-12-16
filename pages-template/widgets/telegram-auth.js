(function () {
  async function sha256(text) {
    const buf = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  window.onTelegramAuth = async function (user) {
    const gate = document.getElementById('auth-gate');
    const hashesAttr = gate?.getAttribute('data-admin-hashes') || '';
    const adminsUrl = gate?.getAttribute('data-admins-url') || '';
    let allowed = hashesAttr
      ? hashesAttr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    if (!allowed.length && adminsUrl) {
      try {
        allowed = await fetch(adminsUrl).then((r) => r.json());
      } catch {}
    }
    const userHash = await sha256(String(user.id));
    if (allowed.includes(userHash)) {
      localStorage.setItem('is_admin_authorized', 'true');
      location.reload();
    } else {
      alert(`Access Denied: Telegram ID ${user.id} is not authorized.`);
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('auth-gate');
    const content = document.getElementById('admin-content');
    if (!gate || !content) return;
    const ok = localStorage.getItem('is_admin_authorized') === 'true';
    gate.style.display = ok ? 'none' : 'block';
    content.style.display = ok ? 'block' : 'none';
  });
})();
