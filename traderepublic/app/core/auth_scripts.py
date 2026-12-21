"""JavaScript evaluation snippets and phone prefix helpers for CDP auth flows."""

AREA_CODE_PREFIXES = (
    "+49",
    "+43",
    "+41",
    "+33",
    "+34",
    "+39",
    "+31",
    "+32",
    "+351",
    "+352",
    "+353",
    "+358",
    "+48",
    "+420",
)

LOCAL_STORAGE_TOKEN_SCRIPT = """
(() => {
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            const v = localStorage.getItem(k);
            if (v && typeof v === 'string') {
                if (v.startsWith('eyJ') && v.length > 40) return v;
                try {
                    const parsed = JSON.parse(v);
                    if (typeof parsed === 'string' && parsed.startsWith('eyJ')) return parsed;
                    if (parsed && typeof parsed === 'object') {
                        for (let prop of ['sessionToken', 'token', 'refreshToken', 'accessToken', 'tr_session', 'jwt']) {
                            if (parsed[prop] && typeof parsed[prop] === 'string' && (parsed[prop].startsWith('eyJ') || parsed[prop].length > 20)) {
                                return parsed[prop];
                            }
                        }
                    }
                } catch(e) {}
            }
        }
        for (let i = 0; i < sessionStorage.length; i++) {
            const k = sessionStorage.key(i);
            const v = sessionStorage.getItem(k);
            if (v && typeof v === 'string') {
                if (v.startsWith('eyJ') && v.length > 40) return v;
            }
        }
    } catch(e) {}
    return null;
})()
"""

DOCUMENT_COOKIE_TOKEN_SCRIPT = """
(() => {
    const cookies = document.cookie.split(';');
    for (let c of cookies) {
        const parts = c.trim().split('=');
        if (parts.length >= 2) {
            const name = parts[0].toLowerCase();
            const val = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '');
            if (val.startsWith('eyJ') || ((name.includes('session') || name.includes('token') || name.includes('tr_')) && val.length > 20)) {
                return val;
            }
        }
    }
    return null;
})()
"""

QR_EXPIRED_CHECK_SCRIPT = """
(() => {
    const exp = document.querySelector('.qrLoginCard__expired, .qrLoginCard__refreshIcon, [class*="expired"]');
    if (exp && exp.offsetWidth > 0) {
        const r = exp.getBoundingClientRect();
        return { expired: true, x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    return { expired: false };
})()
"""

QR_PREP_SCRIPT = """
(() => {
    if (document.querySelector('.qrLoginCard, .qrCode__matrix')) {
        return { action: 'already_present' };
    }
    const backBtn = document.querySelector('button[aria-label*="Back"], button[aria-label*="Zurück"], .loginFlow__backButton');
    if (backBtn && backBtn.offsetWidth > 0) {
        backBtn.click();
        return { action: 'clicked_back' };
    }
    return { action: 'none' };
})()
"""

QR_CANVAS_SCRIPT = """
(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    for (let c of canvases) {
        if (c.offsetWidth >= 120 && c.offsetHeight >= 120) {
            try {
                return c.toDataURL('image/png');
            } catch(e) {}
        }
    }
    return null;
})()
"""

QR_BOX_SCRIPT = """
(() => {
    const targetQr = document.querySelector('.qrLoginCard__qrSlot, .qrCode__matrix svg, .qrCode__matrix canvas, .qrCode__matrix, [class*="qrCode"] svg, [class*="qrCode"] canvas, [class*="qrCode"]');
    if (targetQr) {
        const r = targetQr.getBoundingClientRect();
        if (r.width >= 50 && r.height >= 50) {
            return { x: r.x, y: r.y, width: r.width, height: r.height };
        }
    }

    const qrSvg = Array.from(document.querySelectorAll('svg')).find(s => {
        const r = s.getBoundingClientRect();
        const isCrisp = s.getAttribute('shape-rendering') === 'crispEdges';
        const is135 = s.getAttribute('viewBox') === '0 0 135 135';
        const hasLotsOfPaths = (s.querySelectorAll('rect, path').length >= 10 || (s.innerHTML && s.innerHTML.includes('rect')));
        return (isCrisp || is135 || hasLotsOfPaths) && r.width >= 50;
    });
    if (qrSvg) {
        const r = qrSvg.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
    }

    const qrContainer = Array.from(document.querySelectorAll('div, img')).find(el => {
        const r = el.getBoundingClientRect();
        const testId = (el.getAttribute('data-testid') || '').toLowerCase();
        const cls = (el.className || '').toString().toLowerCase();
        return (testId.includes('qr') || cls.includes('qr')) && r.width >= 100 && r.height >= 100;
    });
    if (qrContainer) {
        const r = qrContainer.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
    }

    return null;
})()
"""

