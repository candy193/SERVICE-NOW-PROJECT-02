/*
 * Script Type : UI Policy + UI Policy Action Script
 * Name        : ITSM Form Configuration — Dynamic Field Rules
 * Description : Controls field visibility, mandatory rules and
 *               read-only states on Incident, Problem and
 *               Change forms to align with business processes.
 *
 * Navigate to: System UI → UI Policies → New
 * Paste into "Script" field when using advanced scripts.
 */


// ── UI Policy 1: Incident Form — Show/Hide by State ───────────────
/*
 * Condition : active = true
 * Table     : incident
 */
(function incidentFormPolicy() {

    var state = g_form.getValue('state');

    // Fields visible only when resolving
    var resolveFields = ['close_code', 'close_notes', 'resolved_by'];
    resolveFields.forEach(function(field) {
        g_form.setVisible(field,   state == 6 || state == 7);
        g_form.setMandatory(field, state == 6);
    });

    // Assignment group mandatory once In Progress
    g_form.setMandatory('assignment_group', state >= 2);
    g_form.setMandatory('assigned_to',      state >= 2);

    // Make fields read-only when closed
    var readOnlyWhenClosed = [
        'short_description', 'category', 'subcategory',
        'impact', 'urgency', 'caller_id'
    ];
    readOnlyWhenClosed.forEach(function(field) {
        g_form.setReadOnly(field, state == 7);
    });

})();


// ── UI Policy 2: Change Form — Fields by Change Type ─────────────
/*
 * Condition : active = true
 * Table     : change_request
 */
(function changeFormPolicy() {

    var type = g_form.getValue('type');

    // Risk assessment mandatory for Normal changes
    g_form.setMandatory('risk',            type == 'normal');
    g_form.setMandatory('impact',          type == 'normal');
    g_form.setMandatory('justification',   type == 'normal' || type == 'emergency');
    g_form.setMandatory('backout_plan',    type == 'normal');
    g_form.setMandatory('test_plan',       type != 'standard');

    // CAB approval field visible only for normal changes
    g_form.setVisible('cab_recommendation', type == 'normal');

    // Emergency reason visible only for emergency changes
    g_form.setVisible('u_emergency_reason', type == 'emergency');

})();


// ── UI Policy 3: Problem Form — Known Error Fields ────────────────
/*
 * Condition : active = true
 * Table     : problem
 */
(function problemFormPolicy() {

    var isKnownError = g_form.getValue('known_error') === 'true';

    // Workaround mandatory once known error is flagged
    g_form.setMandatory('workaround',          isKnownError);
    g_form.setVisible('workaround',            isKnownError);
    g_form.setVisible('u_workaround_verified', isKnownError);

    // Root cause mandatory before closing
    var state = g_form.getValue('state');
    g_form.setMandatory('root_cause', state == 4 || state == 6);

})();


// ── Formatter Script: Auto-populate fields on form load ───────────
/*
 * Script Type : Business Rule (Before display)
 * Table       : incident
 */
(function autoPopulateOnLoad(current, previous) {

    // Pre-fill caller details from logged-in user if caller_id is empty
    if (current.caller_id.nil() && gs.getUserID()) {
        current.caller_id = gs.getUserID();
    }

    // Set default impact/urgency for VIP callers
    if (!current.caller_id.nil()) {
        var usr = new GlideRecord('sys_user');
        usr.get(current.caller_id);
        if (usr.getValue('u_vip') === 'true') {
            current.impact  = current.impact.nil()  ? 1 : current.impact;
            current.urgency = current.urgency.nil() ? 1 : current.urgency;
        }
    }

})(current, previous);
