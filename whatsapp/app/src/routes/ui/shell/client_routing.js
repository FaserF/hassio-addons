    const navItems = document.querySelectorAll('.nav-item');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const pageTitle = document.getElementById('page-title');

    navItems.forEach(item => {
        if (item.getAttribute('data-tab')) {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = item.getAttribute('data-tab');
                switchTab(tab);
            });
        }
    });

    const validTabs = ['dashboard', 'logs', 'chats', 'moderation', 'telegram'];

    function parseUrlState() {
        const rawHash = (window.location.hash || '').replace(/^#/, '').trim();
        let tabPart = rawHash;
        let queryPart = '';

        if (rawHash.includes('?')) {
            const parts = rawHash.split('?');
            tabPart = parts[0];
            queryPart = parts.slice(1).join('?');
        } else if (rawHash.includes('/')) {
            const parts = rawHash.split('/');
            tabPart = parts[0];
            queryPart = 'jid=' + encodeURIComponent(parts.slice(1).join('/'));
        }

        tabPart = tabPart.toLowerCase();
        let tab = validTabs.includes(tabPart) ? tabPart : null;

        try {
            const urlParams = new URLSearchParams(window.location.search);
            const queryTab = (urlParams.get('tab') || '').toLowerCase().trim();
            if (validTabs.includes(queryTab)) tab = queryTab;
        } catch (e) {}

        const params = {};
        if (queryPart) {
            try {
                const sp = new URLSearchParams(queryPart);
                for (const [k, v] of sp.entries()) {
                    params[k] = v;
                }
            } catch (e) {}
        }
        try {
            const urlParams = new URLSearchParams(window.location.search);
            for (const [k, v] of urlParams.entries()) {
                if (k !== 'tab' && !params[k]) params[k] = v;
            }
        } catch (e) {}

        return { tab, params };
    }

    const initialUrlState = parseUrlState();
    window.initialUrlState = initialUrlState;

    function getTabFromUrl() {
        const st = parseUrlState();
        return st.tab || null;
    }

    function updateUrlState(tabId, paramsObj = {}) {
        const queryParts = [];
        for (const [k, v] of Object.entries(paramsObj)) {
            if (v) queryParts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
        }
        const queryString = queryParts.length > 0 ? '?' + queryParts.join('&') : '';
        const newHash = '#' + tabId + queryString;

        try {
            if (decodeURIComponent(window.location.hash || '') === decodeURIComponent(newHash)) return;
        } catch (e) {
            if (window.location.hash === newHash) return;
        }

        if (window.history && typeof window.history.replaceState === 'function') {
            try {
                window.history.replaceState(null, '', newHash);
            } catch (e) {}
        }
    }
    window.updateUrlState = updateUrlState;
    window.parseUrlState = parseUrlState;

    var _isSwitchingTab = false;
    function _doSwitchTab(tabId, updateHistory = true) {
        if (_isSwitchingTab) return;
        _isSwitchingTab = true;
        try {
            if (!validTabs.includes(tabId)) tabId = 'dashboard';

            navItems.forEach(nav => nav.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            const activeNav = document.querySelector('.nav-item[data-tab="' + tabId + '"]');
            const activePanel = document.getElementById('tab-' + tabId);
            
            if (activeNav && activePanel) {
                activeNav.classList.add('active');
                activePanel.classList.add('active');
                if (pageTitle) pageTitle.innerText = tabId.charAt(0).toUpperCase() + tabId.slice(1);
            }

            const contentBody = document.querySelector('.content-body');
            if (contentBody) contentBody.scrollTop = 0;

            if (updateHistory) {
                const currentState = parseUrlState();
                if (currentState.tab !== tabId) {
                    updateUrlState(tabId, {});
                }
            }

            isChatTabActive = (tabId === 'chats');
            document.body.classList.toggle('tab-chats-active', isChatTabActive);
            if (isChatTabActive) {
                loadChats();
            } else if (tabId === 'moderation') {
                loadModerationConfig();
            } else if (tabId === 'telegram') {
                loadTelegramBridgeData();
            } else {
                document.body.classList.remove('chat-open');
            }

            if (typeof window.applyI18nDOM === 'function') {
                window.applyI18nDOM();
            }
        } finally {
            _isSwitchingTab = false;
        }
    }

    function switchTab(tabId) {
        const guardFn = typeof _guardDirty === 'function' ? _guardDirty : null;
        if (guardFn && !guardFn(() => _doSwitchTab(tabId))) return;
        _doSwitchTab(tabId);
    }
    window.switchTab = switchTab;

    window.addEventListener('hashchange', () => {
        const tab = getTabFromUrl();
        if (tab) _doSwitchTab(tab, false);
    });

    const initialTab = getTabFromUrl() || 'dashboard';
    _doSwitchTab(initialTab, true);
