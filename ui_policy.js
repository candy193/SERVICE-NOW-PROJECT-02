/*
 * Script Type : UI Policy — Advanced Script (onLoad + onChange)
 * Name        : ITSM UI Policies — Business Process Alignment
 * Description : Advanced UI policy scripts that dynamically control
 *               form behaviour to match ITSM business process rules
 *               defined with process owners.
 */


// ── onLoad: Incident form initial state ───────────────────────────
function onLoad() {

    var state    = g_form.getValue('state');
    var priority = g_form.getValue('priority');
    var category = g_form.getValue('category');

    // Hide resolution fields on new records
    if (!g_form.getValue('sys_id')) {
        g_form.setVisible('close_code',  false);
        g_form.setVisible('close_notes', false);
        g_form.setVisible('resolved_at', false);
    }

    // Show SLA info banner for critical incidents
    if (priority == '1') {
        g_form.addInfoMessage(
            'CRITICAL incident — SLA target: 4 hours. Immediate action required.'
        );
    }

    // Show network fields for network category
    toggleNetworkFields(category === 'network');

    // Show change-related fields if incident is linked to a change
    var relatedChange = g_form.getValue('caused_by');
    g_form.setVisible('caused_by', true);
    g_form.setVisible('rfc',       !!relatedChange);
}


// ── onChange: Category ────────────────────────────────────────────
function onChange(control, oldValue, newValue, isLoading) {

    if (isLoading) return;

    toggleNetworkFields(newValue === 'network');

    // Clear subcategory when category changes
    if (!isLoading && oldValue !== newValue) {
        g_form.clearValue('subcategory');
    }

    // Make CI mandatory for hardware and network
    var ciMandatory = (newValue === 'hardware' || newValue === 'network');
    g_form.setMandatory('cmdb_ci', ciMandatory);
    g_form.setVisible('cmdb_ci',   ciMandatory || newValue === 'software');
}


// ── onChange: Priority ────────────────────────────────────────────
function onPriorityChange(control, oldValue, newValue, isLoading) {

    if (isLoading) return;

    g_form.clearMessages();

    if (newValue == '1') {
        g_form.addErrorMessage(
            'P1 Critical — Notify your team lead immediately.'
        );
    } else if (newValue == '2') {
        g_form.addInfoMessage('P2 High — Assign and begin investigation within 30 minutes.');
    }
}


// ── Helper: toggle network-specific fields ────────────────────────
function toggleNetworkFields(show) {
    var networkFields = ['u_affected_location', 'u_network_segment', 'u_ip_address'];
    networkFields.forEach(function(field) {
        g_form.setVisible(field, show);
    });
}
