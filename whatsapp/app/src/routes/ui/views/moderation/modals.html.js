/**
 * Moderation modal dialogs.
 * @returns {string} HTML fragment.
 */
export default () => `
                <!-- Global Default Rules Modal -->
                <div id="global-rules-modal" class="modal-overlay" style="display:none;">
                    <div class="modal-card">
                        <div class="modal-header">
                            <h3><i class="fas fa-globe" style="color:var(--primary);"></i> <span data-i18n="moderation.global_default_rules_modal_title">Global Default Rules &amp; Settings</span></h3>
                            <button class="modal-close-btn" onclick="closeGlobalRulesModal()"><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body">
                            <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px; line-height:1.5;" data-i18n="moderation.global_rules_modal_desc">
                                Configure fallback rules for all WhatsApp groups. Groups without custom rules will inherit these global defaults.
                            </p>
                            <div class="mod-field-group">
                                <label class="mod-field-label" data-i18n="moderation.global_rules_label">Global Default Rules</label>
                                <textarea id="mod-global-rules-input-modal" class="mod-textarea" style="height:120px;" placeholder="1. Be respectful to all members.&#10;2. No spam or unauthorized links.&#10;3. Follow group topic." data-i18n-placeholder="moderation.global_rules_ph"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary btn-sm" onclick="closeGlobalRulesModal()" data-i18n="common.cancel">Cancel</button>
                            <button class="btn btn-primary btn-sm" onclick="saveGlobalRulesFromModal()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_global_settings">Save Global Settings</span></button>
                        </div>
                    </div>
                </div>

                <!-- Create Custom Federation Modal -->
                <div id="create-federation-modal" class="modal-overlay">
                    <div class="modal-card">
                        <div class="modal-header">
                            <h3><i class="fas fa-network-wired" style="color:var(--primary);"></i> <span data-i18n="moderation.create_custom_fed_modal_title">Create Custom Federation</span></h3>
                            <button class="modal-close-btn" onclick="closeCreateFederationModal()"><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body">
                            <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px; line-height:1.5;" data-i18n="moderation.create_fed_desc">
                                Create a custom local security federation. Cross-group rules and shared blacklist patterns will apply to all groups connected to this federation.
                            </p>
                            <div class="mod-field-group" style="margin-bottom:12px;">
                                <label class="mod-field-label" data-i18n="moderation.fed_name">Federation Name</label>
                                <input type="text" id="mod-new-fed-name" class="mod-input" placeholder="e.g. Local Security Shield" data-i18n-placeholder="moderation.fed_name_ph">
                            </div>
                            <div class="mod-field-group">
                                <label class="mod-field-label" data-i18n="moderation.fed_desc">Description</label>
                                <input type="text" id="mod-new-fed-desc" class="mod-input" placeholder="e.g. Custom local security federation for internal groups" data-i18n-placeholder="moderation.fed_desc_ph">
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary btn-sm" onclick="closeCreateFederationModal()" data-i18n="common.cancel">Cancel</button>
                            <button class="btn btn-primary btn-sm" onclick="saveNewCustomFederation()"><i class="fas fa-plus"></i> <span data-i18n="moderation.create_fed_btn">Create Federation</span></button>
                        </div>
                    </div>
                </div>

                <!-- Import Custom Federation Modal -->
                <div id="import-federation-modal" class="modal-overlay">
                    <div class="modal-card modal-lg">
                        <div class="modal-header">
                            <h3><i class="fas fa-file-import" style="color:var(--primary);"></i> <span data-i18n="moderation.import_fed_modal_title">Import Security Federation</span></h3>
                            <button class="modal-close-btn" onclick="closeImportFederationModal()"><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body">
                            <p style="font-size:12px; color:var(--text-muted); margin-bottom:20px; line-height:1.5;" data-i18n="moderation.import_fed_desc">
                                Import a federation configuration by entering a remote JSON URL or by uploading a local <code style="background:var(--bg-input); padding:1px 5px; border-radius:4px; font-size:11px;">.json</code> file.
                            </p>

                            <div class="mod-field-group" style="margin-bottom:4px;">
                                <label class="mod-field-label" data-i18n="moderation.import_from_url"><i class="fas fa-link"></i> Option A: Import from URL</label>
                                <input type="text" id="mod-import-fed-url" class="mod-input" placeholder="https://example.com/federation_config.json" data-i18n-placeholder="moderation.import_url_ph">
                            </div>

                            <div style="display:flex; align-items:center; gap:12px; margin:16px 0;">
                                <div style="flex:1; height:1px; background:var(--border-color);"></div>
                                <span style="font-size:11px; font-weight:600; color:var(--text-muted); letter-spacing:.5px;" data-i18n="common.or">OR</span>
                                <div style="flex:1; height:1px; background:var(--border-color);"></div>
                            </div>

                            <div class="mod-field-group">
                                <label class="mod-field-label" data-i18n="moderation.import_from_file"><i class="fas fa-file-upload"></i> Option B: Upload JSON File</label>
                                <label class="mod-file-upload-label" for="mod-import-fed-file">
                                    <i class="fas fa-cloud-upload-alt"></i>
                                    <span id="mod-import-fed-filename" data-i18n="moderation.choose_json_file">Click to choose a .json file&hellip;</span>
                                    <input type="file" id="mod-import-fed-file" accept=".json" style="display:none;" onchange="document.getElementById('mod-import-fed-filename').textContent = this.files[0]?.name || 'Click to choose a .json file\u2026'">
                                </label>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary btn-sm" onclick="closeImportFederationModal()"><i class="fas fa-times"></i> <span data-i18n="common.cancel">Cancel</span></button>
                            <button class="btn btn-primary btn-sm" onclick="submitImportFederation()"><i class="fas fa-upload"></i> <span data-i18n="moderation.import_fed_btn">Import Federation</span></button>
                        </div>
                    </div>
                </div>

                <!-- Test Commands Generator Modal -->
                <div id="test-commands-modal" class="modal-overlay">
                    <div class="modal-card" style="max-width:820px; width:90%; max-height:85vh; display:flex; flex-direction:column; background:var(--bg-card); border-radius:12px; overflow:hidden; border:1px solid var(--border-color);">
                        <div class="modal-header" style="display:flex; justify-content:space-between; align-items:center; padding:16px 20px; border-bottom:1px solid var(--border-color); flex-shrink:0;">
                            <h3 style="display:flex;align-items:center;gap:10px; margin:0; font-size:16px; font-weight:600;">
                                <span style="width:32px;height:32px;border-radius:8px;background:rgba(41,182,246,0.15);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
                                    <i class="fas fa-vial" style="color:var(--info);font-size:14px;"></i>
                                </span>
                                <span data-i18n="moderation.autotest.test_suite_title">Test Suite &amp; Commands Generator 🧪</span>
                            </h3>
                            <button class="modal-close-btn" onclick="closeTestCommandsModal()" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:16px;"><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body" style="padding:20px; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:16px;">
                            <!-- Autonomous Auto-Test Card -->
                            <div class="card" style="background:var(--bg-app); border:1px solid var(--border-color); padding:16px; border-radius:8px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                                    <div style="display:flex; align-items:center; gap:10px;">
                                        <span style="font-weight:600; font-size:14px; color:var(--text-main);" data-i18n="moderation.autotest.engine_title"><i class="fas fa-robot" style="color:var(--primary);"></i> Autonomous Auto-Test Engine</span>
                                        <label class="mod-toggle-switch mod-toggle-sm">
                                            <input type="checkbox" id="mod-autotest-toggle" checked onchange="toggleAutoTestModeUI(this.checked)">
                                            <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
                                        </label>
                                    </div>
                                </div>

                                <div id="mod-autotest-options" style="display:flex; flex-direction:column; gap:12px; width:100%; border-top:1px solid var(--border-color); padding-top:12px;">
                                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                                        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; flex:1;">
                                            <div style="display:flex; align-items:center; gap:8px; background:var(--bg-card); padding:5px 10px; border-radius:6px; border:1px solid var(--border-color); flex-wrap:wrap; flex:1;">
                                                <label style="font-weight:600; white-space:nowrap; color:var(--text-main); font-size:12px;"><i class="fas fa-user-check" style="color:var(--primary);"></i> Target Test Member:</label>
                                                <select id="mod-autotest-member-select" class="mod-select mod-select-sm" style="flex:1; min-width:180px; background:var(--bg-input); padding:4px 8px; border-radius:6px; border:1px solid var(--border-color); font-size:12px;" onchange="onAutoTestMemberSelectChange(this.value)">
                                                    <option value="">Select Group Member (excluding Bot)...</option>
                                                </select>
                                                <input type="text" id="mod-autotest-target-input" class="mod-input" style="width:130px; padding:4px 8px; font-size:12px;" placeholder="@491761234567" oninput="onAutoTestTargetInput(this.value)">
                                            </div>
                                            <label style="display:flex; align-items:center; gap:6px; font-size:12px; cursor:pointer; font-weight:600; white-space:nowrap;">
                                                <input type="checkbox" id="mod-autotest-safe-only" checked>
                                                <span data-i18n="moderation.autotest.safe_only"><i class="fas fa-shield-alt" style="color:var(--success);"></i> Safe-Only Commands</span>
                                            </label>
                                            <div style="display:flex; align-items:center; gap:6px; font-size:12px; white-space:nowrap;">
                                                <span style="font-weight:600;" data-i18n="moderation.autotest.delay_label">Delay:</span>
                                                <input type="number" id="mod-autotest-delay" class="mod-number-input" value="500" min="50" max="10000" style="width:70px; height:32px; font-weight:600;">
                                                <span>ms</span>
                                            </div>
                                        </div>
                                        <button id="btn-run-autotest" class="btn btn-primary btn-sm" style="font-weight:700; padding:8px 18px; display:inline-flex; align-items:center; justify-content:center; gap:8px; white-space:nowrap; flex-shrink:0;" onclick="runAutonomousModerationTest()"><i class="fas fa-play"></i> <span data-i18n="moderation.autotest.start">Start Auto-Test</span></button>
                                    </div>
                                    
                                    <!-- Subtest Selection Matrix -->
                                    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; padding:12px;">
                                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                                            <label class="mod-field-label" style="margin:0; font-size:11px; font-weight:700;" data-i18n="moderation.autotest.select_features"><i class="fas fa-list-check"></i> Select Moderation Features to Test</label>
                                            <div style="display:flex; gap:6px;">
                                                <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:10px;" onclick="selectAllModSubtests(true)" data-i18n="common.select_all">Select All</button>
                                                <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:10px;" onclick="selectAllModSubtests(false)" data-i18n="common.select_none">Select None</button>
                                            </div>
                                        </div>
                                        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap:6px; font-size:11px;">
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="diagnostics" checked> <span data-i18n="moderation.autotest.feat_diagnostics">🛠️ Diagnostic Commands</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="addressing" checked> <span data-i18n="moderation.autotest.feat_addressing">👤 User Addressing</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="custom_cmds" checked> <span data-i18n="moderation.autotest.feat_custom_cmds">🤖 Custom Commands</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="locks" checked> <span data-i18n="moderation.autotest.feat_locks">🔒 Content Locks</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="blacklist" checked> <span data-i18n="moderation.autotest.feat_blacklist">🚫 Word Blacklist</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="spam_links" checked> <span data-i18n="moderation.autotest.feat_spam_links">🔗 Platform Spam Links</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="warnings" checked> <span data-i18n="moderation.autotest.feat_warnings">⚠️ Warnings &amp; Decay</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="captcha" checked> <span data-i18n="moderation.autotest.feat_captcha">👤 Welcome &amp; Captcha</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="antiraid" checked> <span data-i18n="moderation.autotest.feat_antiraid">⚡ Anti-Raid &amp; Flood</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="federation" checked> <span data-i18n="moderation.autotest.feat_federation">🌐 Global Federation</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="ai" checked> <span data-i18n="moderation.autotest.feat_ai">🧠 Gemini AI Assistant</span></label>
                                            <label style="display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="mod-subtest-cb" value="bot_antispam" checked> <span data-i18n="moderation.autotest.feat_bot_antispam">🛡️ Bot Outbound Rate Limit</span></label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Live Log Streaming Container -->
                            <div id="mod-autotest-log-stream" style="display:block; padding:12px; background:#111827; border:1px solid #374151; border-radius:8px; font-family:Consolas, Monaco, monospace; font-size:11px; color:#38bdf8; max-height:240px; overflow-y:auto; white-space:pre-wrap; line-height:1.5;">
                                <div style="display:flex; justify-content:space-between; align-items:center; color:#9ca3af; border-bottom:1px solid #374151; padding-bottom:6px; margin-bottom:8px; font-weight:600;">
                                    <span data-i18n="moderation.autotest.live_stream"><i class="fas fa-terminal"></i> Live Moderation Auto-Test Stream</span>
                                    <div style="display:flex; gap:6px;">
                                        <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:10px;" onclick="copyAutoTestLogs()" data-i18n="common.copy_all"><i class="fas fa-copy"></i> Copy All</button>
                                        <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:10px;" onclick="clearAutoTestLogs()" data-i18n="common.clear"><i class="fas fa-eraser"></i> Clear</button>
                                        <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:10px;" onclick="exportAutoTestLogs()" data-i18n="moderation.autotest.export_log"><i class="fas fa-download"></i> Export Log</button>
                                    </div>
                                </div>
                                <div id="mod-autotest-progress-bar-container" style="display:none; height:4px; background:#374151; border-radius:2px; margin-bottom:8px; overflow:hidden;">
                                    <div id="mod-autotest-progress-bar" style="height:100%; width:0%; background:#38bdf8; transition:width 0.2s;"></div>
                                </div>
                                <div id="mod-autotest-log-content" style="color:#38bdf8;"><span data-i18n="moderation.autotest.console_ready">Console Ready. Select features above and click "Start Auto-Test" to stream real-time logs.</span></div>
                            </div>

                            <p style="font-size:13px; color:var(--text-muted); margin:4px 0;" data-i18n="moderation.autotest.ready_commands_desc">
                                Ready-to-use test commands and sample payload triggers customized specifically for the selected group. Copy and paste them into WhatsApp to test all features:
                            </p>
                            <div id="test-commands-modal-content"></div>
                        </div>
                        <div class="modal-footer" style="padding:12px 20px; border-top:1px solid var(--border-color); display:flex; justify-content:flex-end; flex-shrink:0;">
                            <button class="btn btn-secondary btn-sm" onclick="closeTestCommandsModal()" data-i18n="common.close">Close</button>
                        </div>
                    </div>
                </div>

                <!-- Unsaved Changes Warning Modal -->
                <div id="unsaved-changes-modal" class="modal-overlay">
                    <div class="modal-card">
                        <div class="modal-header">
                            <h3 style="display:flex;align-items:center;gap:10px;">
                                <span style="width:32px;height:32px;border-radius:8px;background:rgba(255,188,0,0.15);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
                                    <i class="fas fa-exclamation-triangle" style="color:var(--warning);font-size:14px;"></i>
                                </span>
                                <span data-i18n="telegram.unsaved_changes_title">Unsaved Changes</span>
                            </h3>
                            <button class="modal-close-btn" onclick="unsavedModalCancel()"><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body">
                            <p style="font-size:13px; color:var(--text-muted); line-height:1.6; margin-bottom:6px;">
                                <span data-i18n="moderation.unsaved_changes_in">You have unsaved changes in</span> <strong id="unsaved-panel-name" style="color:var(--primary);"></strong>.
                            </p>
                            <p style="font-size:13px; color:var(--text-muted); line-height:1.6;" data-i18n="moderation.save_before_switch">
                                Would you like to save them before switching?
                            </p>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary btn-sm" onclick="unsavedModalCancel()"><i class="fas fa-arrow-left"></i> <span data-i18n="moderation.stay">Stay</span></button>
                            <button class="btn btn-ghost btn-sm" onclick="unsavedModalDiscard()" style="color:var(--danger);"><i class="fas fa-trash-alt"></i> <span data-i18n="moderation.discard">Discard</span></button>
                            <button class="btn btn-primary btn-sm" onclick="unsavedModalSaveAndSwitch()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_and_switch">Save &amp; Switch</span></button>
                        </div>
                    </div>
                </div>
`;
