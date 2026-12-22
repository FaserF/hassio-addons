/**
 * Moderation subtabs: Gemini AI/STT/translation, commands, and import/export.
 * @returns {string} HTML fragment.
 */
export default () => `
                    <!-- AI / GEMINI -->
                    <div id="mod-subpanel-ai" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-info"><i class="fas fa-brain"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.ai_title">Gemini AI Assistant &amp; Translation</div><div class="mod-feature-desc" data-i18n="moderation.ai_desc">Configure Gemini API Key, FAQ auto-responder, toxicity moderation, and language translation.</div></div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.ai_provider_label">AI Provider:</label>
                            <select id="mod-ai-provider" class="mod-select mod-select-sm" onchange="onAiProviderChange(this.value)">
                                <option value="gemini" data-i18n="moderation.ai_prov_gemini">✨ Google Gemini AI (Default)</option>
                                <option value="openai" data-i18n="moderation.ai_prov_openai">🤖 OpenAI (GPT-4o-mini / Whisper)</option>
                            </select>
                        </div>
                        <div class="mod-field-group" style="margin-bottom:12px;">
                            <label class="mod-field-label" id="mod-ai-key-label" data-i18n="moderation.ai_key_label">AI Provider API Key (Global)</label>
                            <input type="password" id="mod-ai-api-key" class="mod-input" placeholder="AIzaSy... / sk-proj-..." data-i18n-placeholder="moderation.ai_api_key_ph" style="max-width:400px;">
                            <p class="mod-field-desc" style="margin-top:4px;" id="mod-ai-key-hint" data-i18n="moderation.ai_key_hint">Get your free API key from Google AI Studio (aip.google.dev) or OpenAI Platform (platform.openai.com).</p>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:10px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-ai-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_ai">Enable Gemini AI assistance for this group</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:10px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-ai-faq-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_ai_faq">Auto-reply to group FAQs</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-ai-sentiment-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_ai_sentiment">Automated Toxicity &amp; Sentiment Moderation</span>
                        </div>
                        <div class="mod-field-group" style="margin-bottom:16px;">
                            <label class="mod-field-label" data-i18n="moderation.ai_prompt_label">AI System Persona Prompt</label>
                            <textarea id="mod-ai-prompt" class="mod-textarea" style="height:80px;" placeholder="You are an intelligent, friendly, and professional WhatsApp Group Moderator AI..." data-i18n-placeholder="moderation.ai_prompt_ph"></textarea>
                        </div>
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-primary"><i class="fas fa-microphone"></i></div>
                            <div>
                                <div class="mod-feature-title" data-i18n="moderation.stt_settings_title">Speech-to-Text (STT) Voice Note Transcriber</div>
                                <div class="mod-feature-desc" data-i18n="moderation.stt_settings_desc">Automatically convert audio messages & voice notes into readable text.</div>
                            </div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-stt-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_stt">Enable Speech-to-Text (STT) for incoming voice messages</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-stt-private-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_stt_private">Enable Speech-to-Text in private 1:1 chats with bot (Default: Off)</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.stt_engine_label">STT Engine:</label>
                            <select id="mod-stt-engine" class="mod-select mod-select-sm" onchange="if(window.updateSttEngineNotice) updateSttEngineNotice(); if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                <option value="aegisbot" data-i18n="moderation.stt_engine_aegisbot">🛡️ AegisBot Server (Local / Self-hosted Whisper, Zero Cloud Cost)</option>
                                <option value="gemini" data-i18n="moderation.stt_engine_gemini">✨ Gemini 1.5 Multimodal Audio (Requires API Key, Default)</option>
                                <option value="openai" data-i18n="moderation.stt_engine_openai">🤖 OpenAI Whisper API (Requires API Key)</option>
                            </select>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.stt_lang_label">Audio Language:</label>
                            <select id="mod-stt-lang" class="mod-select mod-select-sm">
                                <option value="auto" data-i18n="moderation.stt_lang_auto">🌐 Auto-Detect (Universal, Default)</option>
                                <option value="de" data-i18n="moderation.lang_de">🇩🇪 German (Deutsch)</option>
                                <option value="en" data-i18n="moderation.lang_en">🇬🇧 English</option>
                                <option value="es" data-i18n="moderation.lang_es">🇪🇸 Spanish (Español)</option>
                                <option value="fr" data-i18n="moderation.lang_fr">🇫🇷 French (Français)</option>
                                <option value="it" data-i18n="moderation.lang_it">🇮🇹 Italian (Italiano)</option>
                                <option value="nl" data-i18n="moderation.lang_nl">🇳🇱 Dutch (Nederlands)</option>
                                <option value="pl" data-i18n="moderation.lang_pl">🇵🇱 Polish (Polski)</option>
                                <option value="tr" data-i18n="moderation.lang_tr">🇹🇷 Turkish (Türkçe)</option>
                                <option value="ru" data-i18n="moderation.lang_ru">🇷🇺 Russian (Русский)</option>
                                <option value="uk" data-i18n="moderation.lang_uk">🇺🇦 Ukrainian (Українська)</option>
                                <option value="ar" data-i18n="moderation.lang_ar">🇸🇦 Arabic (العربية)</option>
                            </select>
                        </div>
                        <div id="mod-stt-aegisbot-config" class="mod-field-group" style="margin-bottom:12px; padding:10px; background:rgba(0,0,0,0.15); border-radius:6px; border:1px solid rgba(255,255,255,0.1);">
                            <div style="margin-bottom:8px;">
                                <label class="mod-field-label" style="font-size:12px; margin-bottom:4px;" data-i18n="moderation.stt_aegisbot_url_label">AegisBot Server URL (Base URL):</label>
                                <input type="text" id="mod-stt-aegisbot-url" class="mod-input mod-input-sm" placeholder="http://192.168.1.100:8000 or http://aegisbot:8000" data-i18n-placeholder="moderation.stt_aegisbot_url_ph" style="width:100%;">
                            </div>
                            <div style="margin-bottom:8px;">
                                <label class="mod-field-label" style="font-size:12px; margin-bottom:4px;" data-i18n="moderation.stt_aegisbot_key_label">AegisBot API Key / Token:</label>
                                <input type="password" id="mod-stt-aegisbot-key" class="mod-input mod-input-sm" placeholder="Enter API Key or Bearer Token..." data-i18n-placeholder="moderation.stt_aegisbot_key_ph" style="width:100%;">
                            </div>
                            <div style="display:flex; align-items:center; gap:8px; margin-top:6px;">
                                <button type="button" id="btn-test-aegisbot" class="btn btn-sm btn-secondary" onclick="if(window.testAegisBotConnection) testAegisBotConnection()" style="font-size:11px; padding:4px 10px;">
                                    <i class="fas fa-network-wired"></i> <span data-i18n="moderation.stt_aegisbot_test_btn">Verbindung & Token testen</span>
                                </button>
                                <span id="aegisbot-test-feedback" style="font-size:11px; display:none;"></span>
                            </div>
                        </div>
                        <!-- STT Diagnostics / Active Provider & Error Info -->
                        <div id="mod-stt-diag-card" class="mod-diag-card" style="margin-bottom:16px;">
                            <div class="mod-diag-header">
                                <div class="mod-diag-title"><i class="fas fa-info-circle"></i> <span data-i18n="moderation.diag_stt_title">Speech-to-Text Status &amp; Engine Info</span></div>
                                <span id="mod-stt-status-badge" class="mod-diag-badge" data-i18n="moderation.status_loading">Loading...</span>
                            </div>
                            <div class="mod-diag-body">
                                <div class="mod-diag-row">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_active_engine">Active Engine:</span>
                                    <span id="mod-stt-active-engine" class="mod-diag-val font-bold">...</span>
                                </div>
                                <div class="mod-diag-row">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_reason_label">Selection Reason:</span>
                                    <span id="mod-stt-reason" class="mod-diag-val">...</span>
                                </div>
                                <div class="mod-diag-row" id="mod-stt-last-activity-row" style="display:none;">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_last_activity">Last Activity:</span>
                                    <span id="mod-stt-last-activity" class="mod-diag-val">...</span>
                                </div>
                                <div id="mod-stt-errors-container" class="mod-diag-errors" style="display:none;">
                                    <div class="mod-diag-errors-title"><i class="fas fa-exclamation-triangle"></i> <span data-i18n="moderation.diag_recent_errors">Recent Errors &amp; Warnings:</span></div>
                                    <div id="mod-stt-errors-list" class="mod-diag-errors-list"></div>
                                </div>
                            </div>
                        </div>
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-primary"><i class="fas fa-language"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.trans_settings_title">Translation Settings</div></div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-trans-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_trans">Enable Language Translation for this group</span>
                        </div>
                        <div class="mod-inline-controls" style="flex-wrap:wrap; gap:12px;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.target_lang_label">Target Language:</label>
                                <select id="mod-trans-target-lang" class="mod-select mod-select-sm"><option value="en" data-i18n="moderation.lang_en_opt">English</option><option value="de" data-i18n="moderation.lang_de_opt">German</option><option value="es" data-i18n="moderation.lang_es_opt">Spanish</option><option value="fr" data-i18n="moderation.lang_fr_opt">French</option><option value="it" data-i18n="moderation.lang_it_opt">Italian</option></select>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.trans_mode_label">Translation Mode:</label>
                                <select id="mod-trans-mode" class="mod-select mod-select-sm">
                                    <option value="manual" data-i18n="moderation.trans_mode_manual">Manual (via !translate command)</option>
                                    <option value="auto" data-i18n="moderation.trans_mode_auto">Auto (Translate all incoming messages)</option>
                                </select>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.trans_provider_label">Translation Engine:</label>
                                <select id="mod-trans-provider" class="mod-select mod-select-sm" onchange="if(window.onTranslationProviderChange) onTranslationProviderChange(); if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                    <option value="auto" data-i18n="moderation.trans_prov_auto">⚡ Gateway Auto-Failover (Google → Lingva → MyMemory)</option>
                                    <option value="custom" data-i18n="moderation.trans_prov_custom">⚡ Eigene Prioritäts-Kette (Reihenfolge frei wählbar)</option>
                                    <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal / Self-hosted)</option>
                                    <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                    <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                    <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                    <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI Model (Requires API Key)</option>
                                </select>
                            </div>
                        </div>
                        <!-- Translation Engine Priority Chain Customizer -->
                        <div id="mod-trans-priority-container" class="mod-field-group" style="margin-top:12px; margin-bottom:12px; padding:10px; background:rgba(0,0,0,0.15); border-radius:6px; border:1px solid rgba(255,255,255,0.1); display:none;">
                            <div style="font-size:12px; font-weight:600; margin-bottom:8px;" data-i18n="moderation.trans_prio_title">Übersetzungs-Engine Prioritätsreihenfolge &amp; Fallback-Kette:</div>
                            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:8px;">
                                <div>
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:3px;" data-i18n="moderation.trans_prio_1">Priorität 1 (Primär):</label>
                                    <select id="mod-trans-prio-1" class="mod-select mod-select-sm" style="width:100%;" onchange="if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                        <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal)</option>
                                        <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                        <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                        <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                        <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:3px;" data-i18n="moderation.trans_prio_2">Priorität 2 (1. Fallback):</label>
                                    <select id="mod-trans-prio-2" class="mod-select mod-select-sm" style="width:100%;" onchange="if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                        <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                        <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal)</option>
                                        <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                        <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                        <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI</option>
                                        <option value="" data-i18n="moderation.trans_prio_none">-- Deaktiviert --</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:3px;" data-i18n="moderation.trans_prio_3">Priorität 3 (2. Fallback):</label>
                                    <select id="mod-trans-prio-3" class="mod-select mod-select-sm" style="width:100%;" onchange="if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                        <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                        <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal)</option>
                                        <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                        <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                        <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI</option>
                                        <option value="" data-i18n="moderation.trans_prio_none">-- Deaktiviert --</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:3px;" data-i18n="moderation.trans_prio_4">Priorität 4 (3. Fallback):</label>
                                    <select id="mod-trans-prio-4" class="mod-select mod-select-sm" style="width:100%;" onchange="if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                        <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                        <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal)</option>
                                        <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                        <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                        <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI</option>
                                        <option value="" data-i18n="moderation.trans_prio_none">-- Deaktiviert --</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:3px;" data-i18n="moderation.trans_prio_5">Priorität 5 (4. Fallback):</label>
                                    <select id="mod-trans-prio-5" class="mod-select mod-select-sm" style="width:100%;" onchange="if(window.refreshModerationDiagnostics) refreshModerationDiagnostics()">
                                        <option value="ai" data-i18n="moderation.trans_prov_ai">🧠 Gemini / OpenAI</option>
                                        <option value="aegisbot" data-i18n="moderation.trans_prov_aegisbot">🛡️ AegisBot Server (Lokal)</option>
                                        <option value="google" data-i18n="moderation.trans_prov_google">🌐 Google Translate</option>
                                        <option value="lingva" data-i18n="moderation.trans_prov_lingva">🛡️ Lingva Translate</option>
                                        <option value="mymemory" data-i18n="moderation.trans_prov_mymemory">💾 MyMemory</option>
                                        <option value="" data-i18n="moderation.trans_prio_none">-- Deaktiviert --</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <!-- Translation Diagnostics / Active Provider & Failover Info -->
                        <div id="mod-trans-diag-card" class="mod-diag-card" style="margin-top:14px; margin-bottom:8px;">
                            <div class="mod-diag-header">
                                <div class="mod-diag-title"><i class="fas fa-info-circle"></i> <span data-i18n="moderation.diag_trans_title">Translation Engine Status &amp; Failover Info</span></div>
                                <span id="mod-trans-status-badge" class="mod-diag-badge" data-i18n="moderation.status_loading">Loading...</span>
                            </div>
                            <div class="mod-diag-body">
                                <div class="mod-diag-row">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_active_provider">Active Provider:</span>
                                    <span id="mod-trans-active-provider" class="mod-diag-val font-bold">...</span>
                                </div>
                                <div class="mod-diag-row">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_reason_label">Selection Reason:</span>
                                    <span id="mod-trans-reason" class="mod-diag-val">...</span>
                                </div>
                                <div class="mod-diag-row">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_provider_health">Provider Health:</span>
                                    <div id="mod-trans-providers-health" class="mod-diag-health-chips"></div>
                                </div>
                                <div class="mod-diag-row" id="mod-trans-last-activity-row" style="display:none;">
                                    <span class="mod-diag-label" data-i18n="moderation.diag_last_activity">Last Activity:</span>
                                    <span id="mod-trans-last-activity" class="mod-diag-val">...</span>
                                </div>
                                <div id="mod-trans-errors-container" class="mod-diag-errors" style="display:none;">
                                    <div class="mod-diag-errors-title"><i class="fas fa-exclamation-triangle"></i> <span data-i18n="moderation.diag_recent_errors">Recent Errors &amp; Warnings:</span></div>
                                    <div id="mod-trans-errors-list" class="mod-diag-errors-list"></div>
                                </div>
                            </div>
                        </div>
                        <div class="mod-actions" style="margin-top:16px;"><button class="btn btn-primary btn-sm" onclick="saveGroupAiConfig()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_ai_settings">Save AI &amp; Translation Settings</span></button></div>
                    </div>
                    <!-- COMMANDS -->
                    <div id="mod-subpanel-commands" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap" style="background:linear-gradient(135deg,rgba(0,168,132,0.2),rgba(52,152,219,0.2));color:var(--primary);"><i class="fas fa-terminal"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.cmds_title">Bot Commands &amp; Custom Mappings</div><div class="mod-feature-desc" data-i18n="moderation.cmds_desc">Allow members and admins to interact with the bot via group commands and custom mapped shortcuts.</div></div>
                        </div>
                        <div class="mod-option-row" style="margin-bottom:10px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-cmds-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_cmds">Enable group commands (!help, !warn, !ban, etc.)</span>
                        </div>
                        <div class="mod-option-row" style="margin-bottom:10px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-cmds-multi-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_multi_cmds">Process multiple commands in a single message (default: execute 1st command only)</span>
                        </div>
                        <div class="mod-option-row" style="margin-bottom:10px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-cmds-prefixless-private-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_prefixless_private_cmds">Allow bare commands in private 1:1 chats without prefix (e.g. help, ping)</span>
                        </div>
                        <div class="mod-field-group" style="max-width:200px; margin-bottom:12px;">
                            <label class="mod-field-label" data-i18n="moderation.cmd_prefix">Command Prefix</label>
                            <input type="text" id="mod-cmds-prefix" class="mod-input" value="!" maxlength="3">
                        </div>
                        <div class="mod-field-group" style="max-width:300px; margin-bottom:16px;">
                            <label class="mod-field-label" data-i18n="moderation.mute_action">Mute Action (WhatsApp API Limit)</label>
                            <select id="mod-cmds-mute-action" class="mod-select mod-select-sm">
                                <option value="delete" data-i18n="moderation.mute_action_delete">Delete user's messages</option>
                            </select>
                            <p style="font-size:11px; color:var(--text-muted); margin-top:4px;" data-i18n="moderation.mute_action_hint">WhatsApp does not support user-specific mutes. This defines how mutes are enforced.</p>
                        </div>

                        <!-- Default Built-in Commands Toggles -->
                        <div class="mod-field-group" style="margin-top:20px; margin-bottom:20px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                                <label class="mod-field-label" style="margin:0;"><i class="fas fa-toggle-on"></i> <span data-i18n="moderation.builtin_cmds_label">Enable/Disable Built-in Commands</span></label>
                                <div style="display:flex; gap:6px;">
                                    <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:11px;" onclick="toggleAllDefaultCommands(true)" data-i18n="common.select_all">Enable All</button>
                                    <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:11px;" onclick="toggleAllDefaultCommands(false)" data-i18n="common.select_none">Disable All</button>
                                </div>
                            </div>
                            <p class="mod-field-desc" data-i18n="moderation.builtin_cmds_desc">Control which built-in commands are permitted in this group. When a disabled command is triggered, the bot will notify members that the command is disabled.</p>
                            <div style="position:relative; margin-bottom:8px; margin-top:10px;">
                                <i class="fas fa-search" style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:var(--text-muted); font-size:12px; pointer-events:none;"></i>
                                <input type="text" id="mod-default-cmds-search" class="mod-input" placeholder="Search commands…" data-i18n-placeholder="moderation.search_cmds_ph" oninput="filterDefaultCommands(this.value)" style="padding-left:30px; font-size:12px; width:100%; box-sizing:border-box;">
                            </div>
                            <div id="mod-default-cmds-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:8px; padding:8px; border:1px solid var(--border-color); border-radius:6px; background:rgba(0,0,0,0.1);"></div>
                        </div>

                        <!-- Custom Mapped Commands -->
                        <div class="mod-field-group" style="margin-top:20px; margin-bottom:20px;">
                            <label class="mod-field-label"><i class="fas fa-terminal"></i> <span data-i18n="moderation.custom_cmds_title">Custom Group Commands &amp; Mappings</span></label>
                            <p class="mod-field-desc" data-i18n="moderation.custom_cmds_desc">Create custom commands (e.g. <code>!wifi</code>, <code>!faq</code>) with three handler types:
                                <strong>Auto Reply</strong> &mdash; bot sends an instant text response;
                                <strong>HA / Webhook</strong> &mdash; forwarded to Home Assistant or Webhook;
                                <strong>Alias</strong> &mdash; executes another existing command.
                            </p>
                            <div id="mod-custom-cmds-list" style="margin-bottom:12px;"></div>
                            <div class="mod-add-row" style="display:flex; gap:8px; align-items:flex-start; flex-wrap:wrap; padding:12px; background:var(--card-bg); border:1px solid var(--border-color); border-radius:8px;">
                                <div style="display:flex; flex-direction:column; gap:4px;">
                                    <label style="font-size:11px; color:var(--text-muted);" data-i18n="moderation.cmd_name">Command name</label>
                                    <input type="text" id="mod-cmd-name" class="mod-input" style="max-width:140px;" placeholder="e.g. wifi" data-i18n-placeholder="moderation.cmd_name_ph" onkeydown="if(event.key==='Enter'){event.preventDefault();addCustomCommandRule();}">
                                </div>
                                <div style="display:flex; flex-direction:column; gap:4px;">
                                    <label style="font-size:11px; color:var(--text-muted);" data-i18n="moderation.handler_type">Handler type</label>
                                    <select id="mod-cmd-type" class="mod-select mod-select-sm" onchange="onCustomCmdTypeChange()" style="min-width:150px;">
                                        <option value="auto_reply" data-i18n="moderation.type_auto_reply">🤖 A: Auto Reply</option>
                                        <option value="webhook" data-i18n="moderation.type_webhook">🏠 B: HA / Webhook</option>
                                        <option value="alias" data-i18n="moderation.type_alias">🔗 C: Alias of Command</option>
                                    </select>
                                </div>
                                <div id="mod-cmd-response-wrap" style="display:flex; flex-direction:column; gap:4px; flex:1; min-width:180px;">
                                    <label style="font-size:11px; color:var(--text-muted);" data-i18n="moderation.response_text">Response text</label>
                                    <input type="text" id="mod-cmd-response" class="mod-input mod-input-flex" placeholder="e.g. SSID: GuestWifi | Pass: 12345" data-i18n-placeholder="moderation.response_text_ph" onkeydown="if(event.key==='Enter'){event.preventDefault();addCustomCommandRule();}">
                                </div>
                                <div id="mod-cmd-alias-wrap" style="display:none; flex-direction:column; gap:4px; min-width:160px;">
                                    <label style="font-size:11px; color:var(--text-muted);" data-i18n="moderation.target_cmd">Target command</label>
                                    <select id="mod-cmd-alias-target" class="mod-select mod-select-sm">
                                        <option value="" data-i18n="moderation.select_target">— select target —</option>
                                    </select>
                                </div>
                                <div style="display:flex; flex-direction:column; gap:4px; min-width:160px;">
                                    <label style="font-size:11px; color:var(--text-muted);" data-i18n="moderation.help_desc">Help description (optional)</label>
                                    <input type="text" id="mod-cmd-description" class="mod-input" style="min-width:160px;" placeholder="Shown in !help" data-i18n-placeholder="moderation.help_desc_ph" onkeydown="if(event.key==='Enter'){event.preventDefault();addCustomCommandRule();}">
                                </div>
                                <div style="display:flex; flex-direction:column; gap:4px; justify-content:flex-end;">
                                    <label style="font-size:11px; color:transparent;">.</label>
                                    <label style="display:inline-flex; align-items:center; gap:4px; font-size:12px; white-space:nowrap; cursor:pointer; padding:6px 8px; background:var(--bg); border:1px solid var(--border-color); border-radius:6px;">
                                        <input type="checkbox" id="mod-cmd-admin-only"> <span data-i18n="moderation.admin_only">Admin Only</span>
                                    </label>
                                </div>
                                <div style="display:flex; flex-direction:column; gap:4px; justify-content:flex-end;">
                                    <label style="font-size:11px; color:transparent;">.</label>
                                    <button class="btn btn-secondary btn-sm" onclick="addCustomCommandRule()"><i class="fas fa-plus"></i> <span data-i18n="common.add">Add</span></button>
                                </div>
                            </div>
                        </div>

                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupCommands()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_cmds">Save Commands Config</span></button></div>
                    </div>

                    <!-- IMPORT / EXPORT -->
                    <div id="mod-subpanel-migration" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap" style="background:rgba(100,100,120,0.15);color:var(--text-muted);"><i class="fas fa-file-export"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.migration_title">Import / Export Config</div><div class="mod-feature-desc" data-i18n="moderation.migration_desc">Back up or restore this group's full moderation settings as JSON.</div></div>
                        </div>
                        <div class="mod-actions mod-actions-split" style="margin-bottom:20px;"><button class="btn btn-secondary btn-sm" onclick="exportGroupModerationConfig()"><i class="fas fa-download"></i> <span data-i18n="moderation.export_config">Export Group Config (JSON)</span></button></div>
                        <div class="mod-divider"></div>
                        <div class="mod-field-group">
                            <label class="mod-field-label" data-i18n="moderation.import_config_label">Import JSON Configuration</label>
                            <textarea id="mod-import-text" class="mod-textarea" style="height:100px;" placeholder="Paste moderation JSON configuration here…" data-i18n-placeholder="moderation.import_config_ph"></textarea>
                            <div style="display:flex; align-items:center; gap:12px; margin:12px 0;">
                                <div style="flex:1; height:1px; background:var(--border-color);"></div>
                                <span style="font-size:11px; font-weight:600; color:var(--text-muted); letter-spacing:.5px;" data-i18n="common.or">OR</span>
                                <div style="flex:1; height:1px; background:var(--border-color);"></div>
                            </div>
                            <label class="mod-file-upload-label" for="mod-import-config-file">
                                <i class="fas fa-cloud-upload-alt" style="font-size:18px;"></i>
                                <span id="mod-import-config-filename" data-i18n="moderation.choose_config_json_file">Click to upload or drag &amp; drop a .json file&hellip;</span>
                                <input type="file" id="mod-import-config-file" accept=".json" style="display:none;" onchange="handleModConfigFileUpload(this)">
                            </label>
                        </div>
                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="importGroupModerationConfig()"><i class="fas fa-upload"></i> <span data-i18n="moderation.import_config_btn">Import Config</span></button></div>
                    </div>
`;
