    function showSystemPropertiesModal() {
        const data = window._latestReleaseData || {};
        const modal = document.getElementById('system-properties-modal');
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val || 'N/A';
        };
        setVal('sys-modal-addon', data.addonVersion);
        setVal('sys-modal-int', data.integrationVersion);
        const baileysChannelSuffix =
            data.baileysChannel && data.baileysChannel !== 'unknown'
                ? ' (' + data.baileysChannel + ')'
                : '';
        setVal('sys-modal-baileys', (data.baileysVersion || 'N/A') + baileysChannelSuffix);
        setVal('sys-modal-node', data.nodeVersion);
        setVal('sys-modal-express', data.expressVersion);
        setVal('sys-modal-alpine', data.alpineVersion);

        if (modal) modal.classList.add('show');
    }
    function closeSystemPropertiesModal() {
        const modal = document.getElementById('system-properties-modal');
        if (modal) modal.classList.remove('show');
    }
    window.showSystemPropertiesModal = showSystemPropertiesModal;
    window.closeSystemPropertiesModal = closeSystemPropertiesModal;

    function toggleSidebar(e) {
        if (e) {
            try {
                if (typeof e.preventDefault === 'function') e.preventDefault();
                if (typeof e.stopPropagation === 'function') e.stopPropagation();
            } catch (err) {}
        }
        var sb = document.querySelector('.sidebar');
        if (!sb) return;
        var isMobile = window.innerWidth <= 768;
        var isCollapsed = sb.classList.toggle('collapsed');
        if (isCollapsed && !isMobile) {
            sb.style.setProperty('width', '72px', 'important');
            sb.style.setProperty('min-width', '72px', 'important');
            sb.style.setProperty('max-width', '72px', 'important');
        } else {
            sb.style.removeProperty('width');
            sb.style.removeProperty('min-width');
            sb.style.removeProperty('max-width');
        }
        try {
            if (!isMobile) localStorage.setItem('sidebarCollapsed', isCollapsed ? '1' : '0');
        } catch (err) {}
    }
    window.toggleSidebar = toggleSidebar;

    document.addEventListener('click', function (e) {
        var target = e.target;
        if (target && target.classList && (target.classList.contains('modal-overlay') || target.classList.contains('modal'))) {
            if (target.id === 'confirm-modal' && typeof closeConfirm === 'function') {
                closeConfirm(false);
            } else if (target.id === 'tg-mapping-modal' && typeof closeTelegramMappingModal === 'function') {
                closeTelegramMappingModal();
            } else if (target.id === 'tg-bot-modal' && typeof closeTelegramBotModal === 'function') {
                closeTelegramBotModal();
            } else if (typeof target.style === 'object' && target.style.display && target.style.display !== 'none') {
                target.style.display = 'none';
            } else {
                target.classList.remove('show');
            }
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
            // 1. Close open modals / overlays
            var openModals = document.querySelectorAll('.modal-overlay.show, .modal-overlay[style*="display: block"], .modal-overlay[style*="display: flex"], .modal.show, .modal[style*="display: flex"], .modal[style*="display: block"]');
            var handledModal = false;
            openModals.forEach(function (m) {
                handledModal = true;
                if (m.id === 'confirm-modal' && typeof closeConfirm === 'function') {
                    closeConfirm(false);
                } else if (m.id === 'tg-mapping-modal' && typeof closeTelegramMappingModal === 'function') {
                    closeTelegramMappingModal();
                } else if (m.id === 'tg-bot-modal' && typeof closeTelegramBotModal === 'function') {
                    closeTelegramBotModal();
                } else if (m.id === 'system-properties-modal' && typeof closeSystemPropertiesModal === 'function') {
                    closeSystemPropertiesModal();
                } else if (m.id === 'update-modal' && typeof closeUpdateModal === 'function') {
                    closeUpdateModal();
                } else if (typeof m.style === 'object' && m.style.display && m.style.display !== 'none') {
                    m.style.display = 'none';
                } else {
                    m.classList.remove('show');
                }
            });
            if (handledModal) return;

            // 2. Close drawers (e.g. Chat Info Drawer)
            var infoDrawer = document.getElementById('chat-info-drawer');
            if (infoDrawer && infoDrawer.style.display !== 'none') {
                if (typeof closeChatInfoDrawer === 'function') closeChatInfoDrawer();
                else infoDrawer.style.display = 'none';
                return;
            }

            // 3. Close active Emoji picker or context menus
            var emojiPicker = document.getElementById('emoji-picker');
            if (emojiPicker && emojiPicker.style.display !== 'none') {
                emojiPicker.style.display = 'none';
                return;
            }

            // 4. Close In-Chat Search Bar
            var inChatSearch = document.getElementById('chat-search-bar');
            if (inChatSearch && inChatSearch.style.display !== 'none') {
                if (typeof closeChatSearch === 'function') closeChatSearch();
                else inChatSearch.style.display = 'none';
                return;
            }

            // 5. Cancel Reply Preview Bar in Chat
            var replyBar = document.getElementById('reply-preview-bar');
            if (replyBar && replyBar.style.display !== 'none') {
                if (typeof cancelReply === 'function') cancelReply();
                else replyBar.style.display = 'none';
                return;
            }

            // 6. On Mobile: If inside active chat thread view, ESC goes back to chat list
            if (document.body.classList.contains('chat-open')) {
                if (typeof goBackToChatList === 'function') {
                    goBackToChatList(e);
                } else {
                    document.body.classList.remove('chat-open');
                }
            }
        }
    });

    // Restore sidebar state from last visit (default: expanded on desktop)
    var sidebar = document.querySelector('.sidebar');
    try {
        if (sidebar && window.innerWidth > 768 && localStorage.getItem('sidebarCollapsed') === '1') {
            sidebar.classList.add('collapsed');
            sidebar.style.setProperty('width', '72px', 'important');
            sidebar.style.setProperty('min-width', '72px', 'important');
            sidebar.style.setProperty('max-width', '72px', 'important');
        }
    } catch (e) {}

    function updateRawLogsLink() {
        const rawLogsLink = document.getElementById('raw-logs-link');
        if (rawLogsLink) {
            const cleanBase = basePath.endsWith('/') ? basePath : basePath + '/';
            rawLogsLink.href = cleanBase + 'logs?session_id=' + encodeURIComponent(currentSession);
        }
    }
    window.updateRawLogsLink = updateRawLogsLink;

    const diagBasepath = document.getElementById('diag-basepath');
    const diagPathname = document.getElementById('diag-pathname');
    if (diagBasepath) diagBasepath.textContent = basePath;
    if (diagPathname) diagPathname.textContent = window.location.pathname;
    updateRawLogsLink();

    // Check initial active tab and trigger instant load if on chats tab
    const initialNav = document.querySelector('.nav-item.active');
    if (initialNav && initialNav.getAttribute('data-tab') === 'chats') {
        isChatTabActive = true;
        loadChats();
    }

    // PWA Service Worker Registration & Install Prompt Handler
    let deferredPwaPrompt = null;

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('ui-assets/sw.js')
                .then((reg) => {
                    console.log('✅ Service Worker registered successfully:', reg.scope);
                })
                .catch((err) => {
                    console.debug('⚠️ Service Worker registration note:', err);
                });
        });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent default mini-infobar on mobile so our header button is ready
        e.preventDefault();
        deferredPwaPrompt = e;
        const installBtn = document.getElementById('pwa-install-btn');
        if (installBtn) {
            installBtn.style.display = 'inline-flex';
        }
        console.log('📲 Native PWA install prompt ready');
    });

    window.addEventListener('appinstalled', () => {
        deferredPwaPrompt = null;
        const installBtn = document.getElementById('pwa-install-btn');
        if (installBtn) installBtn.style.display = 'none';
        if (typeof showToast === 'function') {
            showToast(window.t ? window.t('pwa.installed_success') : 'WhatsApp Gateway installed successfully! 🎉', 'success');
        }
        console.log('🎉 PWA application was successfully installed');
    });

    async function triggerPwaInstall() {
        if (!deferredPwaPrompt) {
            if (typeof showToast === 'function') {
                showToast(window.t ? window.t('pwa.already_installed') : 'PWA is already installed or managed by your browser.', 'info');
            }
            return;
        }
        // Directly display the native OS / Browser installation modal dialog
        deferredPwaPrompt.prompt();
        const choiceResult = await deferredPwaPrompt.userChoice;
        if (choiceResult && choiceResult.outcome === 'accepted') {
            const installBtn = document.getElementById('pwa-install-btn');
            if (installBtn) installBtn.style.display = 'none';
        }
        deferredPwaPrompt = null;
    }
    window.triggerPwaInstall = triggerPwaInstall;

    updateDashboard();
    setInterval(updateDashboard, 10000);
    setInterval(() => {
        if (typeof loadLogs === 'function') loadLogs();
    }, 5000);
    setInterval(() => {
        if (isChatTabActive) {
            loadChats();
            if (activeChatJid) {
                loadChatMessages(activeChatJid);
            }
        }
    }, 8000);
