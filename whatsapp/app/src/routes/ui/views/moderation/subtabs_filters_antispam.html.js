/**
 * Moderation subtabs: filters, anti-spam, and federation.
 * @returns {string} HTML fragment.
 */
export default () => `
                    <!-- FILTERS -->
                    <div id="mod-subpanel-filters" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-info"><i class="fas fa-robot"></i></div>
                            <div>
                                <div class="mod-feature-title" data-i18n="moderation.filters.title">Auto-Responder &amp; FAQ Filters</div>
                                <div class="mod-feature-desc" data-i18n="moderation.filters.desc">Trigger automatic replies, emoji reactions, stickers, GIFs, document attachments, or interactive polls on specific keywords.</div>
                            </div>
                        </div>

                        <!-- Filter Creation Card -->
                        <div class="mod-feature-block" style="margin-bottom:16px;">
                            <div class="mod-two-col" style="margin-bottom:12px;">
                                <div>
                                    <label class="mod-field-label" data-i18n="moderation.filters.trigger_label">Trigger / Keyword</label>
                                    <input type="text" id="mod-filter-trigger" class="mod-input" placeholder="Trigger (e.g. wlan, !help)" data-i18n-placeholder="moderation.filter_trigger_ph">
                                </div>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                                    <div>
                                        <label class="mod-field-label" data-i18n="moderation.filters.action_type_label">Action Type</label>
                                        <select id="mod-filter-type" class="mod-select" onchange="onFilterTypeChange()">
                                            <option value="reply" selected data-i18n="moderation.filter_type_reply">Direct Reply</option>
                                            <option value="faq" data-i18n="moderation.filter_type_faq">FAQ Hint 💡</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label class="mod-field-label" data-i18n="moderation.filters.media_label">Media Type</label>
                                        <select id="mod-filter-media-type" class="mod-select" onchange="onFilterMediaTypeChange()">
                                            <option value="text" selected data-i18n="moderation.filters.media_text">💬 Text Only</option>
                                            <option value="sticker" data-i18n="moderation.filters.media_sticker">🎨 Sticker (WebP)</option>
                                            <option value="gif" data-i18n="moderation.filters.media_gif">🎬 GIF Video</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div style="margin-bottom:12px;">
                                <label class="mod-field-label" data-i18n="moderation.filters.response_label">Response Text / FAQ Content</label>
                                <textarea id="mod-filter-response" class="mod-textarea" rows="2" placeholder="Response text or FAQ answer..." data-i18n-placeholder="moderation.filters.response_ph" style="min-height:54px;"></textarea>
                            </div>

                            <div id="mod-filter-media-wrap" style="display:none; margin-bottom:12px;">
                                <label class="mod-field-label" data-i18n="moderation.filters.media_url_label">Sticker / GIF URL</label>
                                <input type="text" id="mod-filter-media-url" class="mod-input" placeholder="https://.../sticker.webp">
                            </div>

                            <div style="margin-bottom:12px;">
                                <label class="mod-field-label" data-i18n="moderation.filters.reaction_label">Emoji Reaction (Optional)</label>
                                <input type="text" id="mod-filter-reaction" class="mod-input" placeholder="e.g. 👍 or 💡" style="max-width:160px;" maxlength="4">
                            </div>

                            <!-- Optional Attachments Accordion -->
                            <details style="background:rgba(0,0,0,0.1); border:1px solid var(--border-color); border-radius:6px; padding:8px 12px; margin-bottom:14px;">
                                <summary style="font-size:12px; font-weight:600; color:var(--text-muted); cursor:pointer; user-select:none;">
                                    <i class="fas fa-paperclip" style="margin-right:4px;"></i> <span data-i18n="moderation.filters.attachments_toggle">Advanced Attachments (File / Poll)</span>
                                </summary>
                                <div style="display:flex; flex-direction:column; gap:10px; margin-top:10px; padding-top:8px; border-top:1px solid var(--border-color);">
                                    <div class="mod-two-col">
                                        <div>
                                            <label class="mod-field-label" data-i18n="moderation.filters.file_url_label">File URL (PDF/Document)</label>
                                            <input type="text" id="mod-filter-file-url" class="mod-input" placeholder="https://.../handbook.pdf">
                                        </div>
                                        <div>
                                            <label class="mod-field-label" data-i18n="moderation.filters.file_name_label">File Name</label>
                                            <input type="text" id="mod-filter-file-name" class="mod-input" placeholder="Handbook.pdf">
                                        </div>
                                    </div>

                                    <div style="background:var(--card-bg); padding:10px; border-radius:6px; border:1px solid var(--border-color);">
                                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                                            <span class="mod-field-label" style="margin:0;" data-i18n="moderation.filters.poll_title"><i class="fas fa-poll"></i> Interactive Poll</span>
                                            <button type="button" class="btn btn-secondary btn-sm" style="font-size:11px; padding:2px 8px;" onclick="addFilterPollOptionInput()">
                                                <i class="fas fa-plus"></i> <span data-i18n="moderation.filters.add_poll_option">Add Option</span>
                                            </button>
                                        </div>
                                        <input type="text" id="mod-filter-poll-q" class="mod-input" placeholder="Poll Question (e.g. Was this helpful?)" data-i18n-placeholder="moderation.filters.poll_question_ph" style="margin-bottom:6px;">
                                        <div id="mod-filter-poll-options-list" style="display:flex; flex-direction:column; gap:4px;">
                                            <input type="text" class="mod-input mod-input-sm mod-filter-poll-opt" placeholder="Option 1">
                                            <input type="text" class="mod-input mod-input-sm mod-filter-poll-opt" placeholder="Option 2">
                                        </div>
                                    </div>
                                </div>
                            </details>

                            <div style="display:flex; justify-content:flex-end;">
                                <button class="btn btn-primary btn-sm" onclick="addFilterRule()"><i class="fas fa-plus"></i> <span data-i18n="moderation.add_rule">Add Rule</span></button>
                            </div>
                        </div>

                        <!-- Configured Rules Section -->
                        <div style="margin-top:16px;">
                            <p class="mod-section-label" style="margin-bottom:8px;"><i class="fas fa-list-check"></i> <span data-i18n="moderation.filters.active_rules_title">Configured Filter Rules</span></p>
                            <div id="mod-filters-list" class="mod-list-container" style="margin-bottom:12px;"></div>
                        </div>

                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupFilters()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_filters">Save Filters</span></button></div>
                    </div>

                    <!-- ANTI-SPAM -->
                    <div id="mod-subpanel-antispam" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-bolt"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.flood.title">Flood Protection</div><div class="mod-feature-desc" data-i18n="moderation.flood.desc">Mute users sending too many messages too fast.</div></div>
                        </div>
                        <div class="mod-inline-controls">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-flood-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_flood">Enable flood protection</span>
                            <div class="mod-number-group"><span class="mod-number-unit" data-i18n="moderation.flood_max">Max</span><input type="number" id="mod-flood-max" class="mod-number-input" value="5" min="2" max="50"><span class="mod-number-unit" data-i18n="moderation.flood_win">messages in</span><input type="number" id="mod-flood-window" class="mod-number-input" value="10" min="2" max="120"><span class="mod-number-unit" data-i18n="moderation.flood_sec">seconds</span></div>
                        </div>
                        <div id="mod-muted-users-container" style="margin-top:12px;">
                            <p class="mod-section-label" style="margin-top:12px; margin-bottom:8px;"><i class="fas fa-user-clock"></i> <span data-i18n="moderation.currently_muted">Currently Muted Users</span></p>
                            <div id="mod-mutes-list" class="mod-list-container"></div>
                        </div>
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-shield-alt"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.antiraid.title">Anti-Raid Shield</div><div class="mod-feature-desc" data-i18n="moderation.antiraid.desc">Lock group when too many users join in short time.</div></div>
                        </div>
                        <div class="mod-inline-controls">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-antiraid-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_antiraid">Enable anti-raid shield</span>
                            <div class="mod-number-group"><span class="mod-number-unit" data-i18n="moderation.antiraid_max">Max</span><input type="number" id="mod-antiraid-joins" class="mod-number-input" value="10" min="3" max="100"><span class="mod-number-unit" data-i18n="moderation.antiraid_win">joins in</span><input type="number" id="mod-antiraid-window" class="mod-number-input" value="60" min="10" max="600"><span class="mod-number-unit" data-i18n="moderation.antiraid_sec">seconds</span></div>
                        </div>
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-link"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.antispam_links.title">Anti-Spam Invite Links Removal</div><div class="mod-feature-desc" data-i18n="moderation.antispam_links.desc">Automatically delete t.me, wa.me, and unauthorized chat invite links.</div></div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-antispam-links-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_antispam_links">Enable auto-removal of spam &amp; invite links</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-notify-deleted-action"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.notify_deleted_action">Send notification message with quote when a prohibited message is deleted (Default: Enabled)</span>
                        </div>
                        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:6px; padding:12px; margin-bottom:12px;">
                            <div style="font-size:12px; font-weight:600; color:var(--text-main); margin-bottom:6px;" data-i18n="moderation.blocked_platforms">Blocked Invite Link Platforms (Default: All Enabled):</div>
                            <div class="mod-chip-group">
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-whatsapp" checked> <span data-i18n="moderation.platform_whatsapp">WhatsApp</span></label>
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-telegram" checked> <span data-i18n="moderation.platform_telegram">Telegram</span></label>
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-signal" checked> <span data-i18n="moderation.platform_signal">Signal</span></label>
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-instagram" checked> <span data-i18n="moderation.platform_instagram">Instagram</span></label>
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-discord" checked> <span data-i18n="moderation.platform_discord">Discord</span></label>
                                <label class="mod-chip-checkbox"><input type="checkbox" id="mod-invite-platform-other" checked> <span data-i18n="moderation.platform_other">Others (Line, Snapchat, Viber, Matrix)</span></label>
                            </div>
                        </div>

                        <!-- Bot Outbound Anti-Spam Rate Limiter -->
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-robot"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.bot_antispam_title">Bot Outbound Anti-Spam Shield 🛡️</div><div class="mod-feature-desc" data-i18n="moderation.bot_antispam_desc">Prevents bot loops and accidental message floods. Automatically mutes bot replies for msgs_in_5s * group_members seconds if the bot sends 5+ messages in 5 seconds in this chat. (Exempts Telegram Relay messages).</div></div>
                        </div>
                        <div class="mod-inline-controls">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-antispam-bot-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_bot_antispam">Enable Bot Outbound Rate Limit &amp; Loop Protection (Enabled by Default)</span>
                        </div>

                        <!-- Admin Bypass Notification Toggle -->
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-info"><i class="fas fa-user-shield"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.notify_bypassed_title">Notify Bypassed Moderation Actions</div><div class="mod-feature-desc" data-i18n="moderation.notify_bypassed_desc">Send an explanatory message in group when a moderation action (spam link, lock, blacklist) is intentionally skipped because the sender is a Group Admin.</div></div>
                        </div>
                        <div class="mod-inline-controls">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-notify-bypassed-actions"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_notify_bypassed">Notify in group when moderation is bypassed for admins</span>
                        </div>

                        <!-- URL & File Security Scanner -->
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-shield-virus"></i></div>
                            <div>
                                <div class="mod-feature-title" data-i18n="moderation.sec_scan_title">URL &amp; File Security Scanner</div>
                                <div class="mod-feature-desc" data-i18n="moderation.sec_scan_desc">Scan links, documents, executables and attachments for malware, phishing, and threats.</div>
                            </div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-sec-scan-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_sec_scan">Enable Security Scanner for links &amp; files</span>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-sec-scan-files"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.enable_sec_files">Scan file attachments &amp; documents</span>
                        </div>
                        <div class="mod-inline-controls" style="flex-wrap:wrap; gap:16px; margin-bottom:12px;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.sec_engine_label">Scan Engine:</label>
                                <select id="mod-sec-scan-engine" class="mod-select mod-select-sm">
                                    <option value="local" data-i18n="moderation.sec_engine_local">🛡️ Local Heuristics &amp; Signatures (Offline, Default)</option>
                                    <option value="virustotal" data-i18n="moderation.sec_engine_vt">🌐 VirusTotal Cloud API</option>
                                    <option value="hybrid" data-i18n="moderation.sec_engine_hybrid">⚡ Hybrid (Local Heuristics + VirusTotal Cloud)</option>
                                </select>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.sec_trigger_label">Scan Trigger:</label>
                                <select id="mod-sec-scan-trigger" class="mod-select mod-select-sm">
                                    <option value="auto" data-i18n="moderation.sec_trigger_auto">⚡ Every Message / Link / File (Default)</option>
                                    <option value="command" data-i18n="moderation.sec_trigger_command">🔍 On !scan Command Only</option>
                                </select>
                            </div>
                        </div>

                        <div class="mod-actions" style="margin-top:16px;"><button class="btn btn-primary btn-sm" onclick="saveGroupAntispam()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_antispam">Save Anti-Spam Config</span></button></div>
                    </div>

                    <!-- FEDERATION -->
                    <div id="mod-subpanel-federation" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-primary"><i class="fas fa-network-wired"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.federation.title">Global Security Federation</div><div class="mod-feature-desc" data-i18n="moderation.federation.desc">Cross-group security shield for automatic spam prevention, botnet bans, and prohibited link filtering.</div></div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.active_fed_network">Active Federation Network:</label>
                            <select id="mod-federation-select" class="mod-select mod-select-sm" style="min-width:240px;">
                                <option value="" data-i18n="moderation.no_fed_joined">No Federation Joined</option>
                                <option value="global" selected data-i18n="moderation.global_default_fed">Global Default Security Federation</option>
                            </select>
                            <button class="btn btn-secondary btn-sm" onclick="openCreateFederationModal()"><i class="fas fa-plus"></i> <span data-i18n="moderation.create_custom_fed">Create Custom Federation</span></button>
                            <button class="btn btn-secondary btn-sm" onclick="exportFederationConfig()"><i class="fas fa-share-alt"></i> <span data-i18n="moderation.export_fed">Share / Export (JSON)</span></button>
                            <button class="btn btn-secondary btn-sm" onclick="openImportFederationModal()"><i class="fas fa-file-import"></i> <span data-i18n="moderation.import_fed">Import Federation</span></button>
                        </div>
                        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:6px; padding:12px; margin-bottom:12px;">
                            <div style="font-size:12px; font-weight:600; color:var(--text-main); margin-bottom:8px;" data-i18n="moderation.fed_active_protection">Predefined Federation Rules &amp; Active Protection</div>
                            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:8px 16px; font-size:12px;">
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="mod-fed-autokick-spammers" checked> <span data-i18n="moderation.fed_feature_kick">Auto-Kick Fed-Banned Spammers</span></label>
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="mod-fed-botnet-shield" checked> <span data-i18n="moderation.fed_feature_botnet">Cross-Group Botnet Protection</span></label>
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="mod-fed-link-filter" checked> <span data-i18n="moderation.fed_feature_links">Shared Prohibited Links Filtering</span></label>
                            </div>
                        </div>
                        <div style="margin-top:12px;">
                            <div class="mod-feature-title" style="font-size:13px;" data-i18n="moderation.shared_fed_blacklist">Shared Federation Blacklist (Predefined &amp; Custom Patterns)</div>
                            <div class="mod-feature-desc" style="font-size:11px;" data-i18n="moderation.shared_fed_blacklist_desc">Messages containing these links or patterns are automatically deleted across all groups linked to this Federation.</div>
                            <div class="mod-inline-controls" style="margin-top:8px; margin-bottom:8px;">
                                <input type="text" id="mod-fed-blacklist-input" class="mod-input mod-input-sm" placeholder="Add shared link pattern (e.g. t.me/joinchat)..." data-i18n-placeholder="moderation.fed_blacklist_ph" style="flex:1;">
                                <button class="btn btn-secondary btn-sm" onclick="addFedBlacklistPattern()"><i class="fas fa-plus"></i> <span data-i18n="moderation.add_link_pattern">Add Link Pattern</span></button>
                            </div>
                            <div id="mod-fed-blacklist-tags" class="mod-tag-cloud"></div>
                        </div>
                        <div class="mod-actions" style="margin-top:16px;"><button class="btn btn-primary btn-sm" onclick="saveGroupFederation()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_fed_settings">Save Federation Settings</span></button></div>
                    </div>
`;
