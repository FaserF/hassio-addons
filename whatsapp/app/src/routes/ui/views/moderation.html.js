import heroAndGlobal from './moderation/hero_and_global.html.js';
import subtabsCore from './moderation/subtabs_core.html.js';
import subtabsFiltersAntispam from './moderation/subtabs_filters_antispam.html.js';
import subtabsAiCommands from './moderation/subtabs_ai_commands.html.js';
import modals from './moderation/modals.html.js';

/**
 * Moderation tab view: group settings, content locks, captcha, federation and AI.
 * @returns {string} HTML of the moderation panel.
 */
export default () => `
<section id="tab-moderation" class="tab-panel">

${heroAndGlobal()}

$                <div id="mod-group-content" class="card mod-settings-card" style="display:none;">
                    <!-- Card Header -->
                    <div class="mod-card-header">
                        <div class="mod-card-title-row">
                            <h3 id="mod-active-group-title" class="mod-card-title"><i class="fas fa-users-cog"></i> <span data-i18n="moderation.group_settings">Group Settings</span></h3>
                            <div class="mod-toggle-row" style="display:flex;align-items:center;gap:12px;">
                                <button class="btn btn-secondary btn-sm" onclick="generateGroupTestCommandsModal()"><i class="fas fa-vial"></i> <span data-i18n="moderation.generate_test_cmds">Generate Test Commands 🧪</span></button>
                                <span class="mod-toggle-label" data-i18n="moderation.enable_for_group">Enable for this group</span>
                                <label class="mod-toggle-switch">
                                    <input type="checkbox" id="mod-group-toggle" onchange="toggleGroupModeration(this.checked)">
                                    <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
                                </label>
                            </div>
                        </div>
                        <!-- Subtab Pills -->
                        <div class="mod-subtab-bar">
                            <button class="mod-pill active" data-subtab="rules" onclick="switchModSubTab('rules')"><i class="fas fa-scroll"></i> <span data-i18n="moderation.tabs.core">Rules</span></button>
                            <button class="mod-pill" data-subtab="greetings" onclick="switchModSubTab('greetings')"><i class="fas fa-user-plus"></i> <span data-i18n="moderation.tabs.greetings">Greetings</span></button>
                            <button class="mod-pill" data-subtab="warnings" onclick="switchModSubTab('warnings')"><i class="fas fa-exclamation-triangle"></i> <span data-i18n="moderation.tabs.warnings">Warnings</span></button>
                            <button class="mod-pill" data-subtab="reports" onclick="switchModSubTab('reports')"><i class="fas fa-flag"></i> <span data-i18n="moderation.tabs.reports">Reports</span></button>
                            <button class="mod-pill" data-subtab="locks" onclick="switchModSubTab('locks')"><i class="fas fa-lock"></i> <span data-i18n="moderation.tabs.locks">Locks</span></button>
                            <button class="mod-pill" data-subtab="blacklist" onclick="switchModSubTab('blacklist')"><i class="fas fa-ban"></i> <span data-i18n="moderation.blacklist.title">Blacklist</span></button>
                            <button class="mod-pill" data-subtab="filters" onclick="switchModSubTab('filters')"><i class="fas fa-robot"></i> <span data-i18n="moderation.tabs.filters">Filters</span></button>
                            <button class="mod-pill" data-subtab="antispam" onclick="switchModSubTab('antispam')"><i class="fas fa-bolt"></i> <span data-i18n="moderation.tabs.antispam">Anti-Spam</span></button>
                            <button class="mod-pill" data-subtab="federation" onclick="switchModSubTab('federation')"><i class="fas fa-network-wired"></i> <span data-i18n="moderation.tabs.federation">Federation</span></button>
                            <button class="mod-pill" data-subtab="commands" onclick="switchModSubTab('commands')"><i class="fas fa-terminal"></i> <span data-i18n="moderation.tabs.commands">Commands</span></button>
                            <button class="mod-pill" data-subtab="ai" onclick="switchModSubTab('ai')"><i class="fas fa-brain"></i> <span data-i18n="moderation.tabs.intelligence">Gemini AI</span></button>
                            <button class="mod-pill" data-subtab="migration" onclick="switchModSubTab('migration')"><i class="fas fa-file-export"></i> <span data-i18n="moderation.tabs.migration">Import/Export</span></button>
                        </div>
                    </div>

${subtabsCore()}

${subtabsFiltersAntispam()}

${subtabsAiCommands()}
                </div>

${modals()}

            </section>
`;