LOGIN_PREP_SCRIPT = """
(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const acceptBtn = btns.find(b => b.textContent && (b.textContent.includes('Accept') || b.textContent.includes('Akzeptieren') || b.textContent.includes('Allow')));
    if (acceptBtn) { acceptBtn.click(); }

    const phoneInput = document.querySelector('input.phone-input__input, input[type="tel"], input[name="username"], input[autocomplete="tel-national"]');
    const pinInput = document.querySelector('input[type="password"], input[autocomplete="current-password"]');
    return {
        hasPhone: !!(phoneInput && phoneInput.offsetWidth > 0),
        hasPin: !!(pinInput && pinInput.offsetWidth > 0)
    };
})()
"""

PHONE_PREP_SCRIPT = """
(() => {
    const inp = document.querySelector('input.phone-input__input, input[type="tel"], input[name="username"], input[autocomplete="tel-national"]');
    if (!inp || inp.offsetWidth === 0) return { ok: false, reason: 'phone_input_not_found' };
    inp.focus();
    inp.value = '';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const r = inp.getBoundingClientRect();
    return { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 };
})()
"""

PHONE_SELECT_SCRIPT = """
(() => {
    const inp = document.querySelector('input.phone-input__input, input[type="tel"], input[name="username"]');
    if (inp) { inp.focus(); inp.select(); }
})()
"""

PIN_CHECK_SCRIPT = """
(() => {
    const pin = document.querySelector('input[type="password"], input[autocomplete="current-password"]');
    if (pin && pin.offsetWidth > 0) return { pinVisible: true };
    const btn = document.querySelector('button.loginIconButton[type="submit"], form button[type="submit"]');
    if (btn && btn.offsetWidth > 0) {
        const r = btn.getBoundingClientRect();
        return { pinVisible: false, btnX: r.left + r.width / 2, btnY: r.top + r.height / 2, disabled: btn.disabled };
    }
    return { pinVisible: false };
})()
"""

PIN_PREP_SCRIPT = """
(() => {
    const pin = document.querySelector('input[type="password"], input[autocomplete="current-password"]');
    if (!pin || pin.offsetWidth === 0) return { ok: false };
    pin.focus();
    pin.value = '';
    pin.dispatchEvent(new Event('input', { bubbles: true }));
    const r = pin.getBoundingClientRect();
    return { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 };
})()
"""

LOGIN_ERROR_SCRIPT = """
(() => {
    const err = document.querySelector('.loginErrorMessage, [role="alert"], .phone-input__error');
    return err ? err.textContent.trim() : null;
})()
"""

SUBMIT_BTN_SCRIPT = """
(() => {
    const btn = document.querySelector('button.loginIconButton[type="submit"], form button[type="submit"]');
    if (btn && btn.offsetWidth > 0 && !btn.disabled) {
        const r = btn.getBoundingClientRect();
        return { canClick: true, x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { canClick: false };
})()
"""

POST_LOGIN_STATE_SCRIPT = """
(() => {
    const errEl = document.querySelector('.loginErrorMessage, [role="alert"], [data-testid="error-message"]');
    const errText = (errEl && errEl.offsetWidth > 0 && errEl.textContent) ? errEl.textContent.trim() : null;
    const confirmApp = !!document.querySelector('.confirmInAppForm, .countdownRing');
    const otpForm = !!document.querySelector('.otpForm, input#sms-code-input');
    const totpForm = !!document.querySelector('.authenticatorForm, input#totp-input');
    const bodyTxt = document.body.innerText || '';
    return {
        error: errText,
        confirmInApp: confirmApp,
        otpForm: otpForm,
        totpForm: totpForm,
        bodySnippet: bodyTxt.substring(0, 400)
    };
})()
"""

CODE_PREP_SCRIPT = """
(() => {
    const inp = document.querySelector('input#sms-code-input, input#totp-input, .otpForm input, .authenticatorForm input, input[autocomplete="one-time-code"]');
    if (!inp || inp.offsetWidth === 0) return { ok: false };
    inp.focus();
    inp.value = '';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const r = inp.getBoundingClientRect();
    return { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 };
})()
"""

CODE_SUBMIT_BTN_SCRIPT = """
(() => {
    const btn = document.querySelector('button.loginIconButton[type="submit"], form button[type="submit"]');
    if (btn && btn.offsetWidth > 0 && !btn.disabled) {
        const r = btn.getBoundingClientRect();
        return { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { ok: false };
})()
"""


def parse_phone_area_code(clean_phone: str) -> tuple[str, str]:
    """Split an international phone number into (area_code, national_number)."""
    for prefix in AREA_CODE_PREFIXES:
        if clean_phone.startswith(prefix):
            return prefix, clean_phone[len(prefix) :].lstrip("0")
    if clean_phone.startswith("+"):
        return "+49", clean_phone[3:].lstrip("0")
    return "+49", clean_phone
