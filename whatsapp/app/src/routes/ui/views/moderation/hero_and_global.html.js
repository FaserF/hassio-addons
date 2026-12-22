/**
 * Moderation hero header and global default settings card.
 * @returns {string} HTML fragment.
 */
export default () => `
                <div class="mod-hero">
                    <div class="mod-hero-left">
                        <div class="mod-hero-icon"><i class="fas fa-shield-alt"></i></div>
                        <div>
                            <h2 class="mod-hero-title" data-i18n="moderation.title">Group Moderation Engine</h2>
                            <p class="mod-hero-sub" data-i18n="moderation.subtitle">Group defender &middot; Rules enforcement &middot; Anti-raid shield &middot; Automated moderation</p>
                        </div>
                    </div>
                    <div class="mod-hero-controls">
                        <div class="mod-hero-search" style="position:relative; width:220px;">
                            <i class="fas fa-search" style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:var(--text-muted); font-size:12px; pointer-events:none;"></i>
                            <input type="text" id="mod-settings-search" class="mod-input" placeholder="Search settings..." data-i18n-placeholder="moderation.search_settings_ph" oninput="filterModerationSettings(this.value)" style="padding-left:30px; height:34px; font-size:12px; border-radius:8px; background:var(--bg-input, rgba(0,0,0,0.2)); width:100%; box-sizing:border-box;">
                        </div>
                        <div class="mod-toggle-row">
                            <span class="mod-toggle-label">
                                <i class="fas fa-power-off"></i> 
                                <span data-i18n="moderation.global">Global</span> 
                                <i class="fas fa-info-circle" style="color:var(--primary); cursor:pointer; font-size:13px; margin-left:4px;" data-i18n-title="moderation.global_toggle_tooltip" title="EIN: Moderation ist bei einzeln aktivierten Gruppen aktiv.&#10;AUS: Moderation ist global für ALLE Gruppen ausgeschaltet."></i>
                            </span>
                            <label class="mod-toggle-switch">
                                <input type="checkbox" id="mod-global-toggle" onchange="toggleGlobalModeration(this.checked)">
                                <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
                            </label>
                        </div>
                        <div class="mod-group-picker">
                            <i class="fas fa-users" style="color:var(--text-muted);font-size:13px;"></i>
                            <select id="mod-group-select" class="mod-select" onchange="selectModerationGroup(this.value)">
                                <option value="">Select a group…</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- No Group Selected & Global Settings Card -->
                <div id="mod-no-group-placeholder" class="card mod-settings-card" style="margin-top: 16px; padding: 24px;">
                    <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px; border-bottom:1px solid var(--border-color); padding-bottom:16px;">
                        <div style="font-size: 28px; color: var(--primary);"><i class="fas fa-globe"></i></div>
                        <div>
                            <h3 style="margin: 0; font-weight: 600; font-size:16px;" data-i18n="moderation.global_default_rules_title">Global Default Rules &amp; Moderation Settings</h3>
                            <p style="color: var(--text-muted); margin: 2px 0 0; font-size: 12px;" data-i18n="moderation.global_default_rules_desc">
                                Configure global fallback rules applicable to all WhatsApp groups. Select a specific group from the dropdown menu above to customize per-group settings.
                            </p>
                        </div>
                    </div>

                    <div class="mod-field-group" style="margin-bottom:20px;">
                        <label class="mod-field-label"><i class="fas fa-scroll"></i> <span data-i18n="moderation.global_rules_label">Global Default Rules (Fallback for all groups)</span></label>
                        <p class="mod-field-desc" data-i18n="moderation.global_rules_desc">These rules will be displayed via <code>!rules</code> for any group that does not have custom group rules configured.</p>
                        <textarea id="mod-global-rules-input" class="mod-textarea" style="height:140px;" placeholder="1. Be respectful to all members.&#10;2. No spam or unauthorized advertising.&#10;3. Follow group topic." data-i18n-placeholder="moderation.global_rules_ph"></textarea>
                    </div>

                    <!-- Missed Messages & Recovery Global Card -->
                    <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-color); border-radius:12px; padding:18px; margin-bottom:20px;">
                        <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
                            <div style="font-size:20px; color:var(--primary);"><i class="fas fa-history"></i></div>
                            <div>
                                <h4 style="margin:0; font-size:14px; font-weight:600;" data-i18n="missed_messages.card_title">Missed Messages &amp; Recovery</h4>
                                <p style="margin:2px 0 0; font-size:11.5px; color:var(--text-muted);" data-i18n="missed_messages.card_desc">Catch up and replay incoming WhatsApp messages received while the addon was offline or restarting.</p>
                            </div>
                        </div>

                        <div style="display:flex; flex-direction:column; gap:12px;">
                            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; background:var(--bg-app); border:1px solid var(--border-color); border-radius:8px;">
                                <div>
                                    <div style="font-size:12.5px; font-weight:600; color:var(--text-main);" data-i18n="missed_messages.enable_label">Process Missed Messages on Startup</div>
                                    <div style="font-size:11px; color:var(--text-muted);" data-i18n="missed_messages.enable_hint">When enabled, messages received within the lookback window while offline are replayed.</div>
                                </div>
                                <label class="mod-toggle-switch">
                                    <input type="checkbox" id="mod-missed-enabled">
                                    <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
                                </label>
                            </div>

                            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                                <div style="padding:10px 12px; background:var(--bg-app); border:1px solid var(--border-color); border-radius:8px;">
                                    <label class="mod-field-label" style="font-size:11px; margin-bottom:4px;" data-i18n="missed_messages.lookback_label">Lookback Window (Hours)</label>
                                    <input type="number" id="mod-missed-lookback" class="mod-input" min="1" max="72" value="3" style="width:100%; height:32px; font-size:12px;">
                                    <div style="font-size:10.5px; color:var(--text-muted); margin-top:4px;" data-i18n="missed_messages.lookback_hint">How far back to replay messages when reconnecting (default: 3 hours).</div>
                                </div>

                                <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; background:var(--bg-app); border:1px solid var(--border-color); border-radius:8px;">
                                    <div>
                                        <div style="font-size:12px; font-weight:600; color:var(--text-main);" data-i18n="missed_messages.notify_label">Notify on Skipped Messages</div>
                                        <div style="font-size:10.5px; color:var(--text-muted);" data-i18n="missed_messages.notify_hint">Send a one-time message if messages were skipped (too old or disabled).</div>
                                    </div>
                                    <label class="mod-toggle-switch">
                                        <input type="checkbox" id="mod-missed-notify">
                                        <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="mod-actions" style="display:flex; justify-content:flex-end;">
                        <button class="btn btn-primary btn-sm" onclick="saveGlobalRulesInline()"><i class="fas fa-save"></i> <span data-i18n="common.save">Save Settings</span></button>
                    </div>
                </div>
`;
