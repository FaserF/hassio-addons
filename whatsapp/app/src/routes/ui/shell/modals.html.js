/**
 * Renders shell-level overlays: toasts, confirmation/update/dependency/system/new-chat
 * modals, message context menu, and reaction picker.
 * @returns {string}
 */
export function renderShellModals() {
  return `  <div id="toast-container" class="toast-container"></div>

  <div class="modal-overlay" id="confirm-modal">
    <div class="modal-card">
      <div class="modal-header">
        <h3 id="modal-title" data-i18n="shell.confirm_action">Confirm Action</h3>
        <button class="modal-close-btn" id="modal-close"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <p id="modal-message" data-i18n="shell.confirm_proceed">Are you sure you want to proceed?</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" id="modal-cancel-btn" data-i18n="common.cancel">Cancel</button>
        <button class="btn btn-danger btn-sm" id="modal-confirm-btn" data-i18n="common.confirm">Confirm</button>
      </div>
    </div>
  </div>

  <!-- Version Update Modal Dialog -->
  <div class="modal-overlay" id="version-update-modal">
    <div class="modal-card modal-lg">
      <div class="modal-header">
        <h3><i class="fas fa-arrow-alt-circle-up" style="color:var(--primary);margin-right:8px;"></i> <span id="update-modal-title" data-i18n="shell.update_info">Update Information</span></h3>
        <button class="modal-close-btn" onclick="closeUpdateModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <div class="update-version-banner">
          <div class="ver-pill ver-current">Current: <strong id="update-curr-ver">...</strong></div>
          <i class="fas fa-arrow-right ver-arrow"></i>
          <div class="ver-pill ver-new" id="update-new-ver-pill">Latest: <strong id="update-new-ver">...</strong></div>
        </div>

        <div class="update-rationale-box">
          <i class="fas fa-shield-alt rationale-icon"></i>
          <div>
            <strong data-i18n="shell.why_keep_updated">Why should you keep your software updated?</strong>
            <p data-i18n="shell.why_keep_updated_desc">Updates provide critical security patches, stability improvements, and protocol compatibility updates for WhatsApp Web (Baileys) and Home Assistant.</p>
          </div>
        </div>

        <div class="changelog-container">
          <div class="changelog-title"><i class="fas fa-list-ul"></i> <span data-i18n="shell.changelog_title">Changelog / Release Notes</span></div>
          <div id="update-changelog-content" class="changelog-body" data-i18n="shell.loading_changelog">Loading changelog...</div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary btn-sm" onclick="closeUpdateModal()" data-i18n="common.close">Close</button>
        <a id="update-action-btn" href="#" target="_top" class="btn btn-primary btn-sm"><i class="fas fa-download"></i> <span data-i18n="shell.update_now">Update Now</span></a>
      </div>
    </div>
  </div>

  <!-- Dependency Info Modal Dialog -->
  <div class="modal-overlay" id="dependency-info-modal">
    <div class="modal-card modal-lg">
      <div class="modal-header">
        <h3><i class="fas fa-cubes" style="color:var(--primary);margin-right:8px;"></i> <span id="dep-modal-title" data-i18n="shell.pkg_dependency">Package Dependency</span></h3>
        <button class="modal-close-btn" onclick="closeDependencyModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <div class="update-version-banner">
          <div class="ver-pill ver-current">Installed: <strong id="dep-curr-ver">...</strong></div>
          <i class="fas fa-arrow-right ver-arrow"></i>
          <div class="ver-pill ver-new" id="dep-addon-status-pill">Addon Status: <strong id="dep-addon-status">...</strong></div>
        </div>

        <div class="update-rationale-box" id="dep-rationale-box">
          <i class="fas fa-info-circle rationale-icon" id="dep-rationale-icon"></i>
          <div>
            <strong id="dep-rationale-title" data-i18n="shell.bundled_dep">Bundled Dependency</strong>
            <p id="dep-rationale-desc" data-i18n="shell.bundled_dep_desc">This component is bundled and managed directly inside the WhatsApp Addon image.</p>
          </div>
        </div>

        <div class="dep-details-grid">
          <div class="dep-detail-card">
            <span class="dep-detail-label" data-i18n="shell.role_in_gateway">Role in Gateway</span>
            <span class="dep-detail-val" id="dep-role-desc">Core engine component</span>
          </div>
          <div class="dep-detail-card">
            <span class="dep-detail-label" data-i18n="shell.update_pipeline">Update Pipeline</span>
            <span class="dep-detail-val" data-i18n="shell.ships_with_addon">Ships with Addon Releases</span>
          </div>
        </div>

        <p style="font-size:13px; color:var(--text-main); line-height:1.5; margin-top:12px;" data-i18n="shell.dep_note">
          Dependencies are regularly updated to ensure maximum security, protocol compatibility, and performance. If an addon update is pending, installing it will automatically upgrade this dependency.
        </p>
      </div>
      <div class="modal-footer" style="display:flex; justify-content:space-between; align-items:center; width:100%;">
        <div style="display:flex; gap:8px;">
          <a id="dep-repo-btn" href="#" target="_blank" class="btn btn-secondary btn-sm"><i class="fab fa-github"></i> <span data-i18n="shell.official_repo">Official Repo</span></a>
          <a id="dep-releases-btn" href="#" target="_blank" class="btn btn-secondary btn-sm"><i class="fas fa-tags"></i> <span data-i18n="shell.release_notes">Release Notes</span></a>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="closeDependencyModal()" data-i18n="common.close">Close</button>
          <a id="dep-action-btn" href="https://github.com/FaserF/hassio-addons/issues/new?template=bug_report.yml" target="_blank" class="btn btn-primary btn-sm"><i class="fas fa-exclamation-circle"></i> <span data-i18n="shell.open_issue">Open Issue</span></a>
        </div>
      </div>
    </div>
  </div>
  <!-- System Properties Overview Modal Dialog -->
  <div class="modal-overlay" id="system-properties-modal">
    <div class="modal-card modal-lg">
      <div class="modal-header">
        <h3><i class="fas fa-microchip" style="color:var(--primary);margin-right:8px;"></i> <span data-i18n="shell.system_properties_overview">System Properties Overview</span></h3>
        <button class="modal-close-btn" onclick="closeSystemPropertiesModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <div class="dep-details-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openUpdateModal('addon');">
            <span class="dep-detail-label" data-i18n="shell.addon_version">Addon Version</span>
            <span class="dep-detail-val" id="sys-modal-addon">...</span>
          </div>
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openUpdateModal('integration');">
            <span class="dep-detail-label" data-i18n="shell.int_version">Integration Version</span>
            <span class="dep-detail-val" id="sys-modal-int">...</span>
          </div>
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openDependencyModal('Baileys');">
            <span class="dep-detail-label" data-i18n="shell.baileys_lib">Baileys Library</span>
            <span class="dep-detail-val" id="sys-modal-baileys">...</span>
          </div>
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openDependencyModal('Node.js');">
            <span class="dep-detail-label" data-i18n="shell.node_engine">Node.js Engine</span>
            <span class="dep-detail-val" id="sys-modal-node">...</span>
          </div>
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openDependencyModal('Express');">
            <span class="dep-detail-label" data-i18n="shell.express_framework">Express Framework</span>
            <span class="dep-detail-val" id="sys-modal-express">...</span>
          </div>
          <div class="dep-detail-card" style="cursor:pointer;" onclick="closeSystemPropertiesModal(); openDependencyModal('Alpine Linux');">
            <span class="dep-detail-label" data-i18n="shell.alpine_os">Alpine Base OS</span>
            <span class="dep-detail-val" id="sys-modal-alpine">...</span>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary btn-sm" onclick="closeSystemPropertiesModal()" data-i18n="common.close">Close</button>
      </div>
    </div>
  </div>

  <!-- New Chat / Create Group Modal Dialog -->
  <div class="modal-overlay" id="new-chat-modal">
    <div class="modal-card">
      <div class="modal-header">
        <h3><i class="fas fa-comment-medical" style="color:var(--primary);margin-right:8px;"></i> <span data-i18n="shell.new_conversation">New Conversation</span></h3>
        <button class="modal-close-btn" onclick="closeNewChatModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <!-- Mode Switcher Tabs -->
        <div style="display:flex;gap:8px;margin-bottom:18px;border-bottom:1px solid var(--border-color);padding-bottom:12px;">
          <button type="button" id="tab-btn-direct-chat" class="btn btn-primary btn-sm" onclick="switchNewChatTab('direct')" style="flex:1;">
            <i class="fas fa-user" style="margin-right:6px;"></i> <span data-i18n="shell.direct_chat">Direct Chat</span>
          </button>
          <button type="button" id="tab-btn-group-chat" class="btn btn-secondary btn-sm" onclick="switchNewChatTab('group')" style="flex:1;">
            <i class="fas fa-users" style="margin-right:6px;"></i> <span data-i18n="shell.create_group">Create Group</span>
          </button>
        </div>

        <!-- Mode 1: Direct Chat Form -->
        <form id="new-direct-chat-form" onsubmit="startNewChatSubmit(event)">
          <div class="form-group" style="margin-bottom:16px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;" data-i18n="shell.phone_or_jid">Phone Number or Chat JID</label>
            <input type="text" id="new-chat-number" class="chat-message-input" placeholder="e.g. 4917612345678 or 4917612345678@s.whatsapp.net" data-i18n-placeholder="shell.phone_or_jid_ph" style="width:100%;border:1px solid var(--border-color);padding:10px 14px;border-radius:8px;background:var(--bg-input);">
            <p style="font-size:11px;color:var(--text-muted);margin-top:6px;" data-i18n="shell.phone_hint">Include country code without + or spaces (e.g. 49... for Germany).</p>
          </div>
          <div class="modal-footer" style="margin-top:16px;padding:0;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="closeNewChatModal()" data-i18n="common.cancel">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-paper-plane"></i> <span data-i18n="shell.open_chat">Open Chat</span></button>
          </div>
        </form>

        <!-- Mode 2: Create Group Form -->
        <form id="new-group-chat-form" onsubmit="createNewGroupSubmit(event)" style="display:none;">
          <div class="form-group" style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;" data-i18n="shell.group_subject">Group Subject / Name</label>
            <input type="text" id="new-group-subject" class="chat-message-input" placeholder="e.g. Project Team Chat" data-i18n-placeholder="shell.group_subject_ph" style="width:100%;border:1px solid var(--border-color);padding:10px 14px;border-radius:8px;background:var(--bg-input);">
          </div>
          <div class="form-group" style="margin-bottom:16px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;" data-i18n="shell.participant_numbers">Participant Phone Numbers (comma separated)</label>
            <input type="text" id="new-group-participants" class="chat-message-input" placeholder="e.g. 491761234567, 491769876543" data-i18n-placeholder="shell.participant_numbers_ph" style="width:100%;border:1px solid var(--border-color);padding:10px 14px;border-radius:8px;background:var(--bg-input);">
            <p style="font-size:11px;color:var(--text-muted);margin-top:6px;" data-i18n="shell.participant_hint">At least 1 participant number required. Country code without +.</p>
          </div>
          <div class="modal-footer" style="margin-top:16px;padding:0;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="closeNewChatModal()" data-i18n="common.cancel">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-users"></i> <span data-i18n="shell.create_open_group">Create &amp; Open Group</span></button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- Context Menu & Reaction Picker -->
  <div id="msg-context-menu" class="msg-context-menu" style="display:none;">
      <div class="ctx-reactions-row" style="display:flex;gap:6px;padding:4px 8px;border-bottom:1px solid var(--border-color);margin-bottom:4px;justify-content:space-between;">
          <span onclick="sendReaction('👍')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">👍</span>
          <span onclick="sendReaction('❤️')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">❤️</span>
          <span onclick="sendReaction('😂')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">😂</span>
          <span onclick="sendReaction('😮')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">😮</span>
          <span onclick="sendReaction('😢')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">😢</span>
          <span onclick="sendReaction('🙏')" style="cursor:pointer;font-size:18px;transition:transform 0.15s;" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'">🙏</span>
      </div>
      <button onclick="sendReaction('')" style="color:var(--text-muted);"><i class="fas fa-ban"></i> Remove Reaction</button>
      <button onclick="ctxReact(event)"><i class="far fa-smile"></i> More Reactions</button>
      <button onclick="ctxReply()"><i class="fas fa-reply"></i> Reply</button>
      <button onclick="ctxCopy()"><i class="fas fa-copy"></i> Copy</button>
      <button onclick="ctxForward()"><i class="fas fa-share"></i> Forward</button>
      <hr style="border-color:var(--border-color);margin:4px 0;">
      <button onclick="ctxDelete()" style="color:var(--danger);"><i class="fas fa-trash"></i> Delete for me</button>
  </div>

  <div id="reaction-picker" class="reaction-picker" style="display:none;">
      <span onclick="sendReaction('👍')">👍</span>
      <span onclick="sendReaction('❤️')">❤️</span>
      <span onclick="sendReaction('😂')">😂</span>
      <span onclick="sendReaction('😮')">😮</span>
      <span onclick="sendReaction('😢')">😢</span>
      <span onclick="sendReaction('🙏')">🙏</span>
  </div>`;
}
