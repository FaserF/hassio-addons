/**
 * Moderation core subtabs: rules, greetings, warnings, reports, locks, blacklist.
 * @returns {string} HTML fragment.
 */
export default () => `
                    <!-- RULES -->
                    <div id="mod-subpanel-rules" class="mod-subpanel">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-primary"><i class="fas fa-scroll"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.rules.title">Group Rules</div><div class="mod-feature-desc" data-i18n="moderation.rules.desc">Define group rules for <code>!rules</code> and optionally append them to the welcome message on join.</div></div>
                        </div>
                        <textarea id="mod-rules-text" class="mod-textarea" placeholder="1. Be respectful&#10;2. No spam&#10;3. No NSFW content" data-i18n-placeholder="moderation.rules_ph"></textarea>
                        <div class="mod-option-row">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-rules-show-on-join"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.include_rules_on_join">Include group rules inside the welcome message when a new member joins</span>
                        </div>
                        <div class="mod-option-row" style="margin-top:10px; display:flex; align-items:center; gap:10px;">
                            <i class="fas fa-language" style="color:var(--primary); font-size:16px;"></i>
                            <span class="mod-option-label" data-i18n="moderation.language_setting.title">Group Bot Response Language:</span>
                            <select id="mod-group-language-select" class="mod-select mod-select-sm" style="width:140px;">
                                <option value="en" data-i18n="moderation.lang_en">🇬🇧 English (Default)</option>
                                <option value="de" data-i18n="moderation.lang_de">🇩🇪 Deutsch</option>
                                <option value="it" data-i18n="moderation.lang_it">🇮🇹 Italiano</option>
                                <option value="fr" data-i18n="moderation.lang_fr">🇫🇷 Français</option>
                            </select>
                        </div>
                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupRules()"><i class="fas fa-save"></i> <span data-i18n="common.save">Save Rules</span></button></div>
                    </div>

                    <!-- GREETINGS -->
                    <div id="mod-subpanel-greetings" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-info"><i class="fas fa-user-plus"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.greetings.title">Greetings &amp; Captcha</div><div class="mod-feature-desc" data-i18n="moderation.greetings.desc">Welcome and farewell messages plus join verification.</div></div>
                        </div>
                        <div class="mod-two-col">
                            <div class="mod-feature-block">
                                <div class="mod-block-label"><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-welcome-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label><span data-i18n="moderation.welcome_msg_title">Welcome Message</span></div>
                                <input type="text" id="mod-welcome-msg" class="mod-input" placeholder="Welcome {user} to {group}!" data-i18n-placeholder="moderation.welcome_msg_ph" style="margin-bottom:8px;">
                                <div style="display:flex; flex-direction:column; gap:4px; margin-top:6px;">
                                    <label class="mod-field-label" style="margin:0; font-size:11px;" data-i18n="moderation.destination_label">Destination:</label>
                                    <select id="mod-welcome-target" class="mod-select mod-select-sm" style="width:100%;">
                                        <option value="private" selected data-i18n="moderation.dest_private_join">Private Chat (DM to joining user)</option>
                                        <option value="group" data-i18n="moderation.dest_group">Group Chat</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mod-feature-block">
                                <div class="mod-block-label"><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-goodbye-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label><span data-i18n="moderation.goodbye_msg_title">Goodbye Message</span></div>
                                <input type="text" id="mod-goodbye-msg" class="mod-input" placeholder="Goodbye {user}!" data-i18n-placeholder="moderation.goodbye_msg_ph" style="margin-bottom:8px;">
                                <div style="display:flex; flex-direction:column; gap:4px; margin-top:6px;">
                                    <label class="mod-field-label" style="margin:0; font-size:11px;" data-i18n="moderation.destination_label">Destination:</label>
                                    <select id="mod-goodbye-target" class="mod-select mod-select-sm" style="width:100%;">
                                        <option value="private" selected data-i18n="moderation.dest_private_leave">Private Chat (DM to leaving user)</option>
                                        <option value="group" data-i18n="moderation.dest_group">Group Chat</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- Variables Legend -->
                        <div style="margin-top:12px; padding:10px 12px; background:var(--card-bg); border:1px solid var(--border-color); border-radius:6px; font-size:12px;">
                            <strong style="color:var(--primary);"><i class="fas fa-code"></i> <span data-i18n="moderation.available_variables">Available Message Variables:</span></strong>
                            <div style="display:flex; flex-wrap:wrap; gap:8px 16px; margin-top:6px; color:var(--text-main);">
                                <div><code>{user}</code> / <code>{mention}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_mention_desc">Mentions the user (@phone)</span></div>
                                <div><code>{name}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_name_desc">User phone number / ID</span></div>
                                <div><code>{pushname}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_pushname_desc">User profile name</span></div>
                                <div><code>{group}</code> / <code>{subject}</code> / <code>{title}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_group_desc">Group name</span></div>
                                <div><code>{count}</code> / <code>{members}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_count_desc">Member count</span></div>
                                <div><code>{rules}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_rules_desc">Group rules text</span></div>
                                <div><code>{date}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_date_desc">Current date (e.g. 06.08.2026)</span></div>
                                <div><code>{time}</code> &ndash; <span style="color:var(--text-muted);" data-i18n="moderation.var_time_desc">Current time (e.g. 10:15)</span></div>
                            </div>
                        </div>

                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-warning"><i class="fas fa-user-shield"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.captcha.title">Join Captcha Verification</div><div class="mod-feature-desc" data-i18n="moderation.captcha.desc">Challenge new members before they can post.</div></div>
                        </div>
                        <div class="mod-inline-controls">
                            <label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-captcha-enabled"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label>
                            <span class="mod-option-label" data-i18n="moderation.require_captcha">Require captcha on join</span>
                            <select id="mod-captcha-mode" class="mod-select mod-select-sm"><option value="code" data-i18n="moderation.captcha_code">Security Code</option><option value="math" data-i18n="moderation.captcha_math">Math problem</option><option value="button" data-i18n="moderation.captcha_button">Button challenge</option></select>
                            <div class="mod-number-group" title="Timeout when user joins on their own via link"><span class="mod-field-label" style="margin:0; font-size:11px;" data-i18n="moderation.timeout_join_label">Self-Join:</span><input type="number" id="mod-captcha-timeout-join" class="mod-number-input" value="120" min="30" max="1800"><span class="mod-number-unit">s</span></div>
                            <div class="mod-number-group" title="Timeout when user is added by group member"><span class="mod-field-label" style="margin:0; font-size:11px;" data-i18n="moderation.timeout_added_label">Added:</span><input type="number" id="mod-captcha-timeout-added" class="mod-number-input" value="600" min="30" max="3600"><span class="mod-number-unit">s</span></div>
                        </div>
                        <div class="mod-divider"></div>
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-primary"><i class="fas fa-id-card"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.name_format_title">User Addressing &amp; Name Format</div><div class="mod-feature-desc" data-i18n="moderation.name_format_desc">Configure name resolution order and fallback when mentioning users in messages.</div></div>
                        </div>
                        <div class="mod-inline-controls" style="margin-bottom:12px;">
                            <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.name_priority">Name Priority:</label>
                            <select id="mod-name-priority" class="mod-select mod-select-sm">
                                <option value="name_push_phone" data-i18n="moderation.priority_contact_push_phone">Contact Name &gt; Pushname &gt; Phone Number</option>
                                <option value="push_name_phone" data-i18n="moderation.priority_push_contact_phone">Pushname &gt; Contact Name &gt; Phone Number</option>
                                <option value="phone_only" data-i18n="moderation.priority_phone_only">Phone Number Only (+49...)</option>
                            </select>
                            <label class="mod-field-label" style="margin:0; margin-left:12px; white-space:nowrap;" data-i18n="moderation.fallback_label">Fallback:</label>
                            <select id="mod-name-fallback" class="mod-select mod-select-sm">
                                <option value="phone" data-i18n="moderation.fallback_phone">Phone Number (+49...)</option>
                                <option value="user" data-i18n="moderation.fallback_user">Generic (@User)</option>
                            </select>
                        </div>

                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupGreetings()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_greetings_captcha">Save Greetings &amp; Captcha</span></button></div>

                        <div id="mod-captcha-users-container" style="display:none; margin-top:20px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                                <p class="mod-section-label" style="margin-bottom:0;"><i class="fas fa-user-check"></i> <span data-i18n="moderation.captcha_overview">Captcha Verification Overview</span></p>
                                <button class="btn btn-secondary btn-sm" onclick="loadCaptchaUsers()"><i class="fas fa-sync"></i> <span data-i18n="moderation.refresh_users">Refresh Users</span></button>
                            </div>
                            <div id="mod-captcha-users-list" class="mod-list-container"><div class="empty-state" data-i18n="moderation.select_group_captcha_hint">Select a group to load captcha verification status</div></div>
                        </div>
                    </div>

                    <!-- WARNINGS -->
                    <div id="mod-subpanel-warnings" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-warning"><i class="fas fa-exclamation-triangle"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.warn_system.title">Warning System</div><div class="mod-feature-desc" data-i18n="moderation.warn_system.desc">Issue warnings and auto-punish repeat offenders.</div></div>
                        </div>
                        <div class="mod-inline-controls" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px;">
                            <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                                <div style="display:flex; align-items:center; gap:8px;">
                                    <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.warn_system.max_warns">Max warnings:</label>
                                    <input type="number" id="mod-max-warns" class="mod-number-input" value="3" min="1" max="20" style="width:65px;">
                                </div>
                                <div style="display:flex; align-items:center; gap:8px;">
                                    <label class="mod-field-label" style="margin:0; white-space:nowrap;" data-i18n="moderation.warn_system.penalty">Penalty after max:</label>
                                    <select id="mod-warn-action" class="mod-select mod-select-sm" style="min-width:140px;">
                                        <option value="mute" data-i18n="moderation.warn_action_mute">Mute User</option>
                                        <option value="kick" data-i18n="moderation.warn_action_kick">Kick User</option>
                                        <option value="ban" data-i18n="moderation.warn_action_ban">Ban User</option>
                                    </select>
                                </div>
                            </div>
                            <button class="btn btn-primary btn-sm" style="height:36px; padding:0 14px; border-radius:8px; display:flex; align-items:center; gap:6px;" onclick="saveGroupWarnings()"><i class="fas fa-save"></i> <span data-i18n="common.save">Save Settings</span></button>
                        </div>
                        <div class="mod-divider"></div>
                        <p class="mod-section-label"><i class="fas fa-list-ul"></i> <span data-i18n="moderation.active_warnings">Active Warnings</span></p>
                        <div id="mod-warns-list" class="mod-list-container" style="margin-bottom:20px;"><div class="empty-state" data-i18n="moderation.no_active_warnings">No active user warnings</div></div>

                        <div class="mod-divider"></div>
                        <p class="mod-section-label"><i class="fas fa-user-slash"></i> <span data-i18n="moderation.banned_users">Banned Users (Auto-kicked on rejoin)</span></p>
                        <div id="mod-bans-list" class="mod-list-container" style="margin-bottom:20px;"><div class="empty-state" data-i18n="moderation.no_banned_users">No banned users</div></div>

                        <div class="mod-divider"></div>
                        <p class="mod-section-label"><i class="fas fa-user-times"></i> <span data-i18n="moderation.kick_history">Kick History Log</span></p>
                        <div id="mod-kicks-list" class="mod-list-container"><div class="empty-state" data-i18n="moderation.no_kick_history">No kick history</div></div>
                    </div>

                    <!-- REPORTS -->
                    <div id="mod-subpanel-reports" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-flag"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.reports_log">Group Reports Log</div><div class="mod-feature-desc" data-i18n="moderation.reports_desc">View all reported messages, reporter details, target users, and timestamps.</div></div>
                        </div>
                        <div id="mod-reports-list" class="mod-list-container"><div class="empty-state" data-i18n="moderation.no_reports">No reports submitted yet</div></div>
                    </div>

                    <!-- LOCKS -->
                    <div id="mod-subpanel-locks" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-warning"><i class="fas fa-lock"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.content_locks.title">Content Locks</div><div class="mod-feature-desc" data-i18n="moderation.content_locks.description">Automatically delete specific message types when sent by non-admin members.</div></div>
                        </div>
                        <div class="mod-lock-grid">
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-image"></i></div><span data-i18n="moderation.content_locks.image">Images</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-image"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-video"></i></div><span data-i18n="moderation.content_locks.video">Videos</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-video"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-microphone"></i></div><span data-i18n="moderation.content_locks.audio">Voice</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-audio"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-file-alt"></i></div><span data-i18n="moderation.content_locks.document">Documents</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-document"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-sticky-note"></i></div><span data-i18n="moderation.content_locks.sticker">Stickers</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-sticker"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-link"></i></div><span data-i18n="moderation.content_locks.url">URLs</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-url"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-user-plus"></i></div><span data-i18n="moderation.content_locks.invite">Invites</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-invite"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-poll"></i></div><span data-i18n="moderation.content_locks.poll">Polls</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-poll"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-address-card"></i></div><span data-i18n="moderation.content_locks.contact">Contacts</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-contact"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-map-marker-alt"></i></div><span data-i18n="moderation.content_locks.location">Locations</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-location"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-share"></i></div><span data-i18n="moderation.content_locks.forwarded">Forwarded</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-forwarded"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                            <label class="mod-lock-card"><div class="mod-lock-icon"><i class="fas fa-language"></i></div><span data-i18n="moderation.content_locks.rtl">RTL Text</span><label class="mod-toggle-switch mod-toggle-sm"><input type="checkbox" id="mod-lock-rtl"><span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span></label></label>
                        </div>
                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupLocks()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_locks">Save Locks</span></button></div>
                    </div>

                    <!-- BLACKLIST -->
                    <div id="mod-subpanel-blacklist" class="mod-subpanel" style="display:none;">
                        <div class="mod-feature-header">
                            <div class="mod-feature-icon-wrap mod-color-danger"><i class="fas fa-ban"></i></div>
                            <div><div class="mod-feature-title" data-i18n="moderation.blacklist.title">Word &amp; Pattern Blacklist</div><div class="mod-feature-desc" data-i18n="moderation.blacklist.desc">Auto-delete messages containing blocked words or regex patterns.</div></div>
                        </div>
                        <div class="mod-field-group" style="margin-bottom:12px;">
                            <label class="mod-field-label" data-i18n="moderation.matching_mode">Matching Mode</label>
                            <select id="mod-blacklist-mode" class="mod-select mod-select-sm" style="max-width:320px;">
                                <option value="exact" selected data-i18n="moderation.blacklist_exact">Exact Word Match (default - e.g. "badword")</option>
                                <option value="contains" data-i18n="moderation.blacklist_contains">Substring / Contains Match (e.g. "verybadwordtext")</option>
                            </select>
                            <p class="mod-field-desc" style="margin-top:4px;" data-i18n="moderation.blacklist_mode_hint">Exact match checks standalone words. Substring match checks if the word appears anywhere in the message.</p>
                        </div>
                        <div class="mod-input-row">
                            <input type="text" id="mod-blacklist-input" class="mod-input" placeholder="Add word or regex..." data-i18n-placeholder="moderation.blacklist.placeholder" onkeypress="if(event.key==='Enter')addBlacklistWord()">
                            <button class="btn btn-secondary btn-sm" onclick="addBlacklistWord()"><i class="fas fa-plus"></i> <span data-i18n="moderation.blacklist.add">Add</span></button>
                        </div>
                        <div id="mod-blacklist-tags" class="mod-tag-cloud"></div>
                        <div class="mod-actions"><button class="btn btn-primary btn-sm" onclick="saveGroupBlacklist()"><i class="fas fa-save"></i> <span data-i18n="moderation.save_blacklist">Save Blacklist</span></button></div>
                    </div>
`;
